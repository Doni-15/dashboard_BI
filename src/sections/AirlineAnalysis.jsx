import OperationalSummary from './OperationalSummary.jsx'
import RouteAnalysisSection from './RouteAnalysisSection.jsx'
import TimeAnalysisSection from './TimeAnalysisSection.jsx'
import CauseAnalysisSection from './CauseAnalysisSection.jsx'
import DecisionSupportSection from './DecisionSupportSection.jsx'

export default function AirlineAnalysis({ dashboard, config }) {
  return (
    <>
      <OperationalSummary summary={dashboard.summary} />
      <div className="analysis-grid">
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
      <div className="analysis-grid">
        <CauseAnalysisSection
          causeAnalysis={dashboard.causeAnalysis}
          selectedRoute={dashboard.selectedRoute}
          selectedBlock={dashboard.selectedBlock}
        />
        <DecisionSupportSection
          insight={dashboard.insight}
          selectedRoute={dashboard.selectedRoute}
          selectedBlock={dashboard.selectedBlock}
          causeAnalysis={dashboard.causeAnalysis}
        />
      </div>
    </>
  )
}
