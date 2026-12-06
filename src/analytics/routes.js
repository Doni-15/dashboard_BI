import { summarize } from './summarize.js'

function groupByRoute(rows) {
  const groups = new Map()

  for (const row of rows) {
    const route = row.Route

    if (!groups.has(route)) {
      groups.set(route, [])
    }

    groups.get(route).push(row)
  }

  return groups
}

function compareRoutes(a, b) {
  // Compare delay rates without rounding
  const rateDifference =
    b.delayedFlights * a.validArrivals -
    a.delayedFlights * b.validArrivals

  if (rateDifference !== 0) {
    return rateDifference
  }

  // Higher valid arrival count comes first
  const volumeDifference =
    b.validArrivals - a.validArrivals

  if (volumeDifference !== 0) {
    return volumeDifference
  }

  // Deterministic route ordering
  if (a.route < b.route) return -1
  if (a.route > b.route) return 1

  return 0
}

export function analyzeRoutes(rows, config) {
  const groups = groupByRoute(rows)

  const routes = Array.from(
    groups,
    ([route, routeRows]) => ({
      route,
      ...summarize(routeRows),
    }),
  )

  const eligibleRoutes = routes.filter(
    (route) =>
      route.validArrivals >= config.minRoute,
  )

  const ranking = eligibleRoutes
    .sort(compareRoutes)
    .slice(0, config.topN)
    .map((route, index) => ({
      ...route,
      rank: index + 1,
    }))

  return {
    totalRoutes: routes.length,
    eligibleCount: eligibleRoutes.length,
    ranking,
    priorityRoute: ranking[0] ?? null,
  }
}
