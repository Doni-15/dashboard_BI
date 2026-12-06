<h1 align="center">NEXFORA</h1>
<p align="center"><strong>Flight Delay Intelligence</strong></p>
<p align="center">Business Intelligence Dashboard · U.S. Domestic Flights · January 2025</p>

## Gambaran umum

NEXFORA merupakan dashboard Business Intelligence satu halaman untuk membantu *Airline Schedule Planner*, *Operational Analyst*, dan *Airline Operations Manager* menentukan fokus evaluasi keterlambatan penerbangan berdasarkan rute, waktu keberangkatan terjadwal, dan kategori penyebab yang tercatat.

Analisis bersifat deskriptif dan diagnostik terhadap snapshot Januari 2025. Aplikasi tidak melakukan prediksi, pemantauan real-time, atau pengambilan keputusan otomatis.

## Status pengembangan

**Fondasi terverifikasi — implementasi antarmuka dalam tahap pengembangan.**

| Bagian | Status |
| --- | --- |
| Data preparation, validasi dan rekonsiliasi | Selesai |
| Analytics Engine, Application State, React Hooks, utilitas | Tersedia; pengujian fondasi lulus |
| Pengujian otomatis dan kesetaraan CSV Colab | 45/45 lulus, termasuk 4 pengujian referensi |
| Kerangka komponen frontend | Komponen UI, filter dan grafik tersedia; pemasangan pada section masih TODO |
| Dashboard, grafik, responsivitas dan QA akhir | Dalam pengembangan |
| Deployment | Belum dilakukan |

Bukti terakhir pada lingkungan pengembang: `npm ci`, lint, pengujian, validasi data, dan build berhasil. `App.jsx` sudah merangkai `DashboardLayout`, `DashboardHeader`, sections, dan `MethodologyPanel` dengan data runtime; sisa pekerjaan adalah memasang grafik serta komponen UI bersama yang masih ditandai `TODO(integrasi)` di dalam `src/sections/`.

## Fitur yang dituju

| Mode | Informasi |
| --- | --- |
| All Airlines (default) | Empat KPI industri, jumlah kedatangan valid sebagai konteks penyebut, serta kontribusi lima kategori penyebab keseluruhan. |
| Maskapai terpilih | Enam KPI operasional, ranking rute (AQ-01), analisis empat blok waktu (AQ-02), kontribusi penyebab (AQ-03), dan Decision Support. |
| Kedua mode | Filter maskapai, informasi sumber dan metodologi, definisi indikator, serta penanganan loading/error. |

Analisis maskapai mengikuti alur **maskapai → rute → blok waktu → penyebab → arah investigasi**. Pemilihan prioritas menggunakan delay rate sebelum pembulatan, dengan aturan eligibility dan tie-break pada kontrak data.

## Referensi tampilan

<p align="center"><img src="docs/desktop-airline.png" alt="Rancangan dashboard NEXFORA dalam mode maskapai terpilih" width="1000"></p>

*Mockup rancangan desktop, bukan screenshot implementasi React final. Desain responsif dan detail interaksi mengikuti kebutuhan fungsional dan panduan tim.*

## Teknologi

React (JSX) · Vite · Tailwind CSS v4 · Apache ECharts · Lucide React · Inter · Papa Parse · ESLint · Node.js/npm · Git.

Aplikasi berupa static frontend tanpa backend, database server, autentikasi, maupun API key.

## Menjalankan proyek

Prasyarat: Git, Node.js, dan npm. Lingkungan yang digunakan saat pengembangan fondasi adalah Node.js 26.13.1 dan npm 12.2.2. Gunakan versi yang kompatibel dengan dependency pada lockfile; untuk reproduksi awal, gunakan versi lingkungan tersebut.

Setelah clone repository dan masuk ke direktori proyek:

```bash
npm ci
npm run dev
```

Buka alamat lokal yang ditampilkan Vite. Halaman awal merangkai dashboard dari dataset runtime di `public/data/`; pemasangan grafik dan komponen UI bersama pada section masih dalam pengerjaan. Dataset runtime dan file referensi sudah disediakan dalam repository; tidak perlu mengunduh dataset BTS untuk menjalankan proyek.

| Perintah | Kegunaan |
| --- | --- |
| `npm run dev` | Menjalankan development server |
| `npm run lint` | Memeriksa aturan lint |
| `npm test` | Menjalankan pengujian otomatis fondasi |
| `npm run data:validate` | Memeriksa integritas, skema dan rekonsiliasi dataset |
| `npm run data:prepare` | Membentuk ulang dataset runtime dari ekspor sumber |
| `npm run build` | Membuat artefak production di `dist/` |
| `npm run preview` | Meninjau hasil build secara lokal |

Jalankan sebelum menggabungkan perubahan:

```bash
npm run lint && npm test && npm run data:validate && npm run build
```

## Data dan metodologi

Sumber utama: [Bureau of Transportation Statistics (BTS)](https://www.transtats.bts.gov/), U.S. Department of Transportation, *Reporting Carrier On-Time Performance (1987–present)*, periode Januari 2025. Pengolahan dan analisis awal dilakukan dalam [Colab NEXFORA](https://colab.research.google.com/drive/1Q15hUmOPRo4RHe7WWN5BXo-sC8_kPtfs).

| Karakteristik | Nilai |
| --- | ---: |
| Penerbangan | 539.747 |
| Reporting airline | 14 |
| Baris ekspor agregat harian | 399.974 |
| Baris agregat runtime bulanan | 20.325 |
| Measure aditif yang direkonsiliasi | 11 |

Keterlambatan didefinisikan sebagai kedatangan valid yang terlambat ≥15 menit. Delay rate menggunakan kedatangan valid sebagai penyebut; kontribusi penyebab menggunakan total menit dari catatan yang memenuhi syarat analisis penyebab. Nilai nol berbeda dari N/A. Ambang rute/blok dan jumlah ranking dibaca dari metadata (baseline 100/30/10), bukan konstanta antarmuka.

`data/` menyimpan ekspor dan CSV referensi; `public/data/` menyimpan artefak runtime. CSV referensi hanya digunakan sebagai pembanding pengujian, bukan sumber statis grafik.

## Struktur repository

```text
nexfora/
├── data/                 # Ekspor Colab dan referensi analisis
├── docs/                 # Spesifikasi, kontrak dan panduan tim
├── public/data/          # Dataset runtime dan manifest
├── scripts/              # Persiapan dan validasi data
├── src/
│   ├── analytics/        # Agregasi dan logika analisis
│   ├── data/             # Skema, parser, validasi dan loader
│   ├── hooks/            # Lifecycle data dan state dashboard
│   ├── utils/            # State model, formatter, katalog maskapai
│   ├── layouts/          # Tata letak utama (TODO)
│   ├── sections/         # Bagian dashboard (TODO)
│   ├── components/       # Filter, grafik dan UI (TODO)
│   ├── App.jsx           # Composition root; arahan integrasi
│   ├── main.jsx          # Bootstrap React
│   └── index.css         # Gaya global
├── tests/                # Pengujian fondasi dan CSV referensi
├── package.json
└── package-lock.json
```

## Dokumentasi

| Dokumen | Keterangan |
| --- | --- |
| [Requirements](docs/REQUIREMENTS.md) | Kebutuhan fungsional dan dasar pemilihan visualisasi |
| [Architecture](docs/ARCHITECTURE.md) | Pemisahan tanggung jawab dan alur aplikasi |
| [Data Contract](docs/DATA_CONTRACT.md) | Skema, rumus, konfigurasi dan aturan analisis |
| [Implementation Plan](docs/IMPLEMENTATION_PLAN.md) | Rencana tahapan pengembangan |
| [Frontend Integration](docs/FRONTEND_INTEGRATION.md) | Kontrak hook, props, dan integrasi komponen |
| [Handover](docs/HANDOVER.md) | Panduan pengerjaan dan standar visual tim |
| [QA Checklist](docs/QA_CHECKLIST.md) | Kriteria penerimaan dan bukti pengujian |
| [Deployment](docs/DEPLOYMENT.md) | Build, preview, dan publikasi static web |

## Kontribusi

Mulai dari panduan [Handover](docs/HANDOVER.md) dan [Frontend Integration](docs/FRONTEND_INTEGRATION.md). Implementasikan file TODO sesuai kontrak, pertahankan satu sumber state, gunakan formatter bersama, dan jangan menyalin ulang rumus analisis ke komponen visual. Dokumentasi internal menggunakan bahasa Indonesia; antarmuka dashboard menggunakan bahasa Inggris dengan formatter `en-US` yang telah diimplementasikan (selaraskan NFR-09 lama sesuai keputusan tim).
