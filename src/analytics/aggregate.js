import {
  MEASURES,
  MONTHLY_DIMENSIONS,
} from '../data/schema.js'

function createGroup(row, dimensions) {
  const group = {}

  for (const field of dimensions) {
    group[field] = row[field]
  }

  for (const field of MEASURES) {
    group[field] = null
  }

  return group
}

function addMeasures(group, row) {
  for (const field of MEASURES) {
    const value = row[field]

    if (value !== null) {
      group[field] = (group[field] ?? 0) + value
    }
  }
}

export function aggregateBy(rows, dimensions) {
  const groups = new Map()

  for (const row of rows) {
    const key = JSON.stringify(
      dimensions.map((field) => row[field]),
    )

    if (!groups.has(key)) {
      groups.set(
        key,
        createGroup(row, dimensions),
      )
    }

    const group = groups.get(key)

    addMeasures(group, row)
  }

  return Array.from(groups.values())
}

export function aggregateMonthly(rows) {
  return aggregateBy(rows, MONTHLY_DIMENSIONS)
}
