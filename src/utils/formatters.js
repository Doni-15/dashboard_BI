export const UNAVAILABLE = '—'
const LOCALE = 'id-ID'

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

const axisPercentFormatter = new Intl.NumberFormat(LOCALE, {
  style: 'percent', maximumFractionDigits: 2,
})
const compactFormatter = new Intl.NumberFormat(LOCALE, {
  notation: 'compact', maximumFractionDigits: 1,
})

export function formatAxisPercent(value) {
  return isAvailable(value) ? axisPercentFormatter.format(value / 100) : UNAVAILABLE
}

export function formatCompactCount(value) {
  return isAvailable(value) ? compactFormatter.format(value) : UNAVAILABLE
}

function isAvailable(value) {
  return (
    typeof value === 'number' &&
    Number.isFinite(value)
  )
}

const monthFormatter = new Intl.DateTimeFormat(LOCALE, {
  month: 'long', year: 'numeric', timeZone: 'UTC',
})

export function formatPeriod(period) {
  if (typeof period !== 'string' || !period.trim()) return UNAVAILABLE
  const value = period.trim()
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(value)
    ? monthFormatter.format(new Date(`${value}-01T00:00:00Z`))
    : value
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
    ? `${minutesFormatter.format(value)} mnt`
    : UNAVAILABLE
}

export function formatAverageDelay(value) {
  return isAvailable(value)
    ? `${decimalFormatter.format(value)} mnt`
    : UNAVAILABLE
}
