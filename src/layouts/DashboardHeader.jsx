/**
 * NEXFORA — DashboardHeader
 *
 * Header utama: identitas produk, periode snapshot dinamis dari props
 * `period`, kontrol `AirlineFilter` terkontrol, dan tombol Reset opsional
 * yang hanya memanggil `onReset()` milik Application State.
 */

import { useId } from 'react'
import { Calendar, Plane, RotateCcw } from 'lucide-react'

import { createAirlineOptions } from '../utils/airlines.js'

// `import.meta.glob` eager dipakai agar modul TODO milik paket kerja lain
// (belum memiliki export) tidak menggagalkan build dan tidak memunculkan
// peringatan import yang tidak terdefinisi.
const airlineFilterModules = import.meta.glob(
  '../components/filters/AirlineFilter.jsx',
  { eager: true },
)

const MONTH_NAMES = [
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
]

// Pemetaan bulan murni tanpa `new Date()` agar label periode tidak bergeser
// akibat konversi zona waktu. Format non-`YYYY-MM` ditampilkan apa adanya.
function formatPeriod(period) {
  if (typeof period !== 'string') {
    return 'N/A'
  }

  const trimmed = period.trim()

  if (!trimmed) {
    return 'N/A'
  }

  const match = /^(\d{4})-(\d{2})$/.exec(trimmed)

  if (!match) {
    return trimmed
  }

  const monthName = MONTH_NAMES[Number(match[2]) - 1]

  return monthName ? `${monthName} ${match[1]}` : trimmed
}

/**
 * Fallback sementara selama `components/filters/AirlineFilter.jsx` (paket kerja
 * lain) belum mengekspor komponen default. Begitu export tersedia, komponen
 * asli otomatis dipakai tanpa perubahan pada file ini.
 */
function AirlineFilterFallback({ airlines, value, onChange }) {
  const selectId = useId()
  const options = createAirlineOptions(airlines ?? [])

  return (
    <div className="flex w-full min-w-0 flex-col gap-1 sm:w-auto">
      <label
        htmlFor={selectId}
        className="text-xs font-medium text-[#50657B]"
      >
        Reporting Airline
      </label>

      <select
        id={selectId}
        value={value ?? 'ALL'}
        onChange={event => onChange?.(event.target.value)}
        className="min-h-11 w-full min-w-0 rounded-lg border border-[#DDE5ED] bg-white px-3 py-2 text-sm text-[#152B43] transition-colors hover:border-[#087F83] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087F83] sm:w-64"
      >
        {options.map(option => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}

const AirlineFilterModule =
  airlineFilterModules['../components/filters/AirlineFilter.jsx'] ?? {}

const AirlineFilter =
  typeof AirlineFilterModule.default === 'function'
    ? AirlineFilterModule.default
    : AirlineFilterFallback

export default function DashboardHeader({
  period,
  airline,
  airlines,
  onAirlineChange,
  onReset,
}) {
  const periodLabel = formatPeriod(period)
  const canReset = typeof onReset === 'function'

  return (
    <>
      <header className="bg-[#142D46] text-white">
        <div className="mx-auto flex w-full max-w-7xl min-w-0 flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#087F83]">
              <Plane className="h-5 w-5" aria-hidden="true" />
            </span>

            <div className="min-w-0">
              <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                NEXFORA
              </h1>
              <p className="text-xs text-slate-200 sm:text-sm">
                Flight Delay Intelligence
              </p>
            </div>
          </div>

          <p className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-medium text-slate-100 sm:text-sm">
            <Calendar
              className="h-4 w-4 shrink-0 text-teal-300"
              aria-hidden="true"
            />
            <span className="sr-only">Dataset period:</span>
            <span className="tabular-nums">{periodLabel}</span>
          </p>
        </div>
      </header>

      {/* Strip kontrol: pemilihan maskapai dan reset opsional */}
      <div className="border-b border-[#DDE5ED] bg-white">
        <div className="mx-auto flex w-full max-w-7xl min-w-0 flex-wrap items-end justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="w-full min-w-0 sm:w-auto">
            <AirlineFilter
              airlines={airlines}
              value={airline}
              onChange={onAirlineChange}
            />
          </div>

          {canReset ? (
            <button
              type="button"
              onClick={() => onReset()}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#DDE5ED] bg-white px-3.5 py-2 text-sm font-medium text-[#152B43] transition-colors hover:border-[#087F83] hover:bg-[#F3F6F9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087F83]"
            >
              <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Reset</span>
            </button>
          ) : null}
        </div>
      </div>
    </>
  )
}