/**
 * NEXFORA — EmptyState
 *
 * STATUS:
 * TODO — Pending implementation.
 *
 * PURPOSE:
 * Menyediakan komponen tampilan status kosong / analitis tidak tersedia yang
 * konsisten dan netral ketika suatu section tidak memiliki kandidat eligible,
 * tidak memiliki keterlambatan, atau tidak memiliki data penyebab tercatat.
 *
 * RESPONSIBILITY:
 * - Merender pesan penjelasan dari props `message` secara jelas dan ringkas.
 * - Membedakan kondisi "analisis tidak tersedia" dari kondisi error pemuatan
 *   (`ErrorState`) maupun dari nilai KPI nol yang valid (`0`, `0.00%`).
 * - Tetap pasif (read-only) tanpa mengubah threshold, pilihan pengguna, atau
 *   data section lain yang masih valid.
 *
 * CONSUMERS:
 * - `src/sections/IndustryOverview.jsx` (saat `!overallCauseAnalysis?.hasCauseData`)
 * - `src/sections/RouteAnalysisSection.jsx` (saat ranking kosong, mis. `G4`)
 * - `src/sections/TimeAnalysisSection.jsx` (saat `!timeAnalysis`)
 * - `src/sections/CauseAnalysisSection.jsx` (saat `!causeAnalysis` atau `!hasCauseData`)
 * - `src/sections/DecisionSupportSection.jsx` (opsional saat `!hasAnalysis`)
 *   (Jangan mengubah file section dari branch komponen ini.)
 *
 * PROPS CONTRACT:
 * - `message` (`string`):
 *   Pesan penjelasan berbahasa Inggris yang sudah disusun oleh section induk
 *   atau Analytics Engine (mis. `'No route meets the minimum valid arrival
 *   requirement.'`).
 *
 * IMPLEMENTATION REQUIREMENTS:
 * - Gunakan React dengan JavaScript/JSX dan default export `EmptyState`.
 * - Render wadah semantik dengan `role="status"` agar perubahan kondisi kosong
 *   ketika pengguna berganti maskapai (mis. AA → G4) dapat dikenali secara
 *   halus oleh teknologi bantu.
 * - Tampilkan teks `message` apa adanya (dengan fallback aman bila `message`
 *   kosong/tidak tersedia, mis. `'Analysis data is unavailable for the current selection.'`).
 * - Apabila menampilkan ikon (mis. `Info` dari `lucide-react`), tandai sebagai
 *   elemen dekoratif (`aria-hidden="true"`).
 * - Gunakan tampilan netral informatif (latar `#F3F6F9`, border `#DDE5ED`,
 *   teks `#50657B` / `#152B43`), BUKAN tampilan error merah.
 *
 * DATA RULES:
 * - Jangan mengarang nilai nol palsu (`0%`, `0 min`), jangan menurunkan
 *   threshold `minRoute`/`minTime`, dan jangan menghitung penyebab kondisi
 *   kosong secara mandiri di dalam komponen.
 *
 * INTERACTION:
 * - Tidak memiliki aksi retry otomatis, tombol reset, atau pilihan rute/blok
 *   alternatif.
 * - Tidak memodifikasi state parent atau menghapus KPI valid pada section lain.
 *
 * VISUAL REQUIREMENTS:
 * - Mengikuti token NEXFORA:
 *   - Latar `#F3F6F9`, border `#DDE5ED`, teks `#50657B` (dengan kontras ≥ 4.5:1),
 *     radius `rounded-lg`, padding `p-4`, font `Inter`, `text-sm leading-relaxed`.
 * - Mendukung teks pesan panjang dengan wrapping yang bersih (`min-w-0 break-words`)
 *   tanpa horizontal overflow pada layar mobile `360px`.
 *
 * ACCESSIBILITY:
 * - Menggunakan `role="status"` (live region polite implisit).
 * - Ikon menggunakan `aria-hidden="true"`.
 * - Kontras warna memenuhi WCAG AA.
 *
 * EDGE CASES:
 * - `message` berupa string kosong `''`, `null`, atau `undefined`: tampilkan
 *   pesan fallback netral berbahasa Inggris tanpa crash.
 * - `message` sangat panjang (beberapa kalimat termasuk angka threshold dan
 *   penjelasan cakupan): tetap rapi dan terbaca pada viewport 360px–1440px.
 *
 * ALLOWED DEPENDENCIES:
 * - `react` (opsional bila stateless murni).
 * - `lucide-react` (`Info`, opsional sebagai ikon dekoratif).
 * - Tidak diperbolehkan menambah dependency baru.
 *
 * NON-GOALS:
 * - Tidak menggantikan `ErrorState.jsx` untuk kegagalan HTTP/schema loading.
 * - Tidak melakukan retry pemuatan data atau mengubah filter.
 * - Tidak mengubah `src/sections/` atau modul fondasi.
 *
 * INTEGRATION EXAMPLE:
 * // Sesuai TODO(integrasi) pada RouteAnalysisSection, TimeAnalysisSection,
 * // CauseAnalysisSection, dan IndustryOverview:
 * // import EmptyState from '../components/ui/EmptyState.jsx'
 * //
 * // <EmptyState message={unavailableMessage} />
 *
 * ACCEPTANCE CRITERIA:
 * - Pesan dari props `message` ditampilkan jelas dengan gaya netral (bukan
 *   error merah).
 * - Tidak menampilkan angka KPI nol semu dan tidak menyerupai kartu KPI.
 * - Tidak mengubah data atau state parent.
 * - Responsif pada 360px–1440px termasuk untuk pesan panjang.
 *
 * DEFINITION OF DONE:
 * - Default export `EmptyState` tersedia pada
 *   `src/components/ui/EmptyState.jsx` sesuai kontrak props `{ message }`.
 * - `npm run lint`, `npm test`, dan `npm run build` lulus tanpa error/warning.
 * - Tidak ada perubahan pada `src/sections/` atau modul fondasi.
 */

import { Info } from 'lucide-react'

const FALLBACK_MESSAGE = 'Analysis data is unavailable for the current selection.'

export default function EmptyState({ message }) {
  const displayMessage =
    typeof message === 'string' && message.trim() !== ''
      ? message.trim()
      : FALLBACK_MESSAGE

  return (
    <div
      role="status"
      className="flex min-w-0 items-start gap-2.5 rounded-lg border border-[#DDE5ED] bg-[#F3F6F9] p-4 text-sm leading-relaxed text-[#50657B]"
    >
      <Info
        className="mt-0.5 h-4 w-4 shrink-0 text-[#50657B]"
        aria-hidden="true"
      />
      <p className="min-w-0 break-words">
        {displayMessage}
      </p>
    </div>
  )
}

