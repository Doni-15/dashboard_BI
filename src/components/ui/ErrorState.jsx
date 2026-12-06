/**
 * NEXFORA — ErrorState
 *
 * STATUS:
 * TODO — Pending implementation.
 *
 * PURPOSE:
 * Menyediakan tampilan kesalahan pemuatan dataset runtime yang aman dan jelas
 * ketika `loader.isError === true`, disertai tombol `Retry` agar pengguna
 * dapat memuat ulang dataset tanpa menyegarkan halaman browser secara manual.
 *
 * RESPONSIBILITY:
 * - Menampilkan pesan kegagalan pemuatan data berbahasa Inggris yang aman dan
 *   mudah dipahami pengguna tanpa membocorkan stack trace internal.
 * - Menyediakan kontrol tombol `Retry` yang memanggil callback `onRetry()`
 *   tepat satu kali saat diklik atau diaktifkan via keyboard.
 * - Membedakan kondisi error sistem/data secara tegas dari dataset kosong
 *   yang valid (`EmptyState`) maupun angka KPI nol.
 *
 * CONSUMERS:
 * - `src/App.jsx` (dirender ketika `loader.isError === true` dengan props
 *   `error={loader.error}` dan `onRetry={loader.retry}`).
 *
 * PROPS CONTRACT:
 * - `error` (`Error | null`):
 *   Objek error dari `useDashboardData()` (`src/hooks/useDashboardData.js`
 *   menormalisasi kegagalan menjadi instance `Error` atau `null`). Komponen
 *   wajib tetap defensif apabila `error` bernilai `null`, `undefined`, atau
 *   tidak memiliki properti `message` yang tidak kosong.
 * - `onRetry` (`(() => void) | undefined`):
 *   Callback `loader.retry` dari `useDashboardData()` untuk memicu percobaan
 *   pemuatan ulang dataset melalui Data Foundation.
 *
 * IMPLEMENTATION REQUIREMENTS:
 * - Gunakan React dengan JavaScript/JSX dan default export `ErrorState`.
 * - Ekstrak pesan error secara aman:
 *   `const detailMessage = typeof error?.message === 'string' && error.message.trim() !== '' ? error.message.trim() : 'Unable to load the runtime dataset. Please check your connection and try again.'`
 * - JANGAN merender `error.stack`, `error.cause` mentah, atau struktur objek
 *   internal JavaScript ke antarmuka.
 * - Gunakan elemen semantik dengan `role="alert"` agar kegagalan pemuatan
 *   segera diumumkan oleh teknologi bantu.
 * - Sediakan tombol `<button type="button" onClick={handleRetry}>Retry</button>`
 *   (hanya panggil `onRetry?.()` sekali per klik; bila `typeof onRetry !== 'function'`,
 *   nonaktifkan atau sembunyikan tombol secara aman tanpa melempar TypeError).
 * - Jangan melakukan `fetch()`, reload halaman (`window.location.reload()`),
 *   atau auto-retry berbasis timer di dalam komponen.
 * - Jangan menampilkan nilai KPI nol atau data analisis lama di balik error.
 *
 * DATA RULES:
 * - Komponen tidak membaca, memodifikasi, atau menyusun ulang dataset.
 * - Seluruh proses retry diserahkan sepenuhnya kepada callback `onRetry` dari
 *   `useDashboardData()`.
 *
 * INTERACTION:
 * - Satu klik (atau tekan `Enter`/`Space`) pada tombol `Retry` memanggil
 *   `onRetry()` tepat satu kali, yang memindahkan `useDashboardData()` kembali
 *   ke status `'loading'` (`LoadingState`).
 * - Tidak ada pemanggilan ganda atau retry otomatis di latar belakang.
 *
 * VISUAL REQUIREMENTS:
 * - Selaras dengan gaya Enterprise BI NEXFORA (`#142D46`, `#152B43`, `#50657B`,
 *   `#F3F6F9`, `#FFFFFF`, `#DDE5ED`, `#087F83`, `#AD650E`) dengan aksen alert
 *   yang proporsional (mis. border/badge rose/red lembut atau amber gelap
 *   dengan kontras teks ≥ 4.5:1) agar jelas dibedakan dari `EmptyState`.
 * - Tombol `Retry` memiliki target sentuh memadai (`min-h-11`), gaya kontras
 *   tinggi (mis. `bg-[#142D46] text-white`), dan font `Inter`.
 * - Responsif dan terpusat rapi pada viewport `360px`–`1440px` tanpa
 *   horizontal overflow.
 *
 * ACCESSIBILITY:
 * - Menggunakan `role="alert"` (assertive live region) dengan judul semantik.
 * - Tombol `Retry` menggunakan `<button type="button">` dengan `focus-visible`
 *   yang jelas (`#087F83`).
 * - Ikon (`AlertCircle` / `RotateCcw` dari `lucide-react`) menggunakan
 *   `aria-hidden="true"`.
 * - Kontras warna memenuhi WCAG AA.
 *
 * EDGE CASES:
 * - `error` bernilai `null`, `undefined`, atau `new Error('')`: tampilkan
 *   pesan fallback aman berbahasa Inggris tanpa crash.
 * - `error.message` sangat panjang (mis. URL gagal + status HTTP 404/500):
 *   gunakan `break-words` agar tidak memicu horizontal overflow pada `360px`.
 * - `onRetry` tidak diberikan (`undefined`): tidak menimbulkan crash saat
 *   render atau interaksi.
 *
 * ALLOWED DEPENDENCIES:
 * - `react` (opsional bila stateless murni).
 * - `lucide-react` (`AlertCircle`, `RotateCcw`, opsional sebagai ikon dekoratif).
 * - Tidak diperbolehkan menambah dependency baru.
 *
 * NON-GOALS:
 * - Tidak menggantikan `EmptyState.jsx` untuk kondisi analitis valid tanpa
 *   kandidat (seperti G4 tanpa rute eligible).
 * - Tidak memanggil `loadDashboardData()` atau `useDashboardData()` sendiri.
 * - Tidak mengubah `src/App.jsx`, `src/sections/`, atau modul fondasi.
 *
 * INTEGRATION EXAMPLE:
 * // Sesuai TODO 04 & TODO 08 pada src/App.jsx:
 * // import ErrorState from './components/ui/ErrorState.jsx'
 * //
 * // if (loader.isError) {
 * //   return (
 * //     <ErrorState
 * //       error={loader.error}
 * //       onRetry={loader.retry}
 * //     />
 * //   )
 * // }
 *
 * ACCEPTANCE CRITERIA:
 * - Pesan error ditampilkan secara aman tanpa stack trace.
 * - `error === null` atau `new Error('')` tetap merender fallback aman tanpa crash.
 * - Klik tombol `Retry` memanggil `onRetry()` tepat satu kali.
 * - Tidak terjadi crash apabila `onRetry` tidak diberikan.
 * - Dapat dioperasikan penuh via keyboard dan terdeteksi sebagai `role="alert"`.
 *
 * DEFINITION OF DONE:
 * - Default export `ErrorState` tersedia pada
 *   `src/components/ui/ErrorState.jsx` sesuai kontrak props
 *   `{ error, onRetry }`.
 * - `npm run lint`, `npm test`, dan `npm run build` lulus tanpa error/warning.
 * - Tidak ada perubahan pada `src/sections/` atau modul fondasi.
 */

import {
  AlertCircle,
  RotateCcw,
} from 'lucide-react'

const FALLBACK_ERROR_MESSAGE =
  'Unable to load the runtime dataset. Please check your connection and try again.'

export default function ErrorState({
  error,
  onRetry,
}) {
  const detailMessage =
    typeof error?.message === 'string' && error.message.trim() !== ''
      ? error.message.trim()
      : FALLBACK_ERROR_MESSAGE

  const canRetry = typeof onRetry === 'function'

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F3F6F9] px-4 py-12 text-[#152B43]">
      <div
        role="alert"
        className="w-full max-w-lg rounded-xl border border-rose-200 bg-white p-6 shadow-xs"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-700">
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="text-base font-semibold text-[#152B43]">
              Unable to load dataset
            </h1>
            <p className="mt-1.5 break-words text-sm leading-relaxed text-[#50657B]">
              {detailMessage}
            </p>

            {canRetry && (
              <button
                type="button"
                onClick={() => onRetry()}
                className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#142D46] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1e3f61] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087F83]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Retry
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

