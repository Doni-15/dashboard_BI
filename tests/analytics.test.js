import test from 'node:test'
import assert from 'node:assert/strict'

import { createConfig } from '../src/data/config.js'
import { TIME_BLOCKS } from '../src/data/validation.js'

import { summarize } from '../src/analytics/summarize.js'
import { analyzeRoutes } from '../src/analytics/routes.js'
import { analyzeTimeBlocks } from '../src/analytics/timeBlocks.js'
import { analyzeCauses } from '../src/analytics/causes.js'
import { buildInsight } from '../src/analytics/insight.js'

function config(overrides = {}) {
  return createConfig({
    min_route: 100,
    min_time: 30,
    top: 10,
    ...overrides,
  })
}

function makeRow({
  airline = 'AA',
  route = 'AAA → BBB',
  block = 0,
  valid = 100,
  flights = valid,
  delayed = 20,
  eligible = 0,
  impact = valid === 0 ? null : delayed * 20,
  causes = null,
} = {}) {
  return {
    Reporting_Airline: airline,
    Route: route,
    DepartureTimeBlockOrder: block,
    DepartureTimeBlock: TIME_BLOCKS[block],

    FlightCount: flights,
    IsValidArrival: valid,
    IsDelayed: delayed,
    IsCauseEligible: eligible,

    DelayImpactMinutes: impact,

    CauseEligibleImpactMinutes: causes === null
      ? null
      : causes.reduce((sum, value) => sum + value, 0),

    CarrierDelay: causes?.[0] ?? null,
    WeatherDelay: causes?.[1] ?? null,
    NASDelay: causes?.[2] ?? null,
    SecurityDelay: causes?.[3] ?? null,
    LateAircraftDelay: causes?.[4] ?? null,
  }
}

function assertClose(actual, expected) {
  assert.ok(
    Math.abs(actual - expected) < 1e-6,
    `Expected ${expected}, received ${actual}`,
  )
}

test('summary calculates weighted delay rate', () => {
  const rows = [
    makeRow({ valid: 10, delayed: 5 }),
    makeRow({
      block: 1,
      valid: 100,
      delayed: 10,
    }),
  ]

  const result = summarize(rows)

  assert.equal(result.totalFlights, 110)
  assert.equal(result.validArrivals, 110)
  assert.equal(result.delayedFlights, 15)
  assert.equal(result.totalDelayMinutes, 300)

  assertClose(result.delayRate, 15 / 110 * 100)
  assertClose(result.averageDelay, 20)
})

test('summary distinguishes zero from unavailable', () => {
  const empty = summarize([])

  assert.equal(empty.totalFlights, 0)
  assert.equal(empty.delayRate, null)
  assert.equal(empty.averageDelay, null)
  assert.equal(empty.totalDelayMinutes, null)

  const noDelays = summarize([
    makeRow({ delayed: 0 }),
  ])

  assert.equal(noDelays.delayRate, 0)
  assert.equal(noDelays.totalDelayMinutes, 0)
  assert.equal(noDelays.averageDelay, null)
})

test('routes rank by rate, volume, and route name', () => {
  const rows = [
    makeRow({
      route: 'DDD → EEE',
      valid: 100,
      delayed: 20,
    }),
    makeRow({
      route: 'BBB → CCC',
      valid: 200,
      delayed: 40,
    }),
    makeRow({
      route: 'AAA → BBB',
      valid: 100,
      delayed: 20,
    }),
    makeRow({
      route: 'CCC → DDD',
      valid: 100,
      delayed: 30,
    }),
  ]

  const result = analyzeRoutes(rows, config())

  assert.deepEqual(
    result.ranking.map(r => r.route),
    [
      'CCC → DDD',
      'BBB → CCC',
      'AAA → BBB',
      'DDD → EEE',
    ],
  )

  assert.equal(
    result.priorityRoute.route,
    'CCC → DDD',
  )
})

test('routes respect threshold and top N', () => {
  const rows = [
    makeRow({
      route: 'AAA → BBB',
      valid: 99,
      delayed: 99,
    }),
    makeRow({
      route: 'BBB → CCC',
      valid: 100,
      delayed: 20,
    }),
    makeRow({
      route: 'CCC → DDD',
      valid: 100,
      delayed: 30,
    }),
  ]

  const result = analyzeRoutes(
    rows,
    config({ top: 1 }),
  )

  assert.equal(result.totalRoutes, 3)
  assert.equal(result.eligibleCount, 2)
  assert.equal(result.ranking.length, 1)
  assert.equal(result.priorityRoute.route, 'CCC → DDD')

  const strict = analyzeRoutes(
    rows,
    config({ min_route: 101 }),
  )

  assert.equal(strict.eligibleCount, 0)
  assert.deepEqual(strict.ranking, [])
  assert.equal(strict.priorityRoute, null)
})

test('time blocks preserve all four statuses', () => {
  const rows = [
    makeRow({
      block: 1,
      flights: 10,
      valid: 0,
      delayed: 0,
    }),
    makeRow({
      block: 2,
      valid: 10,
      delayed: 8,
    }),
    makeRow({
      block: 3,
      valid: 30,
      delayed: 6,
    }),
  ]

  const result = analyzeTimeBlocks(rows, config())

  assert.equal(result.blocks.length, 4)

  assert.deepEqual(
    result.blocks.map(b => b.status),
    [
      'no_schedule',
      'no_valid_arrival',
      'below_threshold',
      'eligible',
    ],
  )

  assert.equal(result.blocks[0].delayRate, null)
  assert.equal(result.blocks[1].delayRate, null)
  assertClose(result.blocks[2].delayRate, 80)

  assert.equal(result.eligibleCount, 1)
  assert.equal(result.priorityBlock.blockOrder, 3)
})

test('time blocks resolve ties without changing chart order', () => {
  const rows = [
    makeRow({
      block: 0,
      valid: 30,
      delayed: 6,
    }),
    makeRow({
      block: 1,
      valid: 60,
      delayed: 12,
    }),
    makeRow({
      block: 2,
      valid: 60,
      delayed: 12,
    }),
  ]

  const result = analyzeTimeBlocks(rows, config())

  assert.equal(result.priorityBlock.blockOrder, 1)

  assert.deepEqual(
    result.blocks.map(b => b.blockOrder),
    [0, 1, 2, 3],
  )
})

test('time blocks return no priority below threshold', () => {
  const rows = [
    makeRow({
      valid: 20,
      delayed: 10,
    }),
  ]

  const result = analyzeTimeBlocks(rows, config())

  assert.equal(result.eligibleCount, 0)
  assert.equal(result.priorityBlock, null)
  assert.equal(result.blocks[0].delayRate, 50)
})

test('causes calculate partial coverage and contributions', () => {
  const rows = [
    makeRow({
      delayed: 4,
      eligible: 2,
      impact: 160,
      causes: [30, 10, 0, 0, 40],
    }),
  ]

  const result = analyzeCauses(rows)

  assert.equal(result.causeCoverage, 50)
  assert.equal(result.totalDelayMinutes, 160)
  assert.equal(result.totalCauseMinutes, 80)
  assert.equal(result.hasCauseData, true)

  assert.equal(
    result.causes[0].key,
    'LateAircraftDelay',
  )

  assertClose(result.causes[0].contribution, 50)

  assertClose(
    result.causes.reduce(
      (sum, cause) => sum + cause.contribution,
      0,
    ),
    100,
  )
})

test('causes preserve multiple dominant categories', () => {
  const rows = [
    makeRow({
      delayed: 4,
      eligible: 4,
      impact: 100,
      causes: [40, 10, 10, 0, 40],
    }),
  ]

  const result = analyzeCauses(rows)

  assert.deepEqual(
    result.dominantCauses.map(c => c.key),
    ['CarrierDelay', 'LateAircraftDelay'],
  )
})

test('causes distinguish missing data from zero', () => {
  const missing = analyzeCauses([
    makeRow({ delayed: 10 }),
  ])

  assert.equal(missing.hasCauseData, false)
  assert.equal(missing.causeCoverage, 0)
  assert.equal(missing.totalCauseMinutes, null)
  assert.deepEqual(missing.dominantCauses, [])

  assert.ok(
    missing.causes.every(c => c.minutes === null),
  )

  const available = analyzeCauses([
    makeRow({
      delayed: 1,
      eligible: 1,
      causes: [20, 0, 0, 0, 0],
    }),
  ])

  const security = available.causes.find(
    c => c.key === 'SecurityDelay',
  )

  assert.equal(security.minutes, 0)
  assert.equal(security.contribution, 0)
})

function insightFor(rows, {
  settings = config(),
  selectedRoute,
  selectedBlockOrder,
} = {}) {
  const routeAnalysis = analyzeRoutes(rows, settings)

  const route = selectedRoute ??
    routeAnalysis.priorityRoute?.route

  const routeRows = rows.filter(
    r => r.Route === route,
  )

  const timeAnalysis = analyzeTimeBlocks(
    routeRows,
    settings,
  )

  const block = selectedBlockOrder ??
    timeAnalysis.priorityBlock?.blockOrder

  const selectedRows = routeRows.filter(
    r => r.DepartureTimeBlockOrder === block,
  )

  return buildInsight({
    airline: 'AA',
    routeAnalysis,
    timeAnalysis,
    causeAnalysis: analyzeCauses(selectedRows),
    selectedRoute: route,
    selectedBlockOrder: block,
  })
}

test('insight distinguishes priority and manual block', () => {
  const rows = [
    makeRow({
      block: 1,
      delayed: 10,
      eligible: 10,
      causes: [200, 0, 0, 0, 0],
    }),
    makeRow({
      block: 2,
      delayed: 20,
      eligible: 20,
      causes: [0, 0, 0, 0, 400],
    }),
  ]

  const priority = insightFor(rows)

  assert.equal(priority.status, 'priority')
  assert.equal(priority.isPriorityRoute, true)
  assert.equal(priority.isPriorityBlock, true)

  assert.equal(
    priority.recommendations[0].key,
    'LateAircraftDelay',
  )

  const manual = insightFor(rows, {
    selectedBlockOrder: 1,
  })

  assert.equal(manual.status, 'selected')
  assert.equal(manual.isPriorityBlock, false)

  assert.equal(
    manual.recommendations[0].key,
    'CarrierDelay',
  )
})

test('insight does not label manual route as priority', () => {
  const rows = [
    makeRow({
      route: 'AAA → BBB',
      delayed: 30,
      eligible: 30,
      causes: [600, 0, 0, 0, 0],
    }),
    makeRow({
      route: 'BBB → CCC',
      delayed: 20,
      eligible: 20,
      causes: [0, 0, 0, 0, 400],
    }),
  ]

  const result = insightFor(rows, {
    selectedRoute: 'BBB → CCC',
  })

  assert.equal(result.status, 'selected')
  assert.equal(result.isPriorityRoute, false)
  assert.equal(result.isPriorityBlock, true)
})

test('insight handles unavailable analysis', () => {
  const overview = buildInsight({
    airline: 'ALL',
  })

  assert.equal(overview.status, 'overview')
  assert.deepEqual(overview.recommendations, [])

  assert.equal(
    insightFor([]).status,
    'no_eligible_route',
  )

  const rows = [
    makeRow({
      valid: 20,
      delayed: 5,
    }),
  ]

  const result = insightFor(rows, {
    settings: config({ min_route: 10 }),
  })

  assert.equal(result.status, 'no_eligible_block')
  assert.deepEqual(result.recommendations, [])
})

test('insight handles no delays and missing causes', () => {
  const noDelays = insightFor([
    makeRow({ delayed: 0 }),
  ])

  assert.equal(noDelays.status, 'no_delays')
  assert.deepEqual(noDelays.recommendations, [])

  const noCauses = insightFor([
    makeRow({ delayed: 10 }),
  ])

  assert.equal(noCauses.status, 'no_cause_data')
  assert.deepEqual(noCauses.recommendations, [])
})

test('insight reports partial coverage and tied causes', () => {
  const result = insightFor([
    makeRow({
      delayed: 4,
      eligible: 2,
      impact: 160,
      causes: [40, 0, 0, 0, 40],
    }),
  ])

  assert.equal(result.status, 'priority')
  assert.equal(result.dominantCauses.length, 2)
  assert.equal(result.recommendations.length, 2)
  assert.notEqual(result.coverageNote, null)
})
