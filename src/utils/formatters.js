const UNAVAILABLE = 'N/A'
const LOCALE = 'en-US'

const integerFormatter = new Intl.NumberFormat(
  LOCALE,
  {
    maximumFractionDigits: 0,
  },
)

const decimalFormatter = new Intl.NumberFormat(
  LOCALE,
  {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  },
)

const minutesFormatter = new Intl.NumberFormat(
  LOCALE,
  {
    maximumFractionDigits: 2,
  },
)

const percentFormatter = new Intl.NumberFormat(
  LOCALE,
  {
    style: 'percent',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  },
)

function isAvailable(value) {
  return (
    typeof value === 'number' &&
    Number.isFinite(value)
  )
}

export function formatCount(value) {
  return isAvailable(value)
    ? integerFormatter.format(value)
    : UNAVAILABLE
}

export function formatDecimal(value) {
  return isAvailable(value)
    ? decimalFormatter.format(value)
    : UNAVAILABLE
}

export function formatPercent(value) {
  return isAvailable(value)
    ? percentFormatter.format(value / 100)
    : UNAVAILABLE
}

export function formatMinutes(value) {
  return isAvailable(value)
    ? `${minutesFormatter.format(value)} min`
    : UNAVAILABLE
}

export function formatAverageDelay(value) {
  return isAvailable(value)
    ? `${decimalFormatter.format(value)} min`
    : UNAVAILABLE
}
