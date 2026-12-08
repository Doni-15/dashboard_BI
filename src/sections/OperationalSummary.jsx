import KpiCard from '../components/ui/KpiCard.jsx'
import { formatAverageDelay, formatCount, formatMinutes, formatPercent } from '../utils/formatters.js'

export default function OperationalSummary({ summary }) {
  return (
    <dl className="metrics metrics-airline" aria-label="Airline operational metrics">
      <KpiCard label="Arrival delay rate" value={formatPercent(summary.delayRate)} description="Of valid arrivals" highlight />
      <KpiCard label="Delayed flights" value={formatCount(summary.delayedFlights)} description="Arrived ≥15 min late" />
      <KpiCard label="Valid arrivals" value={formatCount(summary.validArrivals)} description="Delay rate denominator" />
      <KpiCard label="Total flights" value={formatCount(summary.totalFlights)} description="All flight records" />
      <KpiCard label="Delay impact" value={formatMinutes(summary.totalDelayMinutes)} description="Across delayed flights" />
      <KpiCard label="Average delay" value={formatAverageDelay(summary.averageDelay)} description="Per delayed flight" />
    </dl>
  )
}
