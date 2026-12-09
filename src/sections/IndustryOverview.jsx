import KpiCard from '../components/ui/KpiCard.jsx'
import SectionHeader from '../components/ui/SectionHeader.jsx'
import CauseAnalysisSection from './CauseAnalysisSection.jsx'
import { formatCount, formatPercent } from '../utils/formatters.js'

function ArrivalOutcomes({ summary }) {
  const { delayedFlights, totalFlights, validArrivals, delayRate } = summary
  const notDelayedValid = validArrivals - delayedFlights
  const withoutValidArrival = totalFlights - validArrivals

  const outcomes = [
    {
      label: 'Tepat waktu atau terlambat kurang dari 15 menit',
      count: notDelayedValid,
      tone: 'navy',
    },
    {
      label: 'Terlambat minimal 15 menit',
      count: delayedFlights,
      tone: 'amber',
    },
    {
      label: 'Tanpa kedatangan valid',
      count: withoutValidArrival,
      tone: 'neutral',
    },
  ].map(item => ({
    ...item,
    share: totalFlights > 0 ? (item.count / totalFlights) * 100 : null,
  }))

  return (
    <section className="analysis-panel outcomes-panel" aria-labelledby="outcomes-heading">
      <SectionHeader
        id="outcomes-heading"
        title="Distribusi status penerbangan"
        description={`Komposisi berdasarkan seluruh ${formatCount(totalFlights)} record penerbangan (termasuk penerbangan batal, dialihkan, atau tanpa catatan kedatangan valid).`}
      />
      <div className="status-bar" aria-hidden="true">
        {outcomes.map(({ label, share, tone }) => (
          <span
            key={label}
            className="status-segment"
            data-tone={tone}
            style={{ width: `${share ?? 0}%` }}
          />
        ))}
      </div>
      <dl className="status-legend">
        {outcomes.map(({ label, count, share, tone }) => (
          <div className="status-legend-item" key={label}>
            <span className="status-swatch" data-tone={tone} aria-hidden="true" />
            <div className="status-legend-text">
              <dt>{label}</dt>
              <dd className="status-legend-metrics">
                <span className="status-share">{formatPercent(share)}</span>
                <span className="status-count">{formatCount(count)} penerbangan</span>
              </dd>
            </div>
          </div>
        ))}
      </dl>
      <p className="panel-note">
        <strong>Perbedaan penyebut:</strong> Distribusi di atas menggunakan seluruh {formatCount(totalFlights)} record penerbangan.{' '}
        Tingkat keterlambatan pada KPI ({formatPercent(delayRate)}) dihitung khusus dari {formatCount(validArrivals)} kedatangan valid, tidak termasuk {formatCount(withoutValidArrival)} penerbangan tanpa kedatangan valid.
      </p>
    </section>
  )
}

export default function IndustryOverview({ summary, overallCauseAnalysis }) {
  return (
    <>
      <dl className="metrics metrics-industry" aria-label="Ringkasan angka semua maskapai">
        <KpiCard
          label="Total penerbangan"
          value={formatCount(summary.totalFlights)}
          description="Seluruh record penerbangan"
        />
        <KpiCard
          label="Maskapai pelapor"
          value={formatCount(summary.airlineCount)}
          description="Cakupan domestik AS"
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
      </dl>

      <ArrivalOutcomes summary={summary} />

      <CauseAnalysisSection causeAnalysis={overallCauseAnalysis} overview />

      <p className="scope-note">
        Pilih satu maskapai pada filter di atas untuk menganalisis peringkat rute, pola waktu keberangkatan, dan panduan tindak lanjut operasional.
      </p>
    </>
  )
}
