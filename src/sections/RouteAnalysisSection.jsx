import RouteRankingChart from '../components/charts/RouteRankingChart.jsx'
import RouteFilter from '../components/filters/RouteFilter.jsx'
import DataDetails from '../components/ui/DataDetails.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import SectionHeader from '../components/ui/SectionHeader.jsx'
import { formatAverageDelay, formatCount, formatMinutes, formatPercent } from '../utils/formatters.js'

export default function RouteAnalysisSection({ routeAnalysis, selectedRoute, config, onSelectRoute }) {
  const ranking = routeAnalysis?.ranking ?? []
  const priorityRoute = routeAnalysis?.priorityRoute
  const eligibleCount = routeAnalysis?.eligibleCount ?? 0
  const isSelectedPriority = Boolean(selectedRoute && priorityRoute && selectedRoute.route === priorityRoute.route)

  const description = ranking.length > 0
    ? `Menampilkan ${formatCount(ranking.length)} dari ${formatCount(eligibleCount)} rute memenuhi syarat · Minimum ${formatCount(config.minRoute)} kedatangan valid per rute.`
    : `Minimum ${formatCount(config.minRoute)} kedatangan valid per rute.`

  return (
    <section className="analysis-panel" aria-labelledby="route-analysis-heading">
      <SectionHeader
        id="route-analysis-heading"
        code="AQ-01"
        title="Peringkat rute"
        description={description}
      />
      {ranking.length > 0 ? (
        <>
          <div className="panel-controls">
            <RouteFilter ranking={ranking} value={selectedRoute?.route} onChange={onSelectRoute} />
          </div>
          <RouteRankingChart
            ranking={ranking}
            selectedRoute={selectedRoute}
            priorityRoute={priorityRoute}
            onSelectRoute={onSelectRoute}
          />
          {selectedRoute && (
            <div className="context-strip">
              <div className="context-strip-title">
                <span className="context-strip-tag" data-tone={isSelectedPriority ? 'amber' : undefined}>
                  {isSelectedPriority ? 'Rute prioritas' : 'Rute dipilih'}
                </span>
                <span>#{selectedRoute.rank} {selectedRoute.route}</span>
              </div>
              <div className="context-strip-metrics">
                <span>Terlambat <strong>{formatCount(selectedRoute.delayedFlights)}/{formatCount(selectedRoute.validArrivals)}</strong> valid</span>
                <span>Durasi <strong>{formatMinutes(selectedRoute.totalDelayMinutes)}</strong></span>
                <span>Rata-rata <strong>{formatAverageDelay(selectedRoute.averageDelay)}</strong></span>
              </div>
            </div>
          )}
          <DataDetails
            label="Lihat tabel rute"
            columns={['Rute', 'Tingkat', 'Valid', 'Terlambat', 'Total durasi', 'Rata-rata', 'Status']}
            rows={ranking.map(item => [
              item.route,
              `${item.rank}. ${item.route}`,
              formatPercent(item.delayRate),
              formatCount(item.validArrivals),
              formatCount(item.delayedFlights),
              formatMinutes(item.totalDelayMinutes),
              formatAverageDelay(item.averageDelay),
              [item.route === priorityRoute?.route && 'Prioritas', item.route === selectedRoute?.route && 'Dipilih'].filter(Boolean).join(', ') || '—',
            ])}
          />
        </>
      ) : (
        <EmptyState message={`Tidak ada rute pada maskapai ini yang memenuhi batas minimum ${formatCount(config.minRoute)} kedatangan valid.`} />
      )}
    </section>
  )
}
