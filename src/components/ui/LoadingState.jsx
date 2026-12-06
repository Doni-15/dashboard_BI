/**
 * NEXFORA — LoadingState
 *
 * STATUS:
 * TODO — Pending implementation.
 *
 * PURPOSE:
 * Menyediakan tampilan status pemuatan awal (serta proses retry pemuatan
 * ulang) yang informatif dan aksesibel ketika `loader.isLoading === true`,
 * sebelum dataset runtime selesai dimuat dan divalidasi oleh Data Foundation.
 *
 * RESPONSIBILITY:
 * - Menampilkan indikator pemuatan berbahasa Inggris yang jelas dengan
 *   semantik status aksesibel.
 * - Opsional menampilkan kerangka (skeleton) struktural ringan yang selaras
 *   dengan desain dashboard tanpa menampilkan angka KPI atau grafik palsu.
 * - Tetap murni presentasional tanpa side effect, tanpa timer artifisial, dan
 *   tanpa pemanggilan hook data.
 *
 * CONSUMERS:
 * - `src/App.jsx` (dirender secara eksklusif ketika `loader.isLoading === true`,
 *   termasuk saat pengguna menekan Retry dari `ErrorState`).
 *
 * PROPS CONTRACT:
 * - Tidak membutuhkan props wajib (`LoadingState()`).
 *
 * IMPLEMENTATION REQUIREMENTS:
 * - Gunakan React dengan JavaScript/JSX dan default export `LoadingState`.
 * - Gunakan struktur halaman yang konsisten dengan latar dashboard (`bg-[#F3F6F9]`)
 *   dan teks utama (`text-[#152B43]`) pada `min-h-screen`.
 * - Sertakan elemen beratribut `role="status"` dan `aria-live="polite"` dengan
 *   pesan bahasa Inggris yang jelas (mis. `'Loading NEXFORA flight delay dataset...'`).
 * - Apabila menggunakan animasi spinner (`Loader2` dari `lucide-react`) atau
 *   pulse skeleton, wajib menghormati reduced motion (`motion-safe:animate-spin`
 *   / `motion-safe:animate-pulse`) sesuai NFR-06 dan `docs/HANDOVER.md`.
 * - Jangan menampilkan angka KPI dummy/placeholder numerik (seperti `0`,
 *   `0.00%`, atau data lama) yang dapat disalahartikan sebagai hasil analisis.
 * - Jangan membuat timer `setTimeout`/`setInterval` untuk menahan tampilan
 *   loading secara artifisial.
 * - Jangan memanggil `useDashboardData()` atau melakukan `fetch()` sendiri.
 *
 * DATA RULES:
 * - Komponen tidak membaca atau mengakses `loader.data` maupun `dashboard`
 *   (pada status loading, `loader.data` bernilai `null`).
 *
 * INTERACTION:
 * - Non-interaktif; menunggu siklus pemuatan pada `App.jsx` beralih ke
 *   `'ready'` atau `'error'`.
 *
 * VISUAL REQUIREMENTS:
 * - Selaras dengan identitas Enterprise BI NEXFORA (`#142D46`, `#152B43`,
 *   `#50657B`, `#F3F6F9`, `#FFFFFF`, `#DDE5ED`, `#087F83`).
 * - Font `Inter`, bersih, rapi, responsif pada desktop (1280px–1440px),
 *   tablet (768px), dan mobile (360px) tanpa horizontal overflow.
 * - Skeleton (bila disertakan) bersifat dekoratif (`aria-hidden="true"`) dan
 *   tidak menyerupai data nyata.
 *
 * ACCESSIBILITY:
 * - Menggunakan `role="status"` dan `aria-live="polite"`.
 * - Ikon spinner dan blok skeleton menggunakan `aria-hidden="true"`.
 * - Menghormati `prefers-reduced-motion` lewat utility `motion-safe:*`.
 * - Kontras teks memenuhi WCAG AA.
 *
 * EDGE CASES:
 * - Ditampilkan ulang saat pengguna memicu `loader.retry()` dari `ErrorState`:
 *   tidak boleh meninggalkan pesan error atau hasil analisis lama.
 * - Lingkungan dengan `prefers-reduced-motion: reduce`: tetap terbaca jelas
 *   melalui teks status meskipun animasi nonaktif.
 *
 * ALLOWED DEPENDENCIES:
 * - `react` (opsional bila stateless murni).
 * - `lucide-react` (`Loader2`, opsional dengan `aria-hidden="true"`).
 * - Tidak diperbolehkan menambah dependency baru.
 *
 * NON-GOALS:
 * - Tidak melakukan data fetching, parsing CSV, atau retry otomatis.
 * - Tidak memanggil `useDashboardData()` atau `useDashboardState()`.
 * - Tidak menampilkan angka KPI atau grafik sementara.
 * - Tidak mengubah `src/App.jsx`, `src/sections/`, atau modul fondasi.
 *
 * INTEGRATION EXAMPLE:
 * // Sesuai TODO 04 & TODO 07 pada src/App.jsx:
 * // import LoadingState from './components/ui/LoadingState.jsx'
 * //
 * // if (loader.isLoading) {
 * //   return <LoadingState />
 * // }
 *
 * ACCEPTANCE CRITERIA:
 * - Dapat dirender tanpa props apa pun tanpa error atau warning.
 * - Status loading berbahasa Inggris terbaca oleh pengguna dan screen reader.
 * - Tidak menampilkan angka KPI palsu atau data lama.
 * - Tidak menimbulkan side effect, timer, atau permintaan jaringan.
 * - Responsif pada 360px–1440px dan menghormati reduced motion.
 *
 * DEFINITION OF DONE:
 * - Default export `LoadingState` tersedia pada
 *   `src/components/ui/LoadingState.jsx` tanpa props wajib.
 * - `npm run lint`, `npm test`, dan `npm run build` lulus tanpa error/warning.
 * - Tidak ada perubahan pada `src/sections/` atau modul fondasi.
 */

import { Loader2 } from 'lucide-react'

export default function LoadingState() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F3F6F9] px-4 py-12 text-[#152B43]">
      <div className="w-full max-w-md rounded-xl border border-[#DDE5ED] bg-white p-6 shadow-xs">
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-3"
        >
          <Loader2
            className="mt-0.5 h-5 w-5 shrink-0 text-[#087F83] motion-safe:animate-spin"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#152B43]">
              Loading NEXFORA flight delay dataset...
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#50657B]">
              Validating runtime schema and preparing operational metrics.
            </p>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="mt-5 space-y-2.5"
        >
          <div className="h-3 w-3/4 rounded bg-[#F3F6F9] motion-safe:animate-pulse" />
          <div className="h-3 w-full rounded bg-[#F3F6F9] motion-safe:animate-pulse" />
          <div className="h-3 w-2/3 rounded bg-[#F3F6F9] motion-safe:animate-pulse" />
        </div>
      </div>
    </div>
  )
}

