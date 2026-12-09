import KpiCard from '../components/ui/KpiCard.jsx'
import { formatAverageDelay, formatCount, formatMinutes, formatPercent } from '../utils/formatters.js'

export default function OperationalSummary({ summary }) {
  return (
    <dl className="metrics metrics-airline" aria-label="Ringkasan angka maskapai">
      <KpiCard
        label="Total penerbangan"
        value={formatCount(summary.totalFlights)}
        description="Seluruh record"
      />
      <KpiCard
        label="Kedatangan valid"
        value={formatCount(summary.validArrivals)}
        description="Penyebut tingkat keterlambatan"
      />
      <KpiCard
        label="Penerbangan terlambat"
        value={formatCount(summary.delayedFlights)}
        description="Kedatangan ≥15 menit"
      />
      <KpiCard
        label="Tingkat keterlambatan"
        value={formatPercent(summary.delayRate)}
        description={`Dari ${formatCount(summary.validArrivals)} kedatangan valid`}
        highlight
      />
      <KpiCard
        label="Total durasi keterlambatan"
        value={formatMinutes(summary.totalDelayMinutes)}
        description="Penerbangan terlambat"
      />
      <KpiCard
        label="Rata-rata keterlambatan"
        value={formatAverageDelay(summary.averageDelay)}
        description="Per penerbangan terlambat"
      />
    </dl>
  )
}
