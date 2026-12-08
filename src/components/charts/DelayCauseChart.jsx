import { useMemo } from 'react'

import EChart from './EChart.jsx'
import { chartColors, chartTooltip, horizontalPercentChart } from './chartOptions.js'
import { getCauseLabel } from '../../utils/causeLabels.js'
import { formatAxisPercent, formatMinutes, formatPercent } from '../../utils/formatters.js'

export default function DelayCauseChart({ causes, dominantCauses }) {
  const rows = useMemo(() => {
    const dominantKeys = new Set(Array.isArray(dominantCauses) ? dominantCauses.map(cause => cause?.key) : [])
    return (Array.isArray(causes) ? causes : []).map(cause => ({
      ...cause,
      shortLabel: getCauseLabel(cause, { short: true }),
      fullLabel: getCauseLabel(cause),
      isDominant: dominantKeys.has(cause.key) &&
        Number.isFinite(cause.contribution) && Number.isFinite(cause.minutes) && cause.minutes > 0,
    }))
  }, [causes, dominantCauses])

  const dominantNames = rows.filter(row => row.isDominant).map(row => row.fullLabel)
  const isTied = dominantNames.length > 1

  const option = useMemo(() => {
    const chart = horizontalPercentChart({
      left: 112,
      categories: rows.map(row => row.shortLabel),
      formatLabel: (label, index) => {
        const { contribution, isDominant } = rows[index]
        const status = isDominant ? ' · {priority|Dominan}' : ''
        return `${label}\n{detail|${formatPercent(contribution)}}${status}`
      },
    })
    chart.xAxis.axisLabel.formatter = formatAxisPercent

    return {
      ...chart,
      tooltip: chartTooltip((index) => {
        const row = rows[index]
        if (!row) return null

        return {
          title: row.fullLabel,
          status: row.isDominant ? (isTied ? 'Sama-sama dominan' : 'Dominan') : '',
          rows: [
            ['Kontribusi', formatPercent(row.contribution)],
            ['Menit tercatat', formatMinutes(row.minutes)],
          ],
        }
      }),
      series: [{
        type: 'bar',
        name: 'Kontribusi penyebab',
        cursor: 'default',
        emphasis: { disabled: true },
        barMaxWidth: 18,
        data: rows.map(row => ({
          value: Number.isFinite(row.contribution) ? row.contribution : null,
          itemStyle: { color: row.isDominant ? chartColors.amber : chartColors.teal },
        })),
      }],
    }
  }, [rows, isTied])

  if (!rows.length) return null

  const ariaLabel = [
    'Kontribusi penyebab keterlambatan yang tercatat.',
    dominantNames.length && `Penyebab ${isTied ? 'sama-sama dominan' : 'dominan'}: ${dominantNames.join(', ')}.`,
  ].filter(Boolean).join(' ')

  return (
    <EChart
      role="img"
      aria-label={ariaLabel}
      option={option}
      style={{ height: Math.max(110, rows.length * 42 + 28) }}
    />
  )
}
