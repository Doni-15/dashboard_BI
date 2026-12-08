import KpiCard from '../components/ui/KpiCard.jsx'
import SectionHeader from '../components/ui/SectionHeader.jsx'
import CauseAnalysisSection from './CauseAnalysisSection.jsx'
import { formatCount, formatPercent } from '../utils/formatters.js'

function ArrivalOutcomes({ summary }) {
  const { delayedFlights, totalFlights, validArrivals } = summary
  const outcomes = [
    { label: 'Tepat waktu atau terlambat <15 menit', count: validArrivals - delayedFlights, tone: 'navy' },
    { label: 'Terlambat ≥15 menit', count: delayedFlights, tone: 'amber' },
    { label: 'Tanpa kedatangan valid', count: totalFlights - validArrivals, tone: 'neutral' },
  ]

  return (
    <section className="analysis-panel outcomes-panel" aria-labelledby="outcomes-heading">
      <SectionHeader id="outcomes-heading" title="Status kedatangan" description="Persentase dari seluruh penerbangan, termasuk yang tidak punya catatan kedatangan valid." />
      <dl className="outcome-list">
        {outcomes.map(({ label, count, tone }) => {
          const share = totalFlights > 0 ? count / totalFlights * 100 : null
          return (
            <div className="outcome-row" key={label}>
              <dt>{label}</dt>
              <dd className="outcome-value">{formatPercent(share)}</dd>
              <dd className="outcome-track" aria-hidden="true">
                <span data-tone={tone} style={{ width: `${share ?? 0}%` }} />
              </dd>
              <dd className="outcome-count">{formatCount(count)} penerbangan</dd>
            </div>
          )
        })}
      </dl>
      <p className="panel-note">Penerbangan yang batal, dialihkan, atau tidak punya catatan kedatangan valid tidak ikut dihitung dalam persentase keterlambatan.</p>
    </section>
  )
}

export default function IndustryOverview({ summary, overallCauseAnalysis }) {
  return (
    <>
      <dl className="metrics metrics-industry" aria-label="Ringkasan angka semua maskapai">
        <KpiCard label="Persentase terlambat" value={formatPercent(summary.delayRate)} description={`Dari ${formatCount(summary.validArrivals)} kedatangan valid`} highlight />
        <KpiCard label="Penerbangan terlambat" value={formatCount(summary.delayedFlights)} description="Tiba ≥15 menit setelah jadwal" />
        <KpiCard label="Total penerbangan" value={formatCount(summary.totalFlights)} description="Semua penerbangan yang tercatat" />
        <KpiCard label="Jumlah maskapai" value={formatCount(summary.airlineCount)} description="Maskapai pelapor di AS" />
      </dl>
      <div className="analysis-grid overview-grid">
        <ArrivalOutcomes summary={summary} />
        <CauseAnalysisSection causeAnalysis={overallCauseAnalysis} overview />
      </div>
      <p className="scope-note">Pilih satu maskapai untuk membandingkan rute dan jam keberangkatannya.</p>
    </>
  )
}
