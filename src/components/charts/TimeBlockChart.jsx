import { useCallback, useMemo } from 'react'

import EChart from './EChart.jsx'
import { chartColors, chartText, chartTooltip, gridLine } from './chartOptions.js'
import { TIME_BLOCKS } from '../../data/validation.js'
import {
  formatAverageDelay,
  formatCount,
  formatMinutes,
  formatPercent,
} from '../../utils/formatters.js'

const plotInset = { left: 44, right: 8 }
const compactCount = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })

const metrics = {
  rate: { label: 'Delay rate', field: 'delayRate', format: formatPercent },
  count: { label: 'Delayed flights', field: 'delayedFlights', format: formatCount, unit: 'Flights' },
  impact: { label: 'Delay impact', field: 'totalDelayMinutes', format: formatMinutes, unit: 'Minutes' },
}

const statuses = {
  eligible: 'Eligible',
  below_threshold: 'Below threshold',
  no_valid_arrival: 'No valid arrivals',
  no_schedule: 'No schedule',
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
        status: [statuses[item.status] ?? 'Unavailable', item.isPriority && 'Priority (by delay rate)', item.isSelected && 'Selected']
          .filter(Boolean).join(' · '),
        rows: [
          [metric.label, metric.format(item.value)],
          ...(metric !== metrics.rate ? [['Delay rate', formatPercent(item.delayRate)]] : []),
          ...(metric !== metrics.count ? [['Delayed flights', formatCount(getMetricValue(item, metrics.count))]] : []),
          ...(metric !== metrics.impact ? [['Delay impact', formatMinutes(item.totalDelayMinutes)]] : []),
          ['Valid arrivals', formatCount(item.validArrivals)],
          ['Total flights', formatCount(item.totalFlights)],
          ['Average delay', formatAverageDelay(item.averageDelay)],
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
        formatter: metric === metrics.rate ? '{value}%' : value => compactCount.format(value),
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
  const ariaLabel = `${metric.label} across four chronological departure blocks; ${eligibleCount} eligible. Values and statuses follow the chart.`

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
                {Number.isFinite(item.validArrivals) ? `${formatCount(item.validArrivals)} valid` : 'Volume N/A'}
              </div>
              <div>{statuses[item.status] ?? 'Unavailable'}</div>
              {item.isPriority && <div className="font-semibold text-[#a65217]">Priority</div>}
              {item.isSelected && <div className="font-semibold text-[#18242d]">Selected</div>}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
