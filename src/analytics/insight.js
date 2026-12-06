const INVESTIGATION_GUIDANCE = Object.freeze({
  CarrierDelay:
    'Review airline-controlled operational processes.',

  WeatherDelay:
    'Review weather-related disruption handling and contingency planning.',

  NASDelay:
    'Review air traffic restrictions and airport congestion records.',

  SecurityDelay:
    'Review recorded security-related operational disruptions.',

  LateAircraftDelay:
    'Review aircraft rotations, inbound delays, and turnaround records.',
})

function createInsight(status, message, details = {}) {
  return {
    status,
    message,
    isPriorityRoute: false,
    isPriorityBlock: false,
    dominantCauses: [],
    recommendations: [],
    coverageNote: null,
    ...details,
  }
}

export function buildInsight({
  airline,
  routeAnalysis,
  timeAnalysis,
  causeAnalysis,
  selectedRoute,
  selectedBlockOrder,
}) {
  // Industry overview
  if (airline === 'ALL') {
    return createInsight(
      'overview',
      'Select an airline to explore route, departure time, and delay causes.',
    )
  }

  // AQ-01 availability
  if (!routeAnalysis?.ranking.length) {
    return createInsight(
      'no_eligible_route',
      'No route meets the minimum valid arrival requirement.',
    )
  }

  const route = routeAnalysis.ranking.find(
    item => item.route === selectedRoute,
  )

  if (!route) {
    return createInsight(
      'no_selected_route',
      'Select an eligible route to continue the analysis.',
    )
  }

  const isPriorityRoute =
    route.route === routeAnalysis.priorityRoute?.route

  // AQ-02 availability
  if (!timeAnalysis?.eligibleCount) {
    return createInsight(
      'no_eligible_block',
      'The selected route has no departure time block that meets the minimum valid arrival requirement.',
      { isPriorityRoute },
    )
  }

  const block = timeAnalysis.blocks.find(
    item =>
      item.blockOrder === selectedBlockOrder &&
      item.eligible,
  )

  if (!block) {
    return createInsight(
      'no_selected_block',
      'Select an eligible departure time block.',
      { isPriorityRoute },
    )
  }

  const isPriorityBlock =
    block.blockOrder ===
    timeAnalysis.priorityBlock?.blockOrder

  const selection = {
    isPriorityRoute,
    isPriorityBlock,
  }

  if (block.delayedFlights === 0) {
    return createInsight(
      'no_delays',
      'No delayed arrivals were recorded in the selected time block.',
      selection,
    )
  }

  // AQ-03 availability
  if (!causeAnalysis?.hasCauseData) {
    return createInsight(
      'no_cause_data',
      'Delay cause data is unavailable for the selected time block.',
      selection,
    )
  }

  const dominantCauses =
    causeAnalysis.dominantCauses

  const recommendations = dominantCauses.map(
    cause => ({
      key: cause.key,
      text: INVESTIGATION_GUIDANCE[cause.key],
    }),
  )

  const isPriority =
    isPriorityRoute && isPriorityBlock

  const scope = isPriority
    ? 'The priority route and time block'
    : 'The selected route and time block'

  const coverageNote =
    causeAnalysis.causeCoverage < 100
      ? 'Cause contributions represent eligible records only.'
      : null

  return createInsight(
    isPriority ? 'priority' : 'selected',
    `${scope} should be reviewed using the recorded delay cause contributions.`,
    {
      ...selection,
      dominantCauses,
      recommendations,
      coverageNote,
    },
  )
}
