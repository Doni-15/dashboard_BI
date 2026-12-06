# NEXFORA — Dashboard Requirements

**Status:** FR-01 sampai FR-07 disepakati untuk dilanjutkan. NFR, target uji, dan rancangan visual merupakan usulan handoff untuk ditinjau tim sebelum implementasi.

## 1. Fondasi proyek

- Produk: NEXFORA — Flight Delay Intelligence, satu halaman dashboard interaktif.
- Masalah bisnis: pihak maskapai membutuhkan informasi untuk menentukan rute dan waktu keberangkatan yang perlu diprioritaskan dalam evaluasi keterlambatan.
- Tujuan: mendukung prioritas evaluasi jadwal dan operasional berdasarkan data historis.
- Pengguna utama: Airline Schedule Planner. Pengguna pendukung: Operational Analyst dan Airline Operations Manager. Peran bersifat konseptual untuk tugas akademik.
- Dataset: BTS Reporting Carrier On-Time Performance, Januari 2025, penerbangan domestik AS dalam cakupan maskapai pelapor.
- Sumber kebenaran substansi: [Colab Nexfora](https://colab.research.google.com/drive/1Q15hUmOPRo4RHe7WWN5BXo-sC8_kPtfs). Sumber data dashboard: `fdi_export.zip` yang diberikan tim. HTML referensi bukan sumber kebenaran perhitungan.
- AQ-01: rute mana yang memiliki tingkat keterlambatan kedatangan tertinggi dengan mempertimbangkan volume penerbangan?
- AQ-02: pada blok waktu keberangkatan terjadwal manakah tingkat keterlambatan kedatangan tertinggi terjadi pada rute yang diprioritaskan?
- AQ-03: kategori penyebab keterlambatan tercatat apa yang memberikan kontribusi menit keterlambatan terbesar pada rute dan blok waktu yang diprioritaskan?
- Batasan: historis satu bulan, bukan prediksi, bukan pembuktian kausalitas, bukan optimasi jadwal atau estimasi kerugian finansial.

## 2. Tech stack dan prinsip arsitektur

React (JavaScript/JSX), Vite, Tailwind CSS v4, Apache ECharts, Lucide React, Inter, ESLint, npm, Git. Tidak perlu backend, autentikasi, router, Redux, atau database server untuk scope ini.

`main.jsx` hanya bootstrap React dan stylesheet; `App.jsx` menyusun aplikasi dan mengoordinasikan state bersama; UI dibagi ke komponen sesuai tanggung jawab; data, agregasi, dan konfigurasi grafik dipisahkan dari tampilan. Buat file/folder sesuai kebutuhan nyata. Jangan hardcode angka hasil analisis pada JSX. Struktur folder final belum diputuskan.

## 3. Sumber data dan kebijakan analitis

Arsip `fdi_export.zip`: `dashboard_data.csv`, `aq01_routes.csv`, `aq02_time.csv`, `aq03_causes.csv`, `baseline.csv`, `metadata.json`. Grain data agregat: tanggal × maskapai pelapor × rute berarah × blok waktu keberangkatan lokal (urutan dan label). Data ekspor memuat 399.974 baris agregat dan 16 kolom. Metadata ekspor memilih AA, EGE → DFW, 12:00–17:59; baseline seluruh maskapai. Jangan mencampur cakupan. Data agregat tidak memisahkan status batal dan dialihkan; jangan membuat visual dinamis yang memerlukan pemisahan tersebut.

Kebijakan notebook/metadata: `min_route`, `min_time`, dan `top` dibaca dari konfigurasi resmi; nilai snapshot saat ini 100 kedatangan valid per rute, 30 per blok waktu rute, top 10 rute. Parameter harus dapat berubah tanpa mengedit engine atau komponen visual. Semua label, pesan kosong dan panel metodologi mengikuti konfigurasi aktif. Tidak ada filter ambang untuk pengguna akhir dalam scope ini. Ambang eksplorasi, bukan standar BTS atau jaminan statistik. Urutan ranking rute: delay rate turun, volume valid turun, nama rute naik. Ranking waktu: delay rate turun, volume valid turun, urutan blok naik. Hitung ulang persentase dari total pembilang/penyebut, bukan rata-rata persentase kelompok. Penyebut nol menghasilkan N/A. Pertahankan nilai penyebab kosong sebagai tidak tersedia/tidak relevan; jangan menyamakan dengan nol menit tercatat.

## 4. Functional requirements

### FR-01 — Airline Filter [DIKUNCI]

- Default All Airlines; seluruh 14 kode maskapai wajib tersedia: AA, AS, B6, DL, F9, G4, HA, MQ, NK, OH, OO, UA, WN, YX.
- Satu cakupan aktif pada satu waktu. Tidak ada perbandingan beberapa maskapai sekaligus atau ranking maskapai.
- Pergantian maskapai memperbarui data dan konteks rute/waktu/penyebab; reset mengembalikan All Airlines.
- All Airlines adalah ringkasan umum; maskapai terpilih adalah konteks analisis mendalam.
- Kondisi tidak ada kandidat eligible harus ditangani; jangan mengganti ambang diam-diam.

### FR-02 — Operational Overview [DIKUNCI]

All Airlines: ringkasan umum, total penerbangan (539.747), jumlah maskapai (14), penerbangan terlambat (98.130), delay rate (18,79%), kontribusi kategori penyebab keseluruhan. Denominator 522.269 kedatangan valid harus dapat diketahui pengguna. Tidak menampilkan ranking rute, analisis blok rute, atau rekomendasi spesifik pada mode ini.

Maskapai terpilih: enam KPI — total penerbangan, kedatangan valid, jumlah penerbangan terlambat, delay rate, total menit delay, rata-rata delay pada penerbangan terlambat. Analisis rute, waktu, penyebab, dan rekomendasi mengikuti cakupan ini. Tidak ada tren terhadap bulan sebelumnya.

Definisi: valid = tidak batal/dialihkan dan memenuhi validitas data kedatangan; terlambat = valid dengan delay kedatangan ≥15 menit; rate = jumlah terlambat / jumlah valid × 100%; total dampak = seluruh menit delay pada penerbangan terlambat; rata-rata = total dampak / jumlah terlambat. Tampilkan satuan, cakupan, dan definisi; N/A jika penyebut nol. Komposisi status batal/dialihkan dinamis tidak dimasukkan.

### FR-03 — Route Analysis (AQ-01) [DISEPAKATI UNTUK DILANJUTKAN]

- Hanya pada maskapai terpilih, agregasi berdasarkan rute berarah untuk Januari 2025.
- Ranking maksimal `top` rute yang memiliki ≥`min_route` kedatangan valid dengan urutan notebook. Jika kandidat kurang dari `top`, tampilkan yang tersedia. Baseline 10 dan 100.
- Horizontal bar chart untuk perbandingan delay rate. Detail rute: nama rute, kedatangan valid, jumlah terlambat, delay rate, total menit, rata-rata menit delay. Tooltip dan panel detail sebagai pelengkap, bukan grafik duplikat.
- Rute peringkat pertama dipilih otomatis saat maskapai berubah, pengguna boleh memilih rute lain dalam daftar. Bedakan label kandidat tertinggi menurut rate dari rute yang sedang dipilih. Pilihan rute menjadi konteks FR-04 dan FR-05.
- Jika tidak ada kandidat eligible (misalnya G4 pada baseline min_route=100), tampilkan pesan yang menjelaskan ambang; jangan menampilkan data rute/waktu/penyebab lama. KPI maskapai tetap tampil.
- Tidak mengklaim rate tertinggi sebagai dampak menit tertinggi; volume dan dampak ditampilkan sebagai konteks.
- Contoh dari `aq01_routes.csv`: AA EGE → DFW, 110 valid, 46 terlambat, 41,82%, 4.707 menit; DFW → SAT, 330 valid, 105 terlambat, 31,82%, 7.846 menit. Pemilihan prioritas tetap berdasarkan rate sesuai notebook.

### FR-04 — Departure Time Analysis (AQ-02) [DISEPAKATI UNTUK DILANJUTKAN]

- Hanya pada maskapai dan rute terpilih. Tampilkan empat blok enam jam dalam urutan waktu lokal keberangkatan terjadwal: 00:00–05:59, 06:00–11:59, 12:00–17:59, 18:00–23:59.
- Vertical bar chart untuk membandingkan rate antarkategori waktu berurutan; volume valid, jumlah terlambat dan total menit tersedia melalui label/tooltip/detail.
- Blok prioritas mengikuti aturan notebook: minimal `min_time` kedatangan valid (baseline 30), rate tertinggi, tie-break volume valid turun kemudian urutan blok naik. Pilih otomatis kandidat tertinggi; pengguna dapat memilih blok eligible lainnya. Pilihan memperbarui FR-05 dan FR-06; tidak mengubah ranking rute.
- Blok dengan volume valid positif di bawah `min_time` (1–29 pada baseline) dapat ditampilkan dengan penanda di bawah ambang, tidak menjadi kandidat prioritas. Blok tanpa jadwal atau tanpa kedatangan valid memiliki rate N/A; bedakan kedua kondisi tersebut menggunakan FlightCount. Rate 0% hanya jika ada kedatangan valid dan tidak ada keterlambatan. Bila tidak ada blok eligible, jangan menampilkan penyebab/rekomendasi prioritas lama atau menurunkan ambang otomatis.
- Contoh aktual `aq02_time.csv` untuk AA, EGE → DFW: pagi 80 valid, 29 terlambat, 36,25%, 3.071 menit; siang 30 valid, 17 terlambat, 56,67%, 1.636 menit. Siang tertinggi menurut rate, pagi lebih besar menurut total menit; jangan mengklaim siang memiliki dampak terbesar.
- Pengguna dapat mengganti ukuran grafik antara delay rate, jumlah terlambat, dan total menit delay. Pergantian ukuran tidak mengubah definisi prioritas (rate) maupun pilihan blok secara otomatis. Jika blok tanpa jadwal, tampilkan N/A pada rate dan jelaskan tidak ada jadwal; jumlah yang diketahui nol tetap nol, bukan nilai hilang. FR-04 disepakati untuk dilanjutkan.

### FR-05 — Delay Cause Analysis (AQ-03) [DISEPAKATI UNTUK DILANJUTKAN]

- Hanya pada maskapai, rute, dan blok eligible terpilih. Saat pilihan berubah, hitung ulang lima kategori dari data agregat sesuai konteks, bukan menggunakan tabel AQ-03 statis untuk semua pilihan.
- Kategori: CarrierDelay (Carrier), WeatherDelay (Weather), NASDelay (NAS), SecurityDelay (Security), LateAircraftDelay (Late Aircraft). Gunakan horizontal bar chart dengan pangsa menit kategori, urutan menurun, label persentase dan menit aktual. Sorot kategori tertinggi, jangan menyatakan satu kategori unik jika terjadi seri.
- Pangsa kategori = 100 × menit kategori eligible / jumlah menit kelima kategori eligible. Cakupan penyebab = 100 × IsCauseEligible / IsDelayed (jumlah penerbangan, bukan menit). Tampilkan jumlah penerbangan eligible dan jumlah terlambat serta total menit penyebab eligible; total dampak seluruh delay bukan penyebut pangsa bila cakupan tidak lengkap.
- Bila tidak ada blok eligible, tidak ada menit penyebab eligible, atau penyebut nol, tampilkan status yang menjelaskan kondisi, bukan grafik nol palsu atau rekomendasi lama. Nol tercatat pada kategori dengan data valid berbeda dengan data tidak tersedia. Jika cakupan kurang dari 100%, jelaskan analisis hanya mencakup data eligible. Pembulatan untuk tampilan saja.
- Contoh aktual AA, EGE → DFW, 12:00–17:59: 17 dari 17 penerbangan terlambat eligible; total 1.636 menit penyebab eligible. Late Aircraft 849 menit (51,89%), Carrier 451 (27,57%), Weather 199 (12,16%), NAS 137 (8,37%), Security 0 (0,00%). Sumber: `aq03_causes.csv`, `aq02_time.csv`, notebook bagian 7.3. Persentase merupakan pangsa menit, bukan persentase penerbangan atau bukti akar penyebab.
- FR-06 menerima kategori dominan dari konteks yang sama sebagai arah tindak lanjut; tidak mengklaim kausalitas atau membuat rekomendasi otomatis yang melampaui notebook. Bentuk FR-06 dijelaskan pada bagian berikut.
### FR-06 — Decision Support [DISEPAKATI UNTUK DILANJUTKAN]

- Tujuan: memberi dasar tindak lanjut evaluasi jadwal/operasional, bukan memutuskan atau mengoptimalkan jadwal secara otomatis.
- Hanya pada maskapai terpilih. Panel ringkas merangkum konteks maskapai, rute, blok waktu, rate rute, rate blok, kategori penyebab tercatat dominan, menit dan pangsa penyebab, serta usulan tindak lanjut. Angka mengikuti FR-03–FR-05; jangan mencampur cakupan. Bedakan kandidat prioritas menurut ranking dengan pilihan eksplorasi manual, termasuk blok prioritas dalam rute terpilih.
- Pemetaan tindak lanjut berasal langsung dari notebook `Nexfora_Flight Delay Intelligence.ipynb`, bagian Business Insight & Recommendation (cell kode setelah judul tersebut):

| Kategori | Usulan tindak lanjut notebook |
| --- | --- |
| CarrierDelay | Investigasi proses internal maskapai |
| WeatherDelay | Evaluasi rencana kontingensi cuaca |
| NASDelay | Evaluasi koordinasi dan jadwal lalu lintas udara |
| SecurityDelay | Evaluasi koordinasi proses keamanan |
| LateAircraftDelay | Evaluasi rotasi pesawat dan turnaround |

- Gunakan pemetaan deterministik ini, tidak memerlukan AI, skor prioritas baru, atau optimasi otomatis. Usulan investigasi bukan bukti akar penyebab atau jaminan perbaikan. Jika terjadi seri kontribusi tertinggi positif, tampilkan kategori yang seri beserta arah investigasi masing-masing; ini usulan penanganan UI, bukan aturan ranking baru.
- Jika tidak ada rute/blok eligible, atau tidak ada menit penyebab eligible positif, jangan menampilkan rekomendasi berbasis penyebab. Tampilkan status sesuai kondisi dan hapus hasil lama; ringkasan yang masih valid tetap tersedia. Jika cakupan penyebab parsial, nyatakan rekomendasi terbatas pada data eligible. Jangan menyimpulkan kategori dominan unik jika seri.
- Contoh ekspor AA: EGE → DFW (41,82%), 12:00–17:59 (56,67%), Late Aircraft 849/1.636 menit (51,89%); arah tindak lanjut: evaluasi rotasi pesawat dan turnaround. Ini contoh konteks AA, bukan output gabungan notebook tersimpan.
- Visualisasi usulan: panel insight/summary card dengan label, nilai dan satu usulan tindakan singkat (atau beberapa jika seri). Tidak perlu grafik baru karena FR-03–FR-05 sudah menyediakan bukti visual. Hindari paragraf kesimpulan panjang seperti laporan. Panel mengikuti pilihan pengguna, bukan input manual atau keputusan otomatis.

### FR-07 — Methodology & Data Information [DISEPAKATI UNTUK DILANJUTKAN]

- Tujuan: memungkinkan pengguna memeriksa definisi, cakupan, dasar perhitungan, kebijakan prioritas, dan batas interpretasi tanpa mengubah dashboard menjadi laporan panjang.
- Usulan UI: tombol `About the Data` / ikon informasi di header, membuka panel/modal ringkas; tooltip definisi pada KPI dan catatan ambang pada grafik terkait. Dapat diakses pada All Airlines dan maskapai terpilih; tidak mengubah filter, pilihan rute/blok, atau data analisis ketika dibuka/ditutup.
- Sumber: Bureau of Transportation Statistics (BTS), U.S. Department of Transportation, Reporting Carrier On-Time Performance (1987–present), snapshot Januari 2025, penerbangan domestik AS dalam cakupan maskapai pelapor. Cantumkan [sumber BTS](https://www.transtats.bts.gov/) dan [notebook analisis tim](https://colab.research.google.com/drive/1Q15hUmOPRo4RHe7WWN5BXo-sC8_kPtfs). Sumber data runtime adalah ekspor tim, bukan layanan real-time.
- Definisi KPI dan penyebut mengikuti FR-02; kontribusi penyebab dan coverage mengikuti FR-05. Rate menggunakan kedatangan valid, bukan seluruh penerbangan. Delay berarti keterlambatan kedatangan ≥15 menit. Rute berarah; waktu adalah waktu keberangkatan terjadwal lokal bandara asal, bukan waktu kedatangan atau waktu aktual keberangkatan.
- Kebijakan prioritas: tampilkan `top`, `min_route`, dan `min_time` yang aktif (baseline 10/100/30), berdasarkan delay rate; aturan tie-break mengikuti bagian 3. Ambang adalah kebijakan proyek, bukan standar resmi BTS atau jaminan signifikansi statistik. Tampilkan konteks ambang dekat grafik agar pengguna tidak perlu membuka panel untuk memahami kondisi kosong.
- Metode: agregasi deskriptif dan eksplorasi diagnostik dengan dimensi maskapai, rute, blok waktu (dan tanggal dalam data agregat). Tidak menggunakan forecasting, data mining, atau optimasi otomatis. Filter dan pemilihan rute/blok memperbarui konteks analisis.
- Batasan: snapshot satu bulan, tidak membuktikan pola tahunan atau kausalitas; rekomendasi adalah arah investigasi, bukan jaminan perbaikan. Penyebab hanya menggunakan record eligible; pembatalan dan pengalihan tidak masuk penyebut arrival delay rate dan tidak dapat dipisahkan secara dinamis melalui ekspor saat ini. Total menit delay bukan estimasi biaya. Jangan menampilkan data hilang sebagai 0%.
- Tidak membuat grafik tambahan, halaman metodologi terpisah, atau laporan naratif panjang. Panel informasi dan tooltip dipilih karena materi berupa definisi, aturan, dan konteks, bukan ukuran kuantitatif baru. Bentuk modal/panel diterima untuk dilanjutkan; detail visual merupakan usulan UI, bukan ketentuan notebook.


## 5. Justifikasi pemilihan visualisasi

Pemilihan visual mengikuti kebutuhan informasi, bukan variasi grafik semata. Ini merupakan dasar penjelasan kepada dosen; detail desain visual dan komponen belum dikunci. Gunakan skala yang jujur, satuan yang jelas, dan konteks maskapai/rute/blok aktif.

| Bagian | Visualisasi | Alasan pemilihan | Mengapa bukan alternatif lain |
| --- | --- | --- | --- |
| FR-02 — ringkasan | KPI cards | Menampilkan nilai agregat secara cepat dan presisi; tiap KPI menjawab pertanyaan berbeda (volume, frekuensi, durasi). | Line chart tidak diperlukan untuk angka ringkasan; pie chart tidak sesuai untuk KPI dengan satuan atau penyebut berbeda. |
| FR-02 — penyebab keseluruhan | Horizontal bar chart (usulan bentuk visual) | Membandingkan kontribusi lima kategori dalam satu cakupan; panjang batang pada skala bersama memudahkan perbandingan kategori dengan pangsa berdekatan atau sangat kecil. | Pie/donut juga sah untuk komposisi menit yang berjumlah 100%, tetapi selisih pangsa dan kategori kecil lebih sulit dibandingkan secara presisi; tidak perlu memakai keduanya. |
| FR-03 — rute | Horizontal bar chart | Rute adalah kategori nominal; urutan descending membantu menemukan kandidat rate tertinggi, dan label rute mudah dibaca. Tooltip/detail menyertakan n, jumlah terlambat, total menit, dan rata-rata. | Rate antar-rute tidak membentuk bagian dari satu total sehingga pie chart tidak tepat; line chart mengesankan kontinuitas yang tidak ada. |
| FR-04 — waktu | Vertical bar chart | Empat blok waktu diskret dan berurutan, memudahkan perbandingan langsung serta penanda blok tanpa data. Ukuran alternatif memakai satuan dan skala tersendiri. | Line chart dapat berguna untuk tren kronologis, tetapi di sini yang dibandingkan adalah kelompok jadwal lokal, bukan deret observasi kontinu; jangan menghubungkan blok N/A sebagai nol. |
| FR-05 — penyebab | Horizontal bar chart | Tujuan AQ-03 ialah membandingkan kontribusi dan menemukan kategori tercatat dominan. Skala bersama, urutan menurun, dan label menit + persentase memudahkan pembacaan; sumbu dimulai dari nol. Selaras dengan grafik notebook bagian 7.3. | Pie/donut valid untuk part-to-whole jika total eligible positif, tetapi perbandingan besar-kecil lebih jelas dengan batang; line chart tidak cocok untuk kategori nominal. |
| FR-06 — tindak lanjut | Summary/insight card | Merangkum bukti dan arah investigasi yang dapat dibaca cepat. | Grafik tambahan akan menduplikasi FR-03–FR-05; tidak ada ukuran kuantitatif baru. |
| FR-07 — metodologi | Panel informasi / tooltip (usulan) | Definisi, sumber, kebijakan, dan batasan tersedia saat dibutuhkan tanpa memenuhi ruang analisis. | Grafik tidak tepat untuk menjelaskan aturan tekstual; halaman laporan terpisah tidak diperlukan. |
| Detail pendukung | Tooltip/panel detail atau tabel jika diperlukan | Membaca angka presisi dan konteks volume tanpa menduplikasi grafik utama. | Tidak perlu visual tambahan untuk informasi yang sama. |

Jangan menciptakan grafik sekadar agar dashboard terlihat ramai. Perubahan visualisasi harus mempertahankan makna ukuran dan konteks analisis.

## 6. Status dan catatan

Belum ada perubahan Colab maupun implementasi React. Format integrasi CSV/JSON dan struktur komponen akhir belum ditetapkan. Rancangan visual dan NFR tersedia dalam paket README untuk ditinjau. Salinan notebook yang tersedia dan metadata ekspor berbeda pada cakupan AQ (notebook gabungan; ekspor AA); kebijakan ranking konsisten. Dokumen ini tidak menyatakan bahwa notebook telah dijalankan ulang. FR-01–FR-07 diterima untuk dilanjutkan. Rincian layout, warna, target NFR dan implementasi teknis masih merupakan usulan handoff, bukan hasil pengujian aplikasi. FR-06 mencakup penanganan seri dan summary card. Justifikasi visualisasi ditambahkan atas permintaan pengguna. Dashboard harus mendukung eksplorasi interaktif yang mengubah konteks data (maskapai → rute → blok → penyebab), bukan sekadar menampilkan laporan statis. Tidak ada halaman tambahan.


## 7. NFR dan rancangan visual

NFR, kriteria penerimaan, rancangan layout, gambar desktop/mobile dan petunjuk implementasi tersedia di `README.md` pada paket handoff. Semua FR tetap berlaku. Preview HTML hanya mendemonstrasikan All Airlines, AA dan G4 dengan angka aktual; bukan implementasi filter penuh atau ECharts.
