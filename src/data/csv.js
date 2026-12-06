import Papa from 'papaparse'
import { REQUIRED_COLUMNS } from './schema.js'

export function parseCsv(
  csvText,
  requiredColumns = REQUIRED_COLUMNS,
) {
  const result = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: 'greedy',
    dynamicTyping: false,
  })

  if (result.errors.length > 0) {
    throw new Error(
      `CSV parsing failed: ${result.errors[0].message}`,
    )
  }

  const columns = result.meta.fields ?? []

  const missingColumns = requiredColumns.filter(
    (column) => !columns.includes(column),
  )

  if (missingColumns.length > 0) {
    throw new Error(
      `Missing columns: ${missingColumns.join(', ')}`,
    )
  }

  if (columns.length !== requiredColumns.length) {
    throw new Error('Unexpected CSV columns')
  }

  return result.data
}
