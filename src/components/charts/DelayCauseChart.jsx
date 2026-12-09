import { useMemo } from 'react'

import EChart from './EChart.jsx'
import { chartColors, chartTooltip, horizontalPercentChart } from './chartOptions.js'
import { formatAxisPercent, formatMinutes, formatPercent } from '../../utils/formatters.js'
import { getCauseDisplayLabel } from '../ui/displayLabels.js'

export default function DelayCauseChart({ causes, dominantCauses, wide = false }) {
  const rows = useMemo(() => {
    const dominantKeys = new Set(Array.isArray(dominantCauses) ? dominantCauses.map(cause => cause?.key) : [])
    return (Array.isArray(causes) ? causes : []).map(cause => ({
      ...cause,
      singleLabel: getCauseDisplayLabel(cause, { multiline: false }),
      multiLabel: getCauseDisplayLabel(cause, { multiline: true }),
      fullLabel: getCauseDisplayLabel(cause),
      isDominant: dominantKeys.has(cause.key) &&
        Number.isFinite(cause.contribution) && Number.isFinite(cause.minutes) && cause.minutes > 0,
    }))
  }, [causes, dominantCauses])

  const dominantNames = rows.filter(row => row.isDominant).map(row => row.fullLabel)
  const isTied = dominantNames.length > 1

  const option = useMemo(() => {
    const formatLeft = (useSingle) => (_value, index) => {
      const row = rows[index]
      if (!row) return ''
      const text = useSingle ? row.singleLabel : row.multiLabel
      if (row.isDominant) {
        const badge = isTied ? 'Seri dominan' : 'Dominan'
        return `{dominant|${text}}\n{priority|${badge}}`
      }
      return `{route|${text}}`
    }

    const formatRight = (singleLine) => (_value, index) => {
      const row = rows[index]
      if (!row) return ''
      const pct = formatPercent(row.contribution)
      const mins = formatMinutes(row.minutes)
      const valStyle = row.isDominant ? 'priorityVal' : 'val'
      return singleLine
        ? `{${valStyle}|${pct}}   {minutes|${mins}}`
        : `{${valStyle}|${pct}}\n{minutes|${mins}}`
    }

    const chart = horizontalPercentChart({
      left: wide ? 248 : 166,
      right: wide ? 176 : 92,
      mobileLeft: 138,
      mobileRight: wide ? 86 : 68,
      narrowBreakpoint: wide ? 600 : 460,
      categories: rows.map(row => row.key),
      rightCategories: rows.map(row => row.key),
      xAxisFormatter: formatAxisPercent,
      formatLeftLabel: formatLeft(wide),
      formatRightLabel: formatRight(wide),
      formatMobileLeftLabel: formatLeft(false),
      formatMobileRightLabel: formatRight(false),
    })

    return {
      ...chart,
      tooltip: chartTooltip((index) => {
        const row = rows[index]
        if (!row) return null

        return {
          title: row.fullLabel,
          status: row.isDominant ? (isTied ? 'Penyebab dominan seri' : 'Penyebab dominan') : '',
          rows: [
            ['Kontribusi penyebab', formatPercent(row.contribution)],
            ['Menit tercatat', formatMinutes(row.minutes)],
          ],
        }
      }),
      series: [{
        type: 'bar',
        yAxisIndex: 0,
        name: 'Kontribusi penyebab',
        cursor: 'default',
        emphasis: { disabled: true },
        barMaxWidth: 16,
        showBackground: true,
        backgroundStyle: {
          color: chartColors.track,
          borderRadius: 4,
        },
        data: rows.map(row => ({
          value: Number.isFinite(row.contribution) ? row.contribution : null,
          itemStyle: {
            color: row.isDominant ? chartColors.amber : chartColors.teal,
            borderRadius: [0, 4, 4, 0],
          },
        })),
      }],
    }
  }, [rows, isTied, wide])

  if (!rows.length) return null

  const ariaLabel = [
    'Kontribusi penyebab keterlambatan yang tercatat.',
    dominantNames.length && `Penyebab ${isTied ? 'dominan seri' : 'dominan'}: ${dominantNames.join(', ')}.`,
  ].filter(Boolean).join(' ')

  return (
    <EChart
      role="img"
      aria-label={ariaLabel}
      option={option}
      style={{ height: Math.max(120, rows.length * 46 + 28) }}
    />
  )
}
