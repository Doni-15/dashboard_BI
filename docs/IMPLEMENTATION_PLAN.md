# NEXFORA — Development Task Breakdown & Implementation Plan

**Status:** Tahap 08 — usulan untuk review dan persetujuan tim. Belum ada implementasi atau hasil uji aplikasi. Nama pemilik, jadwal dan tools tambahan belum ditetapkan.

**Acuan:** [Requirements](../NEXFORA_Dashboard_Requirements.md), [Data Contract](DATA_CONTRACT.md), [Architecture](ARCHITECTURE.md), [README/NFR dan visual reference](../README.md). Dokumen ini mengatur urutan pekerjaan dan acceptance gate, bukan mengganti aturan analisis.

## 1. Scope dan persiapan

- React JSX + Vite + Tailwind v4 + Apache ECharts langsung + Lucide React + Inter + ESLint + npm + Git. Satu halaman, ALL overview; 14 maskapai dapat dipilih untuk analisis mendalam.
- Ambang `min_route`, `min_time`, `top` berasal dari metadata resmi; 100/30/10 hanya baseline. Semua kandidat tetap ada dalam runtime bulanan. Tidak ada backend, router, store tambahan, AI, filter tanggal, atau ranking maskapai.
- Sebelum coding: sepakati usulan arsitektur, NFR dan optimasi runtime; identifikasi repo/branch yang benar dan kondisi working tree, toolchain, dependency/lockfile, pembagian pemilik, serta versi sumber. Jangan overwrite pekerjaan anggota tim. Pemilihan CSV parser dan test runner masih terbuka; catat keputusan dan alasannya saat Wave 0.
- Provenance masih terbuka: notebook yang tersedia memakai AQ gabungan, ZIP berisi AQ AA. Tim pemilik Colab perlu mengonfirmasi versi notebook/parameter yang menghasilkan ekspor. Gunakan ZIP sebagai baseline runtime dan referensi uji snapshot yang tersedia, bukan klaim reproduksi notebook terbaru. Release harus mencatat versi yang cocok atau menyatakan batas provenance yang diterima tim secara eksplisit; tidak menyembunyikan mismatch.

## 2. Workstream dan batas pemilik file

| Stream | Scope utama | Artefak/handoff |
| --- | --- | --- |
| A — Data & Analytics | `scripts/`, `src/data/`, `src/analytics/`, runtime assets | Validated data, config, functions murni, golden/unit tests |
| B — UI Foundation | `src/index.css`, `layouts/`, `components/ui/`, `components/filters/` | Design tokens, shell, KPI/controls, accessible dialog, status components |
| C — Visualization | `sections/`, `components/charts/` | FR-02–FR-07 panels dan adapter ECharts, memakai props/callback dari kontrak |
| D — Integration & QA | `App.jsx`, `hooks/`, integration tests, build/deploy | Koordinasi state, wiring, evidence QA, release checklist |

Ini peran pekerjaan, bukan penetapan empat anggota. Isi nama pemilik dan reviewer bersama tim; satu orang dapat memegang lebih dari satu stream. Perubahan file bersama (`package.json`, lockfile, config, CSS global, App) dikoordinasikan dengan pemilik; hindari dua PR mengubah file yang sama tanpa komunikasi. Masing-masing stream bertanggung jawab atas uji modulnya; D mengoordinasikan pengujian lintas modul.

## 3. Wave dan task breakdown

| ID | Pekerjaan | Stream | Prasyarat | Definition of done |
| --- | --- | --- | --- | --- |
| W0.1 | Inventaris repo/toolchain, git status, setup React/Vite/Tailwind/ESLint | D+B | Scope disetujui | Existing code aman; dev server, lint dan production build berhasil; versi dan lockfile dicatat |
| W0.2 | Sepakati interface data/analytics/UI, parser, test tooling | A+B+C+D | W0.1 | Kontrak interface terdokumentasi; fixture kecil berlabel; tidak ada dependency berlebihan |
| W1.1 | Validasi ekspor, schema, config, null/grain/invariants | A | W0.2 | DC-01, DC-10, DC-15; kesalahan ditolak jelas |
| W1.2 | Script prepare dan validate, agregasi bulanan + manifest, jika strategi disetujui | A | W1.1 | DC-02; seluruh 11 ukuran dan grain cocok, tidak buang kandidat kecil; metadata/hash konsisten |
| W1.3 | Loader runtime dan status error | A | W1.2 | Data dibaca melalui base path yang benar; config tervalidasi; kegagalan dikembalikan ke App |
| W2.1 | KPI dan ringkasan ALL/airline | A | W1 | DC-03, DC-05 untuk summary; rasio nullable, pembulatan hanya display |
| W2.2 | AQ-01 ranking rute | A | W2.1 | DC-04/05/09/13/14 untuk ranking; eligibility inklusif, tie-break sesuai kontrak |
| W2.3 | AQ-02 empat blok waktu | A | W2.2 | DC-04/08/09/13/14 untuk waktu; N/A vs nol, status eligible/under-threshold |
| W2.4 | AQ-03 dan insight | A | W2.3 | DC-04/08/09 untuk sebab; coverage, seri, bukti rekomendasi dan tidak ada rekomendasi palsu |
| W3.1 | State filter dan derived results | D | W2 | Default ALL; 14 maskapai; route/block/metric transition konsisten; DC-06/07/11/13/14 pada state/headless layer |
| W4.1 | Shell, tokens, filter, shared cards/status/dialog | B | W0.2 | UI foundation konsisten, responsive, keyboard; dapat paralel W1–W3 dengan fixture berlabel |
| W4.2 | Overview ALL dan maskapai | C+B | W4.1, W0.2 | 4 vs 6 KPI sesuai mode; cause overall; tooltip definisi; tanpa AQ di ALL |
| W4.3 | AQ-01/02/03 charts dan interaction callbacks | C | W4.1, W0.2 | Visual mengikuti FR; ECharts mount/update/resize/dispose; keyboard setara; data props saja |
| W4.4 | Decision Support dan Methodology | C+B | W4.1, W0.2 | Rekomendasi mengikuti input; info config dinamis, modal keyboard dan fokus |
| W5.1 | Integrasi data aktual, App state, seluruh panel | D+A+B+C | W1–W4 | Semua gate engine/state sebelum integrasi terpenuhi; tidak ada fixture/hardcode produksi; ALL/AA/G4/HA/reset benar |
| W5.2 | Loading/error/retry/no data/no eligible/partial coverage | D+B+C | W5.1 | State UI benar dan tidak menampilkan konteks lama |
| W6.1 | Regression DC-01–15 dan FR-01–07 | D+seluruh tim | W5 | Bukti automated/manual; baseline dan config alternatif lulus; semua maskapai diuji |
| W6.2 | NFR-01–11 dan visual review | D+B+C | W5 | Desktop/tablet/mobile, keyboard, kontras, browser, performa, lint/build; catat perangkat dan hasil aktual |
| W7.1 | Static deployment + smoke test | D | W6 lulus | Artefak konsisten; direct refresh dan data load berhasil; tidak ada error console; README cara menjalankan/deploy |
| W7.2 | Handoff presentasi | Seluruh tim | W6–W7.1 | Dapat menjelaskan tujuan, rumus, pilihan chart, threshold, keterbatasan; bukti QA dan source provenance tersedia |

### Urutan kerja dan gate

- Jalur kritis: W0 → W1 → W2 → W3 → W5 → W6 → W7. W4 bisa berjalan paralel setelah W0.2, menggunakan fixture berlabel dan kontrak props, bukan menebak hasil analisis.
- **Gate sebelum integrasi data aktual:** sesuai Data Contract, DC-01–10 dan DC-13–15 harus lulus pada fungsi/loader dan harness state yang relevan. DC-06/07 dan aspek transisi DC-13/14 memerlukan W3; jangan menandai lulus hanya karena unit agregasi benar. UI kemudian mengulang skenario state pada aplikasi nyata. Tidak menunggu UI untuk mulai unit test.
- **Gate release:** semua DC-01–15, FR-01–07 dan NFR-01–11 terverifikasi pada artefak produksi; tidak ada kegagalan akurasi, stale state, pemuatan data, atau build yang diabaikan. Jika usulan target NFR diubah, dokumentasikan alasan, hasil ukur dan persetujuan sebelum mengklaim lulus. Status blocker/non-pass dicatat; tidak ada release acceptance otomatis.

## 4. Git workflow (usulan)

Gunakan branch pendek per task/workstream (misalnya `feat/data-loader`, `feat/dashboard-shell`, `feat/route-chart`). Jangan gunakan force push atau reset pada branch bersama. Update dari baseline integrasi yang disepakati; buat PR kecil yang menyertakan task ID, perubahan, cara uji, bukti hasil, dan screenshot bila UI. Reviewer cek batas modul, rumus, state, lint dan test sebelum merge. Koordinasikan perubahan kontrak terlebih dahulu; jangan mengubah parameter resmi tanpa persetujuan pemilik analisis. Nama branch integrasi, kebijakan merge dan anggota reviewer ditentukan tim, bukan ditetapkan dokumen ini.

## 5. Acceptance checklist dan bukti

- Data: rekonsiliasi asli → bulanan, semua 14 maskapai, AQ AA vs referensi; simpan versi/hash sumber dan konfigurasi; baseline 100/30/10 dan config alternatif. G4: 0 kandidat pada 100; 374 pada 10, tetapi blok #1 tidak eligible dengan min_time=30. Expected harus mengikuti config aktif; golden lama tidak berlaku untuk config berbeda.
- UI: ALL default tanpa detail AQ; AA → rute/blok lain → metric → G4 → HA → reset; pilih semua maskapai; data nol/N/A/under-threshold/partial/error; informasi metodologi; chart lifecycle; responsive 320/390/768/1024/1440 px dan keyboard. Gunakan target NFR di README sebagai kriteria rinci.
- Bukti: command, exit code, test count/hasil, expected vs actual, ukuran layar/browser/device, metrik performa, screenshot dan masalah terbuka. Catat commit dan versi dataset pada laporan QA. Screenshot bukan bukti perhitungan benar. Jangan menyatakan PASS untuk test yang belum dijalankan.
- Definition of done per task: kode sesuai scope, tidak duplikasi logika, pengujian relevan lulus, docs diperbarui jika kontrak berubah, reviewer menerima. Status: TODO / IN PROGRESS / REVIEW / DONE / BLOCKED; seluruh task pada dokumen ini masih TODO.

## 6. Pembagian komunikasi saat presentasi

A menjelaskan data grain, definisi KPI, agregasi dan validasi; B/C menjelaskan hubungan visualisasi dengan pertanyaan analitis dan usability; D menjelaskan state dan integrasi serta pengujian. Seluruh anggota memahami tujuan bisnis, dua mode dashboard, arti ambang dan alasan pemilihan chart. Tidak mengklaim prediksi, kausalitas, optimasi otomatis atau tren multi-bulan.

## 7. Langkah langsung setelah disetujui

Mulai W0.1 saja: cek repo/working tree dan setup aktual, jalankan baseline lint/build bila ada, catat tools dan file yang sudah tersedia. Jangan menginisialisasi ulang proyek yang sudah ada atau menginstal dependency secara spekulatif. Setelah baseline jelas, lanjut W0.2 dan Wave 1. Dokumentasi ini tidak membuat/mengubah repository, notebook, dataset, ataupun aplikasi.
