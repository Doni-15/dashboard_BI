import test from 'node:test'
import assert from 'node:assert/strict'

import { REQUIRED_COLUMNS } from '../src/data/schema.js'
import { createConfig } from '../src/data/config.js'
import { parseCsv } from '../src/data/csv.js'

import {
  normalizeRow,
  validateDataset,
} from '../src/data/validation.js'

import {
  aggregateMonthly,
} from '../src/analytics/aggregate.js'

import { reconcileData } from '../src/data/reconcile.js'

const PERIOD = '2025-01'

const CSV_FIXTURE = [
  REQUIRED_COLUMNS.join(','),
  '2025-01-01,AA,ABQ → DFW,0,00:00–05:59,2,2,0,0,0,,,,,,',
  '2025-01-02,AA,ABQ → DFW,0,00:00–05:59,1,1,1,1,17,17,7,0,10,0,0',
].join('\n')

function getRawRows() {
  return parseCsv(CSV_FIXTURE)
}

function getValidatedRows() {
  return validateDataset(getRawRows(), PERIOD)
}

test('configuration accepts valid parameters', () => {
  const config = createConfig({
    min_route: 10,
    min_time: 20,
    top: 15,
  })

  assert.deepEqual(config, {
    minRoute: 10,
    minTime: 20,
    topN: 15,
  })

  assert.equal(Object.isFrozen(config), true)
})

test('configuration rejects invalid parameters', () => {
  for (const value of [0, -10, 1.5, '100', null]) {
    assert.throws(
      () => createConfig({
        min_route: value,
        min_time: 30,
        top: 10,
      }),
      /Invalid configuration/,
    )
  }
})

test('CSV parser preserves raw values', () => {
  const rows = getRawRows()

  assert.equal(rows.length, 2)
  assert.equal(rows[0].FlightCount, '2')
  assert.equal(rows[0].CarrierDelay, '')
})

test('normalization preserves null and zero', () => {
  const rows = getValidatedRows()

  assert.equal(rows[0].FlightCount, 2)
  assert.equal(rows[0].CarrierDelay, null)
  assert.equal(rows[1].WeatherDelay, 0)
  assert.equal(rows[1].CarrierDelay, 7)
})

test('validation rejects inconsistent counts', () => {
  const [row] = getRawRows()

  row.IsValidArrival = '100'

  assert.throws(
    () => normalizeRow(row),
    /Invalid flight count hierarchy/,
  )
})

test('validation rejects duplicate grain', () => {
  const [row] = getRawRows()

  assert.throws(
    () => validateDataset([row, row], PERIOD),
    /Duplicate grain detected/,
  )
})

test('monthly aggregation preserves measures', () => {
  const daily = getValidatedRows()
  const monthly = aggregateMonthly(daily)

  assert.equal(monthly.length, 1)
  assert.equal(monthly[0].FlightCount, 3)
  assert.equal(monthly[0].IsValidArrival, 3)
  assert.equal(monthly[0].IsDelayed, 1)
  assert.equal(monthly[0].DelayImpactMinutes, 17)
  assert.equal(monthly[0].CarrierDelay, 7)
  assert.equal(monthly[0].NASDelay, 10)
  assert.equal(monthly[0].WeatherDelay, 0)
  assert.equal('FlightDate' in monthly[0], false)
})

test('aggregation preserves entirely missing causes', () => {
  const [row] = getValidatedRows()
  const [monthly] = aggregateMonthly([row])

  assert.equal(monthly.CarrierDelay, null)
  assert.equal(monthly.WeatherDelay, null)
  assert.equal(monthly.DelayImpactMinutes, 0)
})

test('reconciliation accepts correct aggregation', () => {
  const daily = getValidatedRows()
  const monthly = aggregateMonthly(daily)

  assert.deepEqual(
    reconcileData(daily, monthly),
    {
      global: 1,
      airlines: 1,
      monthlyGroups: 1,
      measures: 11,
    },
  )
})

test('reconciliation rejects modified measures', () => {
  const daily = getValidatedRows()
  const monthly = aggregateMonthly(daily)

  monthly[0].FlightCount += 1

  assert.throws(
    () => reconcileData(daily, monthly),
    /Mismatch/,
  )
})