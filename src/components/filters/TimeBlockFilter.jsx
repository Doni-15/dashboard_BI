import { useId } from 'react'
import { formatPercent } from '../../utils/formatters.js'

const STATUS_LABELS = {
  no_schedule: 'No schedule',
  no_valid_arrival: 'No valid arrivals',
  below_threshold: 'Below minimum volume',
}

export default function TimeBlockFilter({ blocks = [], value, onChange }) {
  const id = useId()
  const hasEligible = blocks.some(block => block.eligible)
  const selected = blocks.some(block => block.eligible && block.blockOrder === value) ? String(value) : ''

  function handleChange(event) {
    const block = blocks.find(item => String(item.blockOrder) === event.target.value)
    if (block?.eligible) onChange?.(block.blockOrder)
  }

  return (
    <div className="filter-field">
      <label htmlFor={id} className="filter-label">Departure block to inspect</label>
      <select id={id} className="filter-select" value={selected} disabled={!hasEligible} onChange={handleChange}>
        {!selected && <option value="" disabled>{hasEligible ? 'Select a departure block' : 'No eligible departure blocks'}</option>}
        {blocks.map(block => (
          <option key={block.blockOrder} value={String(block.blockOrder)} disabled={!block.eligible}>
            {block.block} · {block.eligible ? formatPercent(block.delayRate) : STATUS_LABELS[block.status]}
          </option>
        ))}
      </select>
    </div>
  )
}
