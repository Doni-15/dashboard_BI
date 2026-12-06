/**
 * NEXFORA — KpiCard
 *
 * STATUS:
 * TODO — Pending implementation.
 *
 * PURPOSE:
 * Menyediakan komponen kartu KPI yang dapat digunakan kembali (reusable)
 * untuk menyajikan satu indikator operasional atau industri secara ringkas,
 * presisi, dan mudah dipindai pada mode All Airlines maupun Selected Airline.
 *
 * RESPONSIBILITY:
 * - Merender label indikator, nilai utama yang sudah diformat oleh consumer,
 *   serta deskripsi/konteks penyebut opsional (termasuk dukungan `InfoTooltip`
 *   melalui `description` bila diperlukan).
 * - Menjaga keterbacaan angka besar dan konsistensi tipografi tabular tanpa
 *   menyebabkan overflow pada berbagai lebar kolom.
 * - Tetap agnostik terhadap grid halaman dan domain maskapai tertentu.
 *
 * CONSUMERS:
 * - `src/sections/IndustryOverview.jsx` (4 KPI industri)
 * - `src/sections/OperationalSummary.jsx` (6 KPI maskapai terpilih)
 *   (Akan menggantikan markup `<article>` KPI inline saat integrasi; jangan
 *   mengubah kedua file section tersebut dari branch komponen ini.)
 *
 * PROPS CONTRACT:
 * - `label` (`string`):
 *   Nama indikator berbahasa Inggris (mis. `'Total Flights'`, `'Delay Rate'`,
 *   `'Delay Impact'`, `'Average Delay'`).
 * - `value` (`string | number`):
 *   Nilai tampilan yang sudah diformat oleh consumer menggunakan formatter
 *   bersama (`'539,747'`, `'18.79%'`, `'1,109,966 min'`, `'80.08 min'`,
 *   `'0'`, `'0.00%'`, `'N/A'`). Apabila angka `0` diteruskan secara langsung,
 *   wajib tetap dirender sebagai `'0'` (bukan dianggap nilai kosong).
 * - `description` (`string | ReactNode | undefined`):
 *   Konteks tambahan di bawah nilai utama (mis. `'Denominator: 522,269 valid arrivals'`,
 *   `'Arrival delay ≥ 15 min'`, atau elemen teks + `InfoTooltip`).
 * - Catatan non-breaking (opsional untuk keselarasan mockup `docs/desktop-airline.png`):
 *   `OperationalSummary.jsx` dan `IndustryOverview.jsx` saat ini memberi aksen
 *   atas amber (`border-t-4 border-t-[#AD650E]`) pada kartu `Delay Rate`.
 *   Komponen boleh mendukung prop opsional tambahan `highlight?: boolean`
 *   (default `false`) selama kontrak wajib `{ label, value, description }`
 *   tetap berfungsi penuh tanpa prop opsional tersebut.
 *
 * IMPLEMENTATION REQUIREMENTS:
 * - Gunakan React dengan JavaScript/JSX dan default export `KpiCard`.
 * - Gunakan elemen semantik `<article>` dengan `min-w-0` agar aman di dalam
 *   CSS Grid multi-kolom (4 kolom maupun 6 kolom).
 * - Render `value` persis apa adanya bila bukan `null`/`undefined` (gunakan
 *   `value ?? 'N/A'`, JANGAN gunakan `value || 'N/A'` agar nilai `0` tidak
 *   tertimpa menjadi `'N/A'`).
 * - Terapkan kelas `tabular-nums` dan `break-words` pada nilai utama agar
 *   angka besar seperti `1,109,966 min` dan persentase seperti `18.79%`
 *   sejajar rapi tanpa meluap keluar kartu.
 * - Jangan memformat ulang string nilai, menambahkan satuan ganda (mis.
 *   `'min'` sudah termasuk dalam output `formatMinutes()`), atau menghitung
 *   KPI di dalam komponen.
 * - Jangan memaksakan ukuran lebar/grid halaman pada root `KpiCard` (tata
 *   letak grid ditentukan oleh section induk).
 *
 * DATA RULES:
 * - Jangan menghitung ulang rasio, penyebut, atau rata-rata.
 * - Nilai `'0'`, `'0.00%'`, `'0 min'`, dan `0` merupakan nilai valid dan
 *   tidak boleh diperlakukan sebagai missing value.
 * - Nilai `'N/A'` (atau `null`/`undefined` → `'N/A'`) tidak boleh diubah
 *   menjadi angka nol.
 * - Jangan hardcode data maskapai, periode, atau angka hasil analisis.
 *
 * INTERACTION:
 * - Komponen bersifat presentasional murni (read-only); tidak mengelola state
 *   analitis. Apabila `description` memuat kontrol seperti `InfoTooltip`,
 *   pastikan tidak ada wrapper klik yang menghalangi interaksi elemen anak.
 *
 * VISUAL REQUIREMENTS:
 * - Mengikuti `docs/desktop-airline.png` dan token NEXFORA:
 *   - Surface `#FFFFFF`, border `#DDE5ED`, radius `rounded-xl`, padding
 *     konsisten (`p-4` atau `p-5`).
 *   - Label: teks sekunder `#50657B`, ukuran kecil (`text-xs font-medium`).
 *   - Nilai utama: `#152B43` (atau `#AD650E` bila `highlight` aktif), tebal
 *     (`text-2xl font-bold tracking-tight tabular-nums`).
 *   - Deskripsi: `#50657B`, `text-xs`.
 * - Font `Inter`, bersih, gaya Enterprise BI tanpa gradient atau animasi
 *   dekoratif.
 *
 * ACCESSIBILITY:
 * - Hierarki teks jelas antara label, nilai, dan deskripsi penyebut.
 * - Kontras warna memenuhi WCAG AA (≥ 4.5:1 untuk teks biasa, ≥ 3:1 untuk
 *   angka besar).
 * - Tidak mengandalkan warna saja untuk menyampaikan makna nilai `N/A` atau
 *   konteks penyebut.
 *
 * EDGE CASES:
 * - `value` berupa `'0'`, `'0.00%'`, `'0 min'`, atau `0`: wajib tampil apa
 *   adanya, bukan `'N/A'`.
 * - `value` berupa `'N/A'`, `null`, atau `undefined`: tampil `'N/A'` secara
 *   konsisten.
 * - `description` tidak diberikan (`undefined` / `null`): jangan merender
 *   elemen deskripsi kosong yang merusak jarak visual.
 * - Nilai panjang (`6,943,994 min`, `1,109,966 min`) pada kartu 6 kolom di
 *   `1280px` atau 1 kolom di `360px`: tetap terbaca tanpa horizontal overflow.
 *
 * ALLOWED DEPENDENCIES:
 * - `react` (opsional bila stateless murni).
 * - Tidak diperbolehkan menambah dependency baru.
 *
 * NON-GOALS:
 * - Tidak mengatur layout grid 4 kolom atau 6 kolom (tanggung jawab
 *   `IndustryOverview.jsx` dan `OperationalSummary.jsx`).
 * - Tidak memanggil formatter atau fungsi Analytics Engine.
 * - Tidak memanggil hooks aplikasi atau mengubah `src/sections/`.
 *
 * INTEGRATION EXAMPLE:
 * // Sesuai TODO(integrasi) pada OperationalSummary.jsx & IndustryOverview.jsx:
 * // import KpiCard from '../components/ui/KpiCard.jsx'
 * //
 * // <KpiCard
 * //   key={metric.id}
 * //   label={metric.label}
 * //   value={metric.value}
 * //   description={metric.description}
 * // />
 *
 * ACCEPTANCE CRITERIA:
 * - Nilai besar (`539,747`, `1,109,966 min`) terbaca jelas dengan `tabular-nums`.
 * - `0`, `'0'`, `'0.00%'`, dan `'N/A'` ditampilkan persis sesuai props.
 * - Berfungsi baik dengan maupun tanpa `description`.
 * - Reusable pada 4 KPI `IndustryOverview` maupun 6 KPI `OperationalSummary`
 *   tanpa overflow pada 360px–1440px.
 *
 * DEFINITION OF DONE:
 * - Default export `KpiCard` tersedia pada `src/components/ui/KpiCard.jsx`
 *   sesuai kontrak props `{ label, value, description }`.
 * - `npm run lint`, `npm test`, dan `npm run build` lulus tanpa error/warning.
 * - Tidak ada perubahan pada `src/sections/` atau modul fondasi.
 */

export default function KpiCard({
  label,
  value,
  description,
  highlight = false,
}) {
  const displayValue = value ?? 'N/A'
  const hasDescription = description !== null && description !== undefined && description !== ''

  return (
    <article
      className={
        highlight
          ? 'min-w-0 rounded-xl border border-[#DDE5ED] border-t-4 border-t-[#AD650E] bg-white p-4 sm:p-5'
          : 'min-w-0 rounded-xl border border-[#DDE5ED] bg-white p-4 sm:p-5'
      }
    >
      <p className="text-xs font-medium text-[#50657B]">
        {label}
      </p>

      <p
        className={
          highlight
            ? 'mt-1.5 break-words text-2xl font-bold tracking-tight tabular-nums text-[#AD650E]'
            : 'mt-1.5 break-words text-2xl font-bold tracking-tight tabular-nums text-[#152B43]'
        }
      >
        {displayValue}
      </p>

      {hasDescription && (
        <div className="mt-1.5 break-words text-xs leading-relaxed text-[#50657B]">
          {description}
        </div>
      )}
    </article>
  )
}

