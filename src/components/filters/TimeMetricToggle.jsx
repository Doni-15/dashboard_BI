const METRIC_LABELS = {
  rate: 'Delay rate',
  count: 'Delayed flights',
  impact: 'Delay impact',
}

export default function TimeMetricToggle({ metrics = [], value, onChange }) {
  if (!metrics.length) return null

  return (
    <div role="group" aria-label="Departure time display metric" className="metric-toggle">
      {metrics.map(metric => (
        <button key={metric} type="button" aria-pressed={metric === value} onClick={() => onChange?.(metric)} className="metric-toggle-button">
          {METRIC_LABELS[metric] ?? metric}
        </button>
      ))}
    </div>
  )
}
