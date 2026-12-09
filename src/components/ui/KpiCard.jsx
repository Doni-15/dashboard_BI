import { UNAVAILABLE } from '../../utils/formatters.js'

function splitMinuteUnit(displayValue) {
  if (typeof displayValue !== 'string') return null
  const match = displayValue.match(/^(.+?)\s+(mnt)$/)
  if (!match) return null
  return { number: match[1], unit: match[2] }
}

export default function KpiCard({ label, value, description, highlight = false }) {
  const displayValue = value ?? UNAVAILABLE
  const split = splitMinuteUnit(displayValue)

  return (
    <div className="metric" data-highlight={highlight || undefined}>
      <dt>{label}</dt>
      <dd className="metric-value">
        {split ? (
          <>
            <span className="metric-num">{split.number}</span>
            <abbr title="menit" className="metric-unit">{split.unit}</abbr>
          </>
        ) : (
          <span className="metric-num">{displayValue}</span>
        )}
      </dd>
      {description && <dd className="metric-note">{description}</dd>}
    </div>
  )
}
