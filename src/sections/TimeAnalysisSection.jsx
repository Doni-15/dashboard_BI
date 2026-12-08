import TimeBlockChart from '../components/charts/TimeBlockChart.jsx'
import TimeBlockFilter from '../components/filters/TimeBlockFilter.jsx'
import TimeMetricToggle from '../components/filters/TimeMetricToggle.jsx'
import DataDetails from '../components/ui/DataDetails.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import SectionHeader from '../components/ui/SectionHeader.jsx'
import { formatCount, formatMinutes, formatPercent } from '../utils/formatters.js'

const BLOCK_STATUS = {
  no_schedule: 'No schedule',
  no_valid_arrival: 'No valid arrivals',
  below_threshold: 'Below minimum volume',
  eligible: 'Eligible',
}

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
        title="Departure time blocks"
        description={selectedRoute ? `${selectedRoute.route} · Scheduled local time at origin` : 'Scheduled local time at origin'}
      />
      {blocks.length > 0 ? (
        <>
          <div className="panel-controls time-controls">
            <TimeBlockFilter blocks={blocks} value={selectedBlock?.blockOrder} onChange={onSelectBlock} />
            <TimeMetricToggle metrics={timeMetrics} value={timeMetric} onChange={onSelectMetric} />
          </div>
          <TimeBlockChart blocks={blocks} selectedBlock={selectedBlock} priorityBlock={priorityBlock} timeMetric={timeMetric} onSelectBlock={onSelectBlock} />
          <p className="panel-note">Priority uses delay rate and requires {formatCount(config.minTime)} valid arrivals per block.</p>
          {!priorityBlock && <EmptyState message="No departure block meets the minimum valid arrival requirement." />}
          <DataDetails
            label="View departure block data"
            columns={['Local time', 'Delay rate', 'Valid arrivals', 'Delayed', 'Delay impact', 'Status']}
            rows={blocks.map(block => [
              block.blockOrder,
              block.block,
              formatPercent(block.delayRate),
              formatCount(block.validArrivals),
              block.status === 'no_schedule' ? 'N/A' : formatCount(block.delayedFlights),
              formatMinutes(block.totalDelayMinutes),
              [BLOCK_STATUS[block.status], block.blockOrder === priorityBlock?.blockOrder && 'Priority', block.blockOrder === selectedBlock?.blockOrder && 'Selected'].filter(Boolean).join(', '),
            ])}
          />
        </>
      ) : <EmptyState message="Select an eligible route to see its departure time blocks." />}
    </section>
  )
}
