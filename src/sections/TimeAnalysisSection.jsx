import { useId } from 'react'

import {
  AlertTriangle,
  Clock,
  Info,
} from 'lucide-react'

import {
  formatAverageDelay,
  formatCount,
  formatMinutes,
  formatPercent,
} from '../utils/formatters.js'

// TODO(integrasi): Sambungkan komponen chart, filter, dan UI berikut setelah
// tersedia export valid:
// import TimeBlockChart from '../components/charts/TimeBlockChart.jsx'
// import TimeBlockFilter from '../components/filters/TimeBlockFilter.jsx'
// import TimeMetricToggle from '../components/filters/TimeMetricToggle.jsx'
// import SectionHeader from '../components/ui/SectionHeader.jsx'
// import EmptyState from '../components/ui/EmptyState.jsx'
// import InfoTooltip from '../components/ui/InfoTooltip.jsx'
//
// Contoh wiring TimeMetricToggle:
// <TimeMetricToggle
//   metrics={availableMetrics}
//   value={activeMetric}
//   onChange={onSelectMetric}
// />
//
// Contoh wiring TimeBlockFilter:
// <TimeBlockFilter
//   blocks={blocks}
//   value={selectedBlockOrder}
//   onChange={onSelectBlock}
// />
//
// Contoh wiring TimeBlockChart:
// <TimeBlockChart
//   blocks={blocks}
//   selectedBlock={selectedBlock}
//   priorityBlock={timeAnalysis.priorityBlock}
//   timeMetric={activeMetric}
//   onSelectBlock={onSelectBlock}
// />
//
// Contoh wiring EmptyState saat !timeAnalysis:
// <EmptyState message="Select an eligible route to inspect departure time blocks." />

const DEFAULT_METRICS = Object.freeze(['rate', 'count', 'impact'])

const METRIC_META = Object.freeze({
  rate: {
    label: 'Delay Rate',
    format: block => formatPercent(block.delayRate),
  },
  count: {
    label: 'Delayed Flights',
    format: block => formatCount(block.delayedFlights),
  },
  impact: {
    label: 'Delay Impact',
    format: block => formatMinutes(block.totalDelayMinutes),
  },
})

function getStatusBadge(block, minTimeLabel) {
  switch (block.status) {
    case 'no_schedule':
      return {
        label: 'No schedule',
        className: 'bg-slate-100 text-slate-700',
      }
    case 'no_valid_arrival':
      return {
        label: 'No valid arrivals',
        className: 'bg-slate-100 text-slate-700',
      }
    case 'below_threshold':
      return {
        label: `Below threshold (< ${minTimeLabel})`,
        className: 'bg-amber-50 text-amber-900 border border-amber-200',
      }
    case 'eligible':
      return {
        label: 'Eligible',
        className: 'bg-teal-50 text-teal-900',
      }
    default:
      return {
        label: 'Unavailable',
        className: 'bg-slate-100 text-slate-700',
      }
  }
}

// Memformat nilai metrik aktif tanpa menyamakan blok tanpa data dengan nilai 0% yang valid.
function formatActiveMetricValue(block, metricKey) {
  if (metricKey === 'count') {
    if (block.status === 'no_schedule') {
      return '0 (no schedule)'
    }

    if (block.status === 'no_valid_arrival') {
      return '0 (rate N/A)'
    }

    return formatCount(block.delayedFlights)
  }

  const descriptor = METRIC_META[metricKey] ?? METRIC_META.rate

  return descriptor.format(block)
}

export default function TimeAnalysisSection({
  timeAnalysis,
  selectedBlock,
  config,
  timeMetric,
  timeMetrics,
  onSelectBlock,
  onSelectMetric,
  selectedRoute,
}) {
  const selectId = useId()

  const availableMetrics =
    Array.isArray(timeMetrics) && timeMetrics.length > 0
      ? timeMetrics
      : DEFAULT_METRICS

  const activeMetric = Object.hasOwn(METRIC_META, timeMetric)
    ? timeMetric
    : 'rate'

  const activeMetricMeta = METRIC_META[activeMetric]

  const blocks = timeAnalysis?.blocks ?? []
  const eligibleBlocks = blocks.filter(block => block.eligible)

  // Jangan menggunakan operator || karena blockOrder === 0 merupakan nilai numerik yang valid.
  const priorityBlockOrder =
    typeof timeAnalysis?.priorityBlock?.blockOrder === 'number'
      ? timeAnalysis.priorityBlock.blockOrder
      : null

  const selectedBlockOrder =
    typeof selectedBlock?.blockOrder === 'number'
      ? selectedBlock.blockOrder
      : null

  const minTimeLabel = formatCount(config?.minTime)

  const handleSelectChange = (event) => {
    const rawValue = event.target.value

    if (rawValue === '') {
      return
    }

    const blockOrder = Number(rawValue)

    if (!Number.isInteger(blockOrder)) {
      return
    }

    const isEligible = eligibleBlocks.some(
      block => block.blockOrder === blockOrder,
    )

    if (isEligible) {
      onSelectBlock?.(blockOrder)
    }
  }

  const isSelectedPriority =
    selectedBlockOrder !== null &&
    selectedBlockOrder === priorityBlockOrder

  return (
    <section
      aria-labelledby="time-analysis-heading"
      className="flex min-w-0 flex-col rounded-xl border border-[#DDE5ED] bg-white p-5 sm:p-6"
    >
      {/* Header AQ-02 */}
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Clock
              className="h-4 w-4 shrink-0 text-[#087F83]"
              aria-hidden="true"
            />
            <h2
              id="time-analysis-heading"
              className="text-lg font-semibold text-[#152B43]"
            >
              Departure Time Analysis
            </h2>
          </div>

          <p className="mt-1 text-sm text-[#50657B]">
            {selectedRoute?.route
              ? `${selectedRoute.route} · Scheduled local departure time`
              : 'Scheduled local departure time blocks'}
          </p>
        </div>

        <span className="rounded-md border border-[#DDE5ED] bg-[#F3F6F9] px-2.5 py-1 text-[11px] font-semibold tracking-wide text-[#50657B] uppercase">
          AQ-02
        </span>
      </header>

      {/* Penanganan ketika belum ada rute eligible (mis. G4 pada baseline) */}
      {!timeAnalysis ? (
        <div
          role="status"
          className="mt-5 flex items-start gap-2.5 rounded-lg border border-[#DDE5ED] bg-[#F3F6F9] p-4 text-sm leading-relaxed text-[#50657B]"
        >
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-[#50657B]"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold text-[#152B43]">
              Departure time analysis unavailable
            </p>
            <p className="mt-1">
              Select an eligible route from Route Ranking (AQ-01) to compare
              arrival delay performance across the four scheduled departure time
              blocks.
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-5 flex flex-1 flex-col gap-4">
          {/* Kontrol toggle metrik visual dan pemilihan blok eligible */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* TODO(integrasi): Ganti dengan <TimeMetricToggle /> setelah tersedia. */}
            <div
              role="group"
              aria-label="Departure time display metric"
              className="inline-flex flex-wrap rounded-lg border border-[#DDE5ED] bg-[#F3F6F9] p-1"
            >
              {availableMetrics.map(metric => {
                const label = METRIC_META[metric]?.label ?? metric
                const isActive = metric === activeMetric

                return (
                  <button
                    key={metric}
                    type="button"
                    onClick={() => onSelectMetric?.(metric)}
                    aria-pressed={isActive}
                    className={
                      isActive
                        ? 'min-h-9 rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-[#152B43] shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087F83]'
                        : 'min-h-9 rounded-md px-3 py-1.5 text-xs font-medium text-[#50657B] hover:text-[#152B43] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087F83]'
                    }
                  >
                    {label}
                  </button>
                )
              })}
            </div>

            {/* TODO(integrasi): Ganti dengan <TimeBlockFilter /> setelah tersedia. */}
            {eligibleBlocks.length > 0 && (
              <div className="flex items-center gap-2">
                <label
                  htmlFor={selectId}
                  className="text-xs font-medium text-[#50657B]"
                >
                  Block
                </label>

                <select
                  id={selectId}
                  value={selectedBlockOrder !== null ? String(selectedBlockOrder) : ''}
                  onChange={handleSelectChange}
                  aria-label="Select an eligible departure time block"
                  className="min-h-10 rounded-lg border border-[#DDE5ED] bg-white px-3 py-1.5 text-sm font-medium text-[#152B43] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087F83]"
                >
                  {eligibleBlocks.map(block => {
                    const isPriority = block.blockOrder === priorityBlockOrder
                    const tag = isPriority ? ' (Priority)' : ''

                    return (
                      <option
                        key={block.blockOrder}
                        value={String(block.blockOrder)}
                      >
                        {block.block} — {formatPercent(block.delayRate)}{tag}
                      </option>
                    )
                  })}
                </select>
              </div>
            )}
          </div>

          {/* Pemberitahuan apabila tidak ada blok waktu yang memenuhi threshold */}
          {timeAnalysis.eligibleCount === 0 && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"
            >
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-[#AD650E]"
                aria-hidden="true"
              />
              <p>
                No departure time block on this route meets the minimum threshold
                of {minTimeLabel} valid arrivals. Observed blocks below threshold
                are still shown below, but cannot be selected for cause analysis.
              </p>
            </div>
          )}

          {/* TODO(integrasi): Tempatkan <TimeBlockChart /> di atas tabel aksesibel ini setelah tersedia. */}
          {/* Tabel empat blok waktu dalam urutan kronologis 00:00–23:59 */}
          <div className="overflow-x-auto rounded-lg border border-[#DDE5ED]">
            <table className="w-full border-collapse text-left text-sm">
              <caption className="sr-only">
                Four chronological scheduled local departure time blocks displaying {activeMetricMeta.label}
              </caption>
              <thead className="border-b border-[#DDE5ED] bg-[#F3F6F9] text-xs font-semibold text-[#50657B]">
                <tr>
                  <th scope="col" className="px-3 py-2.5">
                    Departure Block
                  </th>
                  <th scope="col" className="px-3 py-2.5">
                    Status
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-right">
                    {activeMetricMeta.label}
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-right">
                    Valid
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-right">
                    Flights
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DDE5ED] bg-white">
                {blocks.map(block => {
                  const isPriority =
                    block.eligible &&
                    block.blockOrder === priorityBlockOrder
                  const isSelected =
                    block.eligible &&
                    block.blockOrder === selectedBlockOrder
                  const statusBadge = getStatusBadge(block, minTimeLabel)
                  const metricDisplay = formatActiveMetricValue(
                    block,
                    activeMetric,
                  )

                  return (
                    <tr
                      key={block.blockOrder}
                      className={
                        isSelected
                          ? 'bg-teal-50/60'
                          : isPriority
                            ? 'bg-amber-50/40'
                            : !block.eligible
                              ? 'bg-[#F3F6F9]/40 text-[#50657B]'
                              : 'hover:bg-[#F3F6F9]/60'
                      }
                    >
                      <th scope="row" className="px-3 py-2.5 font-medium text-[#152B43]">
                        {block.eligible ? (
                          <button
                            type="button"
                            onClick={() => onSelectBlock?.(block.blockOrder)}
                            aria-pressed={isSelected}
                            className="inline-flex min-h-9 flex-wrap items-center gap-1.5 rounded text-left font-semibold text-[#152B43] hover:text-[#087F83] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087F83]"
                          >
                            <span className="whitespace-nowrap tabular-nums">{block.block}</span>

                            {isPriority && (
                              <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-900">
                                Priority
                              </span>
                            )}

                            {isSelected && (
                              <span className="rounded bg-teal-100 px-1.5 py-0.5 text-[11px] font-semibold text-teal-900">
                                Selected
                              </span>
                            )}
                          </button>
                        ) : (
                          <span className="inline-flex min-h-9 items-center whitespace-nowrap font-medium tabular-nums text-[#50657B]">
                            {block.block}
                          </span>
                        )}
                      </th>

                      <td className="whitespace-nowrap px-3 py-2.5">
                        <span
                          className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${statusBadge.className}`}
                        >
                          {statusBadge.label}
                        </span>
                      </td>

                      <td
                        className={
                          isPriority
                            ? 'whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums text-[#AD650E]'
                            : block.eligible
                              ? 'whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums text-[#152B43]'
                              : 'whitespace-nowrap px-3 py-2.5 text-right tabular-nums text-[#50657B]'
                        }
                      >
                        {metricDisplay}
                      </td>

                      <td className="whitespace-nowrap px-3 py-2.5 text-right tabular-nums text-[#50657B]">
                        {formatCount(block.validArrivals)}
                      </td>

                      <td className="whitespace-nowrap px-3 py-2.5 text-right tabular-nums text-[#50657B]">
                        {formatCount(block.totalFlights)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Ringkasan blok terpilih (selaras dengan footer kartu AQ-02 pada mockup) */}
          {selectedBlock && (
            <div className="mt-auto rounded-lg border border-[#DDE5ED] bg-[#F3F6F9] p-4">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold tracking-wide text-[#50657B] uppercase">
                <span>Selected Block</span>
                <span
                  className={
                    isSelectedPriority
                      ? 'rounded bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900 normal-case'
                      : 'rounded bg-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-800 normal-case'
                  }
                >
                  {isSelectedPriority
                    ? 'Priority by Delay Rate'
                    : 'Manual Selection'}
                </span>
              </div>

              <dl className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="min-w-0">
                  <dt className="text-xs text-[#50657B]">Time Block</dt>
                  <dd className="mt-0.5 font-semibold tabular-nums text-[#152B43]">
                    {selectedBlock.block}
                  </dd>
                </div>

                <div className="min-w-0">
                  <dt className="text-xs text-[#50657B]">Delay Rate</dt>
                  <dd className="mt-0.5 font-semibold tabular-nums text-[#152B43]">
                    {formatPercent(selectedBlock.delayRate)}
                  </dd>
                </div>

                <div className="min-w-0">
                  <dt className="text-xs text-[#50657B]">Delayed / Valid</dt>
                  <dd className="mt-0.5 font-semibold tabular-nums text-[#152B43]">
                    {formatCount(selectedBlock.delayedFlights)} / {formatCount(selectedBlock.validArrivals)}
                  </dd>
                </div>

                <div className="min-w-0">
                  <dt className="text-xs text-[#50657B]">Delay Impact</dt>
                  <dd className="mt-0.5 font-semibold tabular-nums text-[#152B43]">
                    {formatMinutes(selectedBlock.totalDelayMinutes)}
                    <span className="block text-xs font-normal text-[#50657B]">
                      Avg: {formatAverageDelay(selectedBlock.averageDelay)}
                    </span>
                  </dd>
                </div>
              </dl>
            </div>
          )}

          <p className="text-xs text-[#50657B]">
            Minimum {minTimeLabel} valid arrivals required for eligibility. Switching
            display metrics updates the plotted values only; priority remains
            determined by unrounded arrival delay rate. Blocks without schedules
            or valid arrivals show N/A rather than 0%.
          </p>
        </div>
      )}
    </section>
  )
}
