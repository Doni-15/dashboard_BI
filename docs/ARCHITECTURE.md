# NEXFORA — Project Architecture

**Status:** Tahap 07, usulan arsitektur untuk review tim. FR-01–FR-07 dan konfigurasi ambang yang dapat berubah telah disepakati. Tidak ada implementasi React pada tahap ini.

**Acuan:** [Requirements](../NEXFORA_Dashboard_Requirements.md), [Data Contract](DATA_CONTRACT.md), [README dan NFR](../README.md). Aturan bisnis, rumus, null, tie-break, provenance, dan expected test mengikuti kontrak data; dokumen ini menentukan pemisahan tanggung jawab kode, bukan menggantikan kontrak.

## 1. Keputusan arsitektur

- Single-page static frontend: React JSX, Vite, Tailwind CSS v4, Apache ECharts langsung, Lucide React, Inter, ESLint, npm, Git. Tidak ada backend, router, Redux, database server, TypeScript migration, DI framework, atau layer domain tambahan.
- Component-based dengan pemisahan data, analytics, state aplikasi, dan presentation. Satu sumber perhitungan; komponen grafik tidak melakukan agregasi/ranking sendiri.
- Usulan runtime bulanan tetap mempertahankan seluruh kelompok maskapai × rute × blok, termasuk kelompok kecil dan null; tidak memotong data berdasarkan ambang. Data asli dan golden references disimpan terpisah dari aset publik.
- Satu konfigurasi analitis read-only dari metadata resmi: `min_route`, `min_time`, `top`. Tidak ada hardcode kebijakan dalam JSX, formatter, atau chart options. Perubahan konfigurasi berlaku saat reload. Tidak ada pengaturan ambang bagi pengguna akhir pada scope ini.

## 2. Target struktur proyek

```text
nexfora/
├── public/data/
│   ├── dashboard_monthly.csv
│   ├── metadata.json
│   └── manifest.json
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── index.css
│   ├── layouts/DashboardLayout.jsx
│   ├── components/
│   │   ├── ui/             # Header, KpiCard, Panel, StatusMessage, InfoDialog
│   │   ├── filters/        # AirlineFilter, TimeMetricControl
│   │   └── charts/         # EChart adapter, RouteBarChart, TimeBarChart, CauseBarChart
│   ├── sections/
│   │   ├── IndustryOverview.jsx
│   │   ├── AirlineOverview.jsx
│   │   ├── RouteAnalysis.jsx
│   │   ├── DepartureTimeAnalysis.jsx
│   │   ├── DelayCauseAnalysis.jsx
│   │   ├── DecisionSupport.jsx
│   │   └── Methodology.jsx
│   ├── data/               # loadData.js, schema.js, config.js, csv.js
│   ├── analytics/          # aggregate.js, summarize.js, routes.js, timeBlocks.js, causes.js, insight.js
│   ├── hooks/              # useDashboardData.js, useDashboardState.js bila perlu
│   └── utils/              # format.js
├── scripts/                # prepare-data.mjs, validate-data.mjs
├── tests/                  # unit analytics/schema, integration state, fixtures
├── docs/
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

Nama file bersifat usulan. Buat file/folder saat dibutuhkan, jangan scaffold puluhan file kosong. Fungsi kecil boleh berada pada satu modul kohesif. `analytics/` dipilih sebagai lokasi khusus perhitungan, bukan menyebarkannya pada `utils/`. Input ekspor asli disimpan di lokasi lokal/arsip tim di luar `public/`; tidak wajib dikomit. Fixture uji kecil disimpan pada `tests/fixtures/`; golden referensi nyata dipakai dari paket sumber yang versinya diketahui.

## 3. Tanggung jawab dan arah dependensi

| Bagian | Boleh | Tidak boleh |
|---|---|---|
| `main.jsx` | Import CSS dan mount React root | Fetch, kalkulasi, atau susun seluruh dashboard |
| `App.jsx` | Koordinasi loader dan state, derived results, susun section sesuai scope | Detail chart, rumus bisnis, parser CSV |
| `layouts/` | Shell, header placement, grid responsif | Menghitung KPI atau menentukan prioritas |
| `data/` | Parse CSV, validate schema/config, load runtime assets | JSX, ranking, silent fallback |
| `analytics/` | Fungsi JS murni: agregasi, KPI, ranking, blok, penyebab, insight | React, DOM, fetch, ECharts, state global mutable |
| `hooks/` | React lifecycle, load/error/retry, koordinasi state bila dibutuhkan | Duplikasi rumus atau akses chart imperatif |
| `sections/` | Menyusun komponen, menerima result/selection/callback melalui props | Fetch sendiri, hardcode data, hitung ranking |
| `components/` | Render nilai, formatting, tooltip, interaksi, aksesibilitas | Mengubah sumber data atau kebijakan prioritas |
| `utils/` | Format nilai/label dan helper generik | Menjadi folder campur aduk untuk aturan analitis |
| `scripts/` | Persiapan dan verifikasi artefak, dapat memakai fungsi murni bersama | Mengubah ZIP/metadata provenance asli |

Arah dependensi: `main → App → hooks/data/analytics dan sections → components → utils`. Analytics dapat memakai helper murni dan kontrak skema bersama; tidak mengimpor presentation. Scripts boleh menggunakan parser/validator dan agregator murni yang sama, bukan loader browser. Hindari circular import. Komponen anak tidak mengimpor `App` atau state singleton.

## 4. Pemetaan requirements ke UI

| FR | Pemilik tampilan | Input/hasil | Interaksi |
|---|---|---|---|
| FR-01 | Header + AirlineFilter | ALL dan 14 kode dari dataset valid | change/reset |
| FR-02 | IndustryOverview / AirlineOverview | summary + cause overall bila ALL | Tooltip KPI |
| FR-03 | RouteAnalysis | ranking, priority, route aktif, config | onSelectRoute; kontrol keyboard setara |
| FR-04 | DepartureTimeAnalysis | 4 slot, priority, block aktif, metric, config | onSelectBlock, onMetricChange |
| FR-05 | DelayCauseAnalysis | kategori, total, coverage, dominant list | Tooltip menit/persen |
| FR-06 | DecisionSupport | hasil insight dari konteks aktif | Mengikuti selection; bukan keputusan otomatis |
| FR-07 | Methodology + InfoDialog | metadata, config, definisi, batas | open/close, Escape, focus return |

ALL menampilkan overview saja (empat KPI dan cause overall). Maskapai spesifik menampilkan enam KPI dan detail AQ. Tidak ada detail operasional spesifik pada ALL. Gunakan desain dan alasan visualisasi dari Requirements/README; satu adapter ECharts untuk lifecycle, chart khusus untuk options dan event mapping. Inisialisasi saat mount, update options ketika props berubah, resize via ResizeObserver, dispose serta lepas event/observer saat unmount. Hindari callback lama/duplikat, termasuk saat development StrictMode. Grafik menyajikan nilai dari analytics; tooltip menggunakan formatter bersama. Sediakan tabel/angka dan kontrol keyboard untuk pilihan chart.

## 5. State dan kontrak antarmuka

Satu pemilik state di `App.jsx` (boleh diekstrak ke `useDashboardState` bila kompleksitas nyata). React state/reducer cukup; tidak perlu store eksternal. State selection: `airline`, `route`, `blockOrder`, `timeMetric`; status loading/error/retry pada data hook. Modal info lokal. Simpan dataset dan config yang telah tervalidasi sebagai input read-only. KPI, ranking, blok, prioritas, dan rekomendasi adalah derived results, bukan state duplikat.

| Fungsi murni/loader | Kontrak |
|---|---|
| `loadData` | Runtime assets → validated rows, config, metadata, manifest atau error |
| `summarize` | Rows aktif → summary aditif + rasio nullable |
| `rankRoutes` | Rows maskapai + config → ranking dan jumlah eligible sebelum Top N |
| `analyzeTimeBlocks` | Rows maskapai + route + config → tepat 4 slot dan priority nullable |
| `analyzeCauses` | Rows konteks → kategori, coverage, total, dominant list |
| `buildInsight` | Hasil analisis konteks → evidence, tindakan, status |

Gunakan `DATA_CONTRACT.md` §4–6 untuk detail nilai, tie-break, rumus dan status. `App` atau state hook menghitung pilihan baru dan turunannya sebagai satu transisi konsisten. Jangan gunakan efek terpisah yang menampilkan kombinasi state lama dan baru. Saat maskapai berubah: pilih route #1 atau null, pilih blok eligible #1 atau null, reset metric ke rate. Saat route berubah: hitung ulang blok/cause/insight, pertahankan metric. Ganti metric tidak mengubah pilihan atau ranking. ALL/reset menghapus route/blok. Saat reload konfigurasi, validasi dan hitung ulang default. Event pilihan wajib memeriksa membership/eligibility. Memoization boleh dipakai bila hasil pengukuran memerlukan, bukan salinan state.

## 6. Data preparation dan deployment (usulan)

1. Ekstrak `fdi_export.zip` ke input lokal untuk script; simpan ZIP asli dan versi notebook yang menghasilkannya. Tidak menaruh raw CSV atau seluruh ekspor harian di `public/`.
2. `prepare-data.mjs` memvalidasi schema dan config, mengagregasi 11 ukuran aditif sesuai null semantics per grain bulanan, mempertahankan semua kandidat tanpa filter threshold, dan membuat manifest provenance/hash. `validate-data.mjs` memeriksa hash dan rekonsiliasi seluruh grain serta referensi konfigurasi aktif. Jangan overwrite metadata asli dengan provenance palsu.
3. Publikasikan hanya tiga runtime assets pada `public/data/`. Loader menggunakan base path Vite; validate schema/config/dimensi/invariant dan kecocokan manifest. Verifikasi hash dan rekonsiliasi dilakukan sebelum deployment; pemeriksaan runtime hash dapat ditambahkan bila diperlukan, belum dipilih sebagai mekanisme.
4. Build statis dengan npm dan sajikan melalui HTTP static hosting. App membaca satu paket konsisten (jangan campur versi file); kegagalan data menampilkan error + retry, bukan angka palsu. Tidak ada API, request ulang per klik, atau filter tanggal palsu.

CSV parser yang mendukung UTF-8, quoted fields dan runtime Node/browser dipilih saat setup implementasi. Tidak membuat parser split koma sendiri. Script Node dan built-in test runner diusulkan agar bahasa tetap JS dan dependency minimal. Tool UI/browser testing dipilih setelah setup; tidak mengklaim sudah tersedia. Usulan npm commands: `data:prepare`, `data:validate`, `test`, `lint`, `build`, `dev`, `preview`; nama script ini belum dibuat. Build normal dapat menggunakan runtime assets yang sudah tervalidasi, tanpa mengharuskan raw ZIP tersedia pada static host. Validasi sumber dan data turunan tetap menjadi gate sebelum publish.

## 7. Fleksibilitas tanpa overengineering

Perubahan min_route/min_time/top hanya mengganti kebijakan resmi yang dimuat loader; engine, labels, empty state, methodology dan default selection mengikuti config. Contoh baseline G4 tidak eligible pada 100; pada 10 menjadi 374 kandidat sebelum Top N, tetapi rute #1 masih tanpa blok eligible jika min_time=30. KPI tidak berubah. Jangan hardcode status G4. Top N lebih besar harus tetap terbaca (panel dapat memakai scroll internal jika perlu, bukan overflow halaman). Perubahan definisi delayed, kategori, atau filter tanggal membutuhkan review data hulu, bukan hanya config. Referensi AQ lama tidak dianggap golden untuk kebijakan berbeda.

## 8. Gate sebelum integrasi dan release

- Unit: schema/config, null vs 0, aggregation, ranking/ties, time slots, causes/coverage, insight. Gunakan fixture sintetik berlabel dan golden refs sesuai konfigurasi.
- Integration: ALL → AA → route/block lain → metric → G4 → HA → reset; perubahan ambang; error/retry; tidak ada stale context.
- Presentation: semua FR dan NFR, chart lifecycle, responsive widths, keyboard, format, contrast, build/lint, performa berdasarkan perangkat/browser aktual.
- Sebelum integrasi UI: DC-01–DC-10 dan DC-13–DC-15 lulus pada engine/loader aktual. Sebelum release: seluruh DC + NFR lulus dan bukti disimpan. Preview HTML bukan aplikasi final atau bukti lulus.

## 9. Keputusan terbuka / batas

Struktur folder, Node script, manifest, parser, testing setup, format deployment dan state hook adalah usulan implementasi. Belum ada repo yang diperiksa atau kode dibuat pada tahap ini. Provenance notebook AQ keseluruhan vs ekspor AQ AA tetap terbuka sesuai Data Contract §1. Tidak ada perubahan pada sumber data, preview, metode, atau kebijakan aktif 100/30/10. Berikutnya: review arsitektur, susun pembagian pekerjaan dan urutan implementasi; jangan mulai coding tanpa scope yang disepakati.
