import { getTimeMetricDisplayLabel } from '../ui/displayLabels.js'

export default function TimeMetricToggle({ metrics = [], value, onChange }) {
  if (!metrics.length) return null

  return (
    <div role="group" aria-label="Metrik waktu keberangkatan" className="metric-toggle">
      {metrics.map(metric => (
        <button key={metric} type="button" aria-pressed={metric === value} onClick={() => onChange?.(metric)} className="metric-toggle-button">
          {getTimeMetricDisplayLabel(metric)}
        </button>
      ))}
    </div>
  )
}
