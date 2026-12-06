import { parseCsv } from './csv.js'
import { createConfig } from './config.js'
import { normalizeRow } from './validation.js'

import {
  MONTHLY_COLUMNS,
  MONTHLY_DIMENSIONS,
} from './schema.js'

async function fetchFile(url) {
  const response = await fetch(url)

  if (!response.ok) {
    throw new Error(
      `Failed to load ${url}: HTTP ${response.status}`,
    )
  }

  return response
}

export async function loadDashboardData(
  baseUrl = import.meta.env.BASE_URL,
) {
  const base = baseUrl.replace(/\/?$/, '/')
  const dataUrl = `${base}data/`

  const [
    csvResponse,
    metadataResponse,
    manifestResponse,
  ] = await Promise.all([
    fetchFile(`${dataUrl}dashboard_monthly.csv`),
    fetchFile(`${dataUrl}metadata.json`),
    fetchFile(`${dataUrl}manifest.json`),
  ])

  const [csvText, metadata, manifest] =
    await Promise.all([
      csvResponse.text(),
      metadataResponse.json(),
      manifestResponse.json(),
    ])

  if (manifest.schemaVersion !== 1) {
    throw new Error('Unsupported data schema version')
  }

  if (manifest.period !== metadata.period) {
    throw new Error('Dataset period mismatch')
  }

  if (
    JSON.stringify(manifest.grain) !==
    JSON.stringify(MONTHLY_DIMENSIONS)
  ) {
    throw new Error('Invalid runtime data grain')
  }

  const config = createConfig(metadata)

  const rows = parseCsv(
    csvText,
    MONTHLY_COLUMNS,
  ).map(normalizeRow)

  if (
    rows.length === 0 ||
    rows.length !== manifest.runtimeRows
  ) {
    throw new Error('Runtime row count mismatch')
  }

  return {
    rows,
    config,
    metadata,
    manifest,
  }
}
