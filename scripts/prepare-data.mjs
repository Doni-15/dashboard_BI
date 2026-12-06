import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  existsSync,
} from 'node:fs'

import { createHash } from 'node:crypto'
import Papa from 'papaparse'

import { parseCsv } from '../src/data/csv.js'
import { createConfig } from '../src/data/config.js'
import { validateDataset } from '../src/data/validation.js'
import { aggregateMonthly } from '../src/analytics/aggregate.js'
import { reconcileData } from '../src/data/reconcile.js'

import {
  MONTHLY_COLUMNS,
  MONTHLY_DIMENSIONS,
} from '../src/data/schema.js'

const INPUT_DIR = 'data'
const OUTPUT_DIR = 'public/data'

function sha256(content) {
  return createHash('sha256')
    .update(content)
    .digest('hex')
}

// 1. Read source files
console.log('[1/6] Reading source files...')

const sourceCsv = readFileSync(
  `${INPUT_DIR}/dashboard_data.csv`,
)

const sourceMetadata = readFileSync(
  `${INPUT_DIR}/metadata.json`,
)

const metadata = JSON.parse(
  sourceMetadata.toString('utf8'),
)

const config = createConfig(metadata)

// 2. Parse and validate
console.log('[2/6] Validating dataset...')

const rawRows = parseCsv(
  sourceCsv.toString('utf8'),
)

const dailyRows = validateDataset(
  rawRows,
  metadata.period,
)

// 3. Aggregate
console.log('[3/6] Aggregating monthly data...')

const monthlyRows = aggregateMonthly(dailyRows)

// 4. Reconcile
console.log('[4/6] Reconciling data...')

const reconciliation = reconcileData(
  dailyRows,
  monthlyRows,
)

// 5. Serialize runtime data
console.log('[5/6] Preparing runtime files...')

const monthlyCsv = Papa.unparse(monthlyRows, {
  columns: MONTHLY_COLUMNS,
  header: true,
  newline: '\n',
})

const zipPath = `${INPUT_DIR}/fdi_export.zip`

const manifest = {
  schemaVersion: 1,
  period: metadata.period,
  grain: MONTHLY_DIMENSIONS,

  sourceRows: dailyRows.length,
  runtimeRows: monthlyRows.length,

  sourceCsvSha256: sha256(sourceCsv),

  sourceZipSha256: existsSync(zipPath)
    ? sha256(readFileSync(zipPath))
    : null,

  files: {
    'dashboard_monthly.csv': {
      sha256: sha256(monthlyCsv),
    },
    'metadata.json': {
      sha256: sha256(sourceMetadata),
    },
  },
}

// 6. Save runtime files
console.log('[6/6] Writing runtime files...')

mkdirSync(OUTPUT_DIR, { recursive: true })

writeFileSync(
  `${OUTPUT_DIR}/dashboard_monthly.csv`,
  monthlyCsv,
  'utf8',
)

writeFileSync(
  `${OUTPUT_DIR}/metadata.json`,
  sourceMetadata,
)

writeFileSync(
  `${OUTPUT_DIR}/manifest.json`,
  JSON.stringify(manifest, null, 2) + '\n',
  'utf8',
)

console.log('\nConfiguration:', config)
console.log('Source rows:', dailyRows.length)
console.log('Runtime rows:', monthlyRows.length)
console.log('Reconciliation:', reconciliation)

console.log('\nData preparation: PASS')
