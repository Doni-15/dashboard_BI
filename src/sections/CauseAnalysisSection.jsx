import DelayCauseChart from '../components/charts/DelayCauseChart.jsx'
import DataDetails from '../components/ui/DataDetails.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import SectionHeader from '../components/ui/SectionHeader.jsx'
import { formatCount, formatMinutes, formatPercent } from '../utils/formatters.js'

function unavailableMessage(causeAnalysis) {
  if (!causeAnalysis) return 'Select an eligible departure block to see its recorded delay causes.'
  if (causeAnalysis.delayedFlights === 0) return 'No delayed arrivals were recorded in this scope.'
  return 'No eligible cause minutes are available for the delayed arrivals in this scope.'
}

export default function CauseAnalysisSection({ causeAnalysis, selectedRoute, selectedBlock, overview = false }) {
  const scope = selectedRoute && selectedBlock ? `${selectedRoute.route} · ${selectedBlock.block} local` : null
  const description = [scope, 'Share of eligible delay minutes by recorded cause.'].filter(Boolean).join(' · ')
  const dominantKeys = new Set(causeAnalysis?.dominantCauses.map(cause => cause.key))

  return (
    <section className="analysis-panel" aria-labelledby="cause-analysis-heading">
      <SectionHeader id="cause-analysis-heading" code={overview ? undefined : 'AQ-03'} title="Recorded delay causes" description={description} />
      {causeAnalysis?.hasCauseData ? (
        <>
          <DelayCauseChart causes={causeAnalysis.causes} dominantCauses={causeAnalysis.dominantCauses} />
          <p className="panel-note">
            {formatMinutes(causeAnalysis.totalCauseMinutes)} eligible · {formatPercent(causeAnalysis.causeCoverage)} coverage
            {' '}({formatCount(causeAnalysis.causeEligible)} of {formatCount(causeAnalysis.delayedFlights)} delayed flights).
          </p>
          {causeAnalysis.causeCoverage < 100 && (
            <p className="panel-note">Shares exclude minutes without eligible cause records. Total delay impact: {formatMinutes(causeAnalysis.totalDelayMinutes)}.</p>
          )}
          <DataDetails
            label="View cause data"
            columns={['Recorded cause', 'Minutes', 'Share', 'Status']}
            rows={causeAnalysis.causes.map(cause => [
              cause.key,
              cause.label,
              formatMinutes(cause.minutes),
              formatPercent(cause.contribution),
              dominantKeys.has(cause.key) ? (dominantKeys.size > 1 ? 'Tied dominant' : 'Dominant') : '—',
            ])}
          />
        </>
      ) : <EmptyState message={unavailableMessage(causeAnalysis)} />}
    </section>
  )
}
