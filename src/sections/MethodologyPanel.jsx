import {
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'

import {
  BookOpen,
  ExternalLink,
  Info,
  X,
} from 'lucide-react'

import { formatCount } from '../utils/formatters.js'

const BTS_PORTAL_URL = 'https://www.transtats.bts.gov/'
const COLAB_NOTEBOOK_URL =
  'https://colab.research.google.com/drive/1Q15hUmOPRo4RHe7WWN5BXo-sC8_kPtfs'

const MONTH_NAMES = Object.freeze([
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
])

// Memformat string YYYY-MM menjadi label periode yang mudah dibaca tanpa bergantung zona waktu browser.
function formatPeriodLabel(period) {
  if (typeof period !== 'string' || period.trim() === '') {
    return 'N/A'
  }

  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(period.trim())

  if (!match) {
    return period
  }

  const year = match[1]
  const monthIndex = Number(match[2]) - 1

  return `${MONTH_NAMES[monthIndex]} ${year} (${period})`
}

// Memastikan hanya tautan http/https yang dirender sebagai href eksternal (NFR-11).
function getSafeUrl(url) {
  if (typeof url !== 'string') {
    return null
  }

  return /^https?:\/\//i.test(url.trim()) ? url.trim() : null
}

function MethodologyGroup({ title, children }) {
  return (
    <section className="rounded-lg border border-[#DDE5ED] bg-[#F3F6F9]/70 p-4">
      <h3 className="text-sm font-semibold text-[#152B43]">
        {title}
      </h3>
      <div className="mt-2.5 space-y-2 text-sm leading-relaxed text-[#50657B]">
        {children}
      </div>
    </section>
  )
}

export default function MethodologyPanel({
  metadata,
  manifest,
  config,
}) {
  // State lokal modal UI, bukan state analitis dashboard.
  const [isOpen, setIsOpen] = useState(false)

  const dialogRef = useRef(null)
  const triggerRef = useRef(null)
  const closeButtonRef = useRef(null)

  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog) {
      return
    }

    if (isOpen) {
      if (!dialog.open && typeof dialog.showModal === 'function') {
        dialog.showModal()
      }
      closeButtonRef.current?.focus()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [isOpen])

  const handleOpen = () => {
    setIsOpen(true)
  }

  const handleClose = () => {
    const dialog = dialogRef.current

    if (dialog?.open) {
      dialog.close()
    } else {
      setIsOpen(false)
      triggerRef.current?.focus()
    }
  }

  const handleDialogClose = () => {
    setIsOpen(false)
    // Mengembalikan fokus keyboard ke tombol pembuka setelah modal ditutup.
    triggerRef.current?.focus()
  }

  const handleBackdropClick = (event) => {
    if (event.target === dialogRef.current) {
      handleClose()
    }
  }

  const periodLabel = formatPeriodLabel(metadata?.period)
  const sourceUrl = getSafeUrl(metadata?.source_used)
  const runtimeGrain = Array.isArray(manifest?.grain) && manifest.grain.length > 0
    ? manifest.grain.join(' × ')
    : 'N/A'

  const minRouteLabel = formatCount(config?.minRoute)
  const minTimeLabel = formatCount(config?.minTime)
  const topNLabel = formatCount(config?.topN)

  return (
    <aside
      aria-label="Dataset methodology and provenance"
      className="rounded-xl border border-[#DDE5ED] bg-white px-5 py-4"
    >
      {/* Bar ringkas sumber data dan tombol pembuka modal */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 text-xs leading-relaxed text-[#50657B]">
          <p className="font-medium text-[#152B43]">
            Source: Bureau of Transportation Statistics (BTS), U.S. Department of Transportation
          </p>
          <p className="mt-0.5">
            Reporting Carrier On-Time Performance · Historical snapshot: {periodLabel} · Policy: Top {topNLabel} routes, ≥ {minRouteLabel} valid arrivals/route, ≥ {minTimeLabel} valid arrivals/block
          </p>
        </div>

        <button
          ref={triggerRef}
          type="button"
          onClick={handleOpen}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#142D46] bg-[#142D46] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1E3F60] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087F83]"
        >
          <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>About the Data</span>
        </button>
      </div>

      {/* Modal metodologi berbasis native HTML <dialog> untuk aksesibilitas keyboard, Escape, dan focus trapping */}
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onClose={handleDialogClose}
        onClick={handleBackdropClick}
        className="m-auto max-h-[90vh] w-[min(94vw,48rem)] overflow-hidden rounded-xl border border-[#DDE5ED] bg-white p-0 text-[#152B43] shadow-xl backdrop:bg-[#142D46]/50"
      >
        <div className="flex max-h-[90vh] flex-col">
          {/* Header modal */}
          <header className="flex items-start justify-between gap-4 border-b border-[#DDE5ED] bg-[#142D46] px-5 py-4 text-white sm:px-6">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <BookOpen
                  className="h-4 w-4 shrink-0 text-teal-300"
                  aria-hidden="true"
                />
                <h2
                  id={titleId}
                  className="text-base font-semibold sm:text-lg"
                >
                  Data Source, Definitions & Methodology
                </h2>
              </div>

              <p
                id={descriptionId}
                className="mt-1 text-xs text-slate-200 sm:text-sm"
              >
                Analytical scope, formulas, thresholds, and interpretation limits for NEXFORA.
              </p>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={handleClose}
              aria-label="Close methodology dialog"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-200 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </header>

          {/* Isi metodologi (seluruh nilai numerik/periode/grain dibaca dinamis dari props) */}
          <div className="space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
            {/* 1. Sumber data, periode, dan granularitas */}
            <MethodologyGroup title="1. Dataset Source, Scope & Granularity">
              <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="rounded-md bg-white p-3">
                  <dt className="text-xs font-medium text-[#50657B]">
                    Data Source
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-[#152B43]">
                    Bureau of Transportation Statistics (BTS), U.S. DOT — Reporting Carrier On-Time Performance (1987–present)
                  </dd>
                </div>

                <div className="rounded-md bg-white p-3">
                  <dt className="text-xs font-medium text-[#50657B]">
                    Analysis Period
                  </dt>
                  <dd className="mt-1 text-sm font-medium tabular-nums text-[#152B43]">
                    {periodLabel}
                  </dd>
                </div>

                <div className="rounded-md bg-white p-3 sm:col-span-2">
                  <dt className="text-xs font-medium text-[#50657B]">
                    Runtime Dataset Granularity
                  </dt>
                  <dd className="mt-1 break-words text-sm font-medium text-[#152B43]">
                    {runtimeGrain}
                  </dd>
                  <dd className="mt-1 text-xs tabular-nums text-[#50657B]">
                    Monthly runtime aggregate: {formatCount(manifest?.runtimeRows)} rows (derived from {formatCount(manifest?.sourceRows)} daily export rows; schema v{manifest?.schemaVersion ?? 'N/A'}).
                  </dd>
                </div>
              </dl>

              <p>
                <strong className="font-semibold text-[#152B43]">Reporting carrier:</strong>{' '}
                Carriers are identified by their DOT <code className="rounded bg-white px-1 py-0.5 text-xs text-[#152B43]">Reporting_Airline</code> code (not marketing carrier). <em>All Airlines</em> is a UI overview scope rather than a carrier code.
              </p>

              <p>
                <strong className="font-semibold text-[#152B43]">Directed routes & departure time blocks:</strong>{' '}
                Routes are directed (<code className="rounded bg-white px-1 py-0.5 text-xs text-[#152B43]">Origin → Destination</code>); opposite directions (e.g., EGE → DFW vs. DFW → EGE) are never merged. Departure time blocks represent scheduled local departure time at the origin airport in four 6-hour windows (00:00–05:59, 06:00–11:59, 12:00–17:59, 18:00–23:59), not arrival or actual departure times.
              </p>

              <div className="flex flex-wrap gap-3 pt-1 text-xs">
                <a
                  href={BTS_PORTAL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#087F83] underline underline-offset-2 hover:text-[#142D46]"
                >
                  <span>BTS TranStats Portal</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>

                {sourceUrl && (
                  <a
                    href={sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#087F83] underline underline-offset-2 hover:text-[#142D46]"
                  >
                    <span>Snapshot Source Archive</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}

                <a
                  href={COLAB_NOTEBOOK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#087F83] underline underline-offset-2 hover:text-[#142D46]"
                >
                  <span>Team Analysis Notebook (Colab)</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </MethodologyGroup>

            {/* 2. Definisi indikator dan rumus KPI */}
            <MethodologyGroup title="2. Operational Definitions & KPI Formulas">
              <ul className="list-disc space-y-1.5 pl-5">
                <li>
                  <strong className="font-semibold text-[#152B43]">Valid Arrival:</strong>{' '}
                  A flight that is neither cancelled nor diverted and has a valid, non-negative arrival delay record. The runtime aggregate does not separate cancellations from diversions, so separate cancellation or diversion rates are not shown.
                </li>
                <li>
                  <strong className="font-semibold text-[#152B43]">Delayed Arrival (≥ 15 min):</strong>{' '}
                  A valid arrival delayed by 15 minutes or more at arrival.
                </li>
                <li>
                  <strong className="font-semibold text-[#152B43]">Delay Rate (%):</strong>{' '}
                  <code className="rounded bg-white px-1 py-0.5 text-xs text-[#152B43]">Delayed Flights / Valid Arrivals × 100</code>. Uses valid arrivals—not total flights—as denominator.
                </li>
                <li>
                  <strong className="font-semibold text-[#152B43]">Delay Impact (min):</strong>{' '}
                  Total arrival delay minutes across all delayed flights (full delay duration, not only minutes above 15).
                </li>
                <li>
                  <strong className="font-semibold text-[#152B43]">Average Delay (min):</strong>{' '}
                  <code className="rounded bg-white px-1 py-0.5 text-xs text-[#152B43]">Delay Impact / Delayed Flights</code>. Averaged over delayed flights only, not all flights.
                </li>
              </ul>
            </MethodologyGroup>

            {/* 3. Kebijakan eligibility, Top N, dan tie-break */}
            <MethodologyGroup title="3. Eligibility Thresholds, Ranking & Tie-Break Rules">
              <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div className="rounded-md bg-white p-3">
                  <dt className="text-xs font-medium text-[#50657B]">
                    Route Threshold (minRoute)
                  </dt>
                  <dd className="mt-1 text-base font-semibold tabular-nums text-[#152B43]">
                    ≥ {minRouteLabel} valid arrivals
                  </dd>
                </div>

                <div className="rounded-md bg-white p-3">
                  <dt className="text-xs font-medium text-[#50657B]">
                    Time Block Threshold (minTime)
                  </dt>
                  <dd className="mt-1 text-base font-semibold tabular-nums text-[#152B43]">
                    ≥ {minTimeLabel} valid arrivals
                  </dd>
                </div>

                <div className="rounded-md bg-white p-3">
                  <dt className="text-xs font-medium text-[#50657B]">
                    Route Ranking Limit (topN)
                  </dt>
                  <dd className="mt-1 text-base font-semibold tabular-nums text-[#152B43]">
                    Top {topNLabel} routes
                  </dd>
                </div>
              </dl>

              <p>
                <strong className="font-semibold text-[#152B43]">Ranking & tie-break method:</strong>{' '}
                All comparisons use unrounded values (rounding is applied for display only). Eligible routes are ranked by <em>Delay Rate descending → Valid Arrivals descending → Route name ascending</em>. Eligible departure time blocks are prioritized by <em>Delay Rate descending → Valid Arrivals descending → Chronological block order ascending</em>.
              </p>

              <p>
                Switching the AQ-02 visual metric (Delay Rate, Delayed Flights, or Delay Impact) changes chart values only; priority determination always remains based on Delay Rate. Eligibility thresholds are exploratory project policies rather than official BTS standards or guarantees of statistical significance.
              </p>
            </MethodologyGroup>

            {/* 4. Penyebab keterlambatan, coverage, dan nol vs N/A */}
            <MethodologyGroup title="4. Delay Cause Coverage, Contributions & Zero vs. N/A">
              <ul className="list-disc space-y-1.5 pl-5">
                <li>
                  <strong className="font-semibold text-[#152B43]">Cause Coverage (%):</strong>{' '}
                  <code className="rounded bg-white px-1 py-0.5 text-xs text-[#152B43]">Cause-Eligible Delayed Flights / Delayed Flights × 100</code>. Measured by flight count, not minutes.
                </li>
                <li>
                  <strong className="font-semibold text-[#152B43]">Cause Contribution (%):</strong>{' '}
                  <code className="rounded bg-white px-1 py-0.5 text-xs text-[#152B43]">Category Minutes / Total Cause-Eligible Delay Minutes × 100</code> across Carrier, Weather, NAS, Security, and Late Aircraft Delay. Total delay impact from ineligible records is never used as the contribution denominator.
                </li>
                <li>
                  <strong className="font-semibold text-[#152B43]">Zero (0) vs. Unavailable (N/A):</strong>{' '}
                  <code className="rounded bg-white px-1 py-0.5 text-xs text-[#152B43]">0</code>, <code className="rounded bg-white px-1 py-0.5 text-xs text-[#152B43]">0.00%</code>, and <code className="rounded bg-white px-1 py-0.5 text-xs text-[#152B43]">0 min</code> represent valid observed measurements (for example, valid arrivals with zero delays or a cause category with zero recorded minutes when cause data is available). <code className="rounded bg-white px-1 py-0.5 text-xs text-[#152B43]">N/A</code> indicates a zero denominator, unscheduled block, or unavailable data and is never substituted with zero.
                </li>
              </ul>
            </MethodologyGroup>

            {/* 5. Batasan interpretasi dan sifat historical snapshot */}
            <MethodologyGroup title="5. Interpretation Limitations & Historical Snapshot">
              <p>
                <strong className="font-semibold text-[#152B43]">Historical snapshot only:</strong>{' '}
                This dashboard analyzes a static single-month historical snapshot ({periodLabel}) prepared from team runtime exports. It is not a real-time operational feed, multi-month trend comparison, or forecasting model.
              </p>

              <p>
                <strong className="font-semibold text-[#152B43]">Analytical limitations:</strong>{' '}
                Recorded BTS delay cause allocations describe reporting categories and do not prove root-cause causality or guarantee operational improvement. Total delay minutes are not financial cost estimates, and investigation guidance is rule-based exploratory support rather than automated schedule optimization.
              </p>
            </MethodologyGroup>
          </div>

          {/* Footer modal */}
          <footer className="flex items-center justify-between gap-3 border-t border-[#DDE5ED] bg-[#F3F6F9] px-5 py-3 sm:px-6">
            <p className="text-xs text-[#50657B]">
              Press <kbd className="rounded border border-[#DDE5ED] bg-white px-1.5 py-0.5 font-mono text-[11px] text-[#152B43]">Esc</kbd> to close.
            </p>

            <button
              type="button"
              onClick={handleClose}
              className="inline-flex min-h-10 items-center rounded-lg border border-[#DDE5ED] bg-white px-4 py-2 text-sm font-medium text-[#152B43] transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087F83]"
            >
              Close
            </button>
          </footer>
        </div>
      </dialog>
    </aside>
  )
}
