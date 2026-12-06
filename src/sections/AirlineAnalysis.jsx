import { getAirlineName } from '../utils/airlines.js'
import { formatCount } from '../utils/formatters.js'

import OperationalSummary from './OperationalSummary.jsx'
import RouteAnalysisSection from './RouteAnalysisSection.jsx'
import TimeAnalysisSection from './TimeAnalysisSection.jsx'
import CauseAnalysisSection from './CauseAnalysisSection.jsx'
import DecisionSupportSection from './DecisionSupportSection.jsx'

export default function AirlineAnalysis({
  dashboard,
  config,
}) {
  // Analisis mendalam hanya berlaku ketika satu reporting airline dipilih.
  if (!dashboard || !dashboard.airline || dashboard.airline === 'ALL') {
    return null
  }

  const airlineName = getAirlineName(dashboard.airline)
  const showCodeBadge = airlineName !== dashboard.airline
  const eligibleRoutesLabel = formatCount(
    dashboard.routeAnalysis?.eligibleCount,
  )

  return (
    <div className="min-w-0 space-y-6">
      {/* Header konteks maskapai terpilih */}
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wider text-[#50657B] uppercase">
            Airline Analysis
          </p>

          <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
            <h2 className="text-2xl font-bold tracking-tight text-[#152B43]">
              {airlineName}
            </h2>

            {showCodeBadge && (
              <span className="rounded bg-[#F3F6F9] px-2 py-0.5 text-xs font-semibold tracking-wide text-[#50657B]">
                {dashboard.airline}
              </span>
            )}
          </div>

          <p className="mt-1 text-sm text-[#50657B]">
            Arrival delay performance, route ranking, departure time blocks, and recorded delay causes.
          </p>
        </div>

        {dashboard.routeAnalysis && (
          <span className="rounded-md border border-[#DDE5ED] bg-white px-3 py-1 text-xs font-medium tabular-nums text-[#50657B]">
            {eligibleRoutesLabel} eligible routes
          </span>
        )}
      </header>

      {/* FR-02: Ringkasan 6 KPI operasional tingkat maskapai */}
      <OperationalSummary summary={dashboard.summary} />

      {/* Baris analitis 1: AQ-01 (Rute) dan AQ-02 (Blok Waktu) berdampingan pada desktop */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <RouteAnalysisSection
          routeAnalysis={dashboard.routeAnalysis}
          selectedRoute={dashboard.selectedRoute}
          config={config}
          onSelectRoute={dashboard.selectRoute}
        />

        <TimeAnalysisSection
          timeAnalysis={dashboard.timeAnalysis}
          selectedBlock={dashboard.selectedBlock}
          selectedRoute={dashboard.selectedRoute}
          config={config}
          timeMetric={dashboard.timeMetric}
          timeMetrics={dashboard.timeMetrics}
          onSelectBlock={dashboard.selectBlock}
          onSelectMetric={dashboard.selectTimeMetric}
        />
      </div>

      {/* Baris analitis 2: AQ-03 (Penyebab) dan FR-06 (Decision Support) berdampingan pada desktop */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <CauseAnalysisSection
          causeAnalysis={dashboard.causeAnalysis}
          selectedRoute={dashboard.selectedRoute}
          selectedBlock={dashboard.selectedBlock}
        />

        <DecisionSupportSection
          insight={dashboard.insight}
          airline={dashboard.airline}
          selectedRoute={dashboard.selectedRoute}
          selectedBlock={dashboard.selectedBlock}
        />
      </div>
    </div>
  )
}
