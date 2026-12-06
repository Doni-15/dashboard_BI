import {
  AlertTriangle,
  Compass,
  Info,
} from 'lucide-react'

import {
  formatPercent,
  formatMinutes,
} from '../utils/formatters.js'

import {
  getAirlineLabel,
} from '../utils/airlines.js'

// TODO(integrasi): Ganti header section dan status kosong dengan komponen UI
// bersama setelah tersedia export valid:
// import SectionHeader from '../components/ui/SectionHeader.jsx'
// import EmptyState from '../components/ui/EmptyState.jsx'
//
// Contoh wiring SectionHeader:
// <SectionHeader
//   title="Decision Support"
//   description="Operational investigation guidance"
// >
//   ...badge status...
// </SectionHeader>
//
// Contoh wiring EmptyState saat !hasAnalysis:
// <EmptyState message={insight.message} />

const STATUS_LABELS = Object.freeze({
  overview: 'Industry overview',
  no_eligible_route: 'No eligible route',
  no_selected_route: 'Route selection required',
  no_eligible_block: 'No eligible time block',
  no_selected_block: 'Time block selection required',
  no_delays: 'No recorded delays',
  no_cause_data: 'Cause data unavailable',
  priority: 'Priority analysis',
  selected: 'Selected analysis',
})

function AnalysisContext({
  label,
  value,
  rate,
  isPriority,
  priorityLabel,
  selectedLabel,
}) {
  return (
    <div className="min-w-0 rounded-lg border border-[#DDE5ED] bg-[#F3F6F9] p-4">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm text-[#50657B]">
          {label}
        </p>

        {value && (
          <span
            className={
              isPriority
                ? 'rounded bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900'
                : 'rounded bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-800'
            }
          >
            {isPriority
              ? priorityLabel
              : selectedLabel}
          </span>
        )}
      </div>

      <p className="mt-2.5 break-words font-semibold text-[#152B43]">
        {value ?? 'N/A'}
      </p>

      <p
        className={
          isPriority && value
            ? 'mt-1.5 text-2xl font-semibold tabular-nums text-[#AD650E]'
            : 'mt-1.5 text-2xl font-semibold tabular-nums text-[#087F83]'
        }
      >
        {formatPercent(rate)}
      </p>

      <p className="mt-1 text-xs text-[#50657B]">
        Delay rate
      </p>
    </div>
  )
}

export default function DecisionSupportSection({
  insight,
  airline,
  selectedRoute,
  selectedBlock,
}) {
  // Decision Support hanya berlaku pada maskapai terpilih (FR-06).
  if (!insight || airline === 'ALL' || insight.status === 'overview') {
    return null
  }

  const hasAnalysis =
    insight.status === 'priority' ||
    insight.status === 'selected'

  const statusLabel =
    STATUS_LABELS[insight.status] ?? 'Analysis unavailable'

  const dominantCauses = hasAnalysis
    ? (insight.dominantCauses ?? [])
    : []

  const recommendations = hasAnalysis
    ? (insight.recommendations ?? [])
    : []

  // Peta label penyebab untuk membantu membedakan rekomendasi saat terjadi seri.
  const causeLabelByKey = Object.fromEntries(
    dominantCauses.map(cause => [cause.key, cause.label]),
  )

  const totalCauseMinutes =
    selectedBlock?.causeEligibleImpactMinutes ?? null

  return (
    <section
      aria-labelledby="decision-support-heading"
      className="min-w-0 rounded-xl border border-[#DDE5ED] bg-white p-5 sm:p-6"
    >
      {/* Header section */}
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Compass
              className="h-4 w-4 shrink-0 text-[#087F83]"
              aria-hidden="true"
            />
            <h2
              id="decision-support-heading"
              className="text-lg font-semibold text-[#152B43]"
            >
              Decision Support
            </h2>
          </div>

          <p className="mt-1 text-sm text-[#50657B]">
            Operational investigation guidance for the active scope
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md border border-[#DDE5ED] bg-[#F3F6F9] px-2.5 py-1 text-[11px] font-semibold tracking-wide text-[#50657B] uppercase">
            Decision Support
          </span>

          <span
            className={
              insight.status === 'priority'
                ? 'rounded-md bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900'
                : 'rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700'
            }
          >
            {statusLabel}
          </span>
        </div>
      </header>

      {/* Identitas maskapai terpilih */}
      <p className="mt-4 text-sm font-medium text-[#152B43]">
        {getAirlineLabel(airline)}
      </p>

      {/* Konteks rute dan blok waktu aktif */}
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <AnalysisContext
          label="Active route"
          value={selectedRoute?.route}
          rate={selectedRoute?.delayRate}
          isPriority={Boolean(insight.isPriorityRoute)}
          priorityLabel="Priority route"
          selectedLabel="Selected route"
        />

        <AnalysisContext
          label="Departure time block"
          value={selectedBlock?.block}
          rate={selectedBlock?.delayRate}
          isPriority={Boolean(insight.isPriorityBlock)}
          priorityLabel="Priority block"
          selectedLabel="Selected block"
        />
      </div>

      {/* Pesan status analitis dari Analytics Engine */}
      <div
        aria-live="polite"
        className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#DDE5ED] bg-[#F3F6F9] p-3 text-sm leading-relaxed text-[#50657B]"
      >
        <Info
          className="mt-0.5 h-4 w-4 shrink-0 text-[#50657B]"
          aria-hidden="true"
        />
        <p>{insight.message}</p>
      </div>

      {/* Kategori penyebab dominan (mendukung satu atau beberapa kategori seri) */}
      {dominantCauses.length > 0 && (
        <div className="mt-5 border-t border-[#DDE5ED] pt-5">
          <h3 className="text-sm font-semibold text-[#152B43]">
            {dominantCauses.length > 1
              ? 'Tied dominant recorded delay causes'
              : 'Dominant recorded delay cause'}
          </h3>

          <ul className="mt-3 space-y-3">
            {dominantCauses.map(cause => (
              <li
                key={cause.key}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#DDE5ED] p-4"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[#152B43]">
                    {cause.label}
                  </p>

                  <p className="mt-1 text-sm tabular-nums text-[#50657B]">
                    {totalCauseMinutes !== null
                      ? `${formatMinutes(cause.minutes)} of ${formatMinutes(totalCauseMinutes)} cause-eligible`
                      : formatMinutes(cause.minutes)}
                  </p>
                </div>

                <p className="text-2xl font-semibold tabular-nums text-[#AD650E]">
                  {formatPercent(cause.contribution)}
                </p>
              </li>
            ))}
          </ul>

          <p className="mt-2 text-xs text-[#50657B]">
            Share of recorded cause-eligible delay minutes.
          </p>
        </div>
      )}

      {/* Arah investigasi operasional berbasis pemetaan deterministik engine */}
      {recommendations.length > 0 && (
        <div className="mt-5 border-t border-[#DDE5ED] pt-5">
          <h3 className="text-sm font-semibold text-[#152B43]">
            Suggested investigation
          </h3>

          <ul className="mt-3 space-y-2.5">
            {recommendations.map(recommendation => {
              const causeLabel = causeLabelByKey[recommendation.key]

              return (
                <li
                  key={recommendation.key}
                  className="rounded-lg border border-amber-200 border-l-4 border-l-[#AD650E] bg-amber-50/70 p-4 text-sm leading-relaxed text-[#152B43]"
                >
                  {dominantCauses.length > 1 && causeLabel && (
                    <p className="mb-1 text-xs font-semibold tracking-wide text-amber-900 uppercase">
                      {causeLabel}
                    </p>
                  )}
                  <p className="font-medium text-[#152B43]">
                    {recommendation.text}
                  </p>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      {/* Catatan cakupan penyebab parsial */}
      {hasAnalysis && insight.coverageNote && (
        <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-[#AD650E]"
            aria-hidden="true"
          />
          <p>{insight.coverageNote}</p>
        </div>
      )}

      {/* Keterbatasan interpretasi */}
      <footer className="mt-5 border-t border-[#DDE5ED] pt-4">
        <p className="text-xs leading-relaxed text-[#50657B]">
          Recorded delay causes do not establish causality or guarantee
          operational improvement. Recommendations serve as historical
          investigation guidance rather than automated schedule decisions.
        </p>
      </footer>
    </section>
  )
}
