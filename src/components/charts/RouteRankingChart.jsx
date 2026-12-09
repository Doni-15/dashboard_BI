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
      rankLabel: String(item.rank).padStart(2, '0'),
      title: `#${item.rank} ${item.route}`,
      isPriority: item.route === priorityName,
      isSelected: item.route === selectedName,
    }))

    const chart = horizontalPercentChart({
      left: 126,
      right: 116,
      mobileLeft: 106,
      mobileRight: 102,
      narrowBreakpoint: 460,
      categories: rows.map(row => row.route),
      rightCategories: rows.map(row => row.route),
      xAxisFormatter: formatAxisPercent,
      formatLeftLabel: (_value, index) => {
        const row = rows[index]
        if (!row) return ''
        if (row.isSelected) {
          return `{selected|▸ ${row.rankLabel} ${row.route}}`
        }
        return `{rank|${row.rankLabel}} {route|${row.route}}`
      },
      formatRightLabel: (_value, index) => {
        const row = rows[index]
        if (!row) return ''
        const pct = formatPercent(row.delayRate)
        if (row.isPriority) {
          return `{priorityVal|${pct}} {priorityTag|Prioritas}`
        }
        if (row.isSelected) {
          return `{selectedVal|${pct}} {selectedTag|Aktif}`
        }
        return `{val|${pct}}`
      },
    })

    return {
      ...chart,
      tooltip: chartTooltip((index) => {
        const row = rows[index]
        if (!row) return null

        return {
          title: row.title,
          status: [row.isPriority && 'Prioritas (tingkat tertinggi)', row.isSelected && 'Sedang ditinjau'].filter(Boolean).join(' · '),
          rows: [
            ['Tingkat keterlambatan', formatPercent(row.delayRate)],
            ['Kedatangan valid', formatCount(row.validArrivals)],
            ['Penerbangan terlambat', formatCount(row.delayedFlights)],
            ['Total durasi keterlambatan', formatMinutes(row.totalDelayMinutes)],
            ['Rata-rata keterlambatan', formatAverageDelay(row.averageDelay)],
          ],
        }
      }),
      series: [{
        type: 'bar',
        yAxisIndex: 0,
        name: 'Tingkat keterlambatan',
        barMaxWidth: 16,
        showBackground: true,
        backgroundStyle: {
          color: chartColors.track,
          borderRadius: 4,
        },
        cursor: canSelect ? 'pointer' : 'default',
        data: rows.map(row => ({
          value: Number.isFinite(row.delayRate) ? row.delayRate : null,
          itemStyle: {
            color: row.isPriority
              ? chartColors.amber
              : row.isSelected
                ? chartColors.navy
                : chartColors.teal,
            borderRadius: [0, 4, 4, 0],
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
    `Tingkat keterlambatan kedatangan untuk ${formatCount(items.length)} rute berperingkat.`,
    priorityName && `Rute prioritas: ${priorityName}.`,
    selectedName && `Rute aktif: ${selectedName}.`,
  ].filter(Boolean).join(' ')

  return (
    <div className="w-full min-w-0">
      <div className="chart-legend" aria-hidden="true">
        <span className="chart-legend-item"><span className="legend-dot" data-tone="amber" /> Prioritas</span>
        <span className="chart-legend-item"><span className="legend-dot" data-tone="teal" /> Rute berperingkat</span>
        <span className="chart-legend-item">▸ Rute aktif (klik batang untuk memilih)</span>
      </div>
      <EChart
        role="img"
        aria-label={ariaLabel}
        option={option}
        onClick={handleChartClick}
        style={{ height: Math.max(108, items.length * 36 + 28) }}
      />
    </div>
  )
}
