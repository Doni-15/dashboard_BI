import {
  AlertTriangle,
  BarChart3,
  Compass,
} from 'lucide-react'

import {
  formatCount,
  formatMinutes,
  formatPercent,
} from '../utils/formatters.js'

// TODO(integrasi): Sambungkan komponen UI & grafik berikut setelah tersedia export valid:
// import KpiCard from '../components/ui/KpiCard.jsx'
// import SectionHeader from '../components/ui/SectionHeader.jsx'
// import EmptyState from '../components/ui/EmptyState.jsx'
// import InfoTooltip from '../components/ui/InfoTooltip.jsx'
// import DelayCauseChart from '../components/charts/DelayCauseChart.jsx'
//
// Contoh wiring KpiCard untuk tiap item `industryKpis`:
// <KpiCard
//   key={kpi.id}
//   label={kpi.label}
//   value={kpi.value}
//   description={kpi.description}
// />
//
// Contoh wiring DelayCauseChart pada panel kontribusi penyebab keseluruhan:
// <DelayCauseChart
//   causes={overallCauseAnalysis.causes}
//   dominantCauses={overallCauseAnalysis.dominantCauses}
// />
//
// Contoh wiring EmptyState saat !overallCauseAnalysis?.hasCauseData:
// <EmptyState message={unavailableMessage} />

export default function IndustryOverview({
  summary,
  overallCauseAnalysis,
}) {
  const validArrivalsText = formatCount(summary?.validArrivals)

  const industryKpis = [
    {
      id: 'total-flights',
      label: 'Total Flights',
      value: formatCount(summary?.totalFlights),
      description: 'All reporting airline flight records',
      highlight: false,
    },
    {
      id: 'reporting-airlines',
      label: 'Reporting Airlines',
      value: formatCount(summary?.airlineCount),
      description: 'Distinct U.S. reporting carriers in dataset',
      highlight: false,
    },
    {
      id: 'delayed-flights',
      label: 'Delayed Flights',
      value: formatCount(summary?.delayedFlights),
      description: 'Valid arrivals delayed ≥ 15 min',
      highlight: false,
    },
    {
      id: 'delay-rate',
      label: 'Delay Rate',
      value: formatPercent(summary?.delayRate),
      description: `Denominator: ${validArrivalsText} valid arrivals`,
      highlight: true,
    },
  ]

  const hasCauseData = Boolean(overallCauseAnalysis?.hasCauseData)
  const causes = overallCauseAnalysis?.causes ?? []
  const dominantCauses = hasCauseData
    ? (overallCauseAnalysis?.dominantCauses ?? [])
    : []

  const dominantKeys = new Set(
    dominantCauses.map(cause => cause.key),
  )

  const hasPartialCoverage =
    hasCauseData &&
    typeof overallCauseAnalysis?.causeCoverage === 'number' &&
    overallCauseAnalysis.causeCoverage < 100

  const unavailableMessage = !overallCauseAnalysis
    ? 'Overall delay cause analysis is currently unavailable.'
    : overallCauseAnalysis.delayedFlights === 0
      ? 'No delayed arrivals were recorded in the dataset, so delay cause contributions are not applicable.'
      : 'Recorded delay cause data is unavailable for the delayed flights in the current dataset.'

  return (
    <div className="min-w-0 space-y-6">
      {/* Header mode All Airlines */}
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wider text-[#50657B] uppercase">
            Industry Overview
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#152B43]">
            All Reporting Airlines
          </h2>
          <p className="mt-1 text-sm text-[#50657B]">
            Aggregate domestic arrival delay performance across all reporting carriers.
          </p>
        </div>

        <span className="rounded-md border border-[#DDE5ED] bg-white px-3 py-1 text-xs font-medium tabular-nums text-[#50657B]">
          Valid arrivals denominator: {validArrivalsText}
        </span>
      </header>

      {/* Empat KPI industri sesuai FR-02 mode All Airlines */}
      <section aria-labelledby="industry-kpis-heading" className="min-w-0">
        <h3 id="industry-kpis-heading" className="sr-only">
          Industry Summary Metrics
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {industryKpis.map(kpi => (
            <article
              key={kpi.id}
              className={
                kpi.highlight
                  ? 'min-w-0 rounded-xl border border-[#DDE5ED] border-t-4 border-t-[#AD650E] bg-white p-5'
                  : 'min-w-0 rounded-xl border border-[#DDE5ED] bg-white p-5'
              }
            >
              <p className="text-xs font-medium text-[#50657B]">
                {kpi.label}
              </p>

              <p
                className={
                  kpi.highlight
                    ? 'mt-2 break-words text-3xl font-bold tracking-tight tabular-nums text-[#AD650E]'
                    : 'mt-2 break-words text-3xl font-bold tracking-tight tabular-nums text-[#152B43]'
                }
              >
                {kpi.value}
              </p>

              <p className="mt-1.5 text-xs text-[#50657B]">
                {kpi.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Petunjuk memilih satu maskapai untuk analisis mendalam (tanpa AQ-01/02/03 pada mode ALL) */}
      <section
        aria-label="Airline selection guidance"
        className="flex items-start gap-3 rounded-xl border border-[#DDE5ED] border-l-4 border-l-[#087F83] bg-white p-4 sm:p-5"
      >
        <Compass
          className="mt-0.5 h-5 w-5 shrink-0 text-[#087F83]"
          aria-hidden="true"
        />
        <div className="min-w-0 text-sm leading-relaxed text-[#50657B]">
          <p className="font-semibold text-[#152B43]">
            Select a reporting airline for operational drill-down
          </p>
          <p className="mt-1">
            Route ranking (AQ-01), departure time block analysis (AQ-02),
            block-level cause breakdown (AQ-03), and operational investigation
            guidance become available when a specific carrier is selected from
            the airline filter.
          </p>
        </div>
      </section>

      {/* Kontribusi penyebab keterlambatan keseluruhan dataset (FR-02, menggunakan overallCauseAnalysis) */}
      <section
        aria-labelledby="industry-causes-heading"
        className="min-w-0 rounded-xl border border-[#DDE5ED] bg-white p-5 sm:p-6"
      >
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <BarChart3
                className="h-4 w-4 shrink-0 text-[#087F83]"
                aria-hidden="true"
              />
              <h3
                id="industry-causes-heading"
                className="text-lg font-semibold text-[#152B43]"
              >
                Overall Delay Cause Contributions
              </h3>
            </div>
            <p className="mt-1 text-sm text-[#50657B]">
              Industry-wide share of recorded cause-eligible arrival delay minutes across five BTS categories.
            </p>
          </div>

          <span className="rounded-md border border-[#DDE5ED] bg-[#F3F6F9] px-2.5 py-1 text-[11px] font-semibold tracking-wide text-[#50657B] uppercase">
            Industry Scope
          </span>
        </header>

        {!hasCauseData ? (
          <div
            role="status"
            className="mt-5 rounded-lg border border-[#DDE5ED] bg-[#F3F6F9] p-4 text-sm text-[#50657B]"
          >
            <p className="font-medium text-[#152B43]">
              Cause breakdown unavailable
            </p>
            <p className="mt-1">{unavailableMessage}</p>
            {overallCauseAnalysis && (
              <p className="mt-2 text-xs tabular-nums text-[#50657B]">
                Delayed flights: {formatCount(overallCauseAnalysis.delayedFlights)} ·
                Cause-eligible records: {formatCount(overallCauseAnalysis.causeEligible)} ·
                Cause coverage: {formatPercent(overallCauseAnalysis.causeCoverage)}
              </p>
            )}
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {/* Ringkasan penyebut dan cakupan data penyebab industri */}
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-[#DDE5ED] bg-[#F3F6F9] p-3.5">
                <dt className="text-xs text-[#50657B]">
                  Cause-Eligible Delay Minutes
                </dt>
                <dd className="mt-1 text-lg font-semibold tabular-nums text-[#152B43]">
                  {formatMinutes(overallCauseAnalysis.totalCauseMinutes)}
                </dd>
              </div>

              <div className="rounded-lg border border-[#DDE5ED] bg-[#F3F6F9] p-3.5">
                <dt className="text-xs text-[#50657B]">
                  Cause Coverage
                </dt>
                <dd className="mt-1 text-lg font-semibold tabular-nums text-[#152B43]">
                  {formatPercent(overallCauseAnalysis.causeCoverage)}
                </dd>
                <dd className="mt-0.5 text-xs tabular-nums text-[#50657B]">
                  {formatCount(overallCauseAnalysis.causeEligible)} of{' '}
                  {formatCount(overallCauseAnalysis.delayedFlights)} delayed flights
                </dd>
              </div>

              <div className="rounded-lg border border-[#DDE5ED] bg-[#F3F6F9] p-3.5">
                <dt className="text-xs text-[#50657B]">
                  {dominantCauses.length > 1
                    ? 'Tied Largest Categories'
                    : 'Largest Recorded Category'}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[#AD650E]">
                  {dominantCauses.length > 0
                    ? dominantCauses.map(cause => cause.label).join(', ')
                    : 'N/A'}
                </dd>
                {dominantCauses.length > 0 && (
                  <dd className="mt-0.5 text-xs tabular-nums text-[#50657B]">
                    {formatPercent(dominantCauses[0].contribution)} ({formatMinutes(dominantCauses[0].minutes)})
                  </dd>
                )}
              </div>
            </dl>

            {/* Catatan cakupan parsial bila coverage < 100% */}
            {hasPartialCoverage && (
              <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#AD650E]"
                  aria-hidden="true"
                />
                <p>
                  Cause contributions reflect eligible records only (
                  {formatMinutes(overallCauseAnalysis.totalCauseMinutes)} of{' '}
                  {formatMinutes(overallCauseAnalysis.totalDelayMinutes)} total
                  arrival delay impact).
                </p>
              </div>
            )}

            {/* TODO(integrasi): Tempatkan <DelayCauseChart /> di atas tabel aksesibel ini setelah tersedia. */}
            {/* Tabel data aksesibel mempertahankan urutan kategori dari Analytics Engine */}
            <div className="overflow-x-auto rounded-lg border border-[#DDE5ED]">
              <table className="w-full border-collapse text-left text-sm">
                <caption className="sr-only">
                  Overall industry delay cause contributions sorted by recorded minutes
                </caption>
                <thead className="border-b border-[#DDE5ED] bg-[#F3F6F9] text-xs font-semibold text-[#50657B]">
                  <tr>
                    <th scope="col" className="px-4 py-3">
                      Delay Cause Category
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      Recorded Minutes
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      Contribution Share
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DDE5ED] bg-white">
                  {causes.map(cause => {
                    const isDominant = dominantKeys.has(cause.key)

                    return (
                      <tr
                        key={cause.key}
                        className={isDominant ? 'bg-amber-50/40' : undefined}
                      >
                        <th
                          scope="row"
                          className="px-4 py-3 font-medium text-[#152B43]"
                        >
                          <span className="inline-flex flex-wrap items-center gap-2">
                            <span>{cause.label}</span>
                            {isDominant && (
                              <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">
                                {dominantCauses.length > 1
                                  ? 'Tied Dominant'
                                  : 'Dominant'}
                              </span>
                            )}
                          </span>
                        </th>

                        <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-[#50657B]">
                          {formatMinutes(cause.minutes)}
                        </td>

                        <td
                          className={
                            isDominant
                              ? 'whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums text-[#AD650E]'
                              : 'whitespace-nowrap px-4 py-3 text-right font-medium tabular-nums text-[#152B43]'
                          }
                        >
                          {formatPercent(cause.contribution)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <footer className="border-t border-[#DDE5ED] pt-3 text-xs leading-relaxed text-[#50657B]">
              Contributions represent share of cause-eligible delay minutes across
              all reporting airlines, not percentage of flights or proof of
              causality. Airline-specific investigation recommendations are not
              shown in All Airlines mode.
            </footer>
          </div>
        )}
      </section>
    </div>
  )
}
