/**
 * NEXFORA — DashboardLayout
 *
 * STATUS:
 * TODO — Pending implementation.
 *
 * PURPOSE:
 * Menyediakan kerangka halaman utama (responsive page shell) yang menyusun
 * slot header, konten analitis utama, dan informasi metodologi secara
 * konsisten untuk mode All Airlines maupun Selected Airline.
 *
 * RESPONSIBILITY:
 * - Menyediakan struktur semantic HTML halaman utama NEXFORA.
 * - Merender slot `header`, slot konten utama `children` di dalam `<main>`,
 *   serta slot `methodology` di bagian bawah konten dashboard.
 * - Mengatur lebar maksimum konten (`max-w-7xl` / setara), padding responsif,
 *   jarak vertikal antarseksi, serta latar belakang global dashboard `#F3F6F9`.
 * - Menjaga halaman bebas dari horizontal overflow pada seluruh viewport target
 *   (360px, 390px, 768px, 1024px, 1280px, 1440px).
 *
 * CONSUMERS:
 * - `src/App.jsx` (menjadi container terluar setelah `loader.isReady === true`).
 *
 * PROPS CONTRACT:
 * - `header` (`ReactNode`):
 *   Slot header dashboard (diisi `<DashboardHeader ... />` oleh `App.jsx`).
 * - `children` (`ReactNode`):
 *   Slot konten utama dashboard (diisi `<IndustryOverview ... />` pada mode
 *   ALL atau `<AirlineAnalysis ... />` pada mode maskapai terpilih).
 * - `methodology` (`ReactNode`):
 *   Slot informasi sumber data dan metodologi (diisi `<MethodologyPanel ... />`
 *   oleh `App.jsx` agar selalu tersedia pada kedua mode).
 *
 * IMPLEMENTATION REQUIREMENTS:
 * - Gunakan React dengan JavaScript/JSX dan default export `DashboardLayout`.
 * - Gunakan struktur semantic HTML yang bersih tanpa menggandakan landmark:
 *   - Wadah halaman: `<div className="min-h-screen bg-[#F3F6F9] text-[#152B43]">`.
 *   - Render `{header}` secara langsung tanpa membungkusnya lagi dengan elemen
 *     `<header>` ganda (karena `DashboardHeader` sudah merender `<header>`).
 *   - Bungkus `{children}` (dan bila sesuai, wadah `{methodology}`) di dalam
 *     container terpusat (`mx-auto w-full max-w-7xl px-4 py-6 sm:px-6`)
 *     dengan `<main>` khusus untuk konten utama `{children}` dan blok bawah
 *     terpisah untuk `{methodology}` (atau `<footer>` non-duplikatif karena
 *     `MethodologyPanel` menggunakan `<aside>`).
 * - Pastikan seluruh kontainer menggunakan `min-w-0` dan tidak menyebabkan
 *   overflow horizontal halaman (`document.documentElement.scrollWidth <= window.innerWidth`).
 * - Jangan memaksakan grid internal dua kolom untuk AQ-01/AQ-02 di dalam
 *   `DashboardLayout`, karena komposisi grid analitis merupakan tanggung jawab
 *   `AirlineAnalysis.jsx` dan `IndustryOverview.jsx`.
 * - Sediakan skip link aksesibel opsional (`Skip to main content` yang muncul
 *   saat fokus keyboard) menuju `id` pada `<main>` bila membantu navigasi
 *   keyboard.
 *
 * DATA RULES:
 * - Komponen tidak mengetahui apakah mode aktif adalah `ALL` atau maskapai
 *   tertentu; tidak membaca `dashboard`, `config`, `metadata`, atau `manifest`.
 * - Jangan melakukan fetching data atau pemanggilan hooks aplikasi.
 *
 * INTERACTION:
 * - Komponen murni shell tata letak tanpa state interaktif internal.
 *
 * VISUAL REQUIREMENTS:
 * - Mengikuti `docs/desktop-airline.png` dan token NEXFORA:
 *   - Latar halaman `#F3F6F9`, teks dasar `#152B43`, font `Inter`.
 *   - Spacing vertikal konsisten (`space-y-6`) dan margin/padding rapi pada
 *     mobile, tablet, dan desktop.
 * - Tidak menambahkan sidebar navigasi, top navbar multi-halaman, footer
 *   marketing, atau elemen dekoratif di luar scope single-page BI dashboard.
 *
 * ACCESSIBILITY:
 * - Landmark HTML semantik yang jelas (`<header>` dari slot header, satu
 *   `<main>` untuk konten utama, `<aside>` dari slot `MethodologyPanel`).
 * - Urutan fokus keyboard alami mengikuti alur visual: header → filter →
 *   konten utama → metodologi.
 *
 * EDGE CASES:
 * - Salah satu slot (`header`, `children`, atau `methodology`) bernilai `null`
 *   atau `undefined`: tetap merender slot lainnya secara bersih tanpa error.
 * - Konten anak sangat lebar pada viewport `360px` (mis. tabel dalam section):
 *   layout menjaga batas halaman tetap utuh sementara scroll horizontal terjadi
 *   hanya di dalam container tabel anak, bukan di tingkat halaman.
 *
 * ALLOWED DEPENDENCIES:
 * - `react` (opsional bila stateless murni).
 * - Tidak diperbolehkan menambah dependency baru.
 *
 * NON-GOALS:
 * - Tidak mengimpor `IndustryOverview`, `AirlineAnalysis`, `MethodologyPanel`,
 *   atau `DashboardHeader` secara langsung.
 * - Tidak mengimplementasikan ulang `MethodologyPanel` atau filter maskapai.
 * - Tidak memanggil `useDashboardData()` atau `useDashboardState()`.
 * - Tidak menambahkan router, sidebar, tab multi-halaman, atau autentikasi.
 * - Tidak mengubah `src/App.jsx`, `src/sections/`, atau modul fondasi.
 *
 * INTEGRATION EXAMPLE:
 * // Contoh berikut menunjukkan struktur slot DashboardLayout pada src/App.jsx
 * // (bukan daftar lengkap props komponen anak; lihat DashboardHeader &
 * // MethodologyPanel untuk props masing-masing):
 * // import DashboardLayout from './layouts/DashboardLayout.jsx'
 * //
 * // <DashboardLayout
 * //   header={<DashboardHeader />}
 * //   methodology={<MethodologyPanel />}
 * // >
 * //   {content}
 * // </DashboardLayout>
 *
 * ACCEPTANCE CRITERIA:
 * - Ketiga slot (`header`, `children`, `methodology`) dirender pada posisi
 *   yang tepat tanpa landmark ganda.
 * - Bekerja konsisten baik ketika `children` berisi `IndustryOverview` maupun
 *   `AirlineAnalysis`.
 * - Tidak terdapat horizontal page overflow pada viewport 360px, 768px,
 *   1024px, 1280px, dan 1440px.
 * - Tidak memiliki business logic, data fetching, maupun analytical state.
 *
 * DEFINITION OF DONE:
 * - Default export `DashboardLayout` tersedia pada
 *   `src/layouts/DashboardLayout.jsx` sesuai kontrak props
 *   `{ header, children, methodology }`.
 * - `npm run lint`, `npm test`, dan `npm run build` lulus tanpa error/warning.
 * - Tidak ada perubahan pada `src/sections/` atau modul fondasi.
 */
