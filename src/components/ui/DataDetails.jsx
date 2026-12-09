import { ChevronRight } from 'lucide-react'

export default function DataDetails({ label, columns, rows }) {
  return (
    <details className="data-details">
      <summary>
        <ChevronRight size={15} aria-hidden="true" />
        <span>{label}</span>
      </summary>
      <div className="data-scroll" role="region" aria-label={label} tabIndex={0}>
        <table>
          <caption className="sr-only">{label}</caption>
          <thead>
            <tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map(([key, name, ...values]) => (
              <tr key={key}>
                <th scope="row">{name}</th>
                {values.map((value, index) => <td key={columns[index + 1]}>{value}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}
