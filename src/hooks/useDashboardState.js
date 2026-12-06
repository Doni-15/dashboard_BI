import {
  useState,
  useMemo,
  useCallback,
} from 'react'

import {
  deriveDashboardState,
} from '../utils/dashboardState.js'

const INITIAL_SELECTION = Object.freeze({
  airline: 'ALL',
  route: null,
  blockOrder: null,
})

const TIME_METRICS = Object.freeze([
  'rate',
  'count',
  'impact',
])

export function useDashboardState(data) {
  const [selection, setSelection] = useState(
    INITIAL_SELECTION,
  )

  const [timeMetric, setTimeMetric] = useState('rate')

  // 1. Available airlines
  const airlines = useMemo(() => {
    if (!data) return []

    return Array.from(
      new Set(
        data.rows.map(row => row.Reporting_Airline),
      ),
    ).sort()
  }, [data])

  // 2. Derived analytics
  const dashboard = useMemo(() => {
    if (!data) return null

    return deriveDashboardState(
      data.rows,
      data.config,
      selection,
    )
  }, [data, selection])

  // 3. Airline selection
  const selectAirline = useCallback((airline) => {
    if (
      airline !== 'ALL' &&
      !airlines.includes(airline)
    ) {
      return
    }

    setSelection(previous => {
      if (previous.airline === airline) {
        return previous
      }

      return {
        airline,
        route: null,
        blockOrder: null,
      }
    })
  }, [airlines])

  // 4. Route selection
  const selectRoute = useCallback((route) => {
    const exists = dashboard?.routeAnalysis?.ranking.some(
      item => item.route === route,
    )

    if (!exists) return

    if (dashboard.selectedRoute?.route === route) {
      return
    }

    setSelection(previous => ({
      ...previous,
      route,
      blockOrder: null,
    }))
  }, [dashboard])

  // 5. Departure block selection
  const selectBlock = useCallback((blockOrder) => {
    const exists = dashboard?.timeAnalysis?.blocks.some(
      block =>
        block.blockOrder === blockOrder &&
        block.eligible,
    )

    if (!exists) return

    if (
      dashboard.selectedBlock?.blockOrder === blockOrder
    ) {
      return
    }

    setSelection(previous => ({
      ...previous,
      blockOrder,
    }))
  }, [dashboard])

  // 6. Chart metric selection
  const selectTimeMetric = useCallback((metric) => {
    if (!TIME_METRICS.includes(metric)) return

    setTimeMetric(metric)
  }, [])

  // 7. Reset all user selections
  const reset = useCallback(() => {
    setSelection(INITIAL_SELECTION)
    setTimeMetric('rate')
  }, [])

  return {
    ...dashboard,
    airlines,
    timeMetric,
    timeMetrics: TIME_METRICS,

    selectAirline,
    selectRoute,
    selectBlock,
    selectTimeMetric,
    reset,
  }
}
