import { aggregateBy } from './aggregate.js'

function divide(numerator, denominator) {
  if (
    numerator === null ||
    denominator === null ||
    denominator === 0
  ) {
    return null
  }

  return numerator / denominator
}

function percentage(numerator, denominator) {
  const ratio = divide(numerator, denominator)

  return ratio === null ? null : ratio * 100
}

export function summarize(rows) {
  const totals = aggregateBy(rows, [])[0]

  const totalFlights = totals?.FlightCount ?? 0
  const validArrivals = totals?.IsValidArrival ?? 0
  const delayedFlights = totals?.IsDelayed ?? 0
  const causeEligible = totals?.IsCauseEligible ?? 0
  const totalDelayMinutes = totals?.DelayImpactMinutes ?? null
  const causeEligibleImpactMinutes = totals?.CauseEligibleImpactMinutes ?? null

  const airlineCount = new Set(
    rows.map((row) => row.Reporting_Airline),
  ).size

  return {
    totalFlights,
    validArrivals,
    delayedFlights,
    causeEligible,
    airlineCount,
    totalDelayMinutes,
    causeEligibleImpactMinutes,

    delayRate: percentage(
      delayedFlights,
      validArrivals,
    ),

    averageDelay: divide(
      totalDelayMinutes,
      delayedFlights,
    ),

    causeCoverage: percentage(
      causeEligible,
      delayedFlights,
    ),
  }
}
