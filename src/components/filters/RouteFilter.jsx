import { useId } from 'react'
import { formatPercent } from '../../utils/formatters.js'

export default function RouteFilter({ ranking = [], value, onChange }) {
  const id = useId()
  const selected = ranking.some(item => item.route === value) ? value : ''

  return (
    <div className="filter-field">
      <label htmlFor={id} className="filter-label">Rute yang ditinjau</label>
      <select id={id} className="filter-select" value={selected} disabled={!ranking.length} onChange={event => onChange?.(event.target.value)}>
        {!selected && <option value="" disabled>{ranking.length ? 'Pilih rute berperingkat' : 'Tidak ada rute memenuhi syarat'}</option>}
        {ranking.map(item => (
          <option key={item.route} value={item.route}>
            {item.rank}. {item.route} · {formatPercent(item.delayRate)}{item.rank === 1 ? ' (Prioritas)' : ''}
          </option>
        ))}
      </select>
    </div>
  )
}
