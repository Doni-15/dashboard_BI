import { useCallback, useMemo } from 'react'

import EChart from './EChart.jsx'
import { chartColors, chartText, chartTooltip, gridLine } from './chartOptions.js'
import { TIME_BLOCKS } from '../../data/validation.js'
import {
  formatAverageDelay,
  formatAxisPercent,
  formatCompactCount,
  formatCount,
  formatMinutes,
  formatPercent,
} from '../../utils/formatters.js'
import {
  getBlockStatusDisplayLabel,
  TIME_METRIC_DISPLAY_LABELS,
} from '../ui/displayLabels.js'

const plotInset = { left: 48, right: 10 }

const metrics = {
  rate: { label: TIME_METRIC_DISPLAY_LABELS.rate, field: 'delayRate', format: formatPercent },
  count: { label: TIME_METRIC_DISPLAY_LABELS.count, field: 'delayedFlights', format: formatCount, unit: 'Penerbangan' },
  impact: { label: TIME_METRIC_DISPLAY_LABELS.impact, field: 'totalDelayMinutes', format: formatMinutes, unit: 'Menit' },
}

function getMetricValue(block, metric) {
  // The aggregate count for an empty schedule is not an observed zero.
  const value = block[metric.field]
  return block.status !== 'no_schedule' && Number.isFinite(value) ? value : null
}

export default function TimeBlockChart({ blocks, selectedBlock, priorityBlock, timeMetric, onSelectBlock }) {
  const metric = timeMetric === 'count' || timeMetric === 'impact' ? metrics[timeMetric] : metrics.rate
  const priorityOrder = priorityBlock?.blockOrder
  const selectedOrder = selectedBlock?.blockOrder
  const canSelect = typeof onSelectBlock === 'function'

  const items = useMemo(() => {
    if (!Array.isArray(blocks) || !blocks.length) return []

    const byOrder = new Map(blocks.map(block => [block.blockOrder, block]))
    return TIME_BLOCKS.map((label, blockOrder) => {
      const block = byOrder.get(blockOrder) ?? { block: label, blockOrder }
      const eligible = block.eligible === true
      const value = getMetricValue(block, metric)
      return {
        ...block,
        value,
        isPriority: eligible && blockOrder === priorityOrder,
        isSelected: eligible && blockOrder === selectedOrder,
        clickable: canSelect && eligible && value !== null,
      }
    })
  }, [blocks, metric, priorityOrder, selectedOrder, canSelect])

  const hasBelowThreshold = items.some(item => item.status === 'below_threshold')

  const option = useMemo(() => ({
    textStyle: chartText,
    grid: { ...plotInset, top: 30, bottom: 6, outerBoundsMode: 'none' },
    tooltip: chartTooltip((index) => {
      const item = items[index]
      if (!item) return null

      return {
        title: `${item.block} waktu setempat`,
        status: [
          getBlockStatusDisplayLabel(item.status),
          item.isPriority && 'Prioritas (tingkat keterlambatan)',
          item.isSelected && 'Sedang ditinjau',
        ].filter(Boolean).join(' · '),
        rows: [
          [metric.label, metric.format(item.value)],
          ...(metric !== metrics.rate ? [[metrics.rate.label, formatPercent(item.delayRate)]] : []),
          ...(metric !== metrics.count ? [[metrics.count.label, formatCount(getMetricValue(item, metrics.count))]] : []),
          ...(metric !== metrics.impact ? [[metrics.impact.label, formatMinutes(item.totalDelayMinutes)]] : []),
          ['Kedatangan valid', formatCount(item.validArrivals)],
          ['Total penerbangan', formatCount(item.totalFlights)],
          ['Rata-rata keterlambatan', formatAverageDelay(item.averageDelay)],
        ],
      }
    }),
    xAxis: {
      type: 'category',
      data: items.map(item => item.block),
      axisLine: { lineStyle: { color: chartColors.axisLine } },
      axisTick: { show: false },
      axisLabel: { show: false },
    },
    yAxis: {
      type: 'value',
      min: 0,
      splitNumber: 4,
      ...(metric === metrics.rate ? { max: 100, interval: 25 } : {}),
      ...(metric === metrics.count ? { minInterval: 1 } : {}),
      name: metric.unit ?? '',
      nameGap: 10,
      nameTextStyle: { color: chartColors.muted, fontSize: 11.5, align: 'left' },
      axisLabel: {
        color: chartColors.muted,
        fontSize: 12,
        formatter: metric === metrics.rate ? formatAxisPercent : formatCompactCount,
      },
      splitLine: gridLine,
    },
    series: [{
      name: metric.label,
      type: 'bar',
      barMaxWidth: 48,
      cursor: 'default',
      label: {
        show: true,
        position: 'top',
        distance: 6,
        color: chartColors.ink,
        fontSize: 12,
        fontWeight: 600,
        formatter: (params) => {
          const item = items[params.dataIndex]
          if (!item || item.value === null) return ''
          return metric.format(item.value)
        },
      },
      data: items.map(item => ({
        value: item.value,
        cursor: item.clickable ? 'pointer' : 'default',
        itemStyle: {
          color: item.isPriority
            ? chartColors.amber
            : item.eligible
              ? chartColors.teal
              : chartColors.neutral,
          borderRadius: [4, 4, 0, 0],
          ...(item.status === 'below_threshold'
            ? { borderColor: chartColors.neutralStroke, borderWidth: 1.5, borderType: 'dashed' }
            : item.isSelected && item.value !== null
              ? { borderColor: chartColors.navy, borderWidth: 1.5 }
              : {}),
        },
      })),
    }],
  }), [items, metric])

  const handleChartClick = useCallback((params) => {
    if (params?.componentType !== 'series' || !Number.isInteger(params.dataIndex)) return
    const item = items[params.dataIndex]
    if (item?.clickable) onSelectBlock?.(item.blockOrder)
  }, [items, onSelectBlock])

  if (!items.length) return null

  const eligibleCount = items.filter(item => item.eligible).length
  const ariaLabel = `${metric.label} pada empat blok keberangkatan kronologis. ${formatCount(eligibleCount)} blok memenuhi syarat.`

  return (
    <div className="w-full min-w-0">
      <div className="chart-legend" aria-hidden="true">
        <span className="chart-legend-item"><span className="legend-dot" data-tone="amber" /> Prioritas</span>
        <span className="chart-legend-item"><span className="legend-dot" data-tone="teal" /> Memenuhi syarat</span>
        {hasBelowThreshold && (
          <span className="chart-legend-item"><span className="legend-dot" data-tone="below" /> Di bawah batas minimum</span>
        )}
      </div>
      <EChart
        role="img"
        aria-label={ariaLabel}
        option={option}
        onClick={handleChartClick}
        className="h-52 sm:h-56"
      />
      <ul
        className="time-blocks-footer"
        style={{ marginLeft: plotInset.left, marginRight: plotInset.right }}
      >
        {items.map((item) => {
          const [start, end] = item.block.split('–')
          const statusShort = getBlockStatusDisplayLabel(item.status, { short: true })
          return (
            <li
              key={item.blockOrder}
              className="time-block-meta"
              data-priority={item.isPriority || undefined}
              data-selected={item.isSelected || undefined}
            >
              <div className="time-block-range">
                {start}{end && <>–<wbr />{end}</>}
              </div>
              {item.value === null && <div className="time-block-range">{metric.format(item.value)}</div>}
              <div className="time-block-vol">
                {Number.isFinite(item.validArrivals) ? `${formatCount(item.validArrivals)} valid` : 'Volume —'}
              </div>
              <div className="time-block-status">{statusShort}</div>
              {(item.isPriority || item.isSelected) && (
                <div className="time-block-flags">
                  {item.isPriority && <span className="flag-priority">Prioritas</span>}
                  {item.isSelected && <span className="flag-selected">▸ Aktif</span>}
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
