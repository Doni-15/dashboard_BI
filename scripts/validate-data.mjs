import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

import { parseCsv } from '../src/data/csv.js'
import { createConfig } from '../src/data/config.js'

import {
  normalizeRow,
  validateDataset,
} from '../src/data/validation.js'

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

// 1. Read manifest
console.log('[1/5] Reading manifest...')

const manifest = JSON.parse(
  readFileSync(`${OUTPUT_DIR}/manifest.json`, 'utf8'),
)

assert.equal(manifest.schemaVersion, 1)
assert.deepEqual(manifest.grain, MONTHLY_DIMENSIONS)

// 2. Verify file integrity
console.log('[2/5] Verifying file integrity...')

const sourceCsv = readFileSync(
  `${INPUT_DIR}/dashboard_data.csv`,
)

assert.equal(
  sha256(sourceCsv),
  manifest.sourceCsvSha256,
  'Source CSV hash mismatch',
)

for (const filename of [
  'dashboard_monthly.csv',
  'metadata.json',
]) {
  const content = readFileSync(
    `${OUTPUT_DIR}/${filename}`,
  )

  assert.equal(
    sha256(content),
    manifest.files[filename].sha256,
    `Hash mismatch: ${filename}`,
  )
}

// 3. Validate metadata
console.log('[3/5] Validating metadata...')

const sourceMetadata = readFileSync(
  `${INPUT_DIR}/metadata.json`,
)

const runtimeMetadata = readFileSync(
  `${OUTPUT_DIR}/metadata.json`,
)

assert.deepEqual(
  runtimeMetadata,
  sourceMetadata,
  'Metadata mismatch',
)

const metadata = JSON.parse(
  runtimeMetadata.toString('utf8'),
)

const config = createConfig(metadata)

assert.equal(metadata.period, manifest.period)

// 4. Parse and validate datasets
console.log('[4/5] Validating datasets...')

const dailyRows = validateDataset(
  parseCsv(sourceCsv.toString('utf8')),
  metadata.period,
)

const monthlyRows = parseCsv(
  readFileSync(
    `${OUTPUT_DIR}/dashboard_monthly.csv`,
    'utf8',
  ),
  MONTHLY_COLUMNS,
).map(normalizeRow)

assert.equal(dailyRows.length, manifest.sourceRows)
assert.equal(monthlyRows.length, manifest.runtimeRows)

// 5. Reconcile saved runtime data
console.log('[5/5] Reconciling runtime data...')

const reconciliation = reconcileData(
  dailyRows,
  monthlyRows,
)

console.log('\nConfiguration:', config)
console.log('Source rows:', dailyRows.length)
console.log('Runtime rows:', monthlyRows.length)
console.log('Reconciliation:', reconciliation)

console.log('\nRuntime data validation: PASS')
