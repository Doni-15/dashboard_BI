import { UNAVAILABLE } from '../../utils/formatters.js'

export default function KpiCard({ label, value, description, highlight = false }) {
  return (
    <div className="metric" data-highlight={highlight || undefined}>
      <dt>{label}</dt>
      <dd>{value ?? UNAVAILABLE}</dd>
      {description && <dd className="metric-note">{description}</dd>}
    </div>
  )
}
