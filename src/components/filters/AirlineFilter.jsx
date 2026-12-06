/**
 * NEXFORA — AirlineFilter
 *
 * STATUS:
 * TODO — Pending implementation.
 *
 * PURPOSE:
 * Menyediakan kontrol pemilihan maskapai pelapor (reporting airline) global
 * yang bersifat controlled untuk FR-01, memungkinkan pengguna berpindah antara
 * gambaran umum `All Airlines` (`'ALL'`) dan salah satu reporting airline yang
 * tersedia pada dataset aktual.
 *
 * RESPONSIBILITY:
 * - Membentuk daftar pilihan maskapai menggunakan `createAirlineOptions()` dari
 *   `src/utils/airlines.js` berdasarkan daftar kode aktual pada props `airlines`.
 * - Merender kontrol `<select>` terkontrol dengan nilai yang sepenuhnya
 *   mengikuti props `value` dari parent sebagai single source of truth.
 * - Memancarkan string kode maskapai (`'ALL'` atau kode 2 karakter seperti `'AA'`)
 *   melalui callback `onChange(airlineCode)` saat pilihan berubah.
 * - Menjaga label yang aksesibel, navigasi keyboard, serta kenyamanan interaksi
 *   pada desktop dan mobile.
 *
 * CONSUMERS:
 * - `src/layouts/DashboardHeader.jsx`
 *   (Diteruskan props dari `src/App.jsx`: `dashboard.airlines`,
 *   `dashboard.airline`, dan `dashboard.selectAirline`.)
 *
 * PROPS CONTRACT:
 * - `airlines` (`string[]`):
 *   Daftar kode reporting airline unik terurut dari dataset aktual
 *   (`dashboard.airlines`), tanpa `'ALL'` (mis. `['AA', 'AS', ..., 'YX']`).
 * - `value` (`string`):
 *   Kode maskapai yang sedang aktif (`dashboard.airline`), default `'ALL'`
 *   atau kode 2 karakter maskapai terpilih.
 * - `onChange` (`(airlineCode: string) => void`):
 *   Callback dari parent (`dashboard.selectAirline`) yang wajib dipanggil
 *   dengan string kode maskapai terpilih, BUKAN objek DOM event.
 *
 * IMPLEMENTATION REQUIREMENTS:
 * - Gunakan React dengan JavaScript/JSX dan default export `AirlineFilter`.
 * - Wajib menggunakan `createAirlineOptions(airlines ?? [])` dari
 *   `../../utils/airlines.js` untuk menghasilkan opsi `{ value, label }` yang
 *   unik, terurut, dengan `{ value: 'ALL', label: 'All Airlines' }` selalu di
 *   posisi pertama serta format `CODE — Airline Name` untuk maskapai lainnya.
 * - Jangan melakukan hardcode daftar 14 maskapai di dalam komponen.
 * - Gunakan `useId()` untuk menghubungkan `<label htmlFor={...}>` secara
 *   eksplisit dengan elemen `<select id={...}>`.
 * - Ikat `value={value ?? 'ALL'}` langsung ke `<select>` tanpa menyimpan state
 *   pilihan maskapai internal.
 * - Pada handler `onChange`, baca `event.target.value` dan panggil
 *   `onChange?.(event.target.value)`.
 * - Jangan memanggil `useDashboardData()`, `useDashboardState()`, atau
 *   mengatur ulang rute/blok waktu secara manual (cascade reset telah ditangani
 *   secara atomik oleh `useDashboardState`).
 * - Jangan memilih maskapai default secara mandiri di luar nilai props `value`.
 *
 * DATA RULES:
 * - Seluruh opsi maskapai harus berasal dari props `airlines` melalui
 *   `createAirlineOptions()`.
 * - `'ALL'` merupakan nilai state UI untuk mode gambaran umum industri, bukan
 *   kode maskapai di dataset CSV.
 * - Kode maskapai yang tidak dikenal oleh katalog tetap dipertahankan apa
 *   adanya oleh `createAirlineOptions()` tanpa error.
 *
 * INTERACTION:
 * - Memilih opsi `All Airlines` memanggil `onChange('ALL')`.
 * - Memilih opsi `AA — American Airlines` memanggil `onChange('AA')`.
 * - Tidak mengirim objek `SyntheticEvent` / `Event` ke `onChange`.
 * - Perubahan `value` dari parent (misalnya setelah tombol Reset ditekan)
 *   wajib langsung tercermin pada kontrol.
 *
 * VISUAL REQUIREMENTS:
 * - Selaras dengan `docs/desktop-airline.png` dan token NEXFORA:
 *   - Background surface `#FFFFFF`, teks `#152B43`, border `#DDE5ED`, teks
 *     label `#50657B` (atau kontras terang bila berada di header navy `#142D46`).
 *   - Font `Inter`, ukuran target sentuh minimal `min-h-11` (~44px) agar
 *     memenuhi NFR-06.
 *   - Gunakan `max-w-full` / `min-w-0` agar tidak menyebabkan horizontal
 *     overflow pada viewport mobile 360px.
 * - Label UI berbahasa Inggris (mis. `Reporting Airline`).
 *
 * ACCESSIBILITY:
 * - Wajib memiliki `<label>` eksplisit yang terasosiasi melalui `htmlFor`/`id`
 *   (atau `aria-label` jelas bila label visual disembunyikan dengan `sr-only`).
 * - Wajib dapat dioperasikan penuh via keyboard (Tab, Enter/Space, panah
 *   atas/bawah) dengan indikator `focus-visible` yang jelas (`#087F83` atau
 *   kontras tinggi pada latar navy).
 * - Kontras teks memenuhi WCAG AA (≥ 4.5:1).
 *
 * EDGE CASES:
 * - `airlines` kosong (`[]`), `null`, atau `undefined`: `createAirlineOptions([])`
 *   tetap menghasilkan opsi tunggal `All Airlines` tanpa crash.
 * - `onChange` tidak diberikan (`undefined`): tangani aman dengan optional
 *   chaining `onChange?.(...)`.
 * - Nama maskapai panjang pada layar sempit (360px): gunakan lebar responsif
 *   (`w-full sm:w-auto`) agar tidak terpotong atau meluap ke kanan.
 *
 * ALLOWED DEPENDENCIES:
 * - `react` (`useId`, `useMemo`).
 * - `../../utils/airlines.js` (`createAirlineOptions`).
 * - `lucide-react` (opsional, ikon dekoratif proporsional dengan `aria-hidden="true"`).
 * - Tidak diperbolehkan menambah dependency baru.
 *
 * NON-GOALS:
 * - Tidak mendukung multi-select atau perbandingan beberapa maskapai sekaligus
 *   (FR-01 mengunci satu cakupan aktif pada satu waktu).
 * - Tidak menampilkan KPI, ranking rute, atau tombol Reset internal (Reset
 *   diatur pada `DashboardHeader` / `App.jsx`).
 * - Tidak melakukan validasi dataset atau fetching CSV.
 * - Tidak mengubah `src/sections/` atau modul fondasi.
 *
 * INTEGRATION EXAMPLE:
 * // Di dalam src/layouts/DashboardHeader.jsx:
 * // import AirlineFilter from '../components/filters/AirlineFilter.jsx'
 * //
 * // <AirlineFilter
 * //   airlines={airlines}
 * //   value={airline}
 * //   onChange={onAirlineChange}
 * // />
 *
 * ACCEPTANCE CRITERIA:
 * - Opsi `All Airlines` tampil pertama diikuti seluruh 14 reporting airline
 *   dari dataset Januari 2025 dengan format `CODE — Airline Name`.
 * - Memilih `AA — American Airlines` memanggil `onChange('AA')`.
 * - Memilih `All Airlines` memanggil `onChange('ALL')`.
 * - Perubahan props `value` dari parent (termasuk hasil `reset()`) langsung
 *   memperbarui opsi aktif.
 * - Daftar `airlines` kosong tetap menampilkan `All Airlines` tanpa crash.
 * - Kontrol dapat diakses penuh melalui keyboard dan tidak meluap di 360px.
 *
 * DEFINITION OF DONE:
 * - Default export `AirlineFilter` tersedia pada
 *   `src/components/filters/AirlineFilter.jsx` sesuai kontrak props
 *   `{ airlines, value, onChange }`.
 * - Menggunakan `createAirlineOptions()` tanpa hardcode daftar maskapai.
 * - `npm run lint`, `npm test`, dan `npm run build` lulus tanpa error/warning.
 * - Tidak ada perubahan pada `src/sections/` atau modul fondasi.
 */

import {
  useId,
  useMemo,
} from 'react'

import { createAirlineOptions } from '../../utils/airlines.js'

export default function AirlineFilter({
  airlines,
  value,
  onChange,
}) {
  const selectId = useId()

  const options = useMemo(
    () => createAirlineOptions(Array.isArray(airlines) ? airlines : []),
    [airlines],
  )

  const handleChange = (event) => {
    onChange?.(event.target.value)
  }

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <label
        htmlFor={selectId}
        className="text-xs font-medium text-[#50657B]"
      >
        Reporting Airline
      </label>

      <select
        id={selectId}
        value={value ?? 'ALL'}
        onChange={handleChange}
        className="min-h-11 w-full max-w-full rounded-lg border border-[#DDE5ED] bg-white px-3 py-2 text-sm font-medium text-[#152B43] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087F83] sm:w-auto"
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

