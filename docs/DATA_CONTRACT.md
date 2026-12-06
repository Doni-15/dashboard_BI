# NEXFORA — Data Integration Contract

**Status:** usulan kontrak implementasi untuk review tim; FR-01–FR-07 telah disepakati. Strategi agregasi bulanan, format runtime, dan antarmuka fungsi di bawah diusulkan, belum merupakan implementasi React.

**Tujuan:** satu sumber perhitungan bagi seluruh komponen dashboard. Dashboard hanya menyajikan analisis historis Januari 2025; tidak mengubah definisi atau kebijakan prioritas Colab.

## 1. Sumber kebenaran dan versi yang diperiksa

| Sumber | Identitas / fungsi |
|---|---|
| [Notebook Nexfora](https://colab.research.google.com/drive/1Q15hUmOPRo4RHe7WWN5BXo-sC8_kPtfs) | Salinan `Nexfora_Flight Delay Intelligence.ipynb`, 67 cell, SHA-256 `ad3820189ef00455c7b2ef0f7cfb296e0d37d1f8cf89e23f9c4847f2f1fe243a`; bagian 4, 6, 7, 8, 9 menjadi acuan metode. |
| `fdi_export.zip` | Arsip yang diunggah tim, SHA-256 `821c1322afc98f6f312723288e03a035b9acb26e557bb3fca8b134f0b912370b`; ZIP integrity PASS. |
| `metadata.json` | Periode `2025-01`, SHA-256 dataset mentah tercatat `d7c7d59452cad1215d9605e8ff350a4bad7282750765084fe57928a5ad275453`, `min_route=100`, `min_time=30`, `top=10`. |
| `NEXFORA_Dashboard_Requirements.md` | FR-01–FR-07 dan justifikasi visualisasi. |

**Perbedaan snapshot:** notebook tersimpan masih menghitung AQ pada seluruh maskapai; metadata ekspor aktual mencatat `selected_airline=AA`, `analysis_scope=AA`, `selected_route=EGE → DFW`, `selected_block=12:00–17:59`. File AQ dalam ZIP cocok dengan perhitungan ulang untuk AA. Jangan menganggap keduanya identik secara cakupan. `baseline.csv` dan cube tetap seluruh maskapai. Versi notebook yang benar-benar menghasilkan ekspor AA belum direkonsiliasi provenance-nya; simpan versi tersebut bersama ekspor saat tim melakukan handoff final. Tidak perlu mengubah hasil untuk memaksa kecocokan. `sha256` metadata adalah hash CSV mentah, bukan ZIP ekspor.

| File ekspor | Peran | Ukuran / isi |
|---|---|---|
| `dashboard_data.csv` | Sumber utama ukuran aditif dinamis | 399.974 baris × 16 kolom; 25.887.126 byte |
| `metadata.json` | Periode, sumber, konfigurasi, konteks AQ referensi | Tidak menetapkan filter default UI; default All Airlines sesuai FR |
| `baseline.csv` | Golden reference agregat seluruh maskapai | 1 baris |
| `aq01_routes.csv` | Golden reference ranking AA | 10 rute |
| `aq02_time.csv` | Golden reference AA, EGE → DFW | 2 blok teramati; UI melengkapi 4 blok |
| `aq03_causes.csv` | Golden reference AA, EGE → DFW, 12:00–17:59 | 5 kategori; header kolom pertama kosong (index CSV pandas) |

File referensi bukan input grafik dinamis. Jangan menggunakan angka statis dari AQ untuk maskapai/rute/blok lainnya.

## 1A. Konfigurasi analitis yang dapat berubah [DISEPAKATI]

Kebijakan numerik bukan konstanta permanen. `metadata.json` ekspor resmi adalah sumber tunggal parameter aktif `min_route`, `min_time`, dan `top`; nilai 100/30/10 hanya baseline snapshot ini. Tim memperbarui konfigurasi resmi sesuai keputusan pemilik analisis, idealnya dengan menjalankan ulang ekspor Colab dan mengganti paket data secara konsisten. Jangan mengedit metadata provenance lama untuk menyamarkan perubahan. Tidak diperlukan kontrol ambang bagi end-user pada scope saat ini; ini fleksibilitas bagi tim pengembang.

- Loader membaca dan memvalidasi ketiga parameter sebagai integer positif yang aman di JavaScript. Nilai hilang, non-integer, nol atau negatif adalah error konfigurasi; jangan diam-diam menggunakan nilai lama. `min_route` dan `min_time` independen; bila tidak ada blok yang memenuhi kriteria, tangani kondisi kosong, jangan menurunkan ambang. Tidak perlu membatasi `top` pada 10; hasil maksimal jumlah kandidat tersedia.
- Teruskan satu objek config read-only ke engine, state coordinator, label ranking, tooltip, pesan empty/below-threshold dan About the Data. Tidak ada angka kebijakan hardcoded di JSX, chart options maupun rumus. Judul mengikuti nilai aktif, misalnya `Top ${top} routes` dan `Minimum ${min_route} valid arrivals`.
- Konfigurasi dibaca saat load; perubahan paket/config berlaku ketika aplikasi dimuat kembali. Tidak perlu hot reload konfigurasi saat pengguna memakai dashboard. Saat konfigurasi baru berlaku, hitung ulang ranking dan pilihan default, blok, cause serta insight; jangan mempertahankan pilihan yang tidak eligible. KPI agregat tetap sama jika hanya ambang yang berubah.
- Data persiapan tidak membuang rute/blok kecil atau memotong Top N. Karena ukuran aditif lengkap dipertahankan, perubahan tiga parameter ini tidak memerlukan perubahan skema atau algoritma. Bila metadata asli dan referensi AQ tidak cocok dengan kebijakan aktif, jangan menggunakan AQ lama sebagai golden reference; ekspor ulang dan rekonsiliasi sebelum handoff final.
- Perubahan definisi terlambat (≥15 menit), grain, kategori penyebab atau dimensi bukan sekadar perubahan tiga parameter ini: evaluasi kebutuhan pengolahan ulang dari Colab/raw data.

Contoh uji dari cube aktual, G4 (9.206 kedatangan valid), hanya mengubah `min_route`, sementara parameter lain tetap baseline:

| min_route | Jumlah rute eligible (sebelum Top N) | Rute #1 | Rate #1 |
|---:|---:|---|---:|
| 100 | 0 | N/A | N/A |
| 50 | 4 | SFB → TYS (53 valid, 16 delay) | 30,19% |
| 30 | 38 | FNT → PGD (30 valid, 15 delay) | 50,00% |
| 10 | 374 | SFB → USA (12 valid, 10 delay) | 83,33% |

Pada `min_route=10`, tampilkan maksimal `top=10` dari 374 kandidat, bukan semuanya. Hasil tersebut adalah eksperimen sensitivitas, bukan kebijakan baru yang sudah dipilih tim. Rate 83,33% dengan 12 valid memiliki basis volume kecil; jangan mengklaim kestabilan statistik atau prioritas dampak terbesar. `min_time=30` masih berlaku, sehingga rute dengan total 12 valid tidak dapat menghasilkan blok eligible; tampilkan waktu yang teramati dengan status di bawah ambang, tanpa cause/rekomendasi spesifik. Tidak ada perubahan ZIP data sumber.

## 2. Grain dan strategi runtime (usulan)

Grain ekspor: `FlightDate × Reporting_Airline × Route × DepartureTimeBlockOrder × DepartureTimeBlock`. Order dan label blok saling menentukan; keduanya dipertahankan agar kompatibel dengan Colab. Satu baris bukan satu penerbangan. Agregasikan `FlightCount`, jangan menghitung jumlah baris sebagai jumlah penerbangan.

Karena FR tidak membutuhkan filter tanggal, buat `dashboard_monthly.csv` saat persiapan/build data, bukan saat pengguna mengganti filter. Group by `Reporting_Airline, Route, DepartureTimeBlockOrder, DepartureTimeBlock`; jumlahkan 11 ukuran aditif sesuai aturan null pada bagian 4. Jangan memasukkan KPI rasio atau membuang kelompok kecil sebelum agregasi. Simpan `metadata.json` asli sebagai provenance; manifest runtime (usulan) mencatat grain baru, SHA-256 ZIP sumber, SHA-256 file turunan, periode, jumlah baris, dan versi schema. Jangan mengganti isi atau hash metadata asli.

Hasil eksperimen read-only terhadap ekspor: 20.325 baris × 15 kolom, 1.464.704 byte CSV (format serialisasi pandas yang diuji). Reduksi 94,92% baris dan sekitar 94,34% ukuran CSV; bukan hasil benchmark browser atau ukuran transfer terkompresi. 9.421 kombinasi maskapai × rute. Agregat 11 ukuran seluruh dataset dan per maskapai cocok. Pengujian grain bulanan juga harus merekonsiliasi semua kelompok rute/blok, termasuk null, sebelum file dipakai produksi. Belum ada file runtime yang dirilis pada tahap ini.

```
Ekspor asli (arsip tim, tetap utuh)
   → persiapan data + validasi (sebelum build/deploy)
   → CSV bulanan + metadata + manifest
   → loader (sekali, cache dalam memori aplikasi)
   → analytics murni (filter, agregasi, KPI, ranking)
   → state React → komponen ECharts/KPI
```

Tidak perlu backend, API, database, Redux atau mengirim data mentah 243 MB ke browser. CSV parser yang mendukung UTF-8 dan quoted fields diperlukan; pemilihan library belum dikunci. Gunakan URL aset yang kompatibel dengan base path Vite, bukan path lokal absolut. Jika kebutuhan tanggal berubah, grain bulanan harus ditinjau kembali; jangan menyisipkan filter tanggal palsu.

## 3. Data dictionary

### Dimensi

| Nama kolom | Tipe setelah parsing | Aturan |
|---|---|---|
| `FlightDate` | string `YYYY-MM-DD` | Tanggal penerbangan; 2025-01-01 sampai 2025-01-31, hanya pada ekspor asli. Jangan melakukan konversi zona waktu browser. |
| `Reporting_Airline` | string | AA, AS, B6, DL, F9, G4, HA, MQ, NK, OH, OO, UA, WN, YX. Kode pelapor, bukan operator pemasaran. `ALL` adalah state UI, bukan nilai data. |
| `Route` | string | Rute berarah `EGE → DFW`. Jangan menyatukan arah sebaliknya. Pertahankan Unicode. |
| `DepartureTimeBlockOrder` | integer 0–3 | Kunci urutan blok |
| `DepartureTimeBlock` | string | Label blok yang sesuai order; waktu keberangkatan terjadwal lokal bandara asal, bukan waktu aktual atau waktu WIB. |

| Order | Label ekspor |
|---:|---|
| 0 | `00:00–05:59` |
| 1 | `06:00–11:59` |
| 2 | `12:00–17:59` |
| 3 | `18:00–23:59` |

### Ukuran aditif

| Kolom | Tipe | Makna dan null |
|---|---|---|
| `FlightCount` | integer ≥ 0 | Jumlah record penerbangan; tidak null |
| `IsValidArrival` | integer ≥ 0 | Jumlah kedatangan valid; tidak null |
| `IsDelayed` | integer ≥ 0 | Jumlah kedatangan valid terlambat ≥15 menit; tidak null |
| `IsCauseEligible` | integer ≥ 0 | Jumlah penerbangan terlambat dengan data penyebab eligible; tidak null |
| `DelayImpactMinutes` | number ≥ 0 atau null | Seluruh menit delay pada penerbangan terlambat; nol untuk kelompok valid tanpa delay, null bila tidak ada kedatangan valid |
| `CauseEligibleImpactMinutes` | number ≥ 0 atau null | Menit delay dari penerbangan eligible; null bila tidak ada eligible |
| `CarrierDelay` | number ≥ 0 atau null | Menit kategori Carrier |
| `WeatherDelay` | number ≥ 0 atau null | Menit kategori Weather |
| `NASDelay` | number ≥ 0 atau null | Menit kategori NAS |
| `SecurityDelay` | number ≥ 0 atau null | Menit kategori Security |
| `LateAircraftDelay` | number ≥ 0 atau null | Menit kategori Late Aircraft |

Lima kolom kategori hanya memuat data penerbangan eligible; semua null jika tidak ada eligible. Angka menit snapshot ini kebetulan integral, tetapi parser menerima desimal finite nonnegatif. Nama `Is…` adalah flag di fact notebook, tetapi merupakan **jumlah** pada ekspor; jangan dikonversi menjadi boolean.

### Definisi hulu (notebook bagian 4)

- Valid: tidak batal/dialihkan, `ArrDel15` 0/1, `ArrDelayMinutes` finite dan nonnegatif, indikator konsisten dengan ambang 15 menit.
- Delayed: valid dan `ArrDel15=1`.
- Eligible: delayed, kelima menit penyebab finite dan nonnegatif, jumlah kategori sama dengan `ArrDelayMinutes` (toleransi absolut 1e-6, tanpa toleransi relatif).
- `DelayImpactMinutes` menggunakan seluruh menit delay pada delayed, bukan kelebihan di atas 15 menit. Nilai penyebab tidak diimputasi.

Frontend tidak dapat mengulangi validasi per penerbangan karena fact mentah tidak tersedia di runtime; gunakan ukuran aditif yang sudah disediakan.

## 4. Parsing, null dan agregasi

1. Parse CSV UTF-8 dengan header persis, mapping kolom eksplisit, pertahankan Unicode dan spasi label. Boleh menangani BOM; jangan melakukan silent coercion atau mengabaikan kolom wajib.
2. Empat hitungan harus integer aman, finite, nonnegatif dan tidak kosong. `FlightCount ≥ IsValidArrival ≥ IsDelayed ≥ IsCauseEligible`. Baris teramati mempunyai `FlightCount > 0`.
3. Menit: string kosong → `null`, bukan `0`; string numerik finite nonnegatif → number; nilai lain → error. Jangan memakai `Number('')` atau `parseFloat` yang menerima string rusak sebagian. Pertahankan nol sebagai nol.
4. Penjumlahan setara pandas `sum(min_count=1)`: abaikan null jika ada setidaknya satu nilai; jika seluruh nilai null (termasuk himpunan kosong), hasil null untuk ukuran menit. Empat count kelompok kosong = 0. Jangan `reduce(...,0)` untuk menit tanpa memeriksa jumlah nilai non-null.
5. Hitung rasio setelah penjumlahan. Jangan merata-ratakan persentase atau rata-rata dari baris input. Jangan membulatkan sebelum ranking/seleksi. Format akhir persen 2 desimal dan menit dengan satuan; null → N/A.
6. Invariant kelompok: `DelayImpactMinutes` null iff valid=0; jika valid>0 dan delayed=0, impact=0; impact minimal 15×delayed jika delayed>0. `CauseEligibleImpactMinutes` dan kelima kategori null iff eligible=0; jika eligible>0, jumlah kategori sama dengan impact eligible (toleransi 1e-6), impact eligible ≤ impact total. Zero tidak sama dengan null.
7. Validasi uniqueness pada grain, tanggal/periode, kode, label/order, skema dan manifest. Jika input tidak valid, tampilkan error data, jangan menghasilkan grafik dari data parsial.

Contoh: 10/20 (50%) dan 10/100 (10%) → rate gabungan 20/120 = 16,67%, bukan 30%.

## 5. Rumus dan kontrak hasil analisis

Gunakan total aditif untuk konteks aktif. Notasi V=valid, D=delayed, E=eligible, I=impact, C_i=menit kategori, C=sum lima kategori eligible.

| Output | Rumus / sumber | Jika penyebut 0 |
|---|---|---|
| Total Flights | sum FlightCount | 0 untuk kelompok kosong |
| Valid Arrivals | V | 0 |
| Delayed Flights | D | 0 |
| Delay Rate (%) | 100 × D/V | null |
| Total Delay Minutes | I | null bila tidak ada V, 0 bila V>0 dan D=0 |
| Average Delay (minutes) | I/D | null |
| Cause Coverage (%) | 100 × E/D | null |
| Cause Contribution (%) | 100 × C_i/C | null bila C null atau ≤0 |
| Total cause minutes | C (harus cocok dengan CauseEligibleImpactMinutes) | null bila tidak ada eligible |
| Reporting airline count | distinct Reporting_Airline pada data | 0 bila kosong |

Cakupan penyebab adalah persentase **jumlah penerbangan**, kontribusi adalah persentase **menit kategori**, bukan frekuensi. Apabila E<D, jelaskan bahwa distribusi penyebab hanya meliputi subset eligible. Jangan membagi kontribusi dengan seluruh dampak I apabila tidak lengkap. Total kontribusi sebelum pembulatan ~100% ketika C>0.

### FR-02 — Overall vs selected

- `ALL`: seluruh baris; empat KPI (flight count, jumlah maskapai, delayed count, delay rate dengan V dapat diketahui) dan kontribusi kelima penyebab keseluruhan. Tidak menampilkan AQ-01–AQ-03 detail atau rekomendasi spesifik.
- Kode maskapai: filter `Reporting_Airline` dahulu, lalu enam KPI (count, V, D, rate, I, average). Jangan gunakan baseline keseluruhan sebagai KPI maskapai.

### AQ-01 / FR-03 — route

1. Filter maskapai, aggregate seluruh blok berdasarkan `Route`.
2. Eligible bila V≥`config.min_route` (baseline 100). Urutkan **rate desc, V desc, Route asc**, ambil maksimal `config.top` (baseline 10). Untuk label route ASCII dan simbol panah tetap, gunakan urutan string konsisten dengan Python, bukan locale sorting yang mengubah urutan. Rasio dapat dibandingkan dengan perkalian silang D1×V2 vs D2×V1 agar seri matematis stabil pada integer aman snapshot ini.
3. Prioritas otomatis = baris pertama atau null. Rute aktif boleh dipilih dari ranking. Sajikan rate, valid, delayed, impact, average. Jangan mengurutkan berdasarkan total menit atau persentase yang sudah dibulatkan.
4. Jika tidak ada eligible, jangan menurunkan ambang, jangan mengarang rute. KPI tetap tampil.

### AQ-02 / FR-04 — time block

1. Filter maskapai dan rute aktif; aggregate berdasarkan order/label blok. Lengkapi empat slot untuk tampilan, bukan menambah record ke sumber. Blok yang tidak teramati: count=0, menit=null, rate=null, status `no_schedule`.
2. Jika F>0 dan V=0, status `no_valid_arrival`, rate=null; jika 1≤V<`config.min_time`, `below_threshold` tetapi rate tetap tersedia; V≥`config.min_time`, `eligible`. Bila V>0 dan D=0, rate=0% valid. Urut visual 0–3.
3. Kandidat prioritas = eligible dengan urutan **rate desc, V desc, order asc**. Blok default kandidat pertama atau null. Pengguna hanya boleh memilih blok eligible; bila tidak ada, tidak ada AQ-03 spesifik.
4. Toggle rate / delayed count / impact hanya mengganti nilai yang diplot; tidak mengganti kebijakan ranking ataupun pilihan blok. Count yang diketahui 0 tetap 0; impact null tetap N/A.

### AQ-03 / FR-05 — cause

Filter maskapai, rute dan blok aktif (atau ALL khusus kontribusi overview). Aggregate 5 kategori dan eligible impact, hitung coverage dan contribution. Sort menit desc, tie order tetap mengikuti daftar kategori metadata untuk stabilitas UI (usulan). Tampilkan semua kategori termasuk nol bila C>0. Jika C null/0, tidak ada kontribusi atau kategori dominan. Bila beberapa kategori memiliki menit tertinggi positif yang sama, seluruhnya dominan; jangan paksa satu pemenang. Ini kebijakan UI yang disepakati pada FR-06, bukan perubahan data.

### FR-06 — decision support

Gunakan hasil AQ pada konteks eksplorasi aktif, dengan label terpisah untuk kandidat prioritas tertinggi dan pilihan manual. Pemetaan notebook: CarrierDelay → investigasi proses internal maskapai; WeatherDelay → evaluasi rencana kontingensi cuaca; NASDelay → evaluasi koordinasi dan jadwal lalu lintas udara; SecurityDelay → evaluasi koordinasi proses keamanan; LateAircraftDelay → evaluasi rotasi pesawat dan turnaround. Tampilkan angka pendukung, bukan klaim kausalitas. Tidak ada rekomendasi penyebab ketika tidak ada data eligible positif; untuk seri tampilkan tiap arah investigasi yang terkait. Tidak ada AI atau skor baru.

## 6. State dan antarmuka komponen (usulan)

Satu state bersama di tingkat aplikasi; tidak perlu store eksternal. Data yang sudah dimuat bersifat read-only. State minimal: `airline` (default `ALL`), `route` (string atau null), `blockOrder` (0–3 atau null), `timeMetric` (`rate`/`count`/`impact`, default `rate`), status loader dan error. Modal info merupakan state UI lokal. KPI, ranking, blok, dan cause adalah derived data, jangan simpan salinan yang mudah tidak sinkron.

| Event | Efek atomik yang harus terjadi |
|---|---|
| Load sukses | ALL, route=null, block=null, metric=rate, overview dihitung |
| Pilih maskapai baru | Recompute ranking, auto pilih route pertama, auto pilih blok eligible pertama. Bila tidak ada route/blok, null dan kosongkan hasil turunan |
| Pilih ALL / Reset | ALL, route=null, block=null, metric=rate; tidak ada detail lama |
| Pilih rute | Validasi membership pada ranking aktif; hitung 4 blok; pilih prioritas blok baru atau null; hitung cause/rekomendasi |
| Pilih blok | Validasi eligibility untuk rute aktif; update cause dan insight tanpa mengubah ranking rute |
| Ganti metrik | Hanya nilai/label/satuan chart waktu, bukan urutan prioritas; pilihan lain tetap |
| Buka/tutup About the Data | Tidak mengubah konteks analisis |
| Load gagal | Error state, jangan tampilkan angka nol semu atau hasil cakupan lama |

Usulan: reset `timeMetric=rate` saat maskapai berubah, pertahankan saat mengganti rute/blok. State selection harus konsisten dalam satu render; jangan sesaat menampilkan rute lama pada maskapai baru. `priorityRoute` dan `priorityBlock` derived, berbeda dari `route`/`blockOrder` pilihan manual.

Kontrak antarmuka konseptual (nama bukan struktur final):

| Fungsi | Input → output |
|---|---|
| `loadData` | aset runtime + metadata → dataset valid atau error |
| `summarize` | baris konteks → counts, minutes nullable, KPI nullable |
| `rankRoutes` | baris maskapai + config → daftar route summary terurut (0 sampai config.top) |
| `analyzeTimeBlocks` | baris maskapai, route + config → tepat 4 slot, status eligibility, priority block nullable |
| `analyzeCauses` | baris konteks → lima kategori, total, coverage, dominant list |
| `buildInsight` | konteks + hasil analisis → bukti & tindakan atau status unavailable |

Komponen visual menerima hasil tersebut melalui props; ECharts hanya menggambar dan mengirim event pilihan. Tidak ada rumus KPI di masing-masing komponen. Gunakan memoization bila dibutuhkan, bukan duplikasi engine atau request ulang tiap klik. Detail folder diselesaikan pada Architecture.

## 7. Golden references dan acceptance tests

Hasil berikut dihitung ulang dari ZIP aktual, bukan data ilustratif. Semua golden reference di bagian ini berlaku untuk konfigurasi baseline 100/30/10; jangan menerapkannya pada konfigurasi berbeda. Baseline: F=539747, V=522269, D=98130, E=98130, I=6943994, eligible impact=6943994, rate=18.78916803409737%, average=70.76321206562723, coverage=100%. Menit kategori: Carrier=2510886, Weather=629972, NAS=1381827, Security=10550, LateAircraft=2410759.

| Maskapai | Flights | Valid | Delayed | Impact (min) | Rute eligible V≥100 | Prioritas route |
|---|---:|---:|---:|---:|---:|---|
| AA | 75088 | 72082 | 13860 | 1109966 | 268 | EGE → DFW |
| AS | 18163 | 17847 | 3137 | 158597 | 42 | SLC → SEA |
| B6 | 17918 | 17558 | 4294 | 263411 | 50 | BOS → RSW |
| DL | 76306 | 74025 | 14302 | 1132771 | 278 | DTW → MCO |
| F9 | 15526 | 15110 | 3925 | 304108 | 10 | PHL → MCO |
| G4 | 9345 | 9206 | 2183 | 193769 | 0 | null |
| HA | 6690 | 6540 | 886 | 64334 | 8 | LIH → HNL |
| MQ | 21890 | 20831 | 3839 | 279483 | 30 | CMH → ORD |
| NK | 17544 | 16946 | 3064 | 179405 | 20 | FLL → ATL |
| OH | 21094 | 19151 | 4880 | 429426 | 47 | DCA → BDL |
| OO | 65036 | 63502 | 13261 | 1116055 | 122 | DEN → MAF |
| UA | 62007 | 60668 | 10694 | 674197 | 200 | DEN → LAS |
| WN | 105307 | 102120 | 15531 | 806854 | 335 | DEN → PDX |
| YX | 27833 | 26683 | 4274 | 231618 | 66 | LGA → CLE |

AA: EGE → DFW = 110 valid, 46 delayed, 41.81818181818181%, 4707 min; DFW → SAT = 330 valid, 105 delayed, 31.818181818181817%, 7846 min. Rank MIA → IAH (132 valid) sebelum MEM → DFW (126 valid) meskipun keduanya rate 33.333…%.

| AA EGE → DFW | Flights | Valid | Delayed | Rate | Impact | Eligible |
|---|---:|---:|---:|---:|---:|---|
| 00:00–05:59 | 0 | 0 | 0 | null | null | false |
| 06:00–11:59 | 83 | 80 | 29 | 36.25% | 3071 | true |
| 12:00–17:59 | 32 | 30 | 17 | 56.666666666666664% | 1636 | true |
| 18:00–23:59 | 0 | 0 | 0 | null | null | false |

Prioritas blok 2. Cause (blok 2): LateAircraft=849, Carrier=451, Weather=199, NAS=137, Security=0; total 1636, E=17, coverage=100%, kontribusi LateAircraft≈51.89486552567237%. Blok 1: Carrier=1870, Weather=39, NAS=580, Security=0, LateAircraft=582; Carrier dominan, total=3071. Memilih blok 1 harus mengubah rekomendasi menjadi investigasi proses internal maskapai. Toggle impact memperlihatkan blok 1 lebih besar, tanpa mengubah pilihan blok default 2.

| ID | Uji penerimaan implementasi | Expected |
|---|---|---|
| DC-01 | Skema, tipe, grain, metadata dan hash | Data valid; input corrupt/mismatch ditolak |
| DC-02 | Agregat asli vs bulanan di semua grain dan 11 measures | Sama, termasuk null; count exact, minute tolerance 1e-6 |
| DC-03 | ALL vs baseline.csv | Semua measures dan KPI cocok; detail AQ tersembunyi |
| DC-04 | AA vs tiga file AQ | Ranking, measures, rasio, blok dan kontribusi cocok; dua slot tak teramati dilengkapi N/A |
| DC-05 | Seluruh 14 maskapai | Cocok dengan tabel referensi; 128 kandidat Top-10 gabungan per-maskapai (13 maskapai eligible, HA 8, G4 0) |
| DC-06 | AA → G4 → HA → ALL | Tidak ada stale data; G4 KPI ada tapi route null; HA 8 rute; ALL overview saja |
| DC-07 | Pilih AA route lain, block lain, metric | Data turunan sesuai scope; metric tidak mengubah ranking |
| DC-08 | Fixture sintetik null/0, valid=0, delayed=0, eligible=0, partial coverage | Makna nilai dan penyebut benar; tidak ada NaN/Infinity di UI |
| DC-09 | Fixture sintetik V=99/100, blok V=29/30, seri rate dan seri sebab, no eligible block | Ambang inklusif, tie-break benar, status dan rekomendasi benar |
| DC-10 | Error file hilang/rusak, kode tidak dikenal, duplikasi grain | Error yang jelas, tidak fallback ke data palsu |
| DC-11 | Reset, info modal, perubahan cepat maskapai | State konsisten, tidak ada hasil konteks lama |
| DC-12 | Format angka dan label | Pembulatan display saja; persen dan menit jelas; source dan periode tetap |

| DC-13 | Ubah `min_route` menjadi 10 pada salinan konfigurasi uji; G4 | 374 kandidat sebelum Top N, 10 baris ranking, #1 SFB → USA; KPI tetap; tidak ada blok eligible untuk #1 pada min_time=30; semua label mengikuti konfigurasi |
| DC-14 | Uji `min_time` dan `top` berbeda, termasuk ambang independen dan top melebihi kandidat | Eligibility/ranking/default/label berubah sesuai config; jumlah ranking ≤ top; tidak ada stale data; KPI tetap |
| DC-15 | Konfigurasi hilang, nol, negatif, pecahan atau tipe salah | Error jelas; tidak ada fallback hardcoded atau hasil analisis semu |

Fixture sintetik hanya untuk pengujian, bukan data yang ditampilkan. Pada snapshot aktual seluruh delayed eligible; partial coverage tetap wajib ditangani. Tidak ditemukan kandidat Top-10 tanpa blok eligible pada snapshot; uji sintetis tetap diperlukan. Toleransi perbandingan derived ratio: absolut 1e-8 poin persentase (usulan), gunakan nilai belum dibulatkan.

## 8. Bukti pemeriksaan saat penyusunan

- ZIP dapat dibaca dan CRC integrity check lulus; 6 file ditemukan.
- 399.974 baris, 16 kolom; 31 tanggal, 14 maskapai; tidak ada duplikasi grain dan tidak ada dimensi kosong.
- Semua ukuran aditif nonnegatif; hierarki count valid; jumlah kategori cocok dengan eligible impact per baris. 11.555 baris impact null (V=0); 312.225 baris dengan eligible impact dan seluruh kategori null (E=0). Null mask cocok dengan count. 300.670 baris valid tanpa delay.
- Rekonsiliasi ukuran aditif baseline, ranking dan measures AA AQ-01, measures AQ-02, menit AQ-03: cocok dengan perhitungan ulang dari cube. Agregasi bulanan cocok pada baseline dan masing-masing maskapai. Jumlah rute eligible dan tabel referensi dihitung dari cube.
- Batas: pemeriksaan internal ekspor dan eksperimen agregasi, bukan rerun notebook dari raw CSV, bukan verifikasi ulang sumber BTS, bukan uji aplikasi React. Hash CSV mentah disebut sesuai metadata, belum dihitung ulang pada tahap ini. Salinan notebook dan metadata AQ berbeda scope; perlu provenance handoff seperti bagian 1.

## 9. Batas dan keputusan terbuka

- Tidak ada dimensi FlightStatus terpisah di ekspor; jangan membuat grafik batal vs diverted dinamis atau menghitung cancellation rate dari F−V. Selisih tersebut hanya record di luar kedatangan valid.
- Periode satu bulan; tidak ada tren bulanan/tahunan, prediksi, optimasi, biaya, penumpang, atau klaim akar penyebab. Ambang adalah kebijakan eksplorasi proyek, bukan jaminan statistik.
- Kontrak mengusulkan pre-agregasi bulanan, manifest runtime, CSV parser dan antarmuka fungsi. Nama file turunan, pemilihan parser, strategi build, dan struktur kode masih perlu disepakati di tahap Architecture. Tidak mengubah notebook, data sumber, atau repo.
- Syarat sebelum UI diintegrasikan: DC-01–DC-10 dan DC-13–DC-15 lulus pada engine/loader aktual; sebelum release seluruh DC dan NFR pada README harus lulus. Bukti pengujian dokumen ini tidak menggantikan pengujian implementasi.
