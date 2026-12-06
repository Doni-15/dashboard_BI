/**
 * NEXFORA — DashboardHeader
 *
 * STATUS:
 * TODO — Pending implementation.
 *
 * PURPOSE:
 * Menyediakan header utama aplikasi NEXFORA yang menampilkan identitas
 * produk, periode snapshot dataset secara dinamis, kontrol pemilihan reporting
 * airline (`AirlineFilter`), serta dukungan tombol Reset opsional sesuai
 * kontrak integrasi dan referensi `docs/desktop-airline.png`.
 *
 * RESPONSIBILITY:
 * - Menampilkan identitas utama `NEXFORA` beserta subjudul
 *   `Flight Delay Intelligence`.
 * - Menampilkan periode dataset secara dinamis berdasarkan props `period`
 *   (tanpa hardcode `'January 2025'`).
 * - Mengintegrasikan komponen `AirlineFilter` dan meneruskan props `airlines`,
 *   `value={airline}`, serta `onChange={onAirlineChange}` secara langsung.
 * - Mendukung tombol `Reset` opsional melalui prop `onReset` (apabila
 *   disediakan oleh `App.jsx` dari `dashboard.reset`) tanpa membuat mekanisme
 *   reset mandiri.
 *
 * CONSUMERS:
 * - `src/App.jsx` (diteruskan ke slot `header` pada `DashboardLayout`).
 *
 * PROPS CONTRACT:
 * Kontrak props wajib (sesuai `src/App.jsx` TODO 11 & `docs/FRONTEND_INTEGRATION.md`):
 * - `period` (`string`):
 *   String periode dataset dari `loader.data.metadata.period` (format
 *   `'YYYY-MM'`, mis. `'2025-01'`).
 * - `airline` (`string`):
 *   Kode maskapai aktif dari `dashboard.airline` (`'ALL'` atau kode 2 huruf).
 * - `airlines` (`string[]`):
 *   Daftar kode reporting airline aktual dari `dashboard.airlines`.
 * - `onAirlineChange` (`(airlineCode: string) => void`):
 *   Callback `dashboard.selectAirline` untuk mengubah cakupan maskapai.
 *
 * Usulan prop opsional untuk integrasi Reset (`src/App.jsx` TODO 17 &
 * referensi visual `docs/desktop-airline.png`):
 * - `onReset` (`(() => void) | undefined`):
 *   Callback opsional yang diteruskan dari `dashboard.reset` oleh `App.jsx`.
 *   Jangan mengubah kontrak 4 props wajib di atas secara sepihak; tampilkan
 *   tombol `Reset` HANYA apabila `typeof onReset === 'function'`.
 *
 * IMPLEMENTATION REQUIREMENTS:
 * - Gunakan React dengan JavaScript/JSX dan default export `DashboardHeader`.
 * - Gunakan elemen semantik `<header>` dengan identitas:
 *   - Judul utama `<h1>`: `NEXFORA`.
 *   - Subjudul: `Flight Delay Intelligence`.
 *   - Ikon merek proporsional dari `lucide-react` (mis. `Plane` dengan
 *     `aria-hidden="true"` dalam lencana aksen teal `#087F83` sesuai mockup).
 * - Format string `period` (`YYYY-MM`) menjadi label terbaca (mis. `'2025-01'`
 *   → `'January 2025'`) menggunakan pemetaan bulan murni tanpa konversi zona
 *   waktu `new Date()` yang rawan meleset satu bulan/hari, dengan fallback
 *   aman menampilkan nilai `period` apa adanya atau `'N/A'` bila kosong.
 * - Integrasikan `AirlineFilter` dari `../components/filters/AirlineFilter.jsx`
 *   (jangan membuat elemen `<select>` filter maskapai kedua secara terpisah):
 *   `<AirlineFilter airlines={airlines} value={airline} onChange={onAirlineChange} />`.
 * - Apabila `typeof onReset === 'function'`, tampilkan `<button type="button">`
 *   berlabel `Reset` yang memanggil `onReset()` tepat satu kali. JANGAN
 *   mensimulasikan reset dengan memanggil `onAirlineChange('ALL')` sendiri,
 *   karena `dashboard.reset()` juga mengembalikan `timeMetric` ke `'rate'`.
 * - Jangan memanggil `useDashboardData()` atau `useDashboardState()`.
 * - Jangan menyimpan state pilihan maskapai internal.
 *
 * DATA RULES:
 * - Periode wajib berasal dari props `period`; jangan melakukan hardcode
 *   `'January 2025'` atau `'2025-01'`.
 * - Daftar maskapai wajib diteruskan utuh dari props `airlines` ke
 *   `AirlineFilter` tanpa hardcode 14 maskapai.
 *
 * INTERACTION:
 * - Pergantian pilihan di `AirlineFilter` memanggil `onAirlineChange(code)`.
 * - Klik tombol `Reset` (jika `onReset` disediakan) memanggil `onReset()`.
 * - Tidak melakukan pemanggilan beberapa callback berantai dalam satu event.
 *
 * VISUAL REQUIREMENTS:
 * - Mengikuti `docs/desktop-airline.png` dan token NEXFORA:
 *   - Bar identitas atas: latar Navy `#142D46`, teks putih, subjudul slate
 *     terang kontras tinggi, lencana periode dengan ikon `Calendar`
 *     (`aria-hidden="true"`).
 *   - Bar/area filter maskapai: mudah dijangkau (baik menyatu rapi di header
 *     atau dalam strip kontrol putih `#FFFFFF` berborder `#DDE5ED` di bawah
 *     bar navy seperti pada `docs/desktop-airline.png`).
 *   - Font `Inter`, ukuran target sentuh kontrol utama minimal `min-h-11`.
 * - Mendukung wrapping yang bersih (`flex-wrap`) pada viewport sempit `360px`
 *   tanpa clipping kontrol maupun horizontal overflow.
 * - Apabila dibuat sticky pada desktop, pastikan tidak menutupi konten utama
 *   atau focus target saat navigasi keyboard (disarankan non-sticky pada layar
 *   mobile sempit agar ruang baca tetap lega).
 *
 * ACCESSIBILITY:
 * - Menggunakan `<header>` semantik dan satu `<h1>` untuk identitas aplikasi.
 * - Kontrol `AirlineFilter` dan tombol `Reset` dapat dioperasikan penuh via
 *   keyboard dengan indikator `focus-visible` yang jelas.
 * - Kontras teks pada latar Navy `#142D46` dan surface `#FFFFFF` wajib
 *   memenuhi WCAG AA (≥ 4.5:1).
 * - Seluruh ikon dekoratif (`Plane`, `Calendar`, `RotateCcw`) menggunakan
 *   `aria-hidden="true"`.
 *
 * EDGE CASES:
 * - `period` kosong, `null`, atau format non-`YYYY-MM`: tampilkan fallback
 *   aman (`period` mentah atau `'N/A'`) tanpa error.
 * - `airlines` kosong `[]`: `AirlineFilter` tetap menampilkan `All Airlines`.
 * - `onReset` tidak diteruskan (`undefined`): komponen tetap berfungsi penuh
 *   hanya dengan 4 props wajib tanpa error.
 * - Layar mobile `360px`: judul, badge periode, dropdown maskapai, dan tombol
 *   Reset tersusun rapi tanpa memicu horizontal overflow halaman.
 *
 * ALLOWED DEPENDENCIES:
 * - `react` (opsional bila stateless murni).
 * - `../components/filters/AirlineFilter.jsx`.
 * - `lucide-react` (`Plane`, `Calendar`, `RotateCcw`, proporsional dengan
 *   `aria-hidden="true"`).
 * - Tidak diperbolehkan menambah dependency baru.
 *
 * NON-GOALS:
 * - Tidak merender `MethodologyPanel` atau modal metodologi (dikelola melalui
 *   slot `methodology` pada `DashboardLayout` di `App.jsx`).
 * - Tidak menambahkan filter tanggal, filter ambang, pencarian rute, atau
 *   perbandingan multi-maskapai.
 * - Tidak memanggil hooks aplikasi atau mengubah `src/App.jsx` maupun
 *   `src/sections/`.
 *
 * INTEGRATION EXAMPLE:
 * // Sesuai TODO 11 & TODO 17 pada src/App.jsx:
 * // import DashboardHeader from './layouts/DashboardHeader.jsx'
 * //
 * // <DashboardHeader
 * //   period={loader.data.metadata.period}
 * //   airline={dashboard.airline}
 * //   airlines={dashboard.airlines}
 * //   onAirlineChange={dashboard.selectAirline}
 * // />
 * //
 * // // Dengan dukungan tombol Reset opsional:
 * // <DashboardHeader
 * //   period={loader.data.metadata.period}
 * //   airline={dashboard.airline}
 * //   airlines={dashboard.airlines}
 * //   onAirlineChange={dashboard.selectAirline}
 * //   onReset={dashboard.reset}
 * // />
 *
 * ACCEPTANCE CRITERIA:
 * - Identitas `NEXFORA` dan `Flight Delay Intelligence` ditampilkan jelas.
 * - Periode mengikuti props `period` secara dinamis (teruji dengan `'2025-01'`
 *   maupun periode alternatif seperti `'2026-07'`).
 * - `AirlineFilter` menampilkan seluruh pilihan maskapai dari dataset aktual
 *   dan memanggil `onAirlineChange(code)`.
 * - Apabila `onReset` diberikan, klik Reset memanggil `onReset()` tepat satu
 *   kali; bila `onReset` tidak diberikan, komponen tetap bekerja tanpa error.
 * - Header responsif pada 360px–1440px tanpa horizontal overflow.
 * - Tidak terdapat duplikasi state analitis.
 *
 * DEFINITION OF DONE:
 * - Default export `DashboardHeader` tersedia pada
 *   `src/layouts/DashboardHeader.jsx` sesuai kontrak props wajib
 *   `{ period, airline, airlines, onAirlineChange }` (+ opsional `onReset`).
 * - Mengintegrasikan `AirlineFilter.jsx` tanpa membuat filter duplikat.
 * - `npm run lint`, `npm test`, dan `npm run build` lulus tanpa error/warning.
 * - Tidak ada perubahan pada `src/sections/` atau modul fondasi.
 */
