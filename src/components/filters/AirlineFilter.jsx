import { useId } from 'react'
import { createAirlineOptions } from '../../utils/airlines.js'

export default function AirlineFilter({ airlines, value, onChange }) {
  const id = useId()

  return (
    <div className="filter-field">
      <label htmlFor={id} className="filter-label">Reporting airline</label>
      <select id={id} className="filter-select" value={value ?? 'ALL'} onChange={event => onChange?.(event.target.value)}>
        {createAirlineOptions(airlines ?? []).map(option => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </div>
  )
}
