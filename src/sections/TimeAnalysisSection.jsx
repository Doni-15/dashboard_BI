import TimeBlockChart from '../components/charts/TimeBlockChart.jsx'
import TimeBlockFilter from '../components/filters/TimeBlockFilter.jsx'
import TimeMetricToggle from '../components/filters/TimeMetricToggle.jsx'
import DataDetails from '../components/ui/DataDetails.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import SectionHeader from '../components/ui/SectionHeader.jsx'
import { getBlockStatusDisplayLabel } from '../components/ui/displayLabels.js'
import { formatCount, formatMinutes, formatPercent, UNAVAILABLE } from '../utils/formatters.js'

export default function TimeAnalysisSection({
  timeAnalysis, selectedBlock, selectedRoute, config, timeMetric, timeMetrics, onSelectBlock, onSelectMetric,
}) {
  const blocks = timeAnalysis?.blocks ?? []
  const priorityBlock = timeAnalysis?.priorityBlock
  const isSelectedPriority = Boolean(
    selectedBlock && priorityBlock && selectedBlock.blockOrder === priorityBlock.blockOrder,
  )

  return (
    <section className="analysis-panel" aria-labelledby="time-analysis-heading">
      <SectionHeader
        id="time-analysis-heading"
        code="AQ-02"
        title="Pola waktu keberangkatan"
        description={
          selectedRoute
            ? `${selectedRoute.route} · Jadwal lokal bandara asal · Minimum ${formatCount(config.minTime)} kedatangan valid untuk prioritas.`
            : `Jadwal lokal bandara asal · Minimum ${formatCount(config.minTime)} kedatangan valid untuk prioritas.`
        }
      />
      {blocks.length > 0 ? (
        <>
          <div className="panel-controls time-controls">
            <TimeBlockFilter blocks={blocks} value={selectedBlock?.blockOrder} onChange={onSelectBlock} />
            <TimeMetricToggle metrics={timeMetrics} value={timeMetric} onChange={onSelectMetric} />
          </div>
          <TimeBlockChart
            blocks={blocks}
            selectedBlock={selectedBlock}
            priorityBlock={priorityBlock}
            timeMetric={timeMetric}
            onSelectBlock={onSelectBlock}
          />
          {selectedBlock ? (
            <div className="context-strip">
              <div className="context-strip-title">
                <span className="context-strip-tag" data-tone={isSelectedPriority ? 'amber' : undefined}>
                  {isSelectedPriority ? 'Blok prioritas' : 'Blok dipilih'}
                </span>
                <span>{selectedBlock.block}</span>
              </div>
              <div className="context-strip-metrics">
                <span>Terlambat <strong>{formatCount(selectedBlock.delayedFlights)}/{formatCount(selectedBlock.validArrivals)}</strong> valid</span>
                <span>Tingkat <strong>{formatPercent(selectedBlock.delayRate)}</strong></span>
                <span>Durasi <strong>{formatMinutes(selectedBlock.totalDelayMinutes)}</strong></span>
              </div>
            </div>
          ) : (
            !priorityBlock && (
              <EmptyState message={`Tidak ada blok waktu pada rute ini yang memenuhi batas minimum ${formatCount(config.minTime)} kedatangan valid.`} />
            )
          )}
          <DataDetails
            label="Lihat tabel waktu keberangkatan"
            columns={['Blok waktu', 'Tingkat', 'Valid', 'Terlambat', 'Total durasi', 'Status']}
            rows={blocks.map(block => [
              block.blockOrder,
              block.block,
              formatPercent(block.delayRate),
              formatCount(block.validArrivals),
              block.status === 'no_schedule' ? UNAVAILABLE : formatCount(block.delayedFlights),
              formatMinutes(block.totalDelayMinutes),
              [
                getBlockStatusDisplayLabel(block.status, { short: true }),
                block.blockOrder === priorityBlock?.blockOrder && 'Prioritas',
                block.blockOrder === selectedBlock?.blockOrder && 'Dipilih',
              ].filter(Boolean).join(', '),
            ])}
          />
        </>
      ) : (
        <EmptyState message="Pilih rute yang memenuhi syarat untuk melihat pola waktu keberangkatan." />
      )}
    </section>
  )
}
