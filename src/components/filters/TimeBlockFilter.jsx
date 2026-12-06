/**
 * NEXFORA — TimeBlockFilter
 *
 * STATUS:
 * TODO — Pending implementation.
 *
 * PURPOSE:
 * Menyediakan kontrol pemilihan blok waktu keberangkatan lokal terjadwal yang
 * bersifat controlled dan aksesibel keyboard untuk AQ-02 (FR-04), memastikan
 * hanya blok berstatus `eligible` yang dapat dipilih serta nilai callback
 * `blockOrder` selalu bertipe `number` (termasuk `0` sebagai nilai valid).
 *
 * RESPONSIBILITY:
 * - Menampilkan daftar empat blok waktu dari props `blocks` dalam urutan
 *   kronologis 0–3 (`00:00–05:59`, `06:00–11:59`, `12:00–17:59`, `18:00–23:59`).
 * - Mengizinkan pemilihan hanya untuk blok dengan `block.eligible === true`,
 *   serta menampilkan blok non-eligible sebagai `<option disabled>` dengan
 *   keterangan status yang jelas agar konteks seluruh empat blok tetap terbaca.
 * - Mengonversi nilai DOM string ke `number` secara aman setelah validasi
 *   keanggotaan & kelayakan, lalu memanggil `onChange(blockOrder)`.
 * - Menangani kondisi tanpa blok eligible dengan aman tanpa auto-selection.
 *
 * CONSUMERS:
 * - `src/sections/TimeAnalysisSection.jsx`
 *   (Akan menggantikan kontrol `<select>` sementara pada section saat
 *   integrasi; jangan mengubah `TimeAnalysisSection.jsx` dari branch ini.)
 *
 * PROPS CONTRACT:
 * - `blocks` (`TimeBlockItem[]`):
 *   Empat objek blok waktu kronologis dari `dashboard.timeAnalysis.blocks`.
 *   Properti relevan pada setiap item:
 *   - `blockOrder` (`0 | 1 | 2 | 3`): indeks urutan blok bertipe `number`.
 *   - `block` (`string`): label rentang waktu (`'00:00–05:59'` s.d. `'18:00–23:59'`).
 *   - `status` (`'no_schedule' | 'no_valid_arrival' | 'below_threshold' | 'eligible'`).
 *   - `eligible` (`boolean`).
 *   - `delayRate` (`number | null`): persentase skala 0–100.
 * - `value` (`number | null | ''`):
 *   Nilai `selectedBlockOrder` dari consumer aktual (`TimeAnalysisSection.jsx`
 *   meneruskan `number | null`, yaitu `0 | 1 | 2 | 3 | null`). Komponen juga
 *   harus menangani `''` atau `undefined` secara defensif sebagai kondisi tidak
 *   ada blok terpilih.
 * - `onChange` (`((blockOrder: number) => void) | undefined`):
 *   Callback pemilihan blok (`dashboard.selectBlock`); wajib menerima angka
 *   integer `blockOrder` (`0 | 1 | 2 | 3`), BUKAN string dan BUKAN `NaN`.
 *
 * IMPLEMENTATION REQUIREMENTS:
 * - Gunakan React dengan JavaScript/JSX dan default export `TimeBlockFilter`.
 * - Hubungkan `<label htmlFor={...}>` dengan `<select id={...}>` memakai `useId()`.
 * - Pertahankan urutan kronologis array `blocks` tanpa sorting ulang.
 * - Untuk menghitung string `selectValue` pada elemen `<select>`:
 *   - JANGAN PERNAH menulis `value || ''` karena `0` adalah nilai falsy di
 *     JavaScript namun merupakan `blockOrder` yang VALID (`00:00–05:59`).
 *   - Gunakan pengecekan eksplisit:
 *     `const selectValue = typeof value === 'number' && Number.isInteger(value) ? String(value) : ''`.
 * - Pada setiap `<option key={block.blockOrder} value={String(block.blockOrder)} disabled={!block.eligible}>`:
 *   - Untuk blok eligible, tampilkan rentang waktu dan delay rate (mis.
 *     `${block.block} — ${formatPercent(block.delayRate)}`).
 *   - Untuk blok non-eligible (`no_schedule`, `no_valid_arrival`,
 *     `below_threshold`), tampilkan keterangan status yang mudah dibaca (mis.
 *     `00:00–05:59 — No schedule`, `06:00–11:59 — No valid arrivals`,
 *     `12:00–17:59 — Below threshold`).
 * - Pada handler `onChange(event)`:
 *   1. Ambil `rawValue = event.target.value`.
 *   2. Jika `rawValue === ''`, hentikan (jangan pernah mengonversi string
 *      kosong menjadi `Number('') === 0`!).
 *   3. Konversi `const parsed = Number(rawValue)`.
 *   4. Pastikan `Number.isInteger(parsed)` (bukan `NaN`) dan blok yang cocok di
 *      `blocks` memiliki `eligible === true`.
 *   5. Baru panggil `onChange?.(parsed)`.
 * - Apabila tidak ada blok eligible (`eligibleCount === 0`), nonaktifkan kontrol
 *   (`<select disabled>`) dengan opsi status jelas (mis. `No eligible time blocks`).
 * - Jangan memilih blok prioritas secara mandiri dan jangan mengubah metrik AQ-02.
 *
 * DATA RULES:
 * - `blockOrder === 0` adalah blok sah (`00:00–05:59`), bukan nilai kosong.
 * - String kosong `''` harus selalu diperlakukan sebagai tidak ada pilihan,
 *   tidak pernah dikonversi menjadi `0`.
 * - Status blok dan kelayakan (`block.eligible`) berasal sepenuhnya dari
 *   Analytics Engine; jangan mengevaluasi ulang ambang `minTime`.
 *
 * INTERACTION:
 * - Memilih blok eligible memanggil `onChange(block.blockOrder)` bertipe `number`.
 * - Opsi blok `no_schedule`, `no_valid_arrival`, dan `below_threshold`
 *   bersifat `disabled` dan ditolak di handler bila dipicu secara terprogram.
 * - Perubahan `value` dari parent (mis. klik pada `TimeBlockChart` atau ganti
 *   rute) langsung memperbarui pilihan aktif.
 *
 * VISUAL REQUIREMENTS:
 * - Selaras dengan `TimeAnalysisSection.jsx` dan token NEXFORA:
 *   - Surface `#FFFFFF`, border `#DDE5ED`, teks `#152B43`, label `#50657B`,
 *     focus ring `#087F83`.
 *   - Font `Inter`, angka tabular, ukuran kontrol ramah sentuh (`min-h-10` /
 *     `min-h-11`), responsif pada mobile tanpa overflow.
 * - Label UI berbahasa Inggris (mis. `Departure Block` / `Block`).
 *
 * ACCESSIBILITY:
 * - Label eksplisit terasosiasi lewat `htmlFor`/`id` serta `aria-label` jelas.
 * - Dapat dioperasikan penuh via keyboard dengan indikator `focus-visible`.
 * - Status tidak tersedia pada opsi non-eligible maupun saat seluruh blok tidak
 *   eligible dapat dibaca oleh teknologi bantu.
 *
 * EDGE CASES:
 * - `value === 0` dengan blok `00:00–05:59` berstatus `eligible`: `<select>`
 *   wajib menampilkan opsi `"0"` sebagai terpilih dan memilihnya kembali
 *   mengirim `0` bertipe `number`.
 * - `value === null`, `value === undefined`, atau `value === ''`: tampilkan
 *   opsi placeholder kosong tanpa memicu warning controlled/uncontrolled dan
 *   tanpa mengubah `''` menjadi `0`.
 * - Tidak ada blok eligible (mis. `G4` dengan `minRoute=10, minTime=30`):
 *   kontrol tampil disabled tanpa error.
 * - `blocks` kosong atau tidak tersedia: tangani aman tanpa crash.
 *
 * ALLOWED DEPENDENCIES:
 * - `react` (`useId`).
 * - `../../utils/formatters.js` (`formatPercent`).
 * - Tidak diperbolehkan menambah dependency baru.
 *
 * NON-GOALS:
 * - Tidak memilih blok prioritas secara otomatis.
 * - Tidak mengganti `timeMetric` atau mengubah rute terpilih.
 * - Tidak memanggil hooks aplikasi atau mengubah `src/sections/`.
 *
 * INTEGRATION EXAMPLE:
 * // Sesuai TODO(integrasi) pada src/sections/TimeAnalysisSection.jsx:
 * // import TimeBlockFilter from '../components/filters/TimeBlockFilter.jsx'
 * //
 * // <TimeBlockFilter
 * //   blocks={blocks}
 * //   value={selectedBlockOrder}
 * //   onChange={onSelectBlock}
 * // />
 *
 * ACCEPTANCE CRITERIA:
 * - Blok dengan `blockOrder === 0` dapat dipilih ketika `eligible === true`
 *   dan memanggil `onChange(0)` dengan `typeof arg === 'number'`.
 * - Blok `no_schedule`, `no_valid_arrival`, dan `below_threshold` tidak dapat
 *   dipilih dan tidak pernah memicu `onChange`.
 * - Nilai kosong (`null` / `''`) tidak pernah dikonversi menjadi `0` atau `NaN`.
 * - Tidak ada auto-selection yang bertentangan dengan Application State.
 * - Kontrol bekerja penuh melalui keyboard.
 *
 * DEFINITION OF DONE:
 * - Default export `TimeBlockFilter` tersedia pada
 *   `src/components/filters/TimeBlockFilter.jsx` sesuai kontrak props
 *   `{ blocks, value, onChange }`.
 * - Terverifikasi pada skenario AA (`EGE → DFW`), G4 `minRoute=10` (0 blok
 *   eligible), dan skenario sintetik blok `0` eligible.
 * - `npm run lint`, `npm test`, dan `npm run build` lulus tanpa error/warning.
 * - Tidak ada perubahan pada `src/sections/` atau modul fondasi.
 */

import { useId } from 'react'

import { formatPercent } from '../../utils/formatters.js'

function getUnavailableStatusText(status) {
  switch (status) {
    case 'no_schedule':
      return 'No schedule'
    case 'no_valid_arrival':
      return 'No valid arrivals'
    case 'below_threshold':
      return 'Below threshold'
    default:
      return 'Unavailable'
  }
}

export default function TimeBlockFilter({
  blocks,
  value,
  onChange,
}) {
  const selectId = useId()
  const items = Array.isArray(blocks) ? blocks : []
  const hasEligible = items.some(block => block?.eligible === true)

  const isValidSelected =
    typeof value === 'number' &&
    Number.isInteger(value) &&
    items.some(block => block.blockOrder === value)

  const selectValue = isValidSelected ? String(value) : ''

  const handleChange = (event) => {
    const rawValue = event.target.value

    if (rawValue === '') {
      return
    }

    const parsed = Number(rawValue)

    if (!Number.isInteger(parsed)) {
      return
    }

    const matched = items.find(block => block.blockOrder === parsed)

    if (matched?.eligible === true) {
      onChange?.(parsed)
    }
  }

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <label
        htmlFor={selectId}
        className="text-xs font-medium text-[#50657B]"
      >
        Departure Block
      </label>

      <select
        id={selectId}
        value={selectValue}
        disabled={!hasEligible}
        onChange={handleChange}
        aria-label="Select an eligible departure time block"
        className="min-h-11 max-w-full rounded-lg border border-[#DDE5ED] bg-white px-3 py-2 text-sm font-medium text-[#152B43] tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087F83] disabled:cursor-not-allowed disabled:bg-[#F3F6F9] disabled:text-[#50657B]"
      >
        {!hasEligible ? (
          <option value="">No eligible time blocks</option>
        ) : (
          <>
            {selectValue === '' && (
              <option value="" disabled>
                Select an eligible time block...
              </option>
            )}
            {items.map(block => {
              const optionLabel = block.eligible
                ? `${block.block} — ${formatPercent(block.delayRate)}`
                : `${block.block} — ${getUnavailableStatusText(block.status)}`

              return (
                <option
                  key={block.blockOrder}
                  value={String(block.blockOrder)}
                  disabled={!block.eligible}
                >
                  {optionLabel}
                </option>
              )
            })}
          </>
        )}
      </select>
    </div>
  )
}

