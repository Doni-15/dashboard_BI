import { useCallback, useMemo } from 'react'

import EChart from './EChart.jsx'
import { chartColors, chartTooltip, horizontalPercentChart } from './chartOptions.js'
import {
  formatAverageDelay,
  formatCount,
  formatMinutes,
  formatPercent,
} from '../../utils/formatters.js'

export default function RouteRankingChart({ ranking, selectedRoute, priorityRoute, onSelectRoute }) {
  const items = useMemo(() => (Array.isArray(ranking) ? ranking : []), [ranking])
  const priorityName = priorityRoute?.route
  const selectedName = selectedRoute?.route
  const canSelect = typeof onSelectRoute === 'function'

  const option = useMemo(() => {
    const rows = items.map(item => ({
      ...item,
      title: `#${item.rank} ${item.route}`,
      isPriority: item.route === priorityName,
      isSelected: item.route === selectedName,
    }))

    return {
      ...horizontalPercentChart({
        left: 114,
        categories: rows.map(row => row.title),
        formatLabel: (title, index) => {
          const { isPriority, isSelected, delayRate } = rows[index]
          const name = isSelected ? `{selected|${title}}` : title
          const status = isPriority && isSelected
            ? '\n{priority|Priority} · {selected|Selected}'
            : isPriority ? ' · {priority|Priority}' : isSelected ? ' · {selected|Selected}' : ''

          return `${name}\n{detail|${formatPercent(delayRate)}}${status}`
        },
      }),
      tooltip: chartTooltip((index) => {
        const row = rows[index]
        if (!row) return null

        return {
          title: row.title,
          status: [row.isPriority && 'Priority', row.isSelected && 'Selected'].filter(Boolean).join(' · '),
          rows: [
            ['Delay rate', formatPercent(row.delayRate)],
            ['Valid arrivals', formatCount(row.validArrivals)],
            ['Delayed flights', formatCount(row.delayedFlights)],
            ['Delay impact', formatMinutes(row.totalDelayMinutes)],
            ['Average delay', formatAverageDelay(row.averageDelay)],
          ],
        }
      }),
      series: [{
        type: 'bar',
        name: 'Delay rate',
        barMaxWidth: 18,
        cursor: canSelect ? 'pointer' : 'default',
        data: rows.map(row => ({
          value: Number.isFinite(row.delayRate) ? row.delayRate : null,
          itemStyle: {
            color: row.isPriority ? chartColors.amber : chartColors.navy,
            borderColor: chartColors.ink,
            borderWidth: row.isSelected ? 2 : 0,
          },
        })),
      }],
    }
  }, [items, priorityName, selectedName, canSelect])

  const handleChartClick = useCallback((params) => {
    if (params?.componentType !== 'series' || !Number.isInteger(params.dataIndex)) return
    const route = items[params.dataIndex]?.route
    if (route) onSelectRoute?.(route)
  }, [items, onSelectRoute])

  if (!items.length) return null

  const ariaLabel = [
    `Arrival delay rates for ${items.length} ranked routes.`,
    priorityName && `Priority route: ${priorityName}.`,
    selectedName && `Selected route: ${selectedName}.`,
  ].filter(Boolean).join(' ')

  return (
    <EChart
      role="img"
      aria-label={ariaLabel}
      option={option}
      onClick={handleChartClick}
      style={{ height: Math.max(110, items.length * 50 + 28) }}
    />
  )
}
