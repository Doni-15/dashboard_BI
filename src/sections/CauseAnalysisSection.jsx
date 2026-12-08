import DelayCauseChart from '../components/charts/DelayCauseChart.jsx'
import DataDetails from '../components/ui/DataDetails.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import SectionHeader from '../components/ui/SectionHeader.jsx'
import { getCauseLabel } from '../utils/causeLabels.js'
import { formatCount, formatMinutes, formatPercent } from '../utils/formatters.js'

function unavailableMessage(causeAnalysis) {
  if (!causeAnalysis) return 'Pilih rentang waktu yang memenuhi syarat untuk melihat penyebab keterlambatan.'
  if (causeAnalysis.delayedFlights === 0) return 'Tidak ada penerbangan yang tercatat terlambat pada pilihan ini.'
  return 'Tidak ada catatan penyebab yang memenuhi syarat untuk pilihan ini.'
}

export default function CauseAnalysisSection({ causeAnalysis, selectedRoute, selectedBlock, overview = false }) {
  const scope = selectedRoute && selectedBlock ? `${selectedRoute.route} · ${selectedBlock.block} waktu setempat` : null
  const description = [scope, 'Persentase ini dihitung dari total menit keterlambatan yang memiliki catatan penyebab valid, bukan dari jumlah penerbangan.'].filter(Boolean).join(' · ')
  const dominantKeys = new Set(causeAnalysis?.dominantCauses.map(cause => cause.key))

  return (
    <section className="analysis-panel" aria-labelledby="cause-analysis-heading">
      <SectionHeader id="cause-analysis-heading" code={overview ? undefined : 'AQ-03'} title="Penyebab keterlambatan" description={description} />
      {causeAnalysis?.hasCauseData ? (
        <>
          <DelayCauseChart causes={causeAnalysis.causes} dominantCauses={causeAnalysis.dominantCauses} />
          <p className="panel-note">
            Catatan penyebab mencakup {formatCount(causeAnalysis.causeEligible)} dari {formatCount(causeAnalysis.delayedFlights)} penerbangan terlambat ({formatPercent(causeAnalysis.causeCoverage)}), dengan total {formatMinutes(causeAnalysis.totalCauseMinutes)}.
          </p>
          {causeAnalysis.causeCoverage < 100 && (
            <p className="panel-note">Total semua keterlambatan, termasuk yang tidak memiliki catatan penyebab valid: {formatMinutes(causeAnalysis.totalDelayMinutes)}.</p>
          )}
          <DataDetails
            label="Lihat tabel penyebab"
            columns={['Penyebab tercatat', 'Menit', 'Kontribusi', 'Status']}
            rows={causeAnalysis.causes.map(cause => [
              cause.key,
              getCauseLabel(cause),
              formatMinutes(cause.minutes),
              formatPercent(cause.contribution),
              dominantKeys.has(cause.key) ? (dominantKeys.size > 1 ? 'Sama-sama dominan' : 'Dominan') : '—',
            ])}
          />
        </>
      ) : <EmptyState message={unavailableMessage(causeAnalysis)} />}
    </section>
  )
}
