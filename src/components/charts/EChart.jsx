/**
 * NEXFORA — EChart
 *
 * STATUS:
 * TODO — Pending implementation.
 *
 * PURPOSE:
 * Menyediakan komponen wrapper Apache ECharts yang dapat digunakan kembali
 * (reusable host) oleh seluruh komponen grafik analitis NEXFORA agar siklus
 * hidup instance ECharts, pembaruan option, resize container, event listener,
 * dan cleanup terkelola terpusat pada satu tempat.
 *
 * RESPONSIBILITY:
 * - Menginisialisasi satu instance Apache ECharts pada elemen container DOM
 *   setelah mount dan menyimpannya menggunakan React ref (`useRef`).
 * - Memperbarui konfigurasi grafik menggunakan `setOption()` ketika props
 *   `option` berubah tanpa membuat ulang instance ECharts.
 * - Mengamati perubahan ukuran container menggunakan `ResizeObserver` dan
 *   memanggil `chart.resize()` secara aman.
 * - Mendaftarkan serta membersihkan event listener klik grafik tanpa stale
 *   closure maupun duplikasi listener.
 * - Melakukan cleanup penuh (lepas listener, disconnect observer, dispose
 *   instance) saat unmount termasuk dalam mode React `StrictMode`.
 * - Tidak menentukan rumus analisis, ranking, label bisnis, atau state pilihan
 *   pengguna.
 *
 * CONSUMERS:
 * - `src/components/charts/RouteRankingChart.jsx`
 * - `src/components/charts/TimeBlockChart.jsx`
 * - `src/components/charts/DelayCauseChart.jsx`
 *
 * PROPS CONTRACT:
 * - `option` (`object | null | undefined`):
 *   Objek konfigurasi ECharts yang dibangun oleh komponen chart consumer.
 *   Harus ditangani secara aman apabila bernilai `null`, `undefined`, atau
 *   objek kosong `{}` tanpa melempar runtime error.
 * - `onClick` (`((params: object) => void) | undefined`):
 *   Callback opsional yang dipanggil ketika pengguna mengklik elemen grafik.
 *   Menerima objek `params` asli dari event `'click'` ECharts agar consumer
 *   dapat memetakan item data secara aman.
 * - `className` (`string | undefined`):
 *   Kelas Tailwind CSS tambahan untuk mengatur dimensi (terutama tinggi
 *   eksplisit container) dan tata letak wrapper.
 *
 * IMPLEMENTATION REQUIREMENTS:
 * - Gunakan React dengan JavaScript/JSX serta default export `EChart`.
 * - Gunakan `useRef` untuk menyimpan referensi elemen DOM container, instance
 *   ECharts aktif, dan referensi callback `onClick` terbaru (`onClickRef`).
 * - Inisialisasi instance ECharts dengan `echarts.init(container)` hanya ketika
 *   container tersedia dan belum memiliki instance aktif (pertahankan satu
 *   instance aktif per container).
 * - Gunakan `notMerge: true` (atau strategi penggantian penuh yang setara pada
 *   `chart.setOption(option, { notMerge: true })`) saat memperbarui option agar
 *   series, kategori, atau data lama dari cakupan maskapai/rute sebelumnya
 *   tidak tertinggal pada grafik.
 * - Sinkronkan `onClickRef.current = onClick` dan daftarkan satu handler stabil
 *   pada event `'click'` ECharts sehingga pembaruan callback tidak memicu
 *   duplikasi listener maupun stale closure.
 * - Gunakan `ResizeObserver` untuk memanggil `chart.resize()` saat dimensi
 *   container berubah; pastikan pengecekan dilakukan sebelum memanggil resize
 *   apabila instance sudah di-dispose.
 * - Hormati preferensi `prefers-reduced-motion: reduce` (misalnya menonaktifkan
 *   animasi melalui `animation: false` bila media query tersebut aktif dan
 *   tidak ditentukan sebaliknya).
 * - Pada fungsi cleanup `useEffect` unmount:
 *   1. Lepaskan event listener (`chart.off('click', handler)`).
 *   2. Panggil `observer.disconnect()`.
 *   3. Panggil `chart.dispose()` dan reset ref instance menjadi `null`.
 * - Pastikan container selalu memiliki tinggi default non-nol yang memadai
 *   (misalnya `h-72 w-full min-w-0`) yang dapat ditimpa melalui `className`.
 * - Komponen harus dapat diuji secara independen tanpa bergantung pada
 *   section atau hook aplikasi.
 *
 * DATA RULES:
 * - Jangan memodifikasi (mutate) objek `option` yang diterima dari parent.
 * - Jangan menghitung ulang angka, melakukan formatting nilai, atau memfilter
 *   series di dalam wrapper.
 * - Apabila `option` tidak tersedia (`null`/`undefined`), bersihkan tampilan
 *   dengan `chart.clear()` secara aman atau hindari pemanggilan `setOption`
 *   yang invalid.
 *
 * INTERACTION:
 * - Meneruskan event `'click'` dari instance ECharts ke `onClickRef.current?.(params)`.
 * - Satu klik pengguna pada grafik wajib menghasilkan tepat satu pemanggilan
 *   callback dengan referensi fungsi terbaru.
 * - Tidak mengelola state seleksi rute, blok waktu, atau maskapai.
 *
 * VISUAL REQUIREMENTS:
 * - Gunakan Tailwind CSS v4 dan font `Inter` yang selaras dengan token global
 *   NEXFORA (`#142D46`, `#152B43`, `#50657B`, `#F3F6F9`, `#FFFFFF`, `#DDE5ED`,
 *   `#087F83`, `#AD650E`).
 * - Wrapper harus responsif (`w-full min-w-0`) tanpa menyebabkan horizontal
 *   overflow pada viewport 360px–1440px.
 * - Hindari dekorasi visual atau animasi berlebihan; prioritaskan keterbacaan
 *   grafik Enterprise BI.
 *
 * ACCESSIBILITY:
 * - Elemen container harus mendukung atribut aksesibilitas standar atau
 *   dibungkus secara semantik oleh consumer (`role="img"` / `aria-label` bila
 *   relevan) tanpa mengganggu kontrol keyboard alternatif pada section.
 * - Jangan menjebak fokus keyboard di dalam canvas grafik.
 *
 * EDGE CASES:
 * - React `StrictMode` menjalankan mount → unmount → mount ulang pada mode
 *   pengembangan; pastikan tidak terjadi error "There is a chart instance
 *   already initialized on the dom" maupun memory leak.
 * - Perubahan `option` berulang secara cepat (misalnya perpindahan maskapai
 *   AA → G4 → HA) tidak boleh meninggalkan series lama atau membuat instance
 *   baru.
 * - Perubahan prop `onClick` tidak boleh memicu re-init instance ECharts.
 * - Container dengan lebar sementara `0` saat transisi tata letak tidak boleh
 *   menimbulkan uncaught exception ketika `ResizeObserver` memicu `resize()`.
 * - Unmount sebelum `ResizeObserver` callback tereksekusi tidak boleh memanggil
 *   metode pada instance yang sudah di-dispose.
 *
 * ALLOWED DEPENDENCIES:
 * - `react` (`useEffect`, `useRef`).
 * - `echarts` (sudah tersedia pada `package.json`).
 * - Tidak diperbolehkan menambah library wrapper ECharts pihak ketiga.
 *
 * NON-GOALS:
 * - Tidak melakukan fetching data atau pemanggilan `useDashboardData()` /
 *   `useDashboardState()`.
 * - Tidak membangun konfigurasi series spesifik AQ-01, AQ-02, atau AQ-03.
 * - Tidak menyisipkan rumus KPI, ranking, tie-break, atau formatter domain.
 * - Tidak mengubah file di luar `src/components/charts/` maupun `src/sections/`.
 *
 * INTEGRATION EXAMPLE:
 * // Contoh pemakaian oleh RouteRankingChart, TimeBlockChart, atau DelayCauseChart:
 * // import EChart from './EChart.jsx'
 * //
 * // <EChart
 * //   option={chartOption}
 * //   onClick={handleChartClick}
 * //   className="h-80 w-full"
 * // />
 *
 * ACCEPTANCE CRITERIA:
 * - Grafik berhasil dirender pada container dengan tinggi non-nol.
 * - Perubahan props `option` memperbarui grafik tanpa meninggalkan data lama
 *   dan tanpa membuat instance ECharts baru.
 * - Perubahan ukuran viewport/container memperbarui ukuran grafik melalui
 *   `ResizeObserver`.
 * - Satu klik pada batang grafik memanggil `onClick` tepat satu kali dengan
 *   referensi callback terbaru setelah props berubah.
 * - Siklus mount dan unmount berulang (termasuk React `StrictMode`) tidak
 *   meninggalkan instance aktif, listener, observer, atau error console.
 * - `option` kosong/null tidak menyebabkan crash.
 *
 * DEFINITION OF DONE:
 * - Default export `EChart` tersedia pada `src/components/charts/EChart.jsx`
 *   sesuai kontrak props `{ option, onClick, className }`.
 * - Terverifikasi bekerja dengan React `StrictMode`, `ResizeObserver`, dan
 *   cleanup tanpa memory leak atau error console.
 * - `npm run lint`, `npm test`, dan `npm run build` lulus tanpa error/warning.
 * - Tidak ada perubahan pada `src/sections/` atau modul fondasi.
 */

import {
  useEffect,
  useRef,
} from 'react'

import * as echarts from 'echarts'

export default function EChart({
  option,
  onClick,
  className,
  ...rest
}) {
  const containerRef = useRef(null)
  const chartRef = useRef(null)
  const onClickRef = useRef(onClick)

  useEffect(() => {
    onClickRef.current = onClick
  }, [onClick])

  useEffect(() => {
    const container = containerRef.current
    if (!container) {
      return undefined
    }

    const existing = echarts.getInstanceByDom(container)
    const chart = existing ?? echarts.init(container)
    chartRef.current = chart

    const handleClick = (params) => {
      onClickRef.current?.(params)
    }

    chart.on('click', handleClick)

    let observer = null
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        const instance = chartRef.current
        if (!instance || instance.isDisposed?.()) {
          return
        }

        if (container.clientWidth > 0 && container.clientHeight > 0) {
          instance.resize()
        }
      })
      observer.observe(container)
    }

    return () => {
      if (observer) {
        observer.disconnect()
      }

      const instance = chartRef.current
      if (instance && !instance.isDisposed?.()) {
        instance.off('click', handleClick)
        instance.dispose()
      }

      chartRef.current = null
    }
  }, [])

  useEffect(() => {
    const instance = chartRef.current
    if (!instance || instance.isDisposed?.()) {
      return
    }

    if (option === null || option === undefined) {
      instance.clear()
      return
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const nextOption =
      prefersReducedMotion && option.animation === undefined
        ? { ...option, animation: false }
        : option

    instance.setOption(nextOption, { notMerge: true })
  }, [option])

  const resolvedClassName = className
    ? `w-full min-w-0 ${className}`
    : 'h-72 w-full min-w-0'

  return (
    <div
      ref={containerRef}
      className={resolvedClassName}
      {...rest}
    />
  )
}

