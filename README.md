<h1 align="center">NEXFORA</h1>
<p align="center"><strong>Flight Delay Intelligence</strong><br>Dashboard BI · Januari 2025 · Panduan implementasi tim</p>

**Status:** FR-01–FR-07 disepakati untuk dilanjutkan. NFR, target uji, warna dan layout di bawah adalah rancangan implementasi yang diusulkan, bukan standar dari Colab atau hasil uji aplikasi final.

**Tahap 06:** [Data Integration Contract](docs/DATA_CONTRACT.md) — skema, null, rumus, state, referensi uji, serta usulan agregasi bulanan. Kontrak menunggu review tim; belum implementasi.

## 1. Apa yang kita bangun?

Satu halaman dashboard BI interaktif untuk membantu Airline Schedule Planner, Operational Analyst dan Airline Operations Manager menentukan fokus evaluasi keterlambatan jadwal dan operasional. Pengguna memilih cakupan, lalu mengeksplorasi data. Bukan website laporan, aplikasi prediksi, atau sistem pengambil keputusan otomatis.

- **All Airlines:** gambaran umum 14 maskapai pelapor; empat KPI dan kontribusi penyebab keseluruhan.
- **Maskapai terpilih:** enam KPI, ranking rute, blok waktu, kategori penyebab dan arah evaluasi yang saling terhubung.
- **Sumber kebenaran:** [Colab Nexfora](https://colab.research.google.com/drive/1Q15hUmOPRo4RHe7WWN5BXo-sC8_kPtfs) dan `fdi_export.zip` dari tim. Periode tetap Januari 2025. Detail metodologi, rumus, kondisi khusus, dan justifikasi visualisasi terdapat dalam [Dashboard Requirements](NEXFORA_Dashboard_Requirements.md).

## 2. Tampilan yang diharapkan

Preview HTML mandiri dapat dibuka dari [dashboard-preview.html](docs/preview/dashboard-preview.html) setelah paket diekstrak (tidak perlu npm). Pilih All Airlines, AA, atau G4, coba Reset dan Tentang data. Ini referensi visual untuk konfigurasi baseline 100/30/10, bukan source code React. Screenshot dan preview statis tidak menetapkan ambang permanen atau menjamin G4 selalu kosong. Pilihan maskapai lain sengaja tidak aktif di mockup; **aplikasi final wajib mendukung semua 14 maskapai**, klik rute/blok, pergantian metrik, tooltip dan pembaruan data nyata.

### A. Desktop — All Airlines

<p align="center"><img src="docs/preview/desktop-overview.png" alt="Desktop All Airlines: empat KPI, kontribusi kategori penyebab, panduan memilih maskapai" width="1000"></p>

Default All Airlines. Informasi umum berada di bagian atas. Tidak ada AQ-01–AQ-03 spesifik atau rekomendasi maskapai. Panel panduan memilih maskapai boleh berupa petunjuk singkat yang mengarahkan ke filter, bukan mengutamakan AA; tombol AA pada preview hanya pintasan demonstrasi.

### B. Desktop — Maskapai terpilih

<p align="center"><img src="docs/preview/desktop-airline.png" alt="Desktop AA: enam KPI, ranking rute, waktu, penyebab, arah evaluasi" width="1000"></p>

KPI di bagian atas; AQ-01 dan AQ-02 berdampingan; AQ-03 dan Decision Support di bawah. Gunakan ruang layar untuk melihat hubungan data, bukan bagian artikel panjang. Satu halaman dengan scroll vertikal diperbolehkan; tidak wajib memadatkan semuanya ke satu viewport.

### C. Mobile

<table>
  <tr><th>All Airlines</th><th>Maskapai terpilih</th></tr>
  <tr>
    <td align="center" valign="top"><img src="docs/preview/mobile-overview.png" alt="All Airlines mobile" width="300"></td>
    <td align="center" valign="top"><img src="docs/preview/mobile-airline.png" alt="AA mobile" width="300"></td>
  </tr>
</table>

Urutan mobile: header, filter, konteks, KPI (dua kolom jika cukup), rute, waktu, penyebab, arah evaluasi, sumber. Panel analisis satu kolom. Jangan mengecilkan seluruh desktop untuk memuat mobile. Pada viewport sangat sempit, KPI boleh menjadi satu kolom.

### D. Empty state — G4

<p align="center"><img src="docs/preview/desktop-empty.png" alt="G4 dengan KPI valid tetapi tidak memiliki rute eligible" width="900"></p>

Tetap tampilkan enam KPI maskapai. Beri alasan ketidaktersediaan analisis; jangan mengubah ambang atau menampilkan hasil maskapai sebelumnya. Pada kondisi tidak ada blok eligible, pertahankan analisis rute/waktu yang masih sah, sembunyikan hasil penyebab dan rekomendasi yang tidak sah.

> GitHub README mendukung sejumlah tag HTML seperti `img`, `table`, dan `details`, tetapi tidak menjalankan JavaScript/stylesheet aplikasi. Karena itu, gambar ditanam melalui path relatif dan preview interaktif disediakan sebagai file HTML terpisah. Jika Markdown renderer tidak mendukung HTML, buka gambar langsung dari `docs/preview/`.

## 3. Non-Functional Requirements (NFR)

Kriteria berikut merupakan usulan kualitas minimum yang harus diverifikasi pada aplikasi final, bukan sekadar tampilan yang menarik. Target performa adalah sasaran proyek; catat perangkat, browser, build dan kondisi pengujian. Tidak ada klaim bahwa target ini sudah tercapai.

| ID | Aspek | Ketentuan | Kriteria penerimaan |
| --- | --- | --- | --- |
| NFR-01 | Akurasi data | Hitung KPI dari ukuran aditif dengan penyebut yang benar; ranking mengikuti notebook. | Rekonsiliasi jumlah/menit secara eksak terhadap ekspor; selisih persentase sebelum pembulatan ≤ 0,000001 poin persentase. AA dan baseline cocok dengan CSV referensi. |
| NFR-02 | Konsistensi state | Satu cakupan aktif; data rute, waktu, penyebab, rekomendasi harus berasal dari konteks yang sama. | Uji All → AA → pilih rute lain → pilih blok lain → G4 → Reset. Tidak ada angka lama atau rekomendasi tertinggal. Pergantian metrik tidak mengganti prioritas rate. |
| NFR-03 | Responsivitas | Layout responsif, tidak ada horizontal scroll halaman, grafik dan label terbaca. | Uji lebar 360, 390, 768, 1024, 1280, 1440 px; tidak ada clipping kontrol, angka utama, dan label penting. Grafik resize bersama panel. |
| NFR-04 | Performa | Render dari data agregat, bukan CSV mentah. Hindari memproses ulang seluruh data pada setiap render. | Target usulan: first usable dashboard ≤3 detik dari cold load pada laptop tim dengan build production disajikan lokal; perubahan maskapai/rute/blok ≤500 ms hingga grafik stabil setelah data siap. Ukur 5 kali per skenario dan laporkan median serta maksimum; median memenuhi target. Jika gagal, optimalkan dan uji kembali. Bukan SLA jaringan publik. |
| NFR-05 | Usability | Hirarki informasi jelas, satu filter global, konteks aktif selalu terlihat, interaksi dapat ditemukan. | Pengguna dapat dari All Airlines ke AA, memilih rute dan blok, membaca penyebab dan reset tanpa membaca panduan teknis. Sediakan label/tooltip dan feedback pemilihan. |
| NFR-06 | Aksesibilitas | Label eksplisit, navigasi keyboard, focus visible, tidak mengandalkan warna saja, alternatif angka untuk grafik. | Target kontras teks biasa ≥4,5:1, teks besar ≥3:1; kontrol sentuh utama sekitar 44×44 px; grafik dapat dipilih melalui kontrol keyboard yang setara; modal dapat ditutup dengan Escape dan fokus kembali ke pemicu. Periksa kontras dan keyboard secara manual. |
| NFR-07 | Reliability & error handling | Tangani loading, error file/schema, no data, no eligible, nilai nol, dan coverage parsial. | File hilang/invalid tidak menyebabkan blank screen atau KPI palsu. Tampilkan pesan dan retry. G4 tetap punya KPI; N/A bukan 0%; tidak ada rekomendasi tanpa menit penyebab eligible positif. |
| NFR-08 | Maintainability | React component-based; pisahkan data, agregasi, konfigurasi grafik, dan UI. | `main.jsx` bootstrap saja, `App.jsx` mengoordinasikan state. Tidak ada KPI hardcoded di JSX produksi. Fungsi agregasi dapat diuji terpisah. `npm run lint` dan `npm run build` sukses. Tidak ada folder atau dependensi tanpa fungsi nyata. |
| NFR-09 | Konsistensi visual | Satu sistem warna, tipografi, spacing, format angka, dan bahasa. | Semua card, tooltip, label satuan dan state menggunakan pola yang sama. Delay rate dan pangsa berbeda makna; judul/tooltip tidak boleh mencampurkannya. Format angka Indonesia konsisten. |
| NFR-10 | Kompatibilitas & deployment | Static frontend tanpa backend, API key, auth, dan layanan eksternal yang tidak dibutuhkan. | Build production berjalan melalui static HTTP server; refresh tetap berfungsi, aset/data berhasil dimuat, tidak ada error console pada Chromium dan Firefox terkini yang tersedia di tim. Catat versi aktual. |
| NFR-11 | Transparansi & keamanan dasar | Sumber, periode, ambang, definisi dan keterbatasan dapat diakses; data ekspor diperlakukan sebagai data, bukan HTML aktif. | Panel informasi tersedia pada dua mode. Tidak menggunakan `dangerouslySetInnerHTML` untuk data CSV atau menyimpan secret di frontend. Tidak menampilkan klaim real-time, tren bulanan, biaya, atau sebab-akibat yang tidak didukung. |

**Prioritas pengujian:** akurasi dan konsistensi state lebih penting daripada animasi atau efek visual. NFR-04 dan detail breakpoint/token masih dapat disesuaikan setelah ada pengukuran yang terdokumentasi; tidak boleh mengubah rumus bisnis untuk meningkatkan performa.

## 4. Arah desain (usulan)

Gunakan tampilan enterprise BI yang bersih dan padat: latar lembut, permukaan putih, header navy, aksen teal, dan amber untuk prioritas/seleksi. Tidak perlu hero marketing, sidebar halaman, carousel, efek 3D atau animasi dekoratif. Gunakan ikon Lucide seperlunya, bukan pengganti label.

| Token | Nilai usulan | Fungsi |
| --- | --- | --- |
| Navy | `#142D46` | Header dan identitas |
| Text | `#152B43` | Teks utama |
| Muted text | `#50657B` | Label/konteks |
| Background | `#F3F6F9` | Latar dashboard |
| Surface | `#FFFFFF` | KPI dan panel |
| Border | `#DDE5ED` | Batas panel |
| Teal | `#087F83` | Batang data normal |
| Amber | `#AD650E` | Batang prioritas/dominan |
| Typography | Inter, fallback system sans-serif | Angka tabular; body 14–16 px, KPI 22–30 px, judul panel 16–18 px |
| Spacing | 4/8/12/16/24/32 px | Jarak konsisten |
| Radius | 8–12 px | Card dan kontrol |

Usulan grid: ≥1200 px enam KPI maskapai satu baris, dua kolom analisis; 768–1199 px KPI tiga kolom bila cukup, panel satu atau dua kolom berdasarkan lebar efektif; <768 px KPI dua kolom bila cukup dan panel satu kolom. Gunakan breakpoint Tailwind yang sesuai, tidak harus menyalin ukuran mockup persis. Header/filter harus tetap mudah dijangkau; bila sticky, pastikan tidak menutupi konten.

Grafik mulai dari nol; persentase menggunakan skala 0–100% pada rancangan ini. Penanda seleksi disertai teks/border; jangan menggunakan warna saja. Tooltip dan panel angka menyediakan n, delay count, durasi, dan satuan. Pertahankan 0 dan N/A sebagai dua keadaan berbeda. Kurangi motion bila pengguna memilih reduced motion. Ukuran font kecil dan kontrol statis dalam mockup bukan kriteria final; patuhi NFR-06.

## 5. Mengapa visualisasi ini dipakai?

| Bagian | Visual | Alasan |
| --- | --- | --- |
| Ringkasan | KPI cards | Nilai agregat dibaca cepat, satu nilai dan satu satuan per indikator. |
| Penyebab keseluruhan | Horizontal bar | Membandingkan pangsa lima kategori pada skala yang sama. |
| AQ-01 | Horizontal bar | Rute kategori nominal, diurutkan; label rute dan angka tetap terbaca. Persentase antar-rute bukan komposisi pie. |
| AQ-02 | Vertical bar | Empat blok waktu diskret berurutan, bukan deret tanggal kontinu; N/A tidak dihubungkan sebagai nol. |
| AQ-03 | Horizontal bar | Membandingkan pangsa kategori termasuk kecil/nol; pie/donut sah untuk komposisi tetapi kurang presisi untuk perbandingan. |
| Decision Support | Insight card | Merangkum bukti dan usulan investigasi, bukan menggandakan grafik. |
| Metodologi | Modal + tooltip | Definisi dan keterbatasan dapat dibuka saat dibutuhkan; tidak memenuhi dashboard dengan teks laporan. |

Tidak ada chart tambahan hanya untuk memperbanyak variasi. Penjelasan lengkap, rumus, dan alternatif yang tidak dipilih ada di [Dashboard Requirements §5](NEXFORA_Dashboard_Requirements.md#5-justifikasi-pemilihan-visualisasi).

## 6. Petunjuk implementasi untuk tim

**Tech stack yang sudah disepakati:** React (JSX), Vite, Tailwind CSS v4, Apache ECharts, Lucide React, Inter, ESLint, npm, Git. Tidak perlu router, Redux, backend atau database server.

1. Ambil `fdi_export.zip` yang sama dari tim. Baca `dashboard_data.csv` (399.974 baris, 16 kolom) dan `metadata.json`. Gunakan baseline/AQ sebagai fixture pembanding, bukan sumber statis semua filter. Jangan memakai HTML preview sebagai source data atau aplikasi final.
2. Siapkan layer data dan fungsi agregasi sebelum styling. Opsional: buat artefak ringkas pada grain maskapai × rute × blok untuk periode tetap ini (tanpa dimensi tanggal) dengan menjumlahkan ukuran aditif dan mempertahankan null penyebab. Rekonsiliasi seluruh total dan ranking sebelum dipakai; ini optimasi yang diusulkan, bukan perubahan analisis. Jangan membuang ekspor asli.
3. Kelola satu state global sederhana: `airline`, `selectedRoute`, `selectedBlock`, `timeMetric`. All Airlines default. Perubahan maskapai menentukan kandidat rute default atau null; perubahan rute menentukan blok default atau null; perubahan blok memperbarui penyebab. Reset mengembalikan default. Hitung ranking dari rate tak dibulatkan, tie-break mengikuti spesifikasi; gunakan config resmi `min_route`, `min_time`, `top` (baseline 100/30/10), jangan hardcode. Seluruh judul chart, empty state, tooltip, dan metodologi harus menyesuaikan parameter aktif. Perubahan paket konfigurasi berlaku saat reload. Detail di Data Contract §1A.
4. Buat komponen berdasarkan panel. Inisialisasi ECharts sekali per mount, update option saat data berubah, resize ketika ukuran container berubah, dispose saat unmount. Sediakan kontrol yang dapat digunakan tanpa mouse dan alternatif angka; tidak perlu library wrapper bila integrasi langsung cukup.
5. Integrasikan status loading, error, empty, under-threshold dan partial coverage. Jalankan uji fungsional dan NFR, lalu dokumentasikan hasilnya.

Contoh pembagian tanggung jawab komponen (nama file usulan; tidak perlu menciptakan semua folder dari awal):

```text
src/
  main.jsx                 # bootstrap
  App.jsx                  # susunan dashboard + state bersama
  components/              # header, filter, KPI, chart primitives, state
  sections/                # overview, route, time, causes, decision, methodology
  data/                    # pembacaan/validasi data
  utils/                   # agregasi, ranking, formatting
  index.css                # Tailwind + token global
public/data/               # aset data yang dipakai aplikasi
```

Gunakan file yang diperlukan saja; tidak ada layer domain atau state manager tambahan. Nama dan struktur akhir bukan keputusan yang telah dikunci.

## 7. Checklist sebelum menyerahkan dashboard

Angka expected berikut berlaku untuk snapshot dan kebijakan baseline 100/30/10. Jika kebijakan berubah, regenerasi referensi sesuai kontrak.

- [ ] All Airlines default: 539.747 penerbangan, 14 maskapai, 98.130 terlambat, 18,79%; penyebut 522.269; tanpa AQ spesifik.
- [ ] Semua 14 maskapai dapat dipilih (AA, AS, B6, DL, F9, G4, HA, MQ, NK, OH, OO, UA, WN, YX). Tidak ada opsi yang dinonaktifkan di aplikasi final.
- [ ] AA: 75.088 total, 72.082 valid, 13.860 delay, 19,23%, 1.109.966 menit, 80,08 menit rata-rata. 268 rute memenuhi ambang.
- [ ] AA EGE → DFW: 110 valid, 46 delay, 41,82%, 4.707 menit. Siang 30 valid, 17 delay, 56,67%; Late Aircraft 849 dari 1.636 menit (51,89%).
- [ ] Pilih rute selain #1 dan blok selain default; konteks konsisten dan label tidak salah menyebut pilihan sebagai prioritas global. Ganti metrik tanpa mengubah ranking.
- [ ] G4: 9.345 total, 9.206 valid, 2.183 terlambat, 23,71% (dibulatkan); tidak ada rute eligible. Reset tidak meninggalkan data lama.
- [ ] Uji konfigurasi alternatif: min_route=10 pada G4 menghasilkan 374 kandidat dan 10 hasil ranking; label mengikuti config; no eligible block pada rute #1 dengan min_time=30. Uji variasi min_time, top, dan config invalid.
- [ ] Uji nilai nol, N/A, seri, data kosong, cakupan parsial, error file/schema, dan kasus volume di bawah ambang.
- [ ] Tooltip, keyboard, modal, responsivitas, build, lint, dan pengukuran performa sesuai NFR.
- [ ] Setiap grafik punya definisi, satuan, cakupan, alasan pemilihan dan manfaat bisnis yang dapat dijelaskan tim.

<details>
<summary><strong>Catatan status dan batas validasi handoff</strong></summary>

- Angka preview diambil dari enam file ekspor yang tersedia; jumlah baris, daftar kode, agregat AA/G4, dan kondisi tidak ada rute eligible G4 diperiksa ulang. Notebook tersimpan berisi 67 cell dan pemetaan tindak lanjut sesuai dokumen. Notebook tidak dijalankan ulang dari data mentah.
- Preview HTML dirender dengan Chromium melalui pemuatan konten HTML dalam browser; pergantian tiga mode, Reset, dan modal diperiksa. Screenshot 1440 dan 390 px tidak memiliki overflow horizontal halaman. Browser lingkungan ini memblokir navigasi file/localhost langsung; pengujian dilakukan melalui pemuatan konten. Ini bukan uji deployment atau uji performa/aksesibilitas aplikasi React.
- Mockup hanya mengilustrasikan tampilan; grafik menggunakan HTML/CSS/SVG untuk preview, sedangkan produk final memakai ECharts. Klik rute/blok, metrik, semua maskapai, loading/error, aksesibilitas lengkap, dan pengukuran NFR harus dikerjakan serta diuji pada implementasi final.
- Tidak ada perubahan notebook, ekspor, atau repository React. Warna, layout, target performa, struktur file contoh dan strategi optimasi adalah usulan handoff.

</details>
