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
import { getBlockStatusLabel, TIME_METRIC_LABELS } from '../../utils/timeLabels.js'

const plotInset = { left: 44, right: 8 }

const metrics = {
  rate: { label: TIME_METRIC_LABELS.rate, field: 'delayRate', format: formatPercent },
  count: { label: TIME_METRIC_LABELS.count, field: 'delayedFlights', format: formatCount, unit: 'Penerbangan' },
  impact: { label: TIME_METRIC_LABELS.impact, field: 'totalDelayMinutes', format: formatMinutes, unit: 'mnt' },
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
        clickable: canSelect && eligible && value > 0,
      }
    })
  }, [blocks, metric, priorityOrder, selectedOrder, canSelect])

  const option = useMemo(() => ({
    textStyle: chartText,
    grid: { ...plotInset, top: 24, bottom: 4, outerBoundsMode: 'none' },
    tooltip: chartTooltip((index) => {
      const item = items[index]
      if (!item) return null

      return {
        title: item.block,
        status: [
          getBlockStatusLabel(item.status),
          item.isPriority && 'Prioritas (% terlambat)',
          item.isSelected && 'Dipilih',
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
      axisLine: gridLine,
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
      nameGap: 5,
      nameTextStyle: { color: chartColors.muted, fontSize: 11 },
      axisLabel: {
        color: chartColors.muted,
        fontSize: 11,
        formatter: metric === metrics.rate ? formatAxisPercent : formatCompactCount,
      },
      splitLine: gridLine,
    },
    series: [{
      name: metric.label,
      type: 'bar',
      barMaxWidth: 42,
      cursor: 'default',
      data: items.map(item => ({
        value: item.value,
        cursor: item.clickable ? 'pointer' : 'default',
        itemStyle: {
          color: item.isPriority ? chartColors.amber : item.eligible ? chartColors.teal : '#a1adb4',
          borderColor: chartColors.ink,
          borderWidth: item.isSelected && item.value > 0 ? 2 : 0,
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
  const ariaLabel = `${metric.label} pada empat blok keberangkatan menurut urutan waktu. ${formatCount(eligibleCount)} blok memenuhi syarat. Nilai dan status tercantum setelah grafik.`

  return (
    <div className="w-full min-w-0">
      <EChart
        role="img"
        aria-label={ariaLabel}
        option={option}
        onClick={handleChartClick}
        className="h-48 sm:h-52"
      />
      {/* Match the plot inset so each wrapping label stays under its bar. */}
      <ul
        className="grid grid-cols-4 pt-1 text-center text-xs leading-4 text-[#50616d]"
        style={{ marginLeft: plotInset.left, marginRight: plotInset.right }}
      >
        {items.map((item) => {
          const [start, end] = item.block.split('–')
          return (
            <li key={item.blockOrder} className="min-w-0 px-0.5 [overflow-wrap:anywhere]">
              <div className="font-medium text-[#18242d] tabular-nums">
                {start}{end && <>–<wbr />{end}</>}
              </div>
              <div className="font-semibold text-[#18242d] tabular-nums">{metric.format(item.value)}</div>
              <div className="tabular-nums">
                {Number.isFinite(item.validArrivals) ? `${formatCount(item.validArrivals)} valid` : 'Volume —'}
              </div>
              <div>{getBlockStatusLabel(item.status, { short: true })}</div>
              {item.isPriority && <div className="font-semibold text-[#a65217]">Prioritas</div>}
              {item.isSelected && <div className="font-semibold text-[#18242d]">Dipilih</div>}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
