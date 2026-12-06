/**
 * NEXFORA — TimeMetricToggle
 *
 * STATUS:
 * TODO — Pending implementation.
 *
 * PURPOSE:
 * Menyediakan kontrol segmented toggle yang bersifat controlled untuk memilih
 * metrik tampilan visual AQ-02 (`Delay Rate`, `Delayed Flights`, `Delay Impact`)
 * tanpa memengaruhi prioritas blok waktu maupun cakupan analisis.
 *
 * RESPONSIBILITY:
 * - Merender daftar opsi metrik secara dinamis mengikuti array key pada props
 *   `metrics` dengan pemetaan label bahasa Inggris yang baku.
 * - Menandai metrik aktif sesuai props `value` secara visual dan semantik
 *   aksesibilitas (`aria-pressed` atau `role="radiogroup"` + `aria-checked`).
 * - Memancarkan key metrik yang valid melalui callback `onChange(metric)`.
 * - Menjaga isolasi tanggung jawab: hanya mengubah presentasi metrik AQ-02.
 *
 * CONSUMERS:
 * - `src/sections/TimeAnalysisSection.jsx`
 *   (Akan menggantikan grup tombol metrik sementara pada section saat
 *   integrasi; jangan mengubah `TimeAnalysisSection.jsx` dari branch ini.)
 *
 * PROPS CONTRACT:
 * - `metrics` (`Array<'rate' | 'count' | 'impact'>`):
 *   Daftar key metrik string yang didukung dari `dashboard.timeMetrics`
 *   (`Object.freeze(['rate', 'count', 'impact'])` pada `src/hooks/useDashboardState.js`,
 *   diteruskan sebagai `availableMetrics` oleh `TimeAnalysisSection.jsx`).
 * - `value` (`'rate' | 'count' | 'impact'`):
 *   Key metrik tampilan yang sedang aktif (`dashboard.timeMetric`).
 * - `onChange` (`((metric: 'rate' | 'count' | 'impact') => void) | undefined`):
 *   Callback pergantian metrik (`dashboard.selectTimeMetric`); hanya menerima
 *   key metrik yang valid dari daftar `metrics`.
 *
 * IMPLEMENTATION REQUIREMENTS:
 * - Gunakan React dengan JavaScript/JSX dan default export `TimeMetricToggle`.
 * - Gunakan pemetaan label deterministik untuk key metrik:
 *   - `'rate'`   → `'Delay Rate'`
 *   - `'count'`  → `'Delayed Flights'`
 *   - `'impact'` → `'Delay Impact'`
 * - Render opsi berdasarkan urutan props `metrics` (dengan fallback aman bila
 *   `metrics` tidak valid/kosong agar tidak crash).
 * - Gunakan elemen `<button type="button">` di dalam container `role="group"`
 *   dengan `aria-label="Departure time display metric"` dan atribut
 *   `aria-pressed={metric === value}` pada setiap tombol (atau pola
 *   `radiogroup`/`radio` yang setara dan aksesibel penuh).
 * - Wajib mencantumkan `type="button"` pada setiap tombol agar tidak memicu
 *   form submission tak disengaja bila ditempatkan di dalam `<form>`.
 * - Saat tombol diklik, validasi bahwa `metric` merupakan key yang dikenal
 *   dalam `metrics` dan panggil `onChange?.(metric)`.
 * - Jangan menyimpan state metrik independen; active state harus selalu
 *   bersumber dari props `value`.
 *
 * DATA RULES:
 * - Nilai callback adalah string key metrik (`'rate'`, `'count'`, `'impact'`),
 *   bukan label tampilan (`'Delay Rate'`, dll.).
 * - Jangan menghitung nilai metrik, memodifikasi blok waktu, atau mengubah
 *   kebijakan prioritas (prioritas tetap ditentukan oleh delay rate pada
 *   Analytics Engine).
 *
 * INTERACTION:
 * - Klik atau aktivasi keyboard (`Enter`/`Space`) pada opsi metrik memanggil
 *   `onChange(metric)` dengan key yang sesuai.
 * - Mengklik metrik yang sudah aktif tidak menimbulkan side effect atau
 *   perubahan rute/blok.
 *
 * VISUAL REQUIREMENTS:
 * - Selaras dengan `docs/desktop-airline.png`, `TimeAnalysisSection.jsx`, dan
 *   token NEXFORA:
 *   - Track/container latar `#F3F6F9` dengan border `#DDE5ED` dan radius
 *     konsisten (`rounded-lg p-1`).
 *   - Opsi aktif: surface `#FFFFFF`, teks `#152B43` (semibold), shadow halus
 *     atau aksen border/indicator jelas (bukan warna saja).
 *   - Opsi non-aktif: teks `#50657B` dengan hover `#152B43`.
 *   - Font `Inter`, ukuran target sentuh memadai (`min-h-9` / `min-h-10`),
 *     mendukung `flex-wrap` agar rapi pada viewport mobile 360px tanpa overflow.
 *
 * ACCESSIBILITY:
 * - Container memiliki `role="group"` dan `aria-label` deskriptif.
 * - Setiap tombol memiliki `type="button"`, `aria-pressed={isActive}`, dan
 *   indikator `focus-visible` yang jelas (`#087F83`).
 * - Penanda opsi aktif tidak bergantung pada warna saja (kombinasi kontras
 *   surface, ketebalan font, dan state semantik `aria-pressed`).
 *
 * EDGE CASES:
 * - `metrics` kosong (`[]`), `null`, atau `undefined`: tangani aman tanpa crash
 *   (return `null` atau fallback daftar default secara aman).
 * - `metrics` memuat key yang belum ada di peta label: tampilkan key apa adanya
 *   sebagai fallback aman.
 * - `value` tidak cocok dengan satu pun item pada `metrics`: tidak ada tombol
 *   yang ditandai aktif, tanpa runtime error.
 * - Layar sempit (360px): tombol dapat wrap rapi tanpa horizontal overflow.
 *
 * ALLOWED DEPENDENCIES:
 * - `react` (opsional bila komponen stateless murni).
 * - Tidak diperbolehkan menambah dependency baru.
 *
 * NON-GOALS:
 * - Tidak mengubah `selectedRoute`, `selectedBlock`, `priorityBlock`, atau
 *   `airline`.
 * - Tidak merender grafik atau memformat angka metrik.
 * - Tidak memanggil hooks aplikasi atau mengubah `src/sections/`.
 *
 * INTEGRATION EXAMPLE:
 * // Sesuai TODO(integrasi) pada src/sections/TimeAnalysisSection.jsx:
 * // import TimeMetricToggle from '../components/filters/TimeMetricToggle.jsx'
 * //
 * // <TimeMetricToggle
 * //   metrics={availableMetrics}
 * //   value={activeMetric}
 * //   onChange={onSelectMetric}
 * // />
 *
 * ACCEPTANCE CRITERIA:
 * - Ketiga metrik (`Delay Rate`, `Delayed Flights`, `Delay Impact`) tampil
 *   sesuai urutan `metrics`.
 * - Active state selalu mengikuti props `value`.
 * - Memilih opsi memanggil `onChange` dengan key yang tepat (`'rate'`,
 *   `'count'`, atau `'impact'`).
 * - Dapat dioperasikan via keyboard dan tidak meluap pada layar 360px.
 * - Tidak mengubah pilihan rute, blok waktu, atau prioritas analisis.
 *
 * DEFINITION OF DONE:
 * - Default export `TimeMetricToggle` tersedia pada
 *   `src/components/filters/TimeMetricToggle.jsx` sesuai kontrak props
 *   `{ metrics, value, onChange }`.
 * - `npm run lint`, `npm test`, dan `npm run build` lulus tanpa error/warning.
 * - Tidak ada perubahan pada `src/sections/` atau modul fondasi.
 */

const METRIC_LABELS = Object.freeze({
  rate: 'Delay Rate',
  count: 'Delayed Flights',
  impact: 'Delay Impact',
})

export default function TimeMetricToggle({
  metrics,
  value,
  onChange,
}) {
  const items = Array.isArray(metrics) ? metrics : []

  if (items.length === 0) {
    return null
  }

  return (
    <div
      role="group"
      aria-label="Departure time display metric"
      className="inline-flex max-w-full flex-wrap rounded-lg border border-[#DDE5ED] bg-[#F3F6F9] p-1"
    >
      {items.map(metric => {
        const isActive = metric === value
        const label = Object.hasOwn(METRIC_LABELS, metric)
          ? METRIC_LABELS[metric]
          : String(metric)

        return (
          <button
            key={metric}
            type="button"
            aria-pressed={isActive}
            onClick={() => {
              if (items.includes(metric)) {
                onChange?.(metric)
              }
            }}
            className={
              isActive
                ? 'min-h-9 rounded-md border border-[#DDE5ED] bg-white px-3 py-1.5 text-xs font-semibold text-[#152B43] shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087F83]'
                : 'min-h-9 rounded-md border border-transparent px-3 py-1.5 text-xs font-medium text-[#50657B] hover:text-[#152B43] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087F83]'
            }
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}

