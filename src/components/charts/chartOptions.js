export const chartColors = {
  ink: '#18242d',
  muted: '#50616d',
  grid: '#dce3e5',
  navy: '#17365d',
  teal: '#16767a',
  amber: '#a65217',
}

export const chartText = { fontFamily: 'Inter, sans-serif' }
export const gridLine = { lineStyle: { color: chartColors.grid } }

const axisText = { color: chartColors.muted, fontSize: 11 }
const { ink, muted, grid } = chartColors

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export function chartTooltip(getDetails) {
  return {
    trigger: 'axis',
    confine: true,
    axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(24, 36, 45, 0.05)' } },
    backgroundColor: '#fff',
    borderColor: grid,
    borderWidth: 1,
    textStyle: { ...chartText, color: ink, fontSize: 12 },
    extraCssText: 'box-shadow:none;white-space:normal;font-variant-numeric:tabular-nums;',
    formatter: (params) => {
      const index = (Array.isArray(params) ? params[0] : params)?.dataIndex
      const details = getDetails(index)
      if (!details) return ''

      const { title, status, rows } = details
      return [
        `<strong>${escapeHtml(title)}</strong>`,
        status ? `<div style="color:${muted};font-size:11px">${escapeHtml(status)}</div>` : '',
        '<div style="margin-top:4px">',
        ...rows.map(([label, value]) => `<div>${escapeHtml(label)}: <strong>${escapeHtml(value)}</strong></div>`),
        '</div>',
      ].join('')
    },
  }
}

export function horizontalPercentChart({ left, categories, formatLabel }) {
  return {
    textStyle: chartText,
    grid: { top: 4, bottom: 24, left, right: 18, outerBoundsMode: 'none' },
    xAxis: {
      type: 'value',
      min: 0,
      max: 100,
      splitLine: gridLine,
      axisLabel: { ...axisText, formatter: '{value}%' },
    },
    yAxis: {
      type: 'category',
      inverse: true,
      data: categories,
      axisLine: gridLine,
      axisTick: { show: false },
      axisLabel: {
        interval: 0,
        align: 'left',
        margin: left - 2,
        color: ink,
        fontSize: 11,
        lineHeight: 15,
        formatter: formatLabel,
        rich: {
          detail: { color: muted },
          priority: { color: chartColors.amber, fontWeight: 600 },
          selected: { color: ink, fontWeight: 700 },
        },
      },
    },
    media: [
      { query: { maxWidth: 340 }, option: { xAxis: { interval: 50 } } },
      { option: { xAxis: { interval: 25 } } },
    ],
  }
}
