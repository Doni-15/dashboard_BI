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
        title="Peringkat rute"
        description={`Rute diurutkan dari persentase terlambat tertinggi. Tiap rute harus punya minimal ${formatCount(config.minRoute)} kedatangan valid.`}
      />
      {ranking.length > 0 ? (
        <>
          <div className="panel-controls">
            <RouteFilter ranking={ranking} value={selectedRoute?.route} onChange={onSelectRoute} />
          </div>
          <RouteRankingChart ranking={ranking} selectedRoute={selectedRoute} priorityRoute={priorityRoute} onSelectRoute={onSelectRoute} />
          <p className="panel-note">Menampilkan {formatCount(ranking.length)} dari {formatCount(routeAnalysis.eligibleCount)} rute yang memenuhi syarat.</p>
          <DataDetails
            label="Lihat tabel rute"
            columns={['Rute', '% terlambat', 'Kedatangan valid', 'Jumlah terlambat', 'Total menit', 'Rata-rata terlambat', 'Status']}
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
      ) : <EmptyState message="Belum ada rute maskapai ini yang mencapai jumlah minimum kedatangan valid." />}
    </section>
  )
}
