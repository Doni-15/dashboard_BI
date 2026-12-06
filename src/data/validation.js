import {
  DIMENSIONS,
  COUNT_MEASURES,
  IMPACT_MEASURES,
  CAUSE_MEASURES,
} from './schema.js'

export const TIME_BLOCKS = Object.freeze([
  '00:00–05:59',
  '06:00–11:59',
  '12:00–17:59',
  '18:00–23:59',
])

const TOLERANCE = 1e-6

function parseNumber(
  value,
  field,
  { nullable = false, integer = false } = {},
) {
  if (value === '' && nullable) {
    return null
  }

  if (
    typeof value !== 'string' ||
    !/^\d+(\.\d+)?([eE][+-]?\d+)?$/.test(value)
  ) {
    throw new Error(`Invalid numeric value: ${field}`)
  }

  const number = Number(value)

  if (!Number.isFinite(number) || number < 0) {
    throw new Error(`Invalid number: ${field}`)
  }

  if (integer && !Number.isSafeInteger(number)) {
    throw new Error(`Expected integer: ${field}`)
  }

  return number
}

function validateMeasures(row) {
  const {
    FlightCount,
    IsValidArrival,
    IsDelayed,
    IsCauseEligible,
    DelayImpactMinutes,
    CauseEligibleImpactMinutes,
  } = row

  if (
    FlightCount === 0 ||
    FlightCount < IsValidArrival ||
    IsValidArrival < IsDelayed ||
    IsDelayed < IsCauseEligible
  ) {
    throw new Error('Invalid flight count hierarchy')
  }

  if (
    (DelayImpactMinutes === null) !==
    (IsValidArrival === 0)
  ) {
    throw new Error('Invalid delay impact availability')
  }

  if (
    IsValidArrival > 0 &&
    IsDelayed === 0 &&
    DelayImpactMinutes !== 0
  ) {
    throw new Error('Unexpected delay impact')
  }

  if (
    IsDelayed > 0 &&
    DelayImpactMinutes < IsDelayed * 15
  ) {
    throw new Error('Invalid total delay minutes')
  }

  const causeValues = CAUSE_MEASURES.map(
    (field) => row[field],
  )

  const causeMinutes = [
    CauseEligibleImpactMinutes,
    ...causeValues,
  ]

  const invalidCauseAvailability = causeMinutes.some(
    (value) =>
      (value === null) !== (IsCauseEligible === 0),
  )

  if (invalidCauseAvailability) {
    throw new Error('Invalid cause data availability')
  }

  if (IsCauseEligible > 0) {
    const totalCauseMinutes = causeValues.reduce(
      (total, value) => total + value,
      0,
    )

    if (
      Math.abs(
        totalCauseMinutes - CauseEligibleImpactMinutes,
      ) > TOLERANCE ||
      CauseEligibleImpactMinutes >
        DelayImpactMinutes + TOLERANCE ||
      CauseEligibleImpactMinutes + TOLERANCE <
        IsCauseEligible * 15
    ) {
      throw new Error('Invalid cause delay minutes')
    }
  }
}

export function normalizeRow(rawRow) {
  const row = { ...rawRow }

  row.DepartureTimeBlockOrder = parseNumber(
    row.DepartureTimeBlockOrder,
    'DepartureTimeBlockOrder',
    { integer: true },
  )

  if (
    TIME_BLOCKS[row.DepartureTimeBlockOrder] !==
    row.DepartureTimeBlock
  ) {
    throw new Error('Invalid departure time block')
  }

  for (const field of COUNT_MEASURES) {
    row[field] = parseNumber(
      row[field],
      field,
      { integer: true },
    )
  }

  for (const field of [
    ...IMPACT_MEASURES,
    ...CAUSE_MEASURES,
  ]) {
    row[field] = parseNumber(
      row[field],
      field,
      { nullable: true },
    )
  }

  validateMeasures(row)

  return row
}

function validateDimensions(row, period) {
  const {FlightDate, Reporting_Airline, Route} = row

  if (!/^\d{4}-\d{2}-\d{2}$/.test(FlightDate)) {
    throw new Error('Invalid flight date format')
  }

  const date = new Date(`${FlightDate}T00:00:00Z`)

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== FlightDate
  ) {
    throw new Error('Invalid flight date')
  }

  if (FlightDate.slice(0, 7) !== period) {
    throw new Error('Flight date outside dataset period')
  }

  if (!/^[A-Z0-9]{2}$/.test(Reporting_Airline)) {
    throw new Error('Invalid airline code')
  }

  if (!/^[A-Z0-9]{3} → [A-Z0-9]{3}$/.test(Route)) {
    throw new Error('Invalid route format')
  }
}

export function validateDataset(rawRows, period) {
  if (!Array.isArray(rawRows) || rawRows.length === 0) {
    throw new Error('Dataset is empty or invalid')
  }

  if (
    typeof period !== 'string' ||
    !/^\d{4}-(0[1-9]|1[0-2])$/.test(period)
  ) {
    throw new Error('Invalid dataset period')
  }

  const seen = new Set()

  return rawRows.map((rawRow, index) => {
    try {
      const row = normalizeRow(rawRow)

      validateDimensions(row, period)

      const key = JSON.stringify(
        DIMENSIONS.map((field) => row[field]),
      )

      if (seen.has(key)) {
        throw new Error('Duplicate grain detected')
      }

      seen.add(key)

      return row
    } catch (error) {
      throw new Error(
        `Data row ${index + 1}: ${error.message}`,
        { cause: error },
      )
    }
  })
}
