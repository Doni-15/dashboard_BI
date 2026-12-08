import test from 'node:test'
import assert from 'node:assert/strict'

import {
  formatCount,
  formatDecimal,
  formatPercent,
  formatMinutes,
  formatAverageDelay,
  formatAxisPercent,
  formatCompactCount,
  formatPeriod,
} from '../src/utils/formatters.js'

import {
  getAirlineName,
  getAirlineLabel,
  createAirlineOptions,
} from '../src/utils/airlines.js'

// ========================================
// PRESENTATION FORMATTERS
// ========================================

test('formatters display numbers consistently', () => {
  assert.equal(formatCount(539747), '539.747')
  assert.equal(formatDecimal(70.7632), '70,76')

  assert.equal(
    formatPercent(18.789168),
    '18,79%',
  )

  assert.equal(
    formatMinutes(6943994),
    '6.943.994 mnt',
  )

  assert.equal(
    formatAverageDelay(80.084126),
    '80,08 mnt',
  )
})

test('formatters preserve valid zero values', () => {
  assert.equal(formatCount(0), '0')
  assert.equal(formatDecimal(0), '0,00')
  assert.equal(formatPercent(0), '0,00%')
  assert.equal(formatMinutes(0), '0 mnt')
  assert.equal(formatAverageDelay(0), '0,00 mnt')
})

test('formatters handle unavailable values', () => {
  const formatters = [
    formatCount,
    formatDecimal,
    formatPercent,
    formatMinutes,
    formatAverageDelay,
    formatAxisPercent,
    formatCompactCount,
  ]

  const invalidValues = [
    null,
    undefined,
    NaN,
    Infinity,
    -Infinity,
    '100',
  ]

  for (const formatter of formatters) {
    for (const value of invalidValues) {
      assert.equal(formatter(value), '—')
    }
  }
})

test('period formatter displays month without a local time zone shift', () => {
  assert.equal(formatPeriod(' 2025-01 '), 'Januari 2025')
  assert.equal(formatPeriod('2025-12'), 'Desember 2025')
  assert.equal(formatPeriod('2025-13'), '2025-13')
  assert.equal(formatPeriod(null), '—')
})

test('percent formatter accepts percentage values', () => {
  assert.equal(formatPercent(100), '100,00%')
  assert.equal(formatPercent(50), '50,00%')
  assert.equal(formatPercent(0.5), '0,50%')
  assert.equal(formatPercent(33.33333), '33,33%')
})

test('chart axis formatters use compact Indonesian labels', () => {
  assert.equal(formatAxisPercent(25), '25%')
  assert.equal(formatAxisPercent(0.5), '0,5%')
  assert.match(formatCompactCount(1_500), /^1,5\srb$/)
})

// ========================================
// AIRLINE CATALOG
// ========================================

test('airline catalog resolves known names', () => {
  assert.equal(
    getAirlineName('AA'),
    'American Airlines',
  )

  assert.equal(
    getAirlineName('G4'),
    'Allegiant Air',
  )

  assert.equal(
    getAirlineName('MQ'),
    'Envoy Air',
  )

  assert.equal(
    getAirlineName('OH'),
    'PSA Airlines',
  )

  assert.equal(
    getAirlineName('ALL'),
    'Semua maskapai',
  )
})

test('airline catalog generates display labels', () => {
  assert.equal(
    getAirlineLabel('AA'),
    'AA — American Airlines',
  )

  assert.equal(
    getAirlineLabel('ALL'),
    'Semua maskapai',
  )
})

test('airline catalog preserves unknown codes', () => {
  assert.equal(getAirlineName('ZZ'), 'ZZ')
  assert.equal(getAirlineLabel('ZZ'), 'ZZ')
})

test('airline options are unique and sorted', () => {
  const codes = ['DL', 'AA', 'AA', 'ALL', 'G4']

  const result = createAirlineOptions(codes)

  assert.deepEqual(result, [
    {
      value: 'ALL',
      label: 'Semua maskapai',
    },
    {
      value: 'AA',
      label: 'AA — American Airlines',
    },
    {
      value: 'DL',
      label: 'DL — Delta Air Lines',
    },
    {
      value: 'G4',
      label: 'G4 — Allegiant Air',
    },
  ])

  assert.deepEqual(
    codes,
    ['DL', 'AA', 'AA', 'ALL', 'G4'],
  )
})

test('airline options support empty and unknown datasets', () => {
  assert.deepEqual(
    createAirlineOptions([]),
    [
      {
        value: 'ALL',
        label: 'Semua maskapai',
      },
    ],
  )

  assert.deepEqual(
    createAirlineOptions(['ZZ']),
    [
      {
        value: 'ALL',
        label: 'Semua maskapai',
      },
      {
        value: 'ZZ',
        label: 'ZZ',
      },
    ],
  )
})
