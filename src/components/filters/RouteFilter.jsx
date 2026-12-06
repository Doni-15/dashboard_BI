/**
 * NEXFORA — RouteFilter
 *
 * STATUS:
 * TODO — Pending implementation.
 *
 * PURPOSE:
 * Menyediakan kontrol pemilihan rute berarah yang bersifat controlled dan
 * aksesibel melalui keyboard untuk AQ-01 (FR-03), sebagai pendamping interaktif
 * yang setara bagi `RouteRankingChart`.
 *
 * RESPONSIBILITY:
 * - Menampilkan daftar pilihan rute berarah hanya dari array `ranking` yang
 *   diberikan parent dengan mempertahankan urutan ranking dari Analytics Engine.
 * - Memformat label opsi secara jelas (nomor rank, nama rute berarah, delay
 *   rate, serta penanda prioritas untuk rank #1 bila relevan).
 * - Memancarkan string nama rute terpilih melalui callback `onChange(route)`.
 * - Menangani kondisi ranking kosong dengan menonaktifkan kontrol secara aman.
 *
 * CONSUMERS:
 * - `src/sections/RouteAnalysisSection.jsx`
 *   (Akan menggantikan kontrol `<select>` sementara pada section saat
 *   integrasi; jangan mengubah `RouteAnalysisSection.jsx` dari branch ini.)
 *
 * PROPS CONTRACT:
 * - `ranking` (`RouteRankingItem[]`):
 *   Daftar rute eligible terurut dari `dashboard.routeAnalysis.ranking`.
 *   Properti relevan pada setiap item:
 *   - `route` (`string`): nama rute berarah, mis. `'EGE → DFW'`.
 *   - `rank` (`number`): peringkat mulai dari 1.
 *   - `delayRate` (`number | null`): persentase skala 0–100.
 *   - `validArrivals` (`number`): jumlah kedatangan valid.
 * - `value` (`string`):
 *   Nama rute yang sedang terpilih (`selectedRoute?.route ?? ''`). String
 *   kosong `''` menandakan belum ada rute terpilih.
 * - `onChange` (`((route: string) => void) | undefined`):
 *   Callback pemilihan rute (`dashboard.selectRoute`); wajib menerima string
 *   nama rute yang ada di dalam `ranking`.
 *
 * IMPLEMENTATION REQUIREMENTS:
 * - Gunakan React dengan JavaScript/JSX dan default export `RouteFilter`.
 * - Render elemen `<select>` terkontrol yang dihubungkan ke `<label>` melalui
 *   `useId()`.
 * - Pertahankan urutan persis array `ranking` tanpa sorting ulang.
 * - Jangan menambahkan rute di luar `ranking` ke dalam daftar opsi.
 * - Format teks setiap `<option>` secara informatif menggunakan
 *   `formatPercent` dari `../../utils/formatters.js` (mis.
 *   `#${item.rank} ${item.route} — ${formatPercent(item.delayRate)}` dengan
 *   penanda `(Priority)` untuk `item.rank === 1`).
 * - Apabila `ranking` kosong (`!Array.isArray(ranking) || ranking.length === 0`),
 *   nonaktifkan `<select disabled>` dengan satu opsi informatif (mis.
 *   `No eligible routes available`) tanpa melempar error.
 * - Apabila `value` bernilai `''` atau tidak terdapat pada `ranking`, jangan
 *   melakukan auto-selection di dalam komponen; tampilkan opsi placeholder
 *   kosong/non-selectable agar kontrol tetap sinkron dengan parent.
 * - Pada handler perubahan, validasi bahwa `nextRoute` non-kosong dan ada di
 *   dalam `ranking` sebelum memanggil `onChange?.(nextRoute)`.
 * - Jangan membuat state pilihan rute internal dan jangan mencoba mengubah
 *   `blockOrder` secara mandiri (reset blok saat ganti rute ditangani oleh
 *   `useDashboardState`).
 *
 * DATA RULES:
 * - Persentase `delayRate` sudah pada skala 0–100; gunakan `formatPercent()`
 *   tanpa mengalikan 100 lagi.
 * - Pertahankan string rute berarah persis termasuk karakter panah Unicode `→`.
 * - Jangan menghitung ulang ranking atau melakukan filter ambang `minRoute`.
 *
 * INTERACTION:
 * - Memilih opsi rute memanggil `onChange(item.route)` dengan string nama rute
 *   (bukan rank, bukan index, bukan objek DOM event).
 * - Perubahan prop `value` dari parent (mis. saat pengguna mengklik batang
 *   pada `RouteRankingChart` atau berganti maskapai) langsung memperbarui
 *   pilihan aktif.
 *
 * VISUAL REQUIREMENTS:
 * - Selaras dengan `RouteAnalysisSection.jsx` dan token NEXFORA:
 *   - Surface `#FFFFFF`, border `#DDE5ED`, teks `#152B43`, label `#50657B`,
 *     ring fokus `#087F83`.
 *   - Font `Inter`, angka tabular, tinggi target sentuh nyaman (`min-h-10` /
 *     `min-h-11`), responsif (`max-w-full`) tanpa overflow pada layar 360px.
 * - Label UI berbahasa Inggris (mis. `Inspect ranked route`).
 *
 * ACCESSIBILITY:
 * - `<label htmlFor={...}>` eksplisit dan/atau `aria-label` deskriptif.
 * - Navigasi keyboard penuh dengan gaya `focus-visible` yang jelas.
 * - Status disabled saat ranking kosong dapat dibaca oleh screen reader.
 *
 * EDGE CASES:
 * - `ranking` kosong (`[]`), `null`, atau `undefined` (mis. Allegiant Air `G4`
 *   pada baseline): kontrol tampil disabled secara aman tanpa crash.
 * - `value` kosong (`''`), `null`, atau `undefined`: tidak menimbulkan warning
 *   controlled/uncontrolled React (`value={safeValue}`).
 * - `ranking` hanya memiliki 1 rute atau kurang dari `topN` (mis. `HA` 8 rute):
 *   tampilkan seluruh item yang tersedia.
 *
 * ALLOWED DEPENDENCIES:
 * - `react` (`useId`).
 * - `../../utils/formatters.js` (`formatPercent`).
 * - Tidak diperbolehkan menambah dependency baru.
 *
 * NON-GOALS:
 * - Tidak melakukan auto-select rute pertama saat `value` kosong.
 * - Tidak mengubah blok waktu, metrik AQ-02, atau maskapai.
 * - Tidak memanggil hooks aplikasi atau mengubah `src/sections/`.
 *
 * INTEGRATION EXAMPLE:
 * // Sesuai TODO(integrasi) pada src/sections/RouteAnalysisSection.jsx:
 * // import RouteFilter from '../components/filters/RouteFilter.jsx'
 * //
 * // <RouteFilter
 * //   ranking={routeAnalysis.ranking}
 * //   value={selectedRoute?.route ?? ''}
 * //   onChange={onSelectRoute}
 * // />
 *
 * ACCEPTANCE CRITERIA:
 * - Hanya rute pada props `ranking` yang muncul dalam urutan persis Analytics Engine.
 * - Mengubah pilihan memanggil `onChange` dengan string rute yang tepat.
 * - Perubahan `value` dari parent (termasuk dari klik `RouteRankingChart`)
 *   langsung tercermin pada kontrol.
 * - Kondisi `ranking` kosong menonaktifkan kontrol tanpa error.
 * - Tidak ada warning controlled/uncontrolled React pada console.
 *
 * DEFINITION OF DONE:
 * - Default export `RouteFilter` tersedia pada
 *   `src/components/filters/RouteFilter.jsx` sesuai kontrak props
 *   `{ ranking, value, onChange }`.
 * - Terverifikasi pada skenario AA (10 rute), HA (8 rute), dan G4 (0 rute).
 * - `npm run lint`, `npm test`, dan `npm run build` lulus tanpa error/warning.
 * - Tidak ada perubahan pada `src/sections/` atau modul fondasi.
 */

import { useId } from 'react'

import { formatPercent } from '../../utils/formatters.js'

export default function RouteFilter({
  ranking,
  value,
  onChange,
}) {
  const selectId = useId()
  const items = Array.isArray(ranking) ? ranking : []
  const isEmpty = items.length === 0

  const hasSelectedValue =
    typeof value === 'string' &&
    value !== '' &&
    items.some(item => item.route === value)

  const selectValue = hasSelectedValue ? value : ''

  const handleChange = (event) => {
    const nextRoute = event.target.value

    if (!nextRoute) {
      return
    }

    if (items.some(item => item.route === nextRoute)) {
      onChange?.(nextRoute)
    }
  }

  return (
    <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
      <label
        htmlFor={selectId}
        className="text-xs font-medium text-[#50657B]"
      >
        Inspect ranked route
      </label>

      <select
        id={selectId}
        value={selectValue}
        disabled={isEmpty}
        onChange={handleChange}
        aria-label="Select a ranked directed route"
        className="min-h-11 max-w-full rounded-lg border border-[#DDE5ED] bg-white px-3 py-2 text-sm font-medium text-[#152B43] tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087F83] disabled:cursor-not-allowed disabled:bg-[#F3F6F9] disabled:text-[#50657B]"
      >
        {isEmpty ? (
          <option value="">No eligible routes available</option>
        ) : (
          <>
            {!hasSelectedValue && (
              <option value="" disabled>
                Select a ranked route...
              </option>
            )}
            {items.map(item => {
              const tag = item.rank === 1 ? ' (Priority)' : ''

              return (
                <option key={item.route} value={item.route}>
                  #{item.rank} {item.route} — {formatPercent(item.delayRate)}{tag}
                </option>
              )
            })}
          </>
        )}
      </select>
    </div>
  )
}

