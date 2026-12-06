import { useId } from 'react'

import {
  Info,
  Route,
} from 'lucide-react'

import {
  formatAverageDelay,
  formatCount,
  formatMinutes,
  formatPercent,
} from '../utils/formatters.js'

// TODO(integrasi): Sambungkan komponen chart, filter, dan UI berikut setelah
// tersedia export valid:
// import RouteRankingChart from '../components/charts/RouteRankingChart.jsx'
// import RouteFilter from '../components/filters/RouteFilter.jsx'
// import SectionHeader from '../components/ui/SectionHeader.jsx'
// import EmptyState from '../components/ui/EmptyState.jsx'
// import InfoTooltip from '../components/ui/InfoTooltip.jsx'
//
// Contoh wiring RouteFilter:
// <RouteFilter
//   ranking={routeAnalysis.ranking}
//   value={selectedRoute?.route ?? ''}
//   onChange={onSelectRoute}
// />
//
// Contoh wiring RouteRankingChart:
// <RouteRankingChart
//   ranking={routeAnalysis.ranking}
//   selectedRoute={selectedRoute}
//   priorityRoute={routeAnalysis.priorityRoute}
//   onSelectRoute={onSelectRoute}
// />
//
// Contoh wiring EmptyState saat ranking kosong:
// <EmptyState message={emptyMessage} />

export default function RouteAnalysisSection({
  routeAnalysis,
  selectedRoute,
  config,
  onSelectRoute,
}) {
  const selectId = useId()

  const ranking = routeAnalysis?.ranking ?? []
  const priorityRouteName = routeAnalysis?.priorityRoute?.route ?? null
  const selectedRouteName = selectedRoute?.route ?? null

  const minRouteLabel = formatCount(config?.minRoute)
  const topNLabel = formatCount(config?.topN)
  const eligibleCountLabel = formatCount(routeAnalysis?.eligibleCount)
  const totalRoutesLabel = formatCount(routeAnalysis?.totalRoutes)

  const handleSelectChange = (event) => {
    const nextRoute = event.target.value

    if (!nextRoute) {
      return
    }

    onSelectRoute?.(nextRoute)
  }

  const isSelectedPriority =
    selectedRouteName !== null &&
    selectedRouteName === priorityRouteName

  return (
    <section
      aria-labelledby="route-analysis-heading"
      className="flex min-w-0 flex-col rounded-xl border border-[#DDE5ED] bg-white p-5 sm:p-6"
    >
      {/* Header AQ-01 */}
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Route
              className="h-4 w-4 shrink-0 text-[#087F83]"
              aria-hidden="true"
            />
            <h2
              id="route-analysis-heading"
              className="text-lg font-semibold text-[#152B43]"
            >
              Route Ranking
            </h2>
          </div>

          <p className="mt-1 text-sm text-[#50657B]">
            Top {topNLabel} directed routes · Minimum {minRouteLabel} valid arrivals
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md border border-[#DDE5ED] bg-[#F3F6F9] px-2.5 py-1 text-[11px] font-semibold tracking-wide text-[#50657B] uppercase">
            AQ-01
          </span>

          {routeAnalysis && (
            <span className="rounded-md border border-[#DDE5ED] bg-white px-2.5 py-1 text-xs font-medium tabular-nums text-[#50657B]">
              {eligibleCountLabel} eligible of {totalRoutesLabel} routes
            </span>
          )}
        </div>
      </header>

      {/* Penanganan kondisi tidak ada rute eligible */}
      {ranking.length === 0 ? (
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
              No eligible routes under active threshold
            </p>
            <p className="mt-1">
              None of the {totalRoutesLabel} observed directed routes meets the
              minimum requirement of {minRouteLabel} valid arrivals. Airline-level
              KPIs remain valid, and thresholds are not lowered automatically.
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-5 flex flex-1 flex-col gap-4">
          {/* Kontrol pilih rute aksesibel keyboard (cerminan kontrak RouteFilter) */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor={selectId}
              className="text-xs font-medium text-[#50657B]"
            >
              Inspect ranked route
            </label>

            <select
              id={selectId}
              value={selectedRouteName ?? ''}
              onChange={handleSelectChange}
              aria-label="Select a ranked directed route"
              className="min-h-10 max-w-full rounded-lg border border-[#DDE5ED] bg-white px-3 py-1.5 text-sm font-medium text-[#152B43] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087F83]"
            >
              {ranking.map(item => {
                const isPriority = item.route === priorityRouteName
                const tag = isPriority ? ' (Priority)' : ''

                return (
                  <option key={item.route} value={item.route}>
                    #{item.rank} {item.route} — {formatPercent(item.delayRate)}{tag}
                  </option>
                )
              })}
            </select>
          </div>

          {/* TODO(integrasi): Tempatkan <RouteRankingChart /> di atas tabel aksesibel ini setelah tersedia. */}
          {/* Tabel ranking interaktif mempertahankan urutan persis dari Analytics Engine */}
          <div className="overflow-x-auto rounded-lg border border-[#DDE5ED]">
            <table className="w-full border-collapse text-left text-sm">
              <caption className="sr-only">
                Ranked directed routes ordered by unrounded arrival delay rate descending
              </caption>
              <thead className="border-b border-[#DDE5ED] bg-[#F3F6F9] text-xs font-semibold text-[#50657B]">
                <tr>
                  <th scope="col" className="px-3 py-2.5">
                    #
                  </th>
                  <th scope="col" className="px-3 py-2.5">
                    Directed Route
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-right">
                    Delay Rate
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-right">
                    Valid
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-right">
                    Delayed
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-right">
                    Delay Impact
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DDE5ED] bg-white">
                {ranking.map(item => {
                  const isPriority = item.route === priorityRouteName
                  const isSelected = item.route === selectedRouteName

                  return (
                    <tr
                      key={item.route}
                      className={
                        isSelected
                          ? 'bg-teal-50/60'
                          : isPriority
                            ? 'bg-amber-50/40'
                            : 'hover:bg-[#F3F6F9]/60'
                      }
                    >
                      <td className="px-3 py-2.5 font-medium tabular-nums text-[#50657B]">
                        {String(item.rank).padStart(2, '0')}
                      </td>

                      <th scope="row" className="px-3 py-2.5 font-medium text-[#152B43]">
                        <button
                          type="button"
                          onClick={() => onSelectRoute?.(item.route)}
                          aria-pressed={isSelected}
                          className="inline-flex min-h-9 flex-wrap items-center gap-1.5 rounded text-left font-semibold text-[#152B43] hover:text-[#087F83] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087F83]"
                        >
                          <span className="whitespace-nowrap">{item.route}</span>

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
                      </th>

                      <td
                        className={
                          isPriority
                            ? 'whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums text-[#AD650E]'
                            : 'whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums text-[#152B43]'
                        }
                      >
                        {formatPercent(item.delayRate)}
                      </td>

                      <td className="whitespace-nowrap px-3 py-2.5 text-right tabular-nums text-[#50657B]">
                        {formatCount(item.validArrivals)}
                      </td>

                      <td className="whitespace-nowrap px-3 py-2.5 text-right tabular-nums text-[#50657B]">
                        {formatCount(item.delayedFlights)}
                      </td>

                      <td className="whitespace-nowrap px-3 py-2.5 text-right tabular-nums text-[#50657B]">
                        {formatMinutes(item.totalDelayMinutes)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Ringkasan rute terpilih (selaras dengan footer kartu AQ-01 pada mockup) */}
          {selectedRoute && (
            <div className="mt-auto rounded-lg border border-[#DDE5ED] bg-[#F3F6F9] p-4">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold tracking-wide text-[#50657B] uppercase">
                <span>
                  Selected Route · #{selectedRoute.rank}
                </span>
                <span
                  className={
                    isSelectedPriority
                      ? 'rounded bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900 normal-case'
                      : 'rounded bg-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-800 normal-case'
                  }
                >
                  {isSelectedPriority
                    ? 'Highest Delay Rate (Priority)'
                    : 'Manual Selection'}
                </span>
              </div>

              <dl className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="min-w-0">
                  <dt className="text-xs text-[#50657B]">Route</dt>
                  <dd className="mt-0.5 font-semibold text-[#152B43]">
                    {selectedRoute.route}
                  </dd>
                </div>

                <div className="min-w-0">
                  <dt className="text-xs text-[#50657B]">Delayed / Valid</dt>
                  <dd className="mt-0.5 font-semibold tabular-nums text-[#152B43]">
                    {formatCount(selectedRoute.delayedFlights)} / {formatCount(selectedRoute.validArrivals)}
                  </dd>
                </div>

                <div className="min-w-0">
                  <dt className="text-xs text-[#50657B]">Delay Impact</dt>
                  <dd className="mt-0.5 font-semibold tabular-nums text-[#152B43]">
                    {formatMinutes(selectedRoute.totalDelayMinutes)}
                  </dd>
                </div>

                <div className="min-w-0">
                  <dt className="text-xs text-[#50657B]">Average Delay</dt>
                  <dd className="mt-0.5 font-semibold tabular-nums text-[#152B43]">
                    {formatAverageDelay(selectedRoute.averageDelay)}
                  </dd>
                </div>
              </dl>
            </div>
          )}

          <p className="text-xs text-[#50657B]">
            Ranking is ordered by unrounded arrival delay rate, then valid arrivals
            and route name; the highest-rate route does not necessarily have the
            largest total delay minutes.
          </p>
        </div>
      )}
    </section>
  )
}
