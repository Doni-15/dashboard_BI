# NEXFORA — Panduan Deployment

## 1. Ruang lingkup

NEXFORA adalah aplikasi static frontend. Tidak memerlukan backend, database, environment secret, atau pipeline CI/CD. Platform hosting belum ditetapkan; panduan ini berlaku untuk deployment manual ke layanan static web yang dipilih tim.

Deployment final dilakukan setelah [QA Checklist](QA_CHECKLIST.md) terpenuhi. Build yang sudah lulus saat handover masih menggunakan placeholder App.

## 2. Persiapan dan build

Dari direktori utama repository, gunakan lingkungan Node.js/npm yang kompatibel dengan `package-lock.json`.

```bash
npm ci
npm run lint && npm test && npm run data:validate && npm run build
```

Hentikan publikasi jika salah satu pemeriksaan gagal. `npm run data:prepare` hanya diperlukan untuk regenerasi artefak runtime jika data sumber atau konfigurasi berubah. Lakukan validasi ulang setelah regenerasi, dan perbarui referensi pengujian sesuai kontrak data apabila cakupan berubah.

Hasil build terdapat di `dist/`. Direktori ini harus berisi `index.html`, aset build, serta:

```text
dist/data/
├── dashboard_monthly.csv
├── manifest.json
└── metadata.json
```

## 3. Production preview

```bash
npm run preview
```

Buka URL yang ditampilkan. Jangan menguji aplikasi dengan membuka `dist/index.html` langsung melalui `file://`, karena pemuatan modul dan dataset membutuhkan static HTTP server.

Periksa ALL, filter AA, pergantian rute/blok/metrik, G4, reset, metodologi, responsive layout, dan error/retry. Pastikan tidak ada permintaan aset/data gagal atau error console. Ikuti checklist QA lengkap.

## 4. Publikasi manual

1. Tentukan static hosting dan lokasi aplikasi (root domain atau subpath).
2. Jika subpath diperlukan, sesuaikan `base` Vite sebelum build. Contoh `/nexfora/` hanya bila memang path publiknya demikian. Loader dataset menggunakan `import.meta.env.BASE_URL`; hindari URL aset absolut yang mengabaikan base.
3. Build ulang dan ulangi production preview dengan konfigurasi yang akan dipublikasikan.
4. Unggah **isi `dist/`** ke direktori publik hosting; pertahankan struktur folder. Jika hosting menyediakan build manual dari repository, gunakan `npm ci`, `npm run build`, dan output `dist`.
5. Buka URL publik, refresh halaman, dan periksa ulang seluruh aset/data serta skenario utama pada browser yang tersedia.

Jangan mempublikasikan `node_modules`, data sumber harian, CSV referensi, atau secret. Data sumber/referensi tetap berada di repository untuk reproduksi dan pengujian. Dataset runtime publik adalah data agregat, bukan endpoint real-time.

## 5. Penerimaan dan pemulihan

- [ ] QA final disetujui dan hasil dicatat.
- [ ] Base path, URL publik, dan commit rilis dicatat.
- [ ] Seluruh file runtime tersedia melalui HTTP.
- [ ] Dashboard dan refresh bekerja tanpa error console.
- [ ] Uji singkat ALL, AA, G4 dan reset berhasil pada URL publik.
- [ ] Simpan build atau commit terakhir yang berhasil sebagai referensi pemulihan; jika publikasi bermasalah, kembalikan artefak terakhir yang valid dan verifikasi ulang.

Status deployment: **Belum dilakukan.** Tidak ada klaim kesiapan hosting hingga platform dipilih dan URL publik diuji.
