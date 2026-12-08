import KpiCard from '../components/ui/KpiCard.jsx'
import { formatAverageDelay, formatCount, formatMinutes, formatPercent } from '../utils/formatters.js'

export default function OperationalSummary({ summary }) {
  return (
    <dl className="metrics metrics-airline" aria-label="Ringkasan angka maskapai">
      <KpiCard label="Persentase terlambat" value={formatPercent(summary.delayRate)} description="Dari kedatangan valid" highlight />
      <KpiCard label="Penerbangan terlambat" value={formatCount(summary.delayedFlights)} description="Tiba ≥15 menit setelah jadwal" />
      <KpiCard label="Kedatangan valid" value={formatCount(summary.validArrivals)} description="Dasar perhitungan persentase" />
      <KpiCard label="Total penerbangan" value={formatCount(summary.totalFlights)} description="Semua yang tercatat" />
      <KpiCard label="Total durasi keterlambatan" value={formatMinutes(summary.totalDelayMinutes)} description="Dari penerbangan yang terlambat" />
      <KpiCard label="Rata-rata keterlambatan" value={formatAverageDelay(summary.averageDelay)} description="Per penerbangan yang terlambat" />
    </dl>
  )
}
