import {
  AlertTriangle,
  BarChart3,
  Info,
} from 'lucide-react'

import {
  formatCount,
  formatMinutes,
  formatPercent,
} from '../utils/formatters.js'

// TODO(integrasi): Sambungkan komponen chart dan UI berikut setelah tersedia export valid:
// import DelayCauseChart from '../components/charts/DelayCauseChart.jsx'
// import SectionHeader from '../components/ui/SectionHeader.jsx'
// import EmptyState from '../components/ui/EmptyState.jsx'
// import InfoTooltip from '../components/ui/InfoTooltip.jsx'
//
// Contoh wiring DelayCauseChart saat causeAnalysis.hasCauseData bernilai true:
// <DelayCauseChart
//   causes={causeAnalysis.causes}
//   dominantCauses={causeAnalysis.dominantCauses}
// />
//
// Contoh wiring EmptyState saat !causeAnalysis atau !causeAnalysis.hasCauseData:
// <EmptyState message={emptyMessage} />

export default function CauseAnalysisSection({
  causeAnalysis,
  selectedRoute,
  selectedBlock,
}) {
  const scopeParts = [
    selectedRoute?.route,
    selectedBlock?.block,
  ].filter(Boolean)

  const subtitle = scopeParts.length > 0
    ? scopeParts.join(' · ')
    : 'Recorded delay cause contributions for the active departure block'

  const hasCauseData = Boolean(causeAnalysis?.hasCauseData)
  const causes = causeAnalysis?.causes ?? []
  const dominantCauses = hasCauseData
    ? (causeAnalysis?.dominantCauses ?? [])
    : []

  const dominantKeys = new Set(
    dominantCauses.map(cause => cause.key),
  )

  const hasPartialCoverage =
    hasCauseData &&
    typeof causeAnalysis?.causeCoverage === 'number' &&
    causeAnalysis.causeCoverage < 100

  const unavailableMessage = !causeAnalysis
    ? 'Select an eligible route and departure time block to inspect recorded delay cause contributions.'
    : causeAnalysis.delayedFlights === 0
      ? 'No delayed arrivals were recorded in the selected departure time block, so delay cause contributions are not applicable.'
      : 'Recorded delay cause data is unavailable for the delayed flights in the selected departure time block.'

  return (
    <section
      aria-labelledby="cause-analysis-heading"
      className="flex min-w-0 flex-col rounded-xl border border-[#DDE5ED] bg-white p-5 sm:p-6"
    >
      {/* Header AQ-03 */}
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <BarChart3
              className="h-4 w-4 shrink-0 text-[#087F83]"
              aria-hidden="true"
            />
            <h2
              id="cause-analysis-heading"
              className="text-lg font-semibold text-[#152B43]"
            >
              Delay Cause Analysis
            </h2>
          </div>

          <p className="mt-1 text-sm text-[#50657B]">
            {subtitle}
          </p>
        </div>

        <span className="rounded-md border border-[#DDE5ED] bg-[#F3F6F9] px-2.5 py-1 text-[11px] font-semibold tracking-wide text-[#50657B] uppercase">
          AQ-03
        </span>
      </header>

      {/* Penanganan kondisi tidak ada blok eligible atau hasCauseData === false */}
      {!hasCauseData ? (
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
              Delay cause breakdown unavailable
            </p>
            <p className="mt-1">{unavailableMessage}</p>

            {causeAnalysis && (
              <p className="mt-2 text-xs tabular-nums text-[#50657B]">
                Delayed flights: {formatCount(causeAnalysis.delayedFlights)} ·
                Cause-eligible records: {formatCount(causeAnalysis.causeEligible)} ·
                Cause coverage: {formatPercent(causeAnalysis.causeCoverage)}
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-5 flex flex-1 flex-col gap-4">
          {/* Ringkasan kategori dominan dan total menit penyebab eligible */}
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-[#DDE5ED] bg-[#F3F6F9] p-3">
              <dt className="text-xs text-[#50657B]">
                {dominantCauses.length > 1
                  ? 'Tied Dominant Causes'
                  : 'Dominant Cause'}
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[#AD650E]">
                {dominantCauses.map(cause => cause.label).join(', ')}
              </dd>
              <dd className="mt-0.5 text-xs tabular-nums text-[#50657B]">
                {formatPercent(dominantCauses[0]?.contribution)} ·{' '}
                {formatMinutes(dominantCauses[0]?.minutes)}
              </dd>
            </div>

            <div className="rounded-lg border border-[#DDE5ED] bg-[#F3F6F9] p-3">
              <dt className="text-xs text-[#50657B]">
                Cause-Eligible Delay
              </dt>
              <dd className="mt-1 text-base font-semibold tabular-nums text-[#152B43]">
                {formatMinutes(causeAnalysis.totalCauseMinutes)}
              </dd>
              <dd className="mt-0.5 text-xs text-[#50657B]">
                Contribution denominator
              </dd>
            </div>

            <div className="rounded-lg border border-[#DDE5ED] bg-[#F3F6F9] p-3">
              <dt className="text-xs text-[#50657B]">
                Cause Coverage
              </dt>
              <dd className="mt-1 text-base font-semibold tabular-nums text-[#152B43]">
                {formatPercent(causeAnalysis.causeCoverage)}
              </dd>
              <dd className="mt-0.5 text-xs tabular-nums text-[#50657B]">
                {formatCount(causeAnalysis.causeEligible)} of{' '}
                {formatCount(causeAnalysis.delayedFlights)} delayed
              </dd>
            </div>
          </dl>

          {/* Catatan cakupan parsial apabila causeCoverage < 100% */}
          {hasPartialCoverage && (
            <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-[#AD650E]"
                aria-hidden="true"
              />
              <p>
                Partial cause coverage: contributions are calculated over{' '}
                {formatMinutes(causeAnalysis.totalCauseMinutes)} from eligible
                records only (total block arrival delay impact:{' '}
                {formatMinutes(causeAnalysis.totalDelayMinutes)}).
              </p>
            </div>
          )}

          {/* TODO(integrasi): Tempatkan <DelayCauseChart /> di atas tabel aksesibel ini setelah tersedia. */}
          {/* Tabel lima kategori penyebab mempertahankan urutan dari Analytics Engine */}
          <div className="overflow-x-auto rounded-lg border border-[#DDE5ED]">
            <table className="w-full border-collapse text-left text-sm">
              <caption className="sr-only">
                Recorded delay cause contributions ordered by minutes descending
              </caption>
              <thead className="border-b border-[#DDE5ED] bg-[#F3F6F9] text-xs font-semibold text-[#50657B]">
                <tr>
                  <th scope="col" className="px-4 py-2.5">
                    Delay Cause Category
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-right">
                    Recorded Minutes
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-right">
                    Contribution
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
                        className="px-4 py-2.5 font-medium text-[#152B43]"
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

                      <td className="whitespace-nowrap px-4 py-2.5 text-right tabular-nums text-[#50657B]">
                        {formatMinutes(cause.minutes)}
                      </td>

                      <td
                        className={
                          isDominant
                            ? 'whitespace-nowrap px-4 py-2.5 text-right font-semibold tabular-nums text-[#AD650E]'
                            : 'whitespace-nowrap px-4 py-2.5 text-right font-medium tabular-nums text-[#152B43]'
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

          <footer className="mt-auto border-t border-[#DDE5ED] pt-3 text-xs leading-relaxed text-[#50657B]">
            <p className="tabular-nums">
              {formatMinutes(causeAnalysis.totalCauseMinutes)} cause-eligible ·
              Coverage {formatPercent(causeAnalysis.causeCoverage)} (
              {formatCount(causeAnalysis.causeEligible)}/
              {formatCount(causeAnalysis.delayedFlights)} delayed flights)
            </p>
            <p className="mt-1">
              Percentages reflect share of cause-eligible delay minutes, not
              percentage of flights. Recorded delay causes do not prove causal
              relationships.
            </p>
          </footer>
        </div>
      )}
    </section>
  )
}
