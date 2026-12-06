# NEXFORA — Panduan Handover Pengembangan

## 1. Ruang lingkup

Fondasi data dan analisis telah tersedia. Tugas tim berikutnya adalah mengubah kerangka frontend menjadi dashboard interaktif sesuai [Requirements](REQUIREMENTS.md), [Kontrak Integrasi](FRONTEND_INTEGRATION.md), dan [referensi desain desktop](desktop-airline.png). Dokumen ini mengatur pekerjaan, bukan menggantikan aturan bisnis.

| Area | Status handover |
| --- | --- |
| `src/data/`, `src/analytics/`, `src/hooks/`, `src/utils/` | Tersedia; pertahankan kontrak dan pengujian |
| `data/`, `public/data/`, `scripts/`, `tests/` | Tersedia; validasi lulus |
| `src/layouts/`, `src/sections/`, `src/components/` | 24 file kerangka TODO; implementasi tim |
| `src/App.jsx`, `src/index.css` | Komposisi final dan styling global; tugas tim |
| QA dashboard dan deployment | Tugas tim |

## 2. Pembagian pekerjaan

Pembagian berikut merupakan paket pekerjaan, bukan penetapan nama anggota. Sesuaikan dengan jumlah anggota tim dan koordinasikan perubahan file bersama.

| Paket | File / area | Hasil yang harus diserahkan |
| --- | --- | --- |
| A — Layout & UI dasar | `layouts/*`, `components/ui/*`, `index.css` | Header, layout responsif, KPI card, tooltip, loading/error/empty state, token visual |
| B — Filter & ringkasan | `components/filters/*`, `IndustryOverview.jsx`, `OperationalSummary.jsx` | 14 maskapai, empat KPI + kontribusi penyebab industri, enam KPI maskapai, kontrol terhubung ke hook |
| C — Grafik analitis | `components/charts/*`, `RouteAnalysisSection.jsx`, `TimeAnalysisSection.jsx`, `CauseAnalysisSection.jsx` | Grafik ECharts dan interaksi rute/blok/metrik sesuai kontrak |
| D — Integrasi & informasi | `App.jsx`, `AirlineAnalysis.jsx`, `DecisionSupportSection.jsx`, `MethodologyPanel.jsx` | Integrasi seluruh section, informasi metodologi, reset bila disediakan, konsistensi cakupan |
| E — QA & publikasi | `QA_CHECKLIST.md`, `DEPLOYMENT.md` | Bukti pengujian UI, review, build dan publikasi manual |

Urutan praktis: sepakati props dan token; implementasikan komponen dasar dan grafik secara paralel; integrasikan section; susun `App.jsx`; lakukan QA; build dan publikasikan. Jangan mengimpor komponen TODO sebelum tersedia export yang valid. Gunakan default export untuk komponen sesuai kontrak integrasi.

## 3. Aturan integrasi

- Panggil `useDashboardData()` dan `useDashboardState(loader.data)` di tingkat utama sebelum return bersyarat. Gunakan hasil hook dan callback, bukan state filter tambahan.
- UI tidak melakukan fetch CSV, parsing, agregasi ulang, ranking ulang, atau perhitungan kontribusi sendiri. Gunakan engine dan formatter yang ada; data grafik tetap numerik.
- Pada `ALL`, empat KPI adalah total penerbangan, jumlah maskapai, penerbangan terlambat, delay rate. Tampilkan kedatangan valid sebagai konteks penyebut dan grafik kontribusi penyebab industri. Ini FR-02, **bukan AQ-03 untuk blok terpilih**.
- State model saat handover mengembalikan `causeAnalysis: null` pada ALL. Gunakan `analyzeCauses(loader.data.rows)` dari engine pada mode ALL setelah data siap, kemudian teruskan hasilnya sebagai `overallCauseAnalysis` ke `IndustryOverview`. Memoisasi bila diperlukan; hook memo harus dipanggil tanpa kondisi sebelum return. Jangan mengubah arti `dashboard.causeAnalysis` atau mengganti rumus. Integrasi ini masih TODO; lihat kontrak integrasi yang diperbarui.
- Pada maskapai terpilih, gunakan `dashboard.causeAnalysis` hanya untuk blok terpilih. Jangan menampilkan rekomendasi spesifik pada ALL.
- Ambang dan periode berasal dari metadata/config. Tidak ada filter tanggal atau ambang yang dapat diubah pengguna. Nol dan null harus tetap berbeda; status kosong tidak sama dengan rate 0%.
- Gunakan ECharts dengan cleanup instance/event handler, pembaruan option, dan resize container. Alternatif interaksi keyboard wajib tersedia.
- Tidak ada tambahan backend, database, routing, state manager, AI, atau CI/CD dalam scope ini. Perubahan fondasi hanya jika ada bug/kebutuhan yang dapat dibuktikan, setelah review dan regresi.

## 4. Standar visual yang diusulkan

Gunakan dashboard enterprise BI yang bersih dan padat, bukan halaman marketing. Referensi desain bukan tuntutan kesetaraan piksel; kebutuhan informasi, responsivitas dan aksesibilitas lebih utama.

| Token | Nilai rancangan |
| --- | --- |
| Navy / header | `#142D46` |
| Teks utama / sekunder | `#152B43` / `#50657B` |
| Latar / surface / border | `#F3F6F9` / `#FFFFFF` / `#DDE5ED` |
| Teal / amber | `#087F83` / `#AD650E` |
| Font | Inter; body 14–16 px, KPI 22–30 px, judul panel 16–18 px; angka tabular |
| Spacing / radius | 4/8/12/16/24/32 px; radius 8–12 px |

Desktop: KPI di atas, AQ-01 dan AQ-02 berdampingan bila ruang cukup, AQ-03 dan Decision Support di bawah. Usulan ≥1200 px enam KPI maskapai satu baris; 768–1199 px tiga kolom bila cukup; <768 px dua kolom atau satu kolom bila sempit. Mobile: header/filter, konteks, KPI, rute, waktu, penyebab, arah evaluasi, sumber; panel analisis satu kolom. Scroll vertikal diperbolehkan, horizontal halaman tidak.

Grafik penyebab industri dan AQ-03 menggunakan horizontal bar; AQ-01 horizontal bar; AQ-02 vertical bar. Sumbu mulai nol, skala persen 0–100 pada rancangan, label satuan dan tooltip jelas. Bedakan prioritas, pilihan, serta kondisi tidak tersedia dengan penanda selain warna. Hindari efek dekoratif dan hormati reduced motion.

Bahasa antarmuka Inggris, komentar/dokumentasi Indonesia. Formatter aktual `en-US` (contoh `539,747`, `18.79%`) berbeda dari usulan format Indonesia pada NFR-09 lama; gunakan satu konvensi bersama dan catat penyelarasan di requirements jika tim menyetujuinya. Jangan mencampurkan kedua format di UI.

## 5. Kolaborasi dan Definition of Done

Gunakan branch kerja masing-masing bila memungkinkan. Review perubahan sebelum merge, terutama `App.jsx`, gaya global, kontrak props dan modul fondasi. Hindari edit file yang sama tanpa koordinasi. Jangan commit `node_modules`, `dist`, secret atau cache. Sertakan lockfile serta data sumber/referensi dan runtime yang diperlukan.

Satu paket dianggap selesai ketika komponen memiliki export valid, sesuai props, tidak menggunakan angka analisis hardcode, menangani kondisi kosong/valid, dan dapat diintegrasikan. Jalankan:

```bash
npm run lint && npm test && npm run data:validate && npm run build
```

Dashboard keseluruhan dianggap selesai hanya setelah [QA Checklist](QA_CHECKLIST.md) terpenuhi, bukti dicatat dan production preview berjalan. Tidak ada pipeline CI/CD dalam rencana ini. Publikasi mengikuti [Deployment](DEPLOYMENT.md).

## 6. Status dan pekerjaan terbuka

Pengujian fondasi 45/45, validasi data, dan build telah lulus pada terminal pengembang. Build terakhir adalah placeholder App, bukan UI final. Kesetaraan CSV membuktikan konsistensi pada scope ekspor, bukan audit ulang notebook terhadap data mentah. Pengujian hook masih manual; bukti eksplisit loading error/retry belum lengkap. FR-02 kontribusi penyebab industri harus dihubungkan saat integrasi final. Referensi visual bukan hasil implementasi dan target NFR belum diukur pada UI final.
