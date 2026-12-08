import TimeBlockChart from '../components/charts/TimeBlockChart.jsx'
import TimeBlockFilter from '../components/filters/TimeBlockFilter.jsx'
import TimeMetricToggle from '../components/filters/TimeMetricToggle.jsx'
import DataDetails from '../components/ui/DataDetails.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import SectionHeader from '../components/ui/SectionHeader.jsx'
import { formatCount, formatMinutes, formatPercent, UNAVAILABLE } from '../utils/formatters.js'
import { getBlockStatusLabel } from '../utils/timeLabels.js'

export default function TimeAnalysisSection({
  timeAnalysis, selectedBlock, selectedRoute, config, timeMetric, timeMetrics, onSelectBlock, onSelectMetric,
}) {
  const blocks = timeAnalysis?.blocks ?? []
  const priorityBlock = timeAnalysis?.priorityBlock

  return (
    <section className="analysis-panel" aria-labelledby="time-analysis-heading">
      <SectionHeader
        id="time-analysis-heading"
        code="AQ-02"
        title="Rentang waktu keberangkatan"
        description={selectedRoute ? `${selectedRoute.route} · Jam keberangkatan terjadwal di bandara asal` : 'Jam keberangkatan terjadwal di bandara asal'}
      />
      {blocks.length > 0 ? (
        <>
          <div className="panel-controls time-controls">
            <TimeBlockFilter blocks={blocks} value={selectedBlock?.blockOrder} onChange={onSelectBlock} />
            <TimeMetricToggle metrics={timeMetrics} value={timeMetric} onChange={onSelectMetric} />
          </div>
          <TimeBlockChart blocks={blocks} selectedBlock={selectedBlock} priorityBlock={priorityBlock} timeMetric={timeMetric} onSelectBlock={onSelectBlock} />
          <p className="panel-note">Rentang prioritas punya persentase terlambat tertinggi di antara rentang dengan minimal {formatCount(config.minTime)} kedatangan valid.</p>
          {!priorityBlock && <EmptyState message="Belum ada rentang waktu yang mencapai jumlah minimum kedatangan valid." />}
          <DataDetails
            label="Lihat tabel waktu keberangkatan"
            columns={['Jam setempat', '% terlambat', 'Kedatangan valid', 'Jumlah terlambat', 'Total menit', 'Status']}
            rows={blocks.map(block => [
              block.blockOrder,
              block.block,
              formatPercent(block.delayRate),
              formatCount(block.validArrivals),
              block.status === 'no_schedule' ? UNAVAILABLE : formatCount(block.delayedFlights),
              formatMinutes(block.totalDelayMinutes),
              [getBlockStatusLabel(block.status), block.blockOrder === priorityBlock?.blockOrder && 'Prioritas', block.blockOrder === selectedBlock?.blockOrder && 'Dipilih'].filter(Boolean).join(', '),
            ])}
          />
        </>
      ) : <EmptyState message="Pilih rute yang memenuhi syarat untuk melihat jam keberangkatannya." />}
    </section>
  )
}
