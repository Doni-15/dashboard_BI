import {
  MEASURES,
  MONTHLY_DIMENSIONS,
} from './schema.js'

const TOLERANCE = 1e-6

function summarizeBy(rows, dimensions) {
  const groups = new Map()

  for (const row of rows) {
    const key = JSON.stringify(
      dimensions.map((field) => row[field]),
    )

    if (!groups.has(key)) {
      groups.set(key, new Map())
    }

    const measures = groups.get(key)

    for (const field of MEASURES) {
      const value = row[field]

      if (value !== null) {
        measures.set(
          field,
          (measures.get(field) ?? 0) + value,
        )
      }
    }
  }

  return groups
}

function compareGroups(before, after, dimensions) {
  const expected = summarizeBy(before, dimensions)
  const actual = summarizeBy(after, dimensions)

  if (expected.size !== actual.size) {
    throw new Error('Group count mismatch')
  }

  for (const [key, expectedMeasures] of expected) {
    const actualMeasures = actual.get(key)

    if (!actualMeasures) {
      throw new Error(`Missing group: ${key}`)
    }

    for (const field of MEASURES) {
      const a = expectedMeasures.get(field) ?? null
      const b = actualMeasures.get(field) ?? null

      const equal =
        a === null || b === null
          ? a === b
          : Math.abs(a - b) <= TOLERANCE

      if (!equal) {
        throw new Error(
          `Mismatch ${key}, ${field}: ${a} !== ${b}`,
        )
      }
    }
  }

  return expected.size
}

export function reconcileData(before, after) {
  if (before.length === 0 || after.length === 0) {
    throw new Error('Cannot reconcile empty datasets')
  }

  const keys = new Set(
    after.map((row) =>
      JSON.stringify(
        MONTHLY_DIMENSIONS.map((field) => row[field]),
      ),
    ),
  )

  if (keys.size !== after.length) {
    throw new Error('Duplicate monthly grain')
  }

  return {
    global: compareGroups(before, after, []),

    airlines: compareGroups(
      before,
      after,
      ['Reporting_Airline'],
    ),

    monthlyGroups: compareGroups(
      before,
      after,
      MONTHLY_DIMENSIONS,
    ),

    measures: MEASURES.length,
  }
}
