import { summarize } from '../analytics/summarize.js'
import { analyzeRoutes } from '../analytics/routes.js'
import { analyzeTimeBlocks } from '../analytics/timeBlocks.js'
import { analyzeCauses } from '../analytics/causes.js'
import { buildInsight } from '../analytics/insight.js'

export function deriveDashboardState(
  rows,
  config,
  selection = {},
) {
  const {
    airline = 'ALL',
    route: requestedRoute = null,
    blockOrder: requestedBlockOrder = null,
  } = selection

  // 1. Apply airline filter
  const airlineRows = airline === 'ALL'
    ? rows
    : rows.filter(
        row => row.Reporting_Airline === airline,
      )

  const summary = summarize(airlineRows)

  // 2. Industry overview
  if (airline === 'ALL') {
    return {
      airline,
      summary,
      selectedRoute: null,
      selectedBlock: null,
      routeAnalysis: null,
      timeAnalysis: null,
      causeAnalysis: null,
      insight: buildInsight({ airline }),
    }
  }

  // 3. AQ-01: Route analysis
  const routeAnalysis = analyzeRoutes(
    airlineRows,
    config,
  )

  const selectedRoute =
    routeAnalysis.ranking.find(
      route => route.route === requestedRoute,
    ) ??
    routeAnalysis.priorityRoute

  // 4. AQ-02: Time analysis
  const routeRows = selectedRoute
    ? airlineRows.filter(
        row => row.Route === selectedRoute.route,
      )
    : []

  const timeAnalysis = selectedRoute
    ? analyzeTimeBlocks(routeRows, config)
    : null

  const selectedBlock =
    timeAnalysis?.blocks.find(
      block =>
        block.blockOrder === requestedBlockOrder &&
        block.eligible,
    ) ??
    timeAnalysis?.priorityBlock ??
    null

  // 5. AQ-03: Cause analysis
  const selectedRows = selectedBlock
    ? routeRows.filter(
        row =>
          row.DepartureTimeBlockOrder ===
          selectedBlock.blockOrder,
      )
    : []

  const causeAnalysis = selectedBlock
    ? analyzeCauses(selectedRows)
    : null

  // 6. Decision support
  const insight = buildInsight({
    airline,
    routeAnalysis,
    timeAnalysis,
    causeAnalysis,
    selectedRoute: selectedRoute?.route ?? null,
    selectedBlockOrder:
      selectedBlock?.blockOrder ?? null,
  })

  return {
    airline,
    summary,
    selectedRoute,
    selectedBlock,
    routeAnalysis,
    timeAnalysis,
    causeAnalysis,
    insight,
  }
}
