import RouteRankingChart from '../components/charts/RouteRankingChart.jsx'
import RouteFilter from '../components/filters/RouteFilter.jsx'
import DataDetails from '../components/ui/DataDetails.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import SectionHeader from '../components/ui/SectionHeader.jsx'
import { formatAverageDelay, formatCount, formatMinutes, formatPercent } from '../utils/formatters.js'

export default function RouteAnalysisSection({ routeAnalysis, selectedRoute, config, onSelectRoute }) {
  const ranking = routeAnalysis?.ranking ?? []
  const priorityRoute = routeAnalysis?.priorityRoute

  return (
    <section className="analysis-panel" aria-labelledby="route-analysis-heading">
      <SectionHeader
        id="route-analysis-heading"
        code="AQ-01"
        title="Route ranking"
        description={`Arrival delay rate by route, with at least ${formatCount(config.minRoute)} valid arrivals per route.`}
      />
      {ranking.length > 0 ? (
        <>
          <div className="panel-controls">
            <RouteFilter ranking={ranking} value={selectedRoute?.route} onChange={onSelectRoute} />
          </div>
          <RouteRankingChart ranking={ranking} selectedRoute={selectedRoute} priorityRoute={priorityRoute} onSelectRoute={onSelectRoute} />
          <p className="panel-note">Showing {formatCount(ranking.length)} of {formatCount(routeAnalysis.eligibleCount)} eligible routes.</p>
          <DataDetails
            label="View route data"
            columns={['Route', 'Delay rate', 'Valid arrivals', 'Delayed', 'Delay impact', 'Average delay', 'Status']}
            rows={ranking.map(item => [
              item.route,
              `${item.rank}. ${item.route}`,
              formatPercent(item.delayRate),
              formatCount(item.validArrivals),
              formatCount(item.delayedFlights),
              formatMinutes(item.totalDelayMinutes),
              formatAverageDelay(item.averageDelay),
              [item.route === priorityRoute?.route && 'Priority', item.route === selectedRoute?.route && 'Selected'].filter(Boolean).join(', ') || '—',
            ])}
          />
        </>
      ) : <EmptyState message="No route meets the minimum valid arrival requirement." />}
    </section>
  )
}
