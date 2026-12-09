export const chartColors = {
  navy: '#142D46',
  ink: '#152B43',
  muted: '#50657B',
  grid: '#E8EEF3',
  axisLine: '#DDE5ED',
  track: '#F1F5F9',
  trackSelected: '#E6EFF5',
  trackPriority: '#FDF2E3',
  teal: '#087F83',
  amber: '#AD650E',
  neutral: '#94A3B8',
  neutralStroke: '#64748B',
}

export const chartText = { fontFamily: 'Inter, sans-serif' }
export const gridLine = { lineStyle: { color: chartColors.grid } }

const { ink, muted } = chartColors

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
    axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(20, 45, 70, 0.04)' } },
    backgroundColor: '#FFFFFF',
    borderColor: '#C3D0DC',
    borderWidth: 1,
    padding: [10, 12],
    textStyle: { ...chartText, color: ink, fontSize: 12 },
    extraCssText: 'box-shadow:0 6px 18px rgba(20,45,70,0.10);border-radius:6px;white-space:normal;font-variant-numeric:tabular-nums;max-width:300px;',
    formatter: (params) => {
      const index = (Array.isArray(params) ? params[0] : params)?.dataIndex
      const details = getDetails(index)
      if (!details) return ''

      const { title, status, rows } = details
      return [
        `<div style="font-size:13px;font-weight:700;color:${ink};line-height:1.3">${escapeHtml(title)}</div>`,
        status ? `<div style="color:${muted};font-size:11.5px;margin-top:2px">${escapeHtml(status)}</div>` : '',
        `<div style="margin-top:7px;padding-top:6px;border-top:1px solid ${chartColors.grid};display:grid;gap:3px">`,
        ...rows.map(
          ([label, value]) =>
            `<div style="display:flex;justify-content:space-between;align-items:baseline;gap:16px;font-size:12px;line-height:1.45"><span style="color:${muted}">${escapeHtml(label)}</span><strong style="color:${ink};font-weight:600;text-align:right">${escapeHtml(value)}</strong></div>`,
        ),
        '</div>',
      ].join('')
    },
  }
}

function buildLeftRich(compact) {
  return {
    rank: { color: muted, fontWeight: 500, fontSize: compact ? 10.5 : 12 },
    route: { color: ink, fontWeight: 500, fontSize: compact ? 11 : 12.5 },
    selected: { color: chartColors.navy, fontWeight: 700, fontSize: compact ? 11 : 12.5 },
    dominant: { color: ink, fontWeight: 700, fontSize: compact ? 11 : 12.5 },
    priority: { color: chartColors.amber, fontWeight: 700, fontSize: compact ? 10 : 11 },
    detail: { color: muted, fontSize: compact ? 10.5 : 11.5 },
  }
}

function buildRightRich(compact) {
  return {
    val: { color: ink, fontWeight: 600, fontSize: compact ? 11 : 12.5 },
    priorityVal: { color: chartColors.amber, fontWeight: 700, fontSize: compact ? 11 : 12.5 },
    selectedVal: { color: chartColors.navy, fontWeight: 700, fontSize: compact ? 11 : 12.5 },
    priorityTag: { color: chartColors.amber, fontWeight: 700, fontSize: compact ? 10 : 11 },
    selectedTag: { color: chartColors.navy, fontWeight: 700, fontSize: compact ? 10 : 11 },
    minutes: { color: muted, fontWeight: 500, fontSize: compact ? 10.5 : 11.5 },
  }
}

export function horizontalPercentChart({
  left,
  right,
  mobileLeft,
  mobileRight,
  narrowBreakpoint = 460,
  categories,
  rightCategories,
  formatLeftLabel,
  formatRightLabel,
  formatMobileLeftLabel,
  formatMobileRightLabel,
  xAxisFormatter = '{value}%',
}) {
  const narrowLeft = mobileLeft ?? left
  const narrowRight = mobileRight ?? right

  return {
    textStyle: chartText,
    grid: { top: 6, bottom: 26, left, right, outerBoundsMode: 'none' },
    xAxis: {
      type: 'value',
      min: 0,
      max: 100,
      interval: 25,
      splitLine: gridLine,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        color: muted,
        fontSize: 12,
        margin: 8,
        formatter: xAxisFormatter,
      },
    },
    yAxis: [
      {
        type: 'category',
        inverse: true,
        data: categories,
        axisLine: { lineStyle: { color: chartColors.axisLine } },
        axisTick: { show: false },
        axisLabel: {
          interval: 0,
          align: 'left',
          margin: left - 4,
          color: ink,
          fontSize: 12.5,
          lineHeight: 16,
          formatter: formatLeftLabel,
          rich: buildLeftRich(false),
        },
      },
      {
        type: 'category',
        position: 'right',
        inverse: true,
        data: rightCategories,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          interval: 0,
          align: 'right',
          margin: right - 4,
          color: ink,
          fontSize: 12.5,
          lineHeight: 16,
          formatter: formatRightLabel,
          rich: buildRightRich(false),
        },
      },
    ],
    media: [
      {
        query: { maxWidth: narrowBreakpoint },
        option: {
          grid: { left: narrowLeft, right: narrowRight },
          xAxis: { interval: 50, axisLabel: { fontSize: 11 } },
          yAxis: [
            {
              axisLabel: {
                margin: narrowLeft - 4,
                fontSize: 11,
                lineHeight: 14,
                formatter: formatMobileLeftLabel ?? formatLeftLabel,
                rich: buildLeftRich(true),
              },
            },
            {
              axisLabel: {
                margin: narrowRight - 4,
                fontSize: 11,
                lineHeight: 14,
                formatter: formatMobileRightLabel ?? formatRightLabel,
                rich: buildRightRich(true),
              },
            },
          ],
        },
      },
      {
        option: {
          grid: { left, right },
          xAxis: { interval: 25, axisLabel: { fontSize: 12 } },
          yAxis: [
            {
              axisLabel: {
                margin: left - 4,
                fontSize: 12.5,
                lineHeight: 16,
                formatter: formatLeftLabel,
                rich: buildLeftRich(false),
              },
            },
            {
              axisLabel: {
                margin: right - 4,
                fontSize: 12.5,
                lineHeight: 16,
                formatter: formatRightLabel,
                rich: buildRightRich(false),
              },
            },
          ],
        },
      },
    ],
  }
}
