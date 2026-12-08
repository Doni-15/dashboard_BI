import { useMemo } from 'react'

import EChart from './EChart.jsx'
import { chartColors, chartTooltip, horizontalPercentChart } from './chartOptions.js'
import { formatMinutes, formatPercent } from '../../utils/formatters.js'

export default function DelayCauseChart({ causes, dominantCauses }) {
  const rows = useMemo(() => {
    const dominantKeys = new Set(Array.isArray(dominantCauses) ? dominantCauses.map(cause => cause?.key) : [])
    return (Array.isArray(causes) ? causes : []).map(cause => ({
      ...cause,
      shortLabel: cause.label.replace(/ Delay$/, ''),
      isDominant: dominantKeys.has(cause.key) &&
        Number.isFinite(cause.contribution) && Number.isFinite(cause.minutes) && cause.minutes > 0,
    }))
  }, [causes, dominantCauses])

  const dominantNames = rows.filter(row => row.isDominant).map(row => row.label)
  const isTied = dominantNames.length > 1

  const option = useMemo(() => ({
    ...horizontalPercentChart({
      left: 112,
      categories: rows.map(row => row.shortLabel),
      formatLabel: (label, index) => {
        const { contribution, isDominant } = rows[index]
        const status = isDominant ? ' · {priority|Dominant}' : ''
        return `${label}\n{detail|${formatPercent(contribution)}}${status}`
      },
    }),
    tooltip: chartTooltip((index) => {
      const row = rows[index]
      if (!row) return null

      return {
        title: row.label,
        status: row.isDominant ? (isTied ? 'Tied dominant' : 'Dominant') : '',
        rows: [
          ['Contribution', formatPercent(row.contribution)],
          ['Recorded minutes', formatMinutes(row.minutes)],
        ],
      }
    }),
    series: [{
      type: 'bar',
      name: 'Cause contribution',
      cursor: 'default',
      emphasis: { disabled: true },
      barMaxWidth: 18,
      data: rows.map(row => ({
        value: Number.isFinite(row.contribution) ? row.contribution : null,
        itemStyle: { color: row.isDominant ? chartColors.amber : chartColors.teal },
      })),
    }],
  }), [rows, isTied])

  if (!rows.length) return null

  const ariaLabel = dominantNames.length
    ? `Recorded delay cause contributions. Dominant ${isTied ? 'causes' : 'cause'}: ${dominantNames.join(', ')}.`
    : 'Recorded delay cause contributions.'

  return (
    <EChart
      role="img"
      aria-label={ariaLabel}
      option={option}
      style={{ height: Math.max(110, rows.length * 42 + 28) }}
    />
  )
}
