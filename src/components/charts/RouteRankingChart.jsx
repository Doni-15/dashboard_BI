/**
 * NEXFORA — RouteRankingChart
 *
 * STATUS:
 * TODO — Pending implementation.
 *
 * PURPOSE:
 * Menyajikan visualisasi AQ-01 (FR-03) berupa horizontal bar chart untuk
 * membandingkan tingkat keterlambatan kedatangan (`delayRate`) antar rute
 * berarah yang memenuhi syarat pada maskapai terpilih, sekaligus mendukung
 * pemilihan rute interaktif melalui klik batang grafik.
 *
 * RESPONSIBILITY:
 * - Membangun konfigurasi option Apache ECharts (horizontal bar chart) dari
 *   data `ranking` yang diterima dan merendernya melalui komponen `EChart`.
 * - Mempertahankan urutan ranking dari Analytics Engine dengan peringkat
 *   tertinggi (#1) tampil pada posisi paling atas grafik.
 * - Membedakan secara visual (tidak hanya warna) antara rute prioritas
 *   (`priorityRoute`), rute terpilih (`selectedRoute`), dan rute lainnya.
 * - Menampilkan detail lengkap rute pada tooltip menggunakan formatter bersama.
 * - Memvalidasi klik elemen grafik dan meneruskan string nama rute
 *   (`item.route`) melalui callback `onSelectRoute`.
 *
 * CONSUMERS:
 * - `src/sections/RouteAnalysisSection.jsx`
 *   (Akan ditempatkan di atas tabel aksesibel yang sudah tersedia pada section;
 *   jangan mengubah `RouteAnalysisSection.jsx` dari branch komponen ini.)
 *
 * PROPS CONTRACT:
 * - `ranking` (`RouteRankingItem[]`):
 *   Daftar rute eligible terurut (maksimum `config.topN`) dari
 *   `dashboard.routeAnalysis.ranking`. Bentuk aktual tiap item dari
 *   `src/analytics/routes.js` + `src/analytics/summarize.js`:
 *   - `route` (`string`): nama rute berarah, mis. `'EGE → DFW'`.
 *   - `rank` (`number`): peringkat mulai dari 1.
 *   - `totalFlights` (`number`): total penerbangan.
 *   - `validArrivals` (`number`): jumlah kedatangan valid.
 *   - `delayedFlights` (`number`): jumlah penerbangan terlambat ≥ 15 menit.
 *   - `delayRate` (`number | null`): persentase skala 0–100 sebelum pembulatan.
 *   - `totalDelayMinutes` (`number | null`): total menit dampak keterlambatan.
 *   - `averageDelay` (`number | null`): rata-rata menit per penerbangan terlambat.
 * - `selectedRoute` (`RouteRankingItem | null`):
 *   Objek rute yang sedang dipilih pengguna (atau otomatis prioritas).
 * - `priorityRoute` (`RouteRankingItem | null`):
 *   Objek rute peringkat pertama berdasarkan delay rate dari Analytics Engine.
 * - `onSelectRoute` (`((route: string) => void) | undefined`):
 *   Callback pemilihan rute; wajib menerima string `item.route` yang valid.
 *
 * IMPLEMENTATION REQUIREMENTS:
 * - Gunakan React dengan JavaScript/JSX dan default export `RouteRankingChart`.
 * - Render grafik melalui `./EChart.jsx`; jangan menginisialisasi ECharts
 *   secara langsung di file ini.
 * - Gunakan horizontal bar chart dengan sumbu Y kategori rute (`inverse: true`
 *   agar peringkat #1 berada di posisi paling atas tanpa membalik urutan array
 *   secara keliru) dan sumbu X numerik 0–100%.
 * - Pertahankan urutan persis array `ranking` dari Analytics Engine.
 * - Masukkan nilai numerik mentah `item.delayRate` pada series ECharts; jangan
 *   memasukkan string hasil formatting ke nilai series.
 * - Gunakan formatter dari `src/utils/formatters.js` (`formatPercent`,
 *   `formatCount`, `formatMinutes`, `formatAverageDelay`) hanya untuk label
 *   sumbu/batang dan isi tooltip.
 * - Tooltip wajib menampilkan: nama rute berarah, rank (`#n`), status
 *   (`Priority` / `Selected` bila berlaku), delay rate (`formatPercent`),
 *   valid arrivals (`formatCount`), delayed flights (`formatCount`), delay
 *   impact (`formatMinutes`), serta average delay (`formatAverageDelay`).
 * - Hitung tinggi grafik secara proporsional terhadap jumlah item (mis.
 *   adaptif hingga `topN` besar) agar label rute tetap terbaca tanpa tumpang
 *   tindih atau overflow halaman.
 * - Jangan membuat state `selectedRoute` independen dan jangan melakukan
 *   auto-selection di dalam komponen grafik.
 *
 * DATA RULES:
 * - Persentase `delayRate` sudah berada pada skala 0–100 (jangan dikalikan 100
 *   lagi).
 * - Jangan melakukan sorting ulang, pemfilteran ulang berdasarkan threshold,
 *   atau pembulatan sebelum menentukan urutan/prioritas.
 * - Nilai `0` (mis. `delayRate === 0`) adalah angka valid; nilai `null` berarti
 *   tidak tersedia (`N/A`), jangan diubah menjadi `0`.
 * - Rute bersifat berarah (`EGE → DFW` berbeda dari `DFW → EGE`); pertahankan
 *   karakter panah Unicode persis seperti data sumber.
 * - Jangan hardcode angka hasil analisis, nama rute, atau nilai `topN`.
 *
 * INTERACTION:
 * - Saat event klik dari `EChart` diterima, pastikan klik berasal dari item
 *   series batang rute yang valid (`params?.componentType === 'series'` dan
 *   `typeof params?.dataIndex === 'number'`).
 * - Ambil item berdasarkan `ranking[params.dataIndex]` dan panggil
 *   `onSelectRoute?.(item.route)` dengan **string** nama rute.
 * - Jangan pernah mengirim `dataIndex`, `rank`, atau objek `params` ECharts
 *   sebagai argumen `onSelectRoute`.
 * - Abaikan klik pada area kosong, legend, atau elemen non-data rute.
 *
 * VISUAL REQUIREMENTS:
 * - Selaras dengan `docs/desktop-airline.png` dan token warna NEXFORA:
 *   - Rute prioritas (`priorityRoute`): Amber `#AD650E`.
 *   - Rute standar / lainnya: Teal `#087F83`.
 *   - Teks utama `#152B43`, teks sekunder `#50657B`, grid/border `#DDE5ED`,
 *     surface `#FFFFFF`.
 * - Bedakan status **Priority** dan **Selected** bukan hanya lewat warna
 *   (misalnya border/outline berbeda, penanda label `[Priority]` / `[Selected]`,
 *   atau penebalan label sumbu) sehingga saat pengguna memilih rute non-prioritas
 *   seperti `DFW → EGE`, rute prioritas `EGE → DFW` tetap terlihat jelas
 *   sebagai kandidat prioritas.
 * - Sumbu X mulai dari 0 hingga 100 dengan format `%`.
 * - Font `Inter`, angka rata/konsisten, tanpa gradient berlebihan atau efek
 *   dekoratif.
 *
 * ACCESSIBILITY:
 * - Sediakan `aria-label` deskriptif pada kontainer grafik (mis. meringkas
 *   jumlah rute yang dibandingkan dan rute prioritas aktif).
 * - Jangan mengandalkan warna saja untuk membedakan rute prioritas dan rute
 *   terpilih.
 * - Pastikan grafik melengkapi (bukan menggantikan atau menghalangi) kontrol
 *   keyboard `RouteFilter` dan tabel data aksesibel di `RouteAnalysisSection`.
 *
 * EDGE CASES:
 * - `ranking` kosong (`[]`) atau `null`/`undefined`: tangani aman tanpa crash
 *   (return `null` atau kontainer kosong yang aman karena empty state dikelola
 *   oleh `RouteAnalysisSection`).
 * - Jumlah rute kurang dari `topN` (mis. Hawaiian Airlines `HA` hanya 8 rute
 *   pada baseline): tampilkan seluruh rute yang tersedia secara proporsional.
 * - `topN` besar (mis. 20+ rute dari konfigurasi alternatif): sesuaikan tinggi
 *   grafik atau gunakan scroll kontainer internal tanpa horizontal overflow.
 * - `selectedRoute` sama dengan `priorityRoute` vs berbeda dari `priorityRoute`
 *   vs `null`.
 * - Rute dengan delay rate seri (mis. AA `MIA → IAH` 33.33% sebelum
 *   `MEM → DFW` 33.33%): urutan dari Analytics Engine wajib dipertahankan.
 *
 * ALLOWED DEPENDENCIES:
 * - `react` (`useMemo`, `useCallback`).
 * - `./EChart.jsx`.
 * - `../../utils/formatters.js` (`formatPercent`, `formatCount`,
 *   `formatMinutes`, `formatAverageDelay`).
 * - Tidak diperbolehkan menambah dependency baru.
 *
 * NON-GOALS:
 * - Tidak menampilkan header AQ-01, badge eligible count, detail footer strip,
 *   atau empty state teks (tanggung jawab `RouteAnalysisSection.jsx`).
 * - Tidak melakukan ranking ulang, perhitungan `delayRate`, atau filtering
 *   `minRoute`.
 * - Tidak memanggil `useDashboardData()` atau `useDashboardState()`.
 * - Tidak mengubah `src/sections/RouteAnalysisSection.jsx` dalam paket kerja ini.
 *
 * INTEGRATION EXAMPLE:
 * // Sesuai TODO(integrasi) pada src/sections/RouteAnalysisSection.jsx:
 * // import RouteRankingChart from '../components/charts/RouteRankingChart.jsx'
 * //
 * // <RouteRankingChart
 * //   ranking={routeAnalysis.ranking}
 * //   selectedRoute={selectedRoute}
 * //   priorityRoute={routeAnalysis.priorityRoute}
 * //   onSelectRoute={onSelectRoute}
 * // />
 *
 * ACCEPTANCE CRITERIA:
 * - Pada skenario AA baseline, `EGE → DFW` (41.82%) tampil di posisi paling atas
 *   dan urutan 10 rute identik dengan `routeAnalysis.ranking` (`MIA → IAH`
 *   tampil sebelum `MEM → DFW`).
 * - Memilih `DFW → EGE` menandai `DFW → EGE` sebagai terpilih tanpa mengubah
 *   penanda prioritas pada `EGE → DFW`.
 * - Klik batang rute memanggil `onSelectRoute` tepat sekali dengan string rute
 *   yang sesuai (mis. `'DFW → EGE'`).
 * - Klik di luar batang data tidak memicu callback.
 * - Ranking kosong atau `selectedRoute: null` tidak menyebabkan runtime error.
 * - Tooltip menampilkan angka terformat en-US yang cocok dengan data sumber
 *   dan grafik tetap responsif tanpa overflow horizontal.
 *
 * DEFINITION OF DONE:
 * - Default export `RouteRankingChart` tersedia pada
 *   `src/components/charts/RouteRankingChart.jsx` sesuai kontrak props.
 * - Menggunakan `./EChart.jsx` dan `src/utils/formatters.js`.
 * - Terverifikasi independen dengan data AA, HA, dan ranking kosong.
 * - `npm run lint`, `npm test`, dan `npm run build` lulus tanpa error/warning.
 * - Tidak ada perubahan pada `src/sections/` atau modul fondasi.
 */
