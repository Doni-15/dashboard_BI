import { useCallback, useMemo } from 'react'

import EChart from './EChart.jsx'
import { chartColors, chartTooltip, horizontalPercentChart } from './chartOptions.js'
import {
  formatAverageDelay,
  formatAxisPercent,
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

    const chart = horizontalPercentChart({
      left: 114,
      categories: rows.map(row => row.title),
      formatLabel: (title, index) => {
        const { isPriority, isSelected, delayRate } = rows[index]
        const name = isSelected ? `{selected|${title}}` : title
        const status = isPriority && isSelected
          ? '\n{priority|Prioritas} · {selected|Dipilih}'
          : isPriority ? ' · {priority|Prioritas}' : isSelected ? ' · {selected|Dipilih}' : ''

        return `${name}\n{detail|${formatPercent(delayRate)}}${status}`
      },
    })
    chart.xAxis.axisLabel.formatter = formatAxisPercent

    return {
      ...chart,
      tooltip: chartTooltip((index) => {
        const row = rows[index]
        if (!row) return null

        return {
          title: row.title,
          status: [row.isPriority && 'Prioritas', row.isSelected && 'Dipilih'].filter(Boolean).join(' · '),
          rows: [
            ['Persentase terlambat', formatPercent(row.delayRate)],
            ['Kedatangan valid', formatCount(row.validArrivals)],
            ['Penerbangan terlambat', formatCount(row.delayedFlights)],
            ['Total menit keterlambatan', formatMinutes(row.totalDelayMinutes)],
            ['Rata-rata keterlambatan', formatAverageDelay(row.averageDelay)],
          ],
        }
      }),
      series: [{
        type: 'bar',
        name: 'Persentase terlambat',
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
    `Persentase keterlambatan kedatangan untuk ${formatCount(items.length)} rute berperingkat.`,
    priorityName && `Rute prioritas: ${priorityName}.`,
    selectedName && `Rute dipilih: ${selectedName}.`,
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
