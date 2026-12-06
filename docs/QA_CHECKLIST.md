# NEXFORA — Kriteria Penerimaan dan QA

Checklist ini digunakan untuk dashboard final. Jangan menandai PASS tanpa pengujian aktual. Catat hasil, perangkat/browser, commit, kondisi pengujian, serta bukti atau tautan screenshot. Pengujian fondasi sebelumnya bukan pengganti pengujian UI.

## 1. Baseline fondasi

Bukti handover dari terminal pengembang: 45/45 automated tests (10 data, 15 analytics, 7 dashboard state, 9 utilities, 4 CSV referensi), lint, data validation dan build lulus. Rekonsiliasi mencakup 399.974 baris sumber, 20.325 baris runtime, 14 maskapai dan 11 measure aditif. Pengujian ulang dilakukan setelah integrasi UI.

- [ ] `npm ci` berhasil.
- [ ] `npm run lint` berhasil tanpa error/warning.
- [ ] `npm test` mempertahankan seluruh 45 pengujian fondasi.
- [ ] `npm run data:validate` berhasil.
- [ ] `npm run build` dan `npm run preview` berhasil.

## 2. Pengujian fungsional

Nilai referensi berikut berlaku untuk snapshot Januari 2025 dengan `minRoute=100`, `minTime=30`, `topN=10`. Angka merupakan ekspektasi QA, bukan konstanta UI.

| ID | Skenario | Ekspektasi |
| --- | --- | --- |
| F01 | Default ALL | 539.747 penerbangan, 14 maskapai, 98.130 terlambat, 18,79%; penyebut 522.269 valid; tidak ada AQ khusus maskapai. |
| F02 | Penyebab industri | Lima kategori, kontribusi terhadap 6.943.994 menit eligible, coverage 100%; menit sesuai `data/baseline.csv`, tidak ada rekomendasi spesifik. |
| F03 | Filter | Semua 14 maskapai tersedia dan dapat dipilih, pilihan berasal dari dataset. |
| F04 | Pilih AA | 75.088 total, 72.082 valid, 13.860 terlambat, 19,23%, 1.109.966 menit, rata-rata 80,08 menit; 268 rute eligible. |
| F05 | AQ-01 AA | 10 rute sesuai `aq01_routes.csv`; prioritas EGE → DFW, 110 valid, 46 terlambat, rate 41,82%, 4.707 menit. |
| F06 | AQ-02 AA | Empat blok kronologis; blok 12:00–17:59 prioritas, 30 valid, 17 terlambat, 56,67%; dua blok tanpa jadwal tidak ditampilkan sebagai rate 0%. |
| F07 | AQ-03 AA | Late Aircraft Delay 849 dari 1.636 menit (51,89%); lima kategori sesuai `aq03_causes.csv`; Security Delay valid 0%. |
| F08 | Pilih blok pagi | 06:00–11:59; Carrier Delay dominan 1.870 dari 3.071 menit (60,89%); insight berstatus selected. |
| F09 | Pilih rute lain | Pilih DFW → EGE; blok prioritas dihitung ulang; cause dan insight mengikuti konteks baru, KPI maskapai tetap. |
| F10 | Ganti metrik | Rate/count/impact mengubah nilai dan satuan grafik AQ-02 saja; prioritas dan selection tetap. |
| F11 | Pilih G4 | 9.345 total, 9.206 valid, 2.183 terlambat, 23,71%; tidak ada rute eligible; KPI tetap, AQ lanjutan kosong dengan alasan. |
| F12 | Kembali ke AA / Reset | AA kembali ke prioritas otomatis; reset mengembalikan ALL, route/block null, metric rate, tanpa data lama. |
| F13 | Konfigurasi alternatif | Dalam fixture/lingkungan uji, G4 `minRoute=10` memberi 374 kandidat dan 10 ranking; rute teratas tidak punya blok eligible pada `minTime=30`. Uji variasi minTime/top dan config invalid. Jangan mengubah baseline produksi diam-diam. |
| F14 | Kondisi khusus | Nol, N/A, tie-break, coverage parsial, tidak ada valid arrival, no eligible block dan no cause data ditangani sesuai kontrak. Gunakan fixture untuk kasus yang tidak tersedia pada snapshot. |
| F15 | Metodologi | Sumber, periode, definisi, penyebut, konfigurasi aktif, coverage, dan keterbatasan tersedia di kedua mode. |
| F16 | Loading/error/retry | Blokir permintaan dataset saja melalui DevTools, reload, pastikan pesan error tampil; hapus blokir, tekan Retry; data kembali tanpa reload. Uji juga data/schema invalid pada fixture terpisah. |

## 3. Kriteria nonfungsional (NFR)

Kriteria di bawah berasal dari rancangan handoff, belum dinyatakan tercapai. Target performa dan detail desain boleh disesuaikan melalui review yang terdokumentasi; aturan bisnis tetap dipertahankan.

| ID | Aspek | Kriteria penerimaan |
| --- | --- | --- |
| NFR-01 | Akurasi | Jumlah/menit konsisten dengan referensi, selisih persen sebelum pembulatan ≤0,000001 poin persentase. |
| NFR-02 | Konsistensi state | Uji ALL → AA → rute lain → blok lain → G4 → reset; tidak ada konteks lama, perubahan metrik tidak mengubah prioritas. |
| NFR-03 | Responsivitas | Uji 360, 390, 768, 1024, 1280, 1440 px. Tidak ada overflow horizontal halaman, clipping kontrol atau angka; grafik resize. |
| NFR-04 | Performa | Usulan: first usable dashboard ≤3 detik dari cold load; perubahan maskapai/rute/blok ≤500 ms sampai grafik stabil. Uji build production lokal, 5 kali per skenario, catat median/maksimum dan perangkat/browser; median memenuhi target. Bukan SLA jaringan publik. |
| NFR-05 | Usability | Satu filter global, cakupan terlihat, interaksi dapat ditemukan tanpa membaca dokumentasi, tooltip dan feedback selection jelas. |
| NFR-06 | Aksesibilitas | Label eksplisit, focus visible, keyboard, penanda bukan warna saja, alternatif angka/kontrol grafik. Kontras teks biasa ≥4,5:1, besar ≥3:1; target sentuh utama sekitar 44×44 px; modal jika dipakai dapat ditutup Escape dan fokus kembali. |
| NFR-07 | Reliability | Loading/error/retry, file hilang/invalid, no data, no eligible, nol, N/A dan coverage parsial tidak menyebabkan blank screen, hasil palsu atau data lama. |
| NFR-08 | Maintainability | `main.jsx` bootstrap, `App.jsx` komposisi, perhitungan pada engine, tidak ada KPI hardcode, lint/build lulus. |
| NFR-09 | Visual | Konsisten dalam warna, tipografi, spacing, satuan dan bahasa; rate tidak dicampur dengan pangsa. Gunakan formatter en-US aktual, setelah penyelarasan dengan usulan format Indonesia sebelumnya. |
| NFR-10 | Deployment | Build static melalui HTTP, refresh berhasil, semua aset/data dimuat, tanpa error console pada Chromium dan Firefox yang tersedia; catat versi. |
| NFR-11 | Transparansi & keamanan | Informasi sumber, cakupan dan ambang tersedia di dua mode; tidak ada secret atau render HTML mentah CSV; tidak ada klaim real-time, tren, biaya, atau kausalitas tak didukung. |

## 4. Pemeriksaan visualisasi

- [ ] Grafik batang dimulai dari nol, satuan dan konteks data jelas; grafik persen menggunakan skala yang konsisten.
- [ ] Ranking rute mengikuti engine, blok waktu kronologis, penyebab diurutkan berdasarkan kontribusi/menit; N/A tidak diplot sebagai nol.
- [ ] Grafik dapat diakses lewat kontrol keyboard yang setara; tooltip menyediakan angka presisi dan volume.
- [ ] ECharts tidak membuat instance/event handler ganda, resize sesuai container dan dispose saat unmount (termasuk StrictMode).
- [ ] Tim dapat menjelaskan definisi, satuan, cakupan, alasan pemilihan setiap grafik dan manfaat bisnisnya.

## 5. Catatan hasil uji

Isi saat pengujian; semua skenario UI final berstatus belum diuji sampai ada bukti.

| ID pengujian | Status (PASS/FAIL/BLOCKED) | Bukti dan catatan | Penguji |
| --- | --- | --- | --- |
| | | | |

Tanggal/commit: …  
Perangkat, OS, browser dan versi: …  
Kondisi build dan konfigurasi: …

Keputusan penerimaan akhir: **Belum dinyatakan lulus.**
