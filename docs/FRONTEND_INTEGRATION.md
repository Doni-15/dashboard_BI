# NEXFORA — Kontrak Integrasi Frontend

Status: kontrak antarmuka fondasi untuk implementasi dashboard (dataset Januari 2025). Props komponen pada bagian 7 merupakan usulan konvensi tim; kerangka JSX masih hanya berisi TODO. Dokumen ini tidak menggantikan kebutuhan fungsional, arsitektur, kontrak data, maupun mockup yang telah disetujui.

## 1. Tanggung jawab dan titik masuk aplikasi

Frontend bertanggung jawab atas tata letak, komponen visual, grafik, aksesibilitas, dan interaksi. `src/data/`, `src/analytics/`, `src/hooks/`, dan `src/utils/` bertanggung jawab atas pengelolaan data dan logika analisis. Jangan menduplikasi rumus, mengambil dataset dari komponen anak, menambahkan state filter yang berdiri sendiri, atau mengubah kontrak analisis tanpa peninjauan dan pengujian regresi.

Gunakan React/Vite, Tailwind CSS, ECharts, Lucide React, dan Inter. Tidak diperlukan backend tambahan, router, library pengelolaan state global, atau filter tanggal dalam ruang lingkup yang disepakati. Label dashboard dan pesan yang ditampilkan kepada pengguna menggunakan bahasa Inggris.

`src/App.jsx` saat ini berfungsi sebagai halaman pengujian integrasi (Integration Harness) yang sudah berjalan. Pertahankan sebagai referensi selama pengembangan komponen; ganti lapisan tampilannya hanya setelah komponen selesai diimplementasikan. Jangan mengimpor file JSX yang hanya berisi TODO sebelum file tersebut mengekspor komponen.

## 2. Integrasi pada komponen utama

```jsx
import { useDashboardData } from './hooks/useDashboardData.js'
import { useDashboardState } from './hooks/useDashboardState.js'

// Di dalam App, sebelum return bersyarat apa pun:
const loader = useDashboardData()
const dashboard = useDashboardState(loader.data)
```

Kedua hook harus dipanggil tanpa kondisi pada setiap render. Tangani kondisi loading dan error sebelum mengakses properti dashboard yang hanya tersedia ketika data siap. Setelah data siap, teruskan hasil analisis dan fungsi callback ke bagian dashboard dan komponen anak. `ALL` menampilkan gambaran umum industri, bukan rangkaian AQ khusus maskapai.

### 2.1 useDashboardData()

Impor dari `src/hooks/useDashboardData.js`.

| Properti | Tipe / keterangan |
|---|---|
| `status` | `'loading'`, `'ready'`, `'error'` |
| `data` | `null` atau `{ rows, config, metadata, manifest }` |
| `error` | `null` atau `Error` |
| `isLoading`, `isReady`, `isError` | Penanda status siklus pemuatan bertipe boolean |
| `retry()` | Memuat ulang data runtime; gunakan pada kondisi error |

File runtime disajikan melalui base URL Vite pada direktori `data/`: `dashboard_monthly.csv`, `metadata.json`, dan `manifest.json`. Jangan menggunakan CSV sumber secara langsung di browser. Loader memeriksa versi skema runtime, periode metadata, grain (tingkat detail data), normalisasi baris, dan jumlah baris. Hash seluruh file dan rekonsiliasi data diperiksa oleh script validasi offline, bukan oleh loader di browser.

`data.config` berisi `{ minRoute, minTime, topN }` yang berasal dari metadata. Nilai saat ini: minimum 100 kedatangan valid per rute, minimum 30 kedatangan valid per blok waktu, dan 10 rute teratas. Baca properti tersebut secara dinamis. Ambang keterlambatan kedatangan (15 menit) merupakan bagian dari definisi data yang telah diproses; mengubahnya memerlukan pemrosesan ulang di Colab, bukan kontrol pada UI.

`data.metadata.period` menunjukkan periode (`2025-01`); `source_used` menunjukkan sumber data. `data.manifest.grain` menjelaskan tingkat agregasi runtime. Metadata `selected_airline`, `selected_route`, `selected_block`, dan `analysis_scope` merupakan konteks ekspor referensi, bukan pilihan awal aplikasi.

### 2.2 useDashboardState(data)

Impor dari `src/hooks/useDashboardState.js`. Teruskan `loader.data` secara langsung. Ketika `data` bernilai null, hanya kontrol hook dan daftar pilihan maskapai yang dapat diandalkan; properti hasil analisis dashboard mungkin belum tersedia.

| Properti | Tipe / keterangan |
|---|---|
| `airline` | Kode reporting airline atau `'ALL'` |
| `airlines` | Daftar unik kode reporting carrier dari dataset, diurutkan, tanpa ALL |
| `summary` | Objek ringkasan (bagian 3) |
| `selectedRoute` | Objek rute dari ranking atau `null` |
| `selectedBlock` | Objek blok waktu atau `null` |
| `routeAnalysis` | Objek analisis rute atau `null` |
| `timeAnalysis` | Objek analisis waktu atau `null` |
| `causeAnalysis` | Objek analisis penyebab atau `null` |
| `insight` | Objek pendukung keputusan |
| `timeMetric` | `'rate'`, `'count'`, `'impact'` (default rate) |
| `timeMetrics` | Array berisi key metrik yang didukung |
| `selectAirline(code)` | Memilih maskapai dari dataset atau ALL; mereset rute dan blok ketika maskapai berubah |
| `selectRoute(route)` | Memilih string rute dari ranking saat ini; mereset blok ketika rute berubah |
| `selectBlock(blockOrder)` | Memilih blok yang memenuhi syarat berdasarkan urutan numerik (0–3) |
| `selectTimeMetric(metric)` | Hanya mengubah metrik tampilan; tidak mengubah prioritas atau ruang lingkup analisis |
| `reset()` | Mengembalikan pilihan ke ALL, state pemilihan otomatis, dan metrik rate |

Gunakan input terkontrol (controlled inputs). Pilihan tidak valid diabaikan oleh hook. Ketika maskapai berubah, rute berperingkat tertinggi dan blok waktu yang memenuhi syarat ditentukan secara otomatis. Ketika rute berubah, blok waktu prioritas yang memenuhi syarat ditentukan secara otomatis. Jangan memanggil beberapa callback pemilihan berantai dalam event yang sama; hook sudah menangani reset dan validasi. Pilihan metrik tetap dipertahankan ketika maskapai atau rute berubah, kecuali `reset()` dipanggil.

## 3. Ringkasan operasional (FR-02)

`dashboard.summary` berlaku untuk seluruh maskapai yang sedang dipilih (atau seluruh maskapai pada ALL), bukan hanya rute atau blok waktu yang dipilih.

| Properti | Satuan | Keterangan |
|---|---|---|
| `totalFlights` | penerbangan | Seluruh catatan penerbangan |
| `validArrivals` | penerbangan | Observasi kedatangan yang valid |
| `delayedFlights` | penerbangan | Kedatangan valid yang terlambat minimal 15 menit |
| `delayRate` | persen (0–100) atau null | delayedFlights / validArrivals × 100 |
| `totalDelayMinutes` | menit atau null | Jumlah menit keterlambatan kedatangan pada penerbangan yang terlambat |
| `averageDelay` | menit atau null | totalDelayMinutes / delayedFlights |
| `causeEligible` | penerbangan | Catatan keterlambatan yang memenuhi syarat analisis penyebab |
| `causeEligibleImpactMinutes` | menit atau null | Dampak keterlambatan pada catatan yang memenuhi syarat analisis penyebab |
| `causeCoverage` | persen (0–100) atau null | causeEligible / delayedFlights × 100 |
| `airlineCount` | jumlah | Jumlah reporting airline yang berbeda dalam ruang lingkup analisis |

Tampilkan enam KPI operasional untuk maskapai terpilih: total penerbangan (Total Flights), kedatangan valid (Valid Arrivals), penerbangan terlambat (Delayed Flights), tingkat keterlambatan (Delay Rate), dampak keterlambatan (Delay Impact), dan rata-rata keterlambatan (Average Delay). Untuk ALL, gunakan hanya indikator gambaran umum industri yang tercantum dalam kebutuhan yang disetujui. Jangan tampilkan AQ-01/02/03 pada ALL. Kedatangan valid merupakan penyebut tingkat keterlambatan; rata-rata keterlambatan dihitung pada penerbangan yang terlambat, bukan seluruh penerbangan. Nol merupakan angka valid; null berarti tidak tersedia atau tidak terdefinisi.

## 4. Pertanyaan analitis (Analytical Questions)

### AQ-01 — Rute (FR-03)

`dashboard.routeAnalysis` bernilai null untuk ALL; pada maskapai terpilih, objek ini berisi:

- `totalRoutes`: jumlah rute berarah yang teramati.
- `eligibleCount`: jumlah rute yang memenuhi `config.minRoute`.
- `ranking`: maksimum `config.topN` rute yang memenuhi syarat; setiap item berisi `route`, `rank` (dimulai dari 1), dan seluruh properti ringkasan pada bagian 3.
- `priorityRoute`: item peringkat pertama atau null.

Gunakan grafik batang horizontal dengan `delayRate` numerik. Pertahankan ranking dari Analytics Engine: tingkat keterlambatan menurun, volume kedatangan valid menurun, kemudian nama rute menaik. Jangan mengurutkan ulang berdasarkan nilai yang sudah dibulatkan. String rute bersifat berarah (misalnya `EGE → DFW` berbeda dari `DFW → EGE`). Tampilkan volume dan dampak pada tooltip atau informasi pendukung; bedakan rute terpilih dari rute prioritas. Pemilihan terbatas pada entri ranking yang ditampilkan; panggil `selectRoute(item.route)`. Ranking kosong berarti tidak ada rute yang memenuhi syarat, bukan berarti maskapai tidak mengalami keterlambatan.

### AQ-02 — Waktu keberangkatan lokal terjadwal (FR-04)

`dashboard.timeAnalysis` bernilai null jika tidak ada rute terpilih. Jika tersedia, objek ini berisi `blocks` (empat blok dalam urutan kronologis), `eligibleCount`, dan `priorityBlock` (objek blok atau null).

Setiap blok memiliki `blockOrder`, `block` (label), seluruh properti ringkasan, `status`, dan `eligible`.

| Urutan | Label |
|---|---|
| 0 | 00:00–05:59 |
| 1 | 06:00–11:59 |
| 2 | 12:00–17:59 |
| 3 | 18:00–23:59 |

| Status | Keterangan | Dapat dipilih |
|---|---|---|
| `no_schedule` | Tidak ada catatan penerbangan | Tidak |
| `no_valid_arrival` | Ada penerbangan, tetapi tidak ada kedatangan valid | Tidak |
| `below_threshold` | Kedatangan valid di bawah minTime | Tidak |
| `eligible` | Memenuhi minTime | Ya |

Tampilkan seluruh empat blok waktu meskipun tidak ada prioritas yang memenuhi syarat. Gunakan grafik batang vertikal. Pertahankan urutan kronologis dan gunakan metrik terpilih hanya untuk menentukan nilai batang yang ditampilkan:

| timeMetric | Properti numerik | Formatter |
|---|---|---|
| `rate` | `delayRate` | `formatPercent` |
| `count` | `delayedFlights` | `formatCount` |
| `impact` | `totalDelayMinutes` | `formatMinutes` |

Untuk count, nol dapat berarti tidak ada penerbangan terlambat yang tercatat meskipun tidak ada kedatangan valid; tampilkan status blok dan tandai analisis sebagai tidak tersedia, jangan memberi kesan bahwa tingkat keterlambatan terukur adalah nol. Jika tidak ada jadwal, bedakan ketiadaan observasi dari hasil pengukuran nol; penanda visual data tidak tersedia dapat digunakan. Jangan mengubah nilai numerik sumber. Tingkat keterlambatan atau dampak yang tidak tersedia tetap null, bukan nol. Ambang minimum memengaruhi kelayakan kandidat prioritas dan pemilihan, bukan tampilan nilai teramati yang berada di bawah ambang. Prioritas selalu ditentukan oleh tingkat keterlambatan, kemudian volume kedatangan valid, lalu urutan blok; prioritas tidak mengikuti perubahan metrik tampilan. Panggil `selectBlock(block.blockOrder)` hanya untuk blok yang memenuhi syarat. Konversikan string dari elemen select native ke angka setelah memastikan pengguna memilih opsi yang benar-benar tersedia.

### AQ-03 — Penyebab keterlambatan yang tercatat (FR-05)

`dashboard.causeAnalysis` bernilai null jika tidak ada blok terpilih yang memenuhi syarat. Jika tersedia:

| Properti | Keterangan |
|---|---|
| `delayedFlights` | Kedatangan terlambat pada blok terpilih |
| `causeEligible` | Jumlah catatan yang memenuhi syarat analisis penyebab |
| `causeCoverage` | Catatan yang memenuhi syarat / catatan terlambat × 100, atau null |
| `totalDelayMinutes` | Seluruh dampak keterlambatan kedatangan pada blok terpilih |
| `totalCauseMinutes` | Dampak keterlambatan dari catatan yang memenuhi syarat, digunakan sebagai penyebut kontribusi |
| `hasCauseData` | Menunjukkan apakah data kontribusi tersedia |
| `causes` | Lima entri penyebab, diurutkan berdasarkan menit tercatat secara menurun |
| `dominantCauses` | Seluruh penyebab dengan jumlah menit maksimum yang sama, atau array kosong |

Setiap penyebab memiliki `{ key, label, order, minutes, contribution }`. Key yang digunakan: `CarrierDelay`, `WeatherDelay`, `NASDelay`, `SecurityDelay`, `LateAircraftDelay`. `minutes` dan `contribution` dapat bernilai null. Gunakan grafik kontribusi horizontal dan sertakan informasi menit tercatat serta cakupan data. Jangan menghitung ulang penyebut menggunakan seluruh penerbangan terlambat atau total dampak dari catatan yang tidak memenuhi syarat. Bedakan 0% yang valid dari nilai yang tidak tersedia. Ketika `hasCauseData` bernilai false, tampilkan kondisi kosong disertai penjelasan; jangan menentukan penyebab dominan. Sorot seluruh penyebab dominan yang memiliki nilai maksimum sama. Alokasi penyebab yang tercatat tidak membuktikan hubungan sebab-akibat atau menjamin perbaikan.

## 5. Pendukung keputusan dan metodologi

`dashboard.insight` berisi `status`, `message`, `isPriorityRoute`, `isPriorityBlock`, `dominantCauses`, `recommendations` (array berisi `{ key, text }`), serta `coverageNote` (string atau null).

| Status | Interpretasi pada UI |
|---|---|
| `overview` | Ajakan untuk memilih reporting airline |
| `no_eligible_route` | Tidak ada rute yang memenuhi ambang minimum |
| `no_selected_route` | Pemilihan rute diperlukan |
| `no_eligible_block` | Tidak ada blok waktu yang memenuhi ambang minimum |
| `no_selected_block` | Pemilihan blok waktu yang memenuhi syarat diperlukan |
| `no_delays` | Tidak ada kedatangan terlambat pada blok terpilih |
| `no_cause_data` | Data penyebab keterlambatan yang tercatat tidak tersedia |
| `priority` | Rute dan blok waktu saat ini sama-sama merupakan pilihan prioritas |
| `selected` | Analisis terhadap rute dan/atau blok waktu yang bukan prioritas |

Tampilkan pesan dan rekomendasi yang telah disediakan; jangan membuat klaim sebab-akibat baru atau memanggil layanan AI. Item prioritas yang dipilih secara manual tetap dapat berstatus prioritas; tentukan ruang lingkup menggunakan penanda dari Analytics Engine, bukan berdasarkan apakah pengguna mengeklik item. Rekomendasi merupakan panduan investigasi berbasis aturan, bukan prediksi atau solusi yang terbukti berhasil. Tampilkan catatan cakupan apabila tersedia.

Metodologi (FR-07) perlu menjelaskan sumber, periode, reporting carrier, rute berarah, waktu keberangkatan lokal terjadwal, grain runtime bulanan, aturan keterlambatan kedatangan ≥15 menit, penyebut KPI, aturan kelayakan, cakupan, dan keterbatasan penyebab yang tercatat. Sertakan tautan sumber dari metadata dan nilai konfigurasi dinamis. Jangan mengarang rincian pembatalan atau pengalihan penerbangan dari measure runtime yang tidak tersedia. Januari 2025 adalah potret data historis, bukan data langsung (live) atau peramalan.

## 6. Utilitas bersama

### formatters.js

| Fungsi | Contoh hasil | Penggunaan |
|---|---|---|
| `formatCount(539747)` | `539,747` | Jumlah |
| `formatDecimal(70.7632)` | `70.76` | Tampilan angka dengan dua desimal |
| `formatPercent(18.789168)` | `18.79%` | Nilai yang sudah berbentuk persen (jangan dikalikan 100 lagi) |
| `formatMinutes(6943994)` | `6,943,994 min` | Total menit |
| `formatAverageDelay(80.084126)` | `80.08 min` | Rata-rata menit |

Seluruh fungsi mengembalikan string dengan format en-US; null, undefined, angka yang tidak finite (NaN atau Infinity), dan string numerik menghasilkan `N/A`. Jangan menambahkan satuan yang sudah tersedia. Jangan membulatkan input analisis atau memasukkan string yang telah diformat ke dalam series numerik ECharts.

### airlines.js

- `getAirlineName(code)`: nama untuk tampilan; ALL menjadi All Airlines; kode yang tidak dikenal dikembalikan apa adanya.
- `getAirlineLabel(code)`: misalnya `AA — American Airlines`.
- `createAirlineOptions(codes)`: objek `{ value, label }` yang unik dan terurut, dengan ALL pada posisi pertama.

```jsx
import { createAirlineOptions } from '../utils/airlines.js'
const options = createAirlineOptions(dashboard.airlines)
```

Gunakan daftar kode yang berasal dari dataset, bukan array 14 maskapai yang ditulis secara hardcode.

## 7. Batas tanggung jawab komponen (usulan konvensi props)

Gunakan default export untuk komponen UI sebagai konvensi tim. Props berikut merupakan usulan kontrak penghubung untuk file TODO, bukan export yang sudah tersedia. Komponen induk dapat meneruskan data yang lebih spesifik ke komponen anak paling bawah; jangan meneruskan hook kepada komponen anak untuk dipanggil secara independen. Selaraskan keputusan visual dengan `../NEXFORA_Dashboard_Requirements.md` dan `desktop-airline.png`.

| File di dalam `src/` | Usulan props / tanggung jawab |
|---|---|
| `layouts/DashboardLayout.jsx` | `{ header, children, methodology }` — slot tata letak |
| `layouts/DashboardHeader.jsx` | `{ period, airline, airlines, onAirlineChange }` — identitas dan filter maskapai |
| `sections/IndustryOverview.jsx` | `{ summary }` — gambaran umum ALL yang disepakati |
| `sections/OperationalSummary.jsx` | `{ summary }` — enam KPI maskapai terpilih |
| `sections/AirlineAnalysis.jsx` | `{ dashboard, config }` — menyusun bagian analisis maskapai terpilih |
| `sections/RouteAnalysisSection.jsx` | `{ routeAnalysis, selectedRoute, config, onSelectRoute }` |
| `sections/TimeAnalysisSection.jsx` | `{ timeAnalysis, selectedBlock, config, timeMetric, timeMetrics, onSelectBlock, onSelectMetric }` |
| `sections/CauseAnalysisSection.jsx` | `{ causeAnalysis }` |
| `sections/DecisionSupportSection.jsx` | `{ insight }` |
| `sections/MethodologyPanel.jsx` | `{ metadata, manifest, config }` |
| `components/filters/AirlineFilter.jsx` | `{ airlines, value, onChange }` — pilihan dari katalog |
| `components/filters/RouteFilter.jsx` | `{ ranking, value, onChange }` — kontrol pemilihan opsional sesuai desain |
| `components/filters/TimeBlockFilter.jsx` | `{ blocks, value, onChange }` — kontrol pemilihan opsional; nilai numerik |
| `components/filters/TimeMetricToggle.jsx` | `{ metrics, value, onChange }` |
| `components/charts/EChart.jsx` | `{ option, onClick, className }` — wadah ECharts yang dapat digunakan kembali |
| `components/charts/RouteRankingChart.jsx` | `{ ranking, selectedRoute, priorityRoute, onSelectRoute }` — pertahankan urutan ranking |
| `components/charts/TimeBlockChart.jsx` | `{ blocks, selectedBlock, priorityBlock, timeMetric, onSelectBlock }` |
| `components/charts/DelayCauseChart.jsx` | `{ causes, dominantCauses }` |
| `components/ui/KpiCard.jsx` | `{ label, value, description }` — string yang sudah diformat, tanpa perhitungan analisis |
| `components/ui/SectionHeader.jsx` | `{ title, description, children }` |
| `components/ui/InfoTooltip.jsx` | `{ label, children }` — penjelasan yang dapat diakses melalui keyboard |
| `components/ui/EmptyState.jsx` | `{ message }` |
| `components/ui/LoadingState.jsx` | Tidak ada props wajib; status pemuatan yang dapat diakses |
| `components/ui/ErrorState.jsx` | `{ error, onRetry }` — pesan error yang aman dan pemuatan ulang |

Contoh penghubung pada komponen induk (ilustrasi; komponen belum diimplementasikan):

```jsx
<RouteAnalysisSection
  routeAnalysis={dashboard.routeAnalysis}
  selectedRoute={dashboard.selectedRoute}
  config={loader.data.config}
  onSelectRoute={dashboard.selectRoute}
/>
```

Untuk nilai filter, gunakan `selectedRoute?.route` dan `selectedBlock?.blockOrder`; komponen grafik dapat menerima objek terpilih atau prioritas secara utuh. Jangan menggunakan `||` untuk urutan blok karena 0 merupakan nilai yang valid.

## 8. Siklus hidup grafik dan kriteria penerimaan UI

`EChart.jsx` harus membuat instance setelah komponen di-mount, memperbarui options, menyesuaikan ukuran ketika ukuran container berubah, serta menghapus event handler dan melakukan dispose saat cleanup (termasuk pada React StrictMode). Hindari instance ganda dan event handler yang masih merujuk pada data lama. Tetapkan tinggi container grafik secara eksplisit dan pastikan nilainya bukan nol. Perbarui options saat data atau metrik terpilih berubah; jangan memodifikasi objek dashboard. ECharts harus menerima nilai series numerik atau representasi nilai yang tidak tersedia, bukan string hasil formatting. Tooltip menggunakan formatter bersama; sediakan alternatif berupa teks yang dapat diakses atau kontrol yang dapat dipilih melalui keyboard untuk interaksi yang hanya tersedia pada grafik. Gunakan penanda selain warna untuk membedakan kondisi terpilih, prioritas, dan tidak tersedia.

Kondisi loading, error, gambaran umum ALL, tidak ada rute yang memenuhi syarat, tidak ada blok yang memenuhi syarat, tidak ada keterlambatan, dan tidak ada data penyebab merupakan kondisi yang berbeda. Hindari menampilkan data AQ lama dari maskapai atau rute sebelumnya. Saat retry, loader masuk ke kondisi loading dan data dapat bernilai null. Implementasi hook saat ini ditujukan untuk dataset statis; jangan mengasumsikan bahwa pergantian dataset ketika aplikasi berjalan (hot-swapping) sudah didukung.

## 9. Bukti pengujian regresi dan pemeriksaan

Terverifikasi melalui terminal pemilik proyek setelah scaffolding: ESLint lulus, 45/45 pengujian otomatis lulus, validasi dan rekonsiliasi data lulus (399.974 baris sumber; 20.325 baris runtime; 14 maskapai; 11 measure aditif), serta production build berhasil. Kesetaraan CSV mencakup baseline global Januari 2025 dan ruang lingkup referensi Colab berupa maskapai AA, rute, dan blok waktu terpilih; bukan seluruh kemungkinan skenario maskapai maupun validasi independen atas metodologi Colab. Pengujian siklus hidup React masih dilakukan secara manual; bukti eksplisit untuk kegagalan pemuatan dan retry masih belum lengkap. UI akhir belum diimplementasikan atau dinyatakan memenuhi kriteria penerimaan.

Sebelum menggabungkan perubahan UI:

```bash
npm run lint && npm test && npm run data:validate && npm run build
```

Lakukan verifikasi melalui `npm run dev` dan production preview. Contoh pemeriksaan referensi: ALL = 539,747 penerbangan dan tingkat keterlambatan 18.79%; AA = 75,088 penerbangan, rute prioritas EGE → DFW, blok prioritas 12:00–17:59, kontribusi Late Aircraft Delay 51.89%. Pemilihan manual blok pagi mengubah penyebab dominan menjadi Carrier Delay; G4 tidak memiliki rute yang memenuhi syarat pada ambang saat ini. Angka dan kondisi tersebut adalah ekspektasi QA, bukan konstanta UI. Periksa pergantian metrik, rangkaian filter, reset, retry, kondisi kosong, responsivitas, aksesibilitas, dan siklus hidup grafik. Pertahankan seluruh 45 pengujian fondasi dan tambahkan bukti pengujian khusus UI seiring implementasi berjalan.
