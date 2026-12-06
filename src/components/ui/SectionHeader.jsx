/**
 * NEXFORA — SectionHeader
 *
 * STATUS:
 * TODO — Pending implementation.
 *
 * PURPOSE:
 * Menyediakan komponen header panel yang konsisten dan dapat digunakan ulang
 * di seluruh section dashboard NEXFORA untuk menampilkan judul, deskripsi
 * konteks, serta slot elemen pendukung (seperti badge AQ, pill eligible
 * count, `InfoTooltip`, atau kontrol aksi).
 *
 * RESPONSIBILITY:
 * - Merender judul section menggunakan elemen heading HTML semantik yang sesuai.
 * - Merender deskripsi/konteks opsional di bawah judul.
 * - Menyediakan slot `children` yang fleksibel di sisi kanan/bawah (wrap rapi
 *   pada layar sempit) untuk badge, tooltip, atau kontrol filter dari parent.
 * - Menjaga konsistensi tipografi, warna, dan spacing antarsection tanpa
 *   menggandakan container card milik section induk.
 *
 * CONSUMERS:
 * - `src/sections/IndustryOverview.jsx`
 * - `src/sections/RouteAnalysisSection.jsx`
 * - `src/sections/TimeAnalysisSection.jsx`
 * - `src/sections/CauseAnalysisSection.jsx`
 * - `src/sections/DecisionSupportSection.jsx`
 *   (Jangan mengubah file section dari branch komponen ini.)
 *
 * PROPS CONTRACT:
 * - `title` (`string`):
 *   Judul panel berbahasa Inggris (mis. `'Route Ranking'`,
 *   `'Departure Time Analysis'`, `'Delay Cause Analysis'`, `'Decision Support'`).
 * - `description` (`string | ReactNode | undefined`):
 *   Deskripsi singkat atau konteks cakupan (mis. `'Top 10 directed routes ·
 *   Minimum 100 valid arrivals'` atau `'EGE → DFW · 12:00–17:59'`).
 * - `children` (`ReactNode | undefined`):
 *   Slot opsional untuk elemen pendukung dari parent (mis. badge `'AQ-01'`,
 *   badge status, `InfoTooltip`, atau pill jumlah rute eligible).
 * - Catatan ergonomis non-breaking: boleh meneruskan prop opsional `id`
 *   (untuk tautan `aria-labelledby` pada `<section>` induk) dan `as`
 *   (`'h2' | 'h3'`, default `'h2'`) tanpa mengubah kontrak inti
 *   `{ title, description, children }`.
 *
 * IMPLEMENTATION REQUIREMENTS:
 * - Gunakan React dengan JavaScript/JSX dan default export `SectionHeader`.
 * - Gunakan elemen semantik `<header>` dengan tata letak flex responsif
 *   (`flex flex-wrap items-start justify-between gap-3`) dan `min-w-0` pada
 *   kolom teks agar judul panjang dapat wrap tanpa menyebabkan overflow.
 * - Render heading semantik (`<h2>` secara default) untuk `title`.
 * - Render `description` hanya apabila disediakan (`description != null && description !== ''`).
 * - Render wadah slot `children` (`flex flex-wrap items-center gap-2`) hanya
 *   apabila `children` tersedia.
 * - Jangan membungkus komponen dengan container card (`border`, `bg-white`,
 *   `rounded-xl`, `p-6`) karena pembungkus card adalah tanggung jawab section
 *   induk.
 * - Jangan melakukan hardcode label `'AQ-01'`, `'AQ-02'`, `'AQ-03'`, atau
 *   identitas section tertentu di dalam `SectionHeader`.
 *
 * DATA RULES:
 * - Komponen tidak melakukan perhitungan, formatting angka analitis, atau
 *   pembacaan config/metadata secara langsung; seluruh teks dan konteks
 *   diterima melalui props.
 *
 * INTERACTION:
 * - Komponen tidak mengelola state; interaksi pada elemen di dalam `children`
 *   (mis. `InfoTooltip` atau kontrol filter) dikelola oleh komponen anak
 *   masing-masing.
 *
 * VISUAL REQUIREMENTS:
 * - Mengikuti `docs/desktop-airline.png` dan token NEXFORA:
 *   - Judul: `#152B43`, `text-lg font-semibold`, font `Inter`.
 *   - Deskripsi: `#50657B`, `text-sm`.
 *   - Spacing rapi dan konsisten dengan delapan section aktual di `src/sections/`.
 * - Hindari ornamen visual atau border bawah paksa yang bertabrakan dengan
 *   tata letak internal masing-masing section.
 *
 * ACCESSIBILITY:
 * - Heading level semantik (`<h2>` default, atau `<h3>` bila ditempatkan di
 *   dalam sub-section yang sudah memiliki `<h2>` seperti pada `IndustryOverview`).
 * - Kontras judul (`#152B43`) dan deskripsi (`#50657B`) di atas `#FFFFFF`
 *   memenuhi WCAG AA.
 *
 * EDGE CASES:
 * - Dipanggil tanpa `description` dan tanpa `children`: tampil rapi hanya
 *   dengan judul.
 * - Dipanggil dengan `description` berupa `ReactNode` (mis. teks + tooltip):
 *   gunakan elemen container yang valid (hindari menempatkan elemen blok di
 *   dalam `<p>`).
 * - Judul atau deskripsi sangat panjang pada layar `360px`: teks wrap secara
 *   wajar dan slot `children` turun ke baris berikutnya tanpa overflow.
 *
 * ALLOWED DEPENDENCIES:
 * - `react` (opsional bila stateless murni).
 * - Tidak diperbolehkan menambah dependency baru.
 *
 * NON-GOALS:
 * - Tidak bertindak sebagai card/panel wrapper.
 * - Tidak menampilkan KPI, chart, atau empty state.
 * - Tidak mengubah `src/sections/` atau modul fondasi.
 *
 * INTEGRATION EXAMPLE:
 * // Sesuai TODO(integrasi) pada DecisionSupportSection.jsx dan section AQ:
 * // import SectionHeader from '../components/ui/SectionHeader.jsx'
 * //
 * // <SectionHeader
 * //   title="Decision Support"
 * //   description="Operational investigation guidance"
 * // >
 * //   <span className="rounded-md bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900">
 * //     Priority analysis
 * //   </span>
 * // </SectionHeader>
 *
 * ACCEPTANCE CRITERIA:
 * - Berfungsi penuh dengan dan tanpa `description` serta dengan dan tanpa
 *   `children`.
 * - Judul panjang dan beberapa badge di `children` tidak menyebabkan
 *   horizontal overflow pada viewport `360px`.
 * - Tidak menggandakan container card milik section induk.
 *
 * DEFINITION OF DONE:
 * - Default export `SectionHeader` tersedia pada
 *   `src/components/ui/SectionHeader.jsx` sesuai kontrak props
 *   `{ title, description, children }`.
 * - `npm run lint`, `npm test`, dan `npm run build` lulus tanpa error/warning.
 * - Tidak ada perubahan pada `src/sections/` atau modul fondasi.
 */

export default function SectionHeader({
  title,
  description,
  children,
  id,
  as = 'h2',
}) {
  const Heading = as === 'h3' ? 'h3' : 'h2'
  const hasDescription =
    description !== null &&
    description !== undefined &&
    description !== ''
  const hasChildren =
    children !== null &&
    children !== undefined &&
    children !== false

  return (
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0 flex-1">
        <Heading
          id={id}
          className="break-words text-lg font-semibold text-[#152B43]"
        >
          {title}
        </Heading>

        {hasDescription && (
          <div className="mt-1 break-words text-sm text-[#50657B]">
            {description}
          </div>
        )}
      </div>

      {hasChildren && (
        <div className="flex flex-wrap items-center gap-2">
          {children}
        </div>
      )}
    </header>
  )
}

