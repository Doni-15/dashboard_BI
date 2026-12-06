import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { parseCsv } from '../src/data/csv.js'
import { MONTHLY_COLUMNS } from '../src/data/schema.js'
import { normalizeRow } from '../src/data/validation.js'
import { createConfig } from '../src/data/config.js'

import {
  deriveDashboardState,
} from '../src/utils/dashboardState.js'

// Prepare runtime dataset

const rows = parseCsv(
  readFileSync(
    'public/data/dashboard_monthly.csv',
    'utf8',
  ),
  MONTHLY_COLUMNS,
).map(normalizeRow)

const metadata = JSON.parse(
  readFileSync(
    'public/data/metadata.json',
    'utf8',
  ),
)

const config = createConfig(metadata)

// TEST 1 — Default industry overview

test('dashboard defaults to industry overview', () => {
  const result = deriveDashboardState(rows, config)

  assert.equal(result.airline, 'ALL')
  assert.equal(result.summary.totalFlights, 539747)
  assert.equal(result.summary.validArrivals, 522269)
  assert.equal(result.summary.delayedFlights, 98130)
  assert.equal(result.summary.airlineCount, 14)

  assert.equal(result.selectedRoute, null)
  assert.equal(result.selectedBlock, null)

  assert.equal(result.routeAnalysis, null)
  assert.equal(result.timeAnalysis, null)
  assert.equal(result.causeAnalysis, null)

  assert.equal(result.insight.status, 'overview')
})

// TEST 2 — Automatic priority selection

test('dashboard derives automatic airline priorities', () => {
  const result = deriveDashboardState(
    rows,
    config,
    { airline: 'AA' },
  )

  assert.equal(result.summary.totalFlights, 75088)
  assert.equal(result.routeAnalysis.eligibleCount, 268)

  assert.equal(
    result.selectedRoute.route,
    'EGE → DFW',
  )

  assert.equal(
    result.selectedBlock.blockOrder,
    2,
  )

  assert.equal(
    result.causeAnalysis.totalCauseMinutes,
    1636,
  )

  assert.equal(
    result.causeAnalysis.dominantCauses[0].key,
    'LateAircraftDelay',
  )

  assert.equal(result.insight.status, 'priority')
})

// TEST 3 — Manual block selection

test('dashboard respects manual block selection', () => {
  const result = deriveDashboardState(
    rows,
    config,
    {
      airline: 'AA',
      route: 'EGE → DFW',
      blockOrder: 1,
    },
  )

  assert.equal(result.selectedBlock.blockOrder, 1)

  assert.equal(
    result.timeAnalysis.priorityBlock.blockOrder,
    2,
  )

  assert.equal(
    result.causeAnalysis.totalCauseMinutes,
    3071,
  )

  assert.equal(
    result.causeAnalysis.dominantCauses[0].key,
    'CarrierDelay',
  )

  assert.equal(result.insight.status, 'selected')
  assert.equal(result.insight.isPriorityBlock, false)
})

// TEST 4 — Manual route selection

test('dashboard respects manual route selection', () => {
  const result = deriveDashboardState(
    rows,
    config,
    {
      airline: 'AA',
      route: 'DFW → EGE',
    },
  )

  assert.equal(
    result.selectedRoute.route,
    'DFW → EGE',
  )

  assert.equal(
    result.routeAnalysis.priorityRoute.route,
    'EGE → DFW',
  )

  assert.equal(
    result.selectedBlock.blockOrder,
    result.timeAnalysis.priorityBlock.blockOrder,
  )

  assert.equal(
    result.causeAnalysis.totalDelayMinutes,
    result.selectedBlock.totalDelayMinutes,
  )

  assert.equal(result.summary.totalFlights, 75088)
  assert.equal(result.insight.status, 'selected')
  assert.equal(result.insight.isPriorityRoute, false)
})

// TEST 5 — Invalid selection fallback

test('dashboard falls back from invalid selections', () => {
  const result = deriveDashboardState(
    rows,
    config,
    {
      airline: 'AA',
      route: 'INVALID',
      blockOrder: 99,
    },
  )

  assert.equal(
    result.selectedRoute.route,
    'EGE → DFW',
  )

  assert.equal(
    result.selectedBlock.blockOrder,
    2,
  )
})

// TEST 6 — No eligible routes

test('dashboard handles airline without eligible routes', () => {
  const result = deriveDashboardState(
    rows,
    config,
    { airline: 'G4' },
  )

  assert.equal(result.summary.totalFlights, 9345)

  assert.equal(result.routeAnalysis.eligibleCount, 0)
  assert.deepEqual(result.routeAnalysis.ranking, [])

  assert.equal(result.selectedRoute, null)
  assert.equal(result.selectedBlock, null)

  assert.equal(result.timeAnalysis, null)
  assert.equal(result.causeAnalysis, null)

  assert.equal(
    result.insight.status,
    'no_eligible_route',
  )
})

// TEST 7 — No eligible departure time blocks

test('dashboard handles route without eligible blocks', () => {
  const result = deriveDashboardState(
    rows,
    {
      ...config,
      minRoute: 10,
    },
    { airline: 'G4' },
  )

  assert.equal(
    result.selectedRoute.route,
    'SFB → USA',
  )

  assert.equal(result.timeAnalysis.blocks.length, 4)
  assert.equal(result.timeAnalysis.eligibleCount, 0)

  assert.equal(result.selectedBlock, null)
  assert.equal(result.causeAnalysis, null)

  assert.equal(
    result.insight.status,
    'no_eligible_block',
  )
})
