import DelayCauseChart from '../components/charts/DelayCauseChart.jsx'
import DataDetails from '../components/ui/DataDetails.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import SectionHeader from '../components/ui/SectionHeader.jsx'
import { getCauseDisplayLabel } from '../components/ui/displayLabels.js'
import { formatCount, formatMinutes, formatPercent } from '../utils/formatters.js'

function unavailableMessage(causeAnalysis) {
  if (!causeAnalysis) return 'Pilih blok waktu yang memenuhi syarat untuk melihat kontribusi penyebab keterlambatan.'
  if (causeAnalysis.delayedFlights === 0) return 'Tidak ada penerbangan terlambat yang tercatat pada pilihan ini.'
  return 'Tidak ada data penyebab keterlambatan yang memenuhi syarat pada pilihan ini.'
}

export default function CauseAnalysisSection({ causeAnalysis, selectedRoute, selectedBlock, overview = false }) {
  const scope = selectedRoute && selectedBlock ? `${selectedRoute.route} · ${selectedBlock.block} waktu setempat` : null
  const description = [
    scope,
    'Kontribusi dihitung dari total menit keterlambatan yang memiliki catatan penyebab valid.',
  ].filter(Boolean).join(' · ')
  const dominantKeys = new Set(causeAnalysis?.dominantCauses.map(cause => cause.key))

  return (
    <section className="analysis-panel" aria-labelledby="cause-analysis-heading">
      <SectionHeader
        id="cause-analysis-heading"
        code={overview ? undefined : 'AQ-03'}
        title="Kontribusi penyebab keterlambatan"
        description={description}
      />
      {causeAnalysis?.hasCauseData ? (
        <>
          <DelayCauseChart
            causes={causeAnalysis.causes}
            dominantCauses={causeAnalysis.dominantCauses}
            wide={overview}
          />
          <div className="cause-meta">
            <span>
              Cakupan data penyebab: <strong>{formatPercent(causeAnalysis.causeCoverage)}</strong>{' '}
              ({formatCount(causeAnalysis.causeEligible)} dari {formatCount(causeAnalysis.delayedFlights)} penerbangan terlambat)
            </span>
            <span>Total menit tercatat: <strong>{formatMinutes(causeAnalysis.totalCauseMinutes)}</strong></span>
          </div>
          {causeAnalysis.causeCoverage < 100 && (
            <p className="coverage-notice">
              Cakupan data penyebab parsial ({formatPercent(causeAnalysis.causeCoverage)}). Total seluruh durasi keterlambatan, termasuk yang tanpa catatan penyebab valid: <strong>{formatMinutes(causeAnalysis.totalDelayMinutes)}</strong>.
            </p>
          )}
          <DataDetails
            label="Lihat tabel penyebab"
            columns={['Kategori penyebab', 'Menit tercatat', 'Kontribusi', 'Status']}
            rows={causeAnalysis.causes.map(cause => [
              cause.key,
              getCauseDisplayLabel(cause),
              formatMinutes(cause.minutes),
              formatPercent(cause.contribution),
              dominantKeys.has(cause.key)
                ? (dominantKeys.size > 1 ? 'Dominan seri' : 'Dominan')
                : '—',
            ])}
          />
        </>
      ) : (
        <EmptyState message={unavailableMessage(causeAnalysis)} />
      )}
    </section>
  )
}
