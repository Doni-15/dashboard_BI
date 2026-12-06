import { aggregateBy } from './aggregate.js'
import { summarize } from './summarize.js'
import { CAUSE_MEASURES } from '../data/schema.js'

const CAUSE_LABELS = Object.freeze({
  CarrierDelay: 'Carrier Delay',
  WeatherDelay: 'Weather Delay',
  NASDelay: 'NAS Delay',
  SecurityDelay: 'Security Delay',
  LateAircraftDelay: 'Late Aircraft Delay',
})

function calculateContribution(minutes, total) {
  if (
    minutes === null ||
    total === null ||
    total === 0
  ) {
    return null
  }

  return (minutes / total) * 100
}

function compareCauses(a, b) {
  if (a.minutes === null && b.minutes === null) {
    return a.order - b.order
  }

  if (a.minutes === null) return 1
  if (b.minutes === null) return -1

  return b.minutes - a.minutes || a.order - b.order
}

export function analyzeCauses(rows) {
  const totals = aggregateBy(rows, [])[0]
  const summary = summarize(rows)

  const totalCauseMinutes =
    summary.causeEligibleImpactMinutes

  const causes = CAUSE_MEASURES.map((key, order) => {
    const minutes = totals?.[key] ?? null

    return {
      key,
      label: CAUSE_LABELS[key],
      order,
      minutes,
      contribution: calculateContribution(
        minutes,
        totalCauseMinutes,
      ),
    }
  }).sort(compareCauses)

  const hasCauseData =
    summary.causeEligible > 0 &&
    totalCauseMinutes !== null &&
    totalCauseMinutes > 0

  const dominantCauses = hasCauseData
    ? causes.filter(
        cause => cause.minutes === causes[0].minutes,
      )
    : []

  return {
    delayedFlights: summary.delayedFlights,
    causeEligible: summary.causeEligible,
    causeCoverage: summary.causeCoverage,
    totalDelayMinutes: summary.totalDelayMinutes,
    totalCauseMinutes,
    hasCauseData,
    causes,
    dominantCauses,
  }
}
