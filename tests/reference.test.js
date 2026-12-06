import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { parseCsv } from '../src/data/csv.js'
import { createConfig } from '../src/data/config.js'
import { normalizeRow } from '../src/data/validation.js'

import {
  MONTHLY_COLUMNS,
  MEASURES,
  COUNT_MEASURES,
} from '../src/data/schema.js'

import { aggregateBy } from '../src/analytics/aggregate.js'
import { summarize } from '../src/analytics/summarize.js'
import { analyzeRoutes } from '../src/analytics/routes.js'
import { analyzeTimeBlocks } from '../src/analytics/timeBlocks.js'
import { analyzeCauses } from '../src/analytics/causes.js'

const TOLERANCE = 1e-6

const DERIVED_COLUMNS = [
  'DelayRatePct',
  'AverageDelayMinutes',
  'CauseCoveragePct',
]

const METRIC_COLUMNS = [
  ...MEASURES,
  ...DERIVED_COLUMNS,
]

const SUMMARY_FIELDS = {
  FlightCount: 'totalFlights',
  IsValidArrival: 'validArrivals',
  IsDelayed: 'delayedFlights',
  IsCauseEligible: 'causeEligible',
  DelayImpactMinutes: 'totalDelayMinutes',
  CauseEligibleImpactMinutes: 'causeEligibleImpactMinutes',
  DelayRatePct: 'delayRate',
  AverageDelayMinutes: 'averageDelay',
  CauseCoveragePct: 'causeCoverage',
}

// ========================================
// LOAD DATA AND CONFIGURATION
// ========================================

const rows = parseCsv(
  readFileSync(
    'public/data/dashboard_monthly.csv',
    'utf8',
  ),
  MONTHLY_COLUMNS,
).map(normalizeRow)

const metadata = JSON.parse(
  readFileSync('data/metadata.json', 'utf8'),
)

const config = createConfig(metadata)

const airlineRows = rows.filter(
  row =>
    row.Reporting_Airline === metadata.selected_airline,
)

function readReference(filename, columns) {
  return parseCsv(
    readFileSync(`data/${filename}`, 'utf8'),
    columns,
  )
}

// ========================================
// COMPARISON HELPERS
// ========================================

function assertNumeric(
  actual,
  reference,
  label,
  exact = false,
) {
  assert.equal(
    typeof reference,
    'string',
    `${label}: invalid reference field`,
  )

  if (reference === '') {
    assert.equal(actual, null, label)
    return
  }

  const expected = Number(reference)

  assert.ok(
    Number.isFinite(expected),
    `${label}: invalid reference value`,
  )

  assert.ok(
    Number.isFinite(actual),
    `${label}: invalid actual value`,
  )

  if (exact) {
    assert.equal(actual, expected, label)
    return
  }

  assert.ok(
    Math.abs(actual - expected) <= TOLERANCE,
    `${label}: expected ${expected}, received ${actual}`,
  )
}

function assertMetrics(
  summary,
  scopedRows,
  reference,
  label,
) {
  const totals = aggregateBy(scopedRows, [])[0]

  assert.ok(
    totals,
    `${label}: no source rows`,
  )

  // Compare all 11 additive measures
  for (const field of MEASURES) {
    assertNumeric(
      totals[field],
      reference[field],
      `${label}.${field}`,
      COUNT_MEASURES.includes(field),
    )
  }

  // Compare exposed summary fields
  for (const [column, property] of Object.entries(
    SUMMARY_FIELDS,
  )) {
    assertNumeric(
      summary[property],
      reference[column],
      `${label}.${column}`,
      COUNT_MEASURES.includes(column),
    )
  }
}

// ========================================
// TEST 1 — BASELINE
// ========================================

test('baseline matches Colab reference', () => {
  const reference = readReference(
    'baseline.csv',
    METRIC_COLUMNS,
  )

  assert.equal(reference.length, 1)

  const actual = summarize(rows)

  assertMetrics(
    actual,
    rows,
    reference[0],
    'Baseline',
  )
})

// ========================================
// TEST 2 — AQ-01 ROUTES
// ========================================

test('AQ-01 route ranking matches Colab reference', () => {
  const reference = readReference(
    'aq01_routes.csv',
    ['Route', ...METRIC_COLUMNS],
  )

  const actual = analyzeRoutes(
    airlineRows,
    config,
  )

  assert.equal(
    actual.ranking.length,
    reference.length,
  )

  assert.deepEqual(
    actual.ranking.map(route => route.route),
    reference.map(route => route.Route),
  )

  for (const [index, expected] of reference.entries()) {
    const route = actual.ranking[index]

    assert.equal(route.rank, index + 1)

    assert.ok(
      route.validArrivals >= config.minRoute,
    )

    const routeRows = airlineRows.filter(
      row => row.Route === route.route,
    )

    assertMetrics(
      route,
      routeRows,
      expected,
      `Route ${route.route}`,
    )
  }

  assert.equal(
    actual.priorityRoute?.route,
    metadata.selected_route,
  )
})

// ========================================
// TEST 3 — AQ-02 TIME BLOCKS
// ========================================

test('AQ-02 time blocks match Colab reference', () => {
  const reference = readReference(
    'aq02_time.csv',
    [
      'Route',
      'DepartureTimeBlockOrder',
      'DepartureTimeBlock',
      ...METRIC_COLUMNS,
      'Eligible',
    ],
  )

  const routeAnalysis = analyzeRoutes(
    airlineRows,
    config,
  )

  const selectedRoute =
    routeAnalysis.priorityRoute.route

  assert.equal(
    selectedRoute,
    metadata.selected_route,
  )

  const routeRows = airlineRows.filter(
    row => row.Route === selectedRoute,
  )

  const actual = analyzeTimeBlocks(
    routeRows,
    config,
  )

  assert.equal(actual.blocks.length, 4)

  // Colab only exports observed blocks
  const observed = actual.blocks.filter(
    block => block.totalFlights > 0,
  )

  assert.equal(
    observed.length,
    reference.length,
  )

  assert.deepEqual(
    observed.map(block => block.blockOrder),
    reference.map(
      block => Number(block.DepartureTimeBlockOrder),
    ),
  )

  for (const expected of reference) {
    assert.equal(
      expected.Route,
      selectedRoute,
    )

    const blockOrder = Number(
      expected.DepartureTimeBlockOrder,
    )

    const block = actual.blocks.find(
      item => item.blockOrder === blockOrder,
    )

    assert.ok(block)

    assert.equal(
      block.block,
      expected.DepartureTimeBlock,
    )

    assert.ok(
      ['True', 'False'].includes(expected.Eligible),
    )

    assert.equal(
      block.eligible,
      expected.Eligible === 'True',
    )

    const blockRows = routeRows.filter(
      row => row.DepartureTimeBlockOrder === blockOrder,
    )

    assertMetrics(
      block,
      blockRows,
      expected,
      `Time block ${block.block}`,
    )
  }

  // Dashboard-specific empty block behavior
  for (const block of actual.blocks) {
    if (block.totalFlights === 0) {
      assert.equal(block.status, 'no_schedule')
      assert.equal(block.delayRate, null)
      assert.equal(block.totalDelayMinutes, null)
      assert.equal(block.eligible, false)
    }
  }

  assert.equal(
    actual.eligibleCount,
    reference.filter(
      block => block.Eligible === 'True',
    ).length,
  )

  assert.equal(
    actual.priorityBlock?.block,
    metadata.selected_block,
  )
})

// ========================================
// TEST 4 — AQ-03 DELAY CAUSES
// ========================================

test('AQ-03 cause contributions match Colab reference', () => {
  const reference = readReference(
    'aq03_causes.csv',
    ['', 'Minutes', 'ContributionPct'],
  )

  const routeAnalysis = analyzeRoutes(
    airlineRows,
    config,
  )

  const selectedRoute =
    routeAnalysis.priorityRoute.route

  const routeRows = airlineRows.filter(
    row => row.Route === selectedRoute,
  )

  const timeAnalysis = analyzeTimeBlocks(
    routeRows,
    config,
  )

  const selectedBlock =
    timeAnalysis.priorityBlock

  assert.equal(
    selectedRoute,
    metadata.selected_route,
  )

  assert.equal(
    selectedBlock.block,
    metadata.selected_block,
  )

  const selectedRows = routeRows.filter(
    row =>
      row.DepartureTimeBlockOrder ===
      selectedBlock.blockOrder,
  )

  const actual = analyzeCauses(selectedRows)

  assert.equal(actual.hasCauseData, true)

  assert.equal(
    actual.causes.length,
    reference.length,
  )

  assert.deepEqual(
    actual.causes.map(cause => cause.key),
    reference.map(cause => cause['']),
  )

  for (const [index, expected] of reference.entries()) {
    const cause = actual.causes[index]

    assertNumeric(
      cause.minutes,
      expected.Minutes,
      `${cause.key}.Minutes`,
    )

    assertNumeric(
      cause.contribution,
      expected.ContributionPct,
      `${cause.key}.ContributionPct`,
    )
  }

  const expectedTotal = reference.reduce(
    (sum, cause) => sum + Number(cause.Minutes),
    0,
  )

  assertNumeric(
    actual.totalCauseMinutes,
    String(expectedTotal),
    'Total cause minutes',
  )

  const maxMinutes = Math.max(
    ...reference.map(cause => Number(cause.Minutes)),
  )

  const expectedDominant = reference
    .filter(cause => Number(cause.Minutes) === maxMinutes)
    .map(cause => cause[''])

  assert.deepEqual(
    actual.dominantCauses.map(cause => cause.key),
    expectedDominant,
  )

  const contributionSum = actual.causes.reduce(
    (sum, cause) => sum + cause.contribution,
    0,
  )

  assertNumeric(
    contributionSum,
    '100',
    'Total contribution',
  )
})
