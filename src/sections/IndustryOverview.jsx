import KpiCard from '../components/ui/KpiCard.jsx'
import SectionHeader from '../components/ui/SectionHeader.jsx'
import CauseAnalysisSection from './CauseAnalysisSection.jsx'
import { formatCount, formatPercent } from '../utils/formatters.js'

function ArrivalOutcomes({ summary }) {
  const { delayedFlights, totalFlights, validArrivals } = summary
  const outcomes = [
    { label: 'On time or <15 min late', count: validArrivals - delayedFlights, tone: 'navy' },
    { label: 'Delayed ≥15 min', count: delayedFlights, tone: 'amber' },
    { label: 'No valid arrival', count: totalFlights - validArrivals, tone: 'neutral' },
  ]

  return (
    <section className="analysis-panel outcomes-panel" aria-labelledby="outcomes-heading">
      <SectionHeader id="outcomes-heading" title="Arrival outcomes" description="Share of all flight records, including flights without a valid arrival." />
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
              <dd className="outcome-count">{formatCount(count)} flights</dd>
            </div>
          )
        })}
      </dl>
      <p className="panel-note">Flights without a valid arrival are excluded from the arrival delay rate.</p>
    </section>
  )
}

export default function IndustryOverview({ summary, overallCauseAnalysis }) {
  return (
    <>
      <dl className="metrics metrics-industry" aria-label="Industry metrics">
        <KpiCard label="Arrival delay rate" value={formatPercent(summary.delayRate)} description={`Of ${formatCount(summary.validArrivals)} valid arrivals`} highlight />
        <KpiCard label="Delayed flights" value={formatCount(summary.delayedFlights)} description="Arrived ≥15 min late" />
        <KpiCard label="Total flights" value={formatCount(summary.totalFlights)} description="All flight records" />
        <KpiCard label="Reporting airlines" value={formatCount(summary.airlineCount)} description="U.S. reporting carriers" />
      </dl>
      <div className="analysis-grid overview-grid">
        <ArrivalOutcomes summary={summary} />
        <CauseAnalysisSection causeAnalysis={overallCauseAnalysis} overview />
      </div>
      <p className="scope-note">Select a reporting airline to compare routes and inspect departure blocks.</p>
    </>
  )
}
