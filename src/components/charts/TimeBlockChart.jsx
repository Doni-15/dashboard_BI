/**
 * NEXFORA — TimeBlockChart
 *
 * STATUS:
 * TODO — Pending implementation.
 *
 * PURPOSE:
 * Menyajikan visualisasi AQ-02 (FR-04) berupa vertical bar chart untuk empat
 * blok waktu keberangkatan lokal terjadwal pada rute terpilih, mendukung tiga
 * metrik visual (`rate`, `count`, `impact`) sambil mempertahankan urutan
 * kronologis, status eligibility, dan penanda blok prioritas berbasis delay rate.
 *
 * RESPONSIBILITY:
 * - Membangun konfigurasi option Apache ECharts (vertical bar chart) untuk
 *   keempat blok waktu kronologis dan merendernya melalui komponen `EChart`.
 * - Memetakan nilai series numerik berdasarkan `timeMetric`:
 *   - `'rate'` → `block.delayRate` (skala 0–100%).
 *   - `'count'` → `block.delayedFlights` (mulai dari 0).
 *   - `'impact'` → `block.totalDelayMinutes` (mulai dari 0).
 * - Menangani keempat status blok (`no_schedule`, `no_valid_arrival`,
 *   `below_threshold`, `eligible`) secara jujur tanpa menyamakan data tidak
 *   tersedia dengan nilai nol yang valid.
 * - Mempertahankan penanda `priorityBlock` (selalu berdasarkan delay rate)
 *   meskipun pengguna mengganti `timeMetric`.
 * - Memancarkan `onSelectBlock(block.blockOrder)` bertipe `number` hanya ketika
 *   pengguna mengklik blok yang berstatus `eligible`.
 *
 * CONSUMERS:
 * - `src/sections/TimeAnalysisSection.jsx`
 *   (Akan ditempatkan di atas tabel kronologis aksesibel pada section;
 *   jangan mengubah `TimeAnalysisSection.jsx` dari branch komponen ini.)
 *
 * PROPS CONTRACT:
 * - `blocks` (`TimeBlockItem[]`):
 *   Array berisi empat blok waktu kronologis dari `dashboard.timeAnalysis.blocks`.
 *   Bentuk aktual tiap item dari `src/analytics/timeBlocks.js` + `summarize.js`:
 *   - `blockOrder` (`0 | 1 | 2 | 3`): urutan blok bertipe `number` (`0` VALID!).
 *   - `block` (`string`): `'00:00–05:59'`, `'06:00–11:59'`, `'12:00–17:59'`,
 *     `'18:00–23:59'`.
 *   - `status` (`'no_schedule' | 'no_valid_arrival' | 'below_threshold' | 'eligible'`).
 *   - `eligible` (`boolean`): `true` hanya bila `status === 'eligible'`.
 *   - `totalFlights` (`number`).
 *   - `validArrivals` (`number`).
 *   - `delayedFlights` (`number`).
 *   - `delayRate` (`number | null`): persentase skala 0–100.
 *   - `totalDelayMinutes` (`number | null`).
 *   - `averageDelay` (`number | null`).
 * - `selectedBlock` (`TimeBlockItem | null`):
 *   Objek blok waktu yang sedang terpilih atau `null` bila tidak ada.
 * - `priorityBlock` (`TimeBlockItem | null`):
 *   Objek blok prioritas dari Analytics Engine (selalu menurut delay rate) atau `null`.
 * - `timeMetric` (`'rate' | 'count' | 'impact'`):
 *   Metrik aktif yang menentukan nilai batang, satuan sumbu Y, dan label nilai.
 * - `onSelectBlock` (`((blockOrder: number) => void) | undefined`):
 *   Callback pemilihan blok; wajib menerima `blockOrder` bertipe `number` (0–3).
 *
 * IMPLEMENTATION REQUIREMENTS:
 * - Gunakan React dengan JavaScript/JSX dan default export `TimeBlockChart`.
 * - Render grafik melalui `./EChart.jsx`; jangan menginisialisasi ECharts
 *   secara langsung di file ini.
 * - Selalu tampilkan keempat slot blok dalam urutan kronologis 0 → 3
 *   (`00:00–05:59`, `06:00–11:59`, `12:00–17:59`, `18:00–23:59`); jangan pernah
 *   menyembunyikan blok tidak eligible atau mengurutkan ulang berdasarkan metrik.
 * - Sumbu Y:
 *   - `rate`: `min: 0`, `max: 100`, label `%`.
 *   - `count`: `min: 0`, skala maksimum otomatis yang rapi, satuan flights.
 *   - `impact`: `min: 0`, skala maksimum otomatis yang rapi, satuan `min`.
 * - Nilai series harus tetap numerik atau `null` (untuk N/A); jangan memasukkan
 *   string hasil formatting ke series ECharts.
 * - Gunakan `src/utils/formatters.js` (`formatPercent`, `formatCount`,
 *   `formatMinutes`, `formatAverageDelay`) untuk label batang dan tooltip.
 * - Tooltip wajib menampilkan: rentang blok waktu, status blok (`Eligible`,
 *   `Below threshold`, `No valid arrivals`, `No schedule`), penanda
 *   `Priority (by Delay Rate)` / `Selected` bila berlaku, nilai metrik aktif
 *   dengan satuan jelas, serta konteks lengkap (valid arrivals, delayed flights,
 *   delay rate, delay impact, total flights).
 * - Penanganan empat status blok:
 *   - `no_schedule`: nilai rate/impact adalah `null` (tampilkan penanda `N/A`,
 *     bukan batang 0% yang seolah valid); pada metrik `count`, jelaskan secara
 *     eksplisit bahwa tidak ada jadwal penerbangan (bukan rate nol valid).
 *   - `no_valid_arrival`: nilai rate/impact `null` (`N/A`), total penerbangan
 *     terjadwal tetap dapat dibaca di tooltip; pada metrik `count`, tandai bahwa
 *     analisis delay rate tidak tersedia (`rate N/A`).
 *   - `below_threshold`: tetap tampilkan batang observasi yang tersedia dengan
 *     gaya visual muted/berbeda serta penanda `Below threshold`, namun tidak
 *     dapat dipilih dan bukan kandidat prioritas.
 *   - `eligible`: batang interaktif (`cursor: pointer`), membedakan prioritas
 *     (berdasarkan `priorityBlock?.blockOrder`) dan pilihan aktif
 *     (`selectedBlock?.blockOrder`).
 * - Jangan menggunakan operator `||` untuk memeriksa `blockOrder` karena angka
 *   `0` merupakan nilai falsy di JavaScript tetapi indeks blok yang valid;
 *   gunakan pemeriksaan eksplisit `typeof ... === 'number'`.
 *
 * DATA RULES:
 * - `delayRate` sudah berada pada skala 0–100 (jangan dikalikan 100 lagi).
 * - Pergantian `timeMetric` hanya mengubah nilai yang diplot dan label satuan;
 *   definisi `priorityBlock` tidak boleh berubah mengikuti `count` atau `impact`.
 * - Nilai `0` yang valid (mis. `validArrivals > 0 && delayedFlights === 0` →
 *   `delayRate === 0`) harus dibedakan secara visual dan tekstual dari `null`
 *   (`N/A`).
 * - Jangan menghubungkan titik `null` sebagai nol atau mengimputasi data hilang.
 * - Jangan menghitung ulang rasio atau menentukan kelayakan ambang sendiri;
 *   gunakan `block.eligible` dan `block.status` dari Analytics Engine.
 *
 * INTERACTION:
 * - Pada event klik dari `EChart`, validasi `params?.componentType === 'series'`
 *   dan ambil `block = blocks[params.dataIndex]`.
 * - Panggil `onSelectBlock?.(block.blockOrder)` HANYA apabila `block?.eligible === true`
 *   dan `typeof block.blockOrder === 'number'`.
 * - Abaikan klik pada blok dengan status `no_schedule`, `no_valid_arrival`,
 *   atau `below_threshold` tanpa memicu callback.
 *
 * VISUAL REQUIREMENTS:
 * - Mengikuti `docs/desktop-airline.png` dan token NEXFORA:
 *   - Blok prioritas (`priorityBlock`): Amber `#AD650E`.
 *   - Blok eligible lainnya: Teal `#087F83`.
 *   - Blok `below_threshold`: warna netral/muted (mis. `#94A3B8` / pola beda)
 *     dengan penanda tekstual agar jelas tidak eligible.
 *   - Blok `no_schedule` / `no_valid_arrival`: tampilkan penanda `N/A` yang
 *     jelas di slot sumbu X tanpa batang palsu.
 *   - Penanda `selectedBlock` dibedakan jelas (mis. border/highlight + teks
 *     penanda) selain warna saja.
 * - Label sumbu X ringkas dan terbaca (termasuk keterangan jumlah valid `n=...`
 *   seperti pada mockup bila ruang memadai).
 * - Font `Inter`, sumbu Y mulai dari 0, tanpa elemen dekoratif berlebihan.
 *
 * ACCESSIBILITY:
 * - Sediakan `aria-label` deskriptif pada kontainer grafik yang mencantumkan
 *   metrik aktif dan ringkasan ketersediaan blok.
 * - Jangan mengandalkan warna saja untuk membedakan status `eligible`,
 *   `below_threshold`, `no_schedule`, `no_valid_arrival`, `Priority`, dan
 *   `Selected`.
 * - Melengkapi (bukan menggantikan) `TimeBlockFilter`, `TimeMetricToggle`, dan
 *   tabel aksesibel pada `TimeAnalysisSection.jsx`.
 *
 * EDGE CASES:
 * - `blocks` kosong atau tidak tersedia: tangani aman tanpa runtime error.
 * - `priorityBlock === null` dan `selectedBlock === null` (mis. G4 pada
 *   `minRoute=10, minTime=30`): tetap tampilkan keempat blok kronologis dengan
 *   status `below_threshold` / `no_schedule` tanpa ada blok yang bisa diklik.
 * - `blockOrder === 0` (`00:00–05:59`) adalah blok prioritas atau terpilih:
 *   penandaan dan klik harus berfungsi identik dengan blok 1–3.
 * - Pada AA `EGE → DFW`: metrik `impact` menunjukkan `06:00–11:59` (3,071 min)
 *   lebih tinggi dari `12:00–17:59` (1,636 min), tetapi penanda `Priority` wajib
 *   tetap melekat pada `12:00–17:59` (delay rate 56.67%).
 * - Blok valid dengan `delayedFlights === 0` (`delayRate === 0`): tampilkan
 *   `0.00%` sebagai angka valid, bukan `N/A`.
 *
 * ALLOWED DEPENDENCIES:
 * - `react` (`useMemo`, `useCallback`).
 * - `./EChart.jsx`.
 * - `../../utils/formatters.js` (`formatPercent`, `formatCount`,
 *   `formatMinutes`, `formatAverageDelay`).
 * - Tidak diperbolehkan menambah dependency baru.
 *
 * NON-GOALS:
 * - Tidak merender kontrol `TimeMetricToggle`, `TimeBlockFilter`, header AQ-02,
 *   atau detail footer strip (tanggung jawab `TimeAnalysisSection.jsx`).
 * - Tidak mengubah `timeMetric`, tidak mengubah rute aktif, dan tidak
 *   menentukan ulang blok prioritas.
 * - Tidak memanggil hooks aplikasi atau mengubah `src/sections/`.
 *
 * INTEGRATION EXAMPLE:
 * // Sesuai TODO(integrasi) pada src/sections/TimeAnalysisSection.jsx:
 * // import TimeBlockChart from '../components/charts/TimeBlockChart.jsx'
 * //
 * // <TimeBlockChart
 * //   blocks={blocks}
 * //   selectedBlock={selectedBlock}
 * //   priorityBlock={timeAnalysis.priorityBlock}
 * //   timeMetric={activeMetric}
 * //   onSelectBlock={onSelectBlock}
 * // />
 *
 * ACCEPTANCE CRITERIA:
 * - Keempat blok waktu kronologis selalu tampil dalam urutan 0–3.
 * - Ketiga metrik (`rate`, `count`, `impact`) dapat dirender dengan skala,
 *   satuan, dan tooltip yang benar.
 * - Mengganti metrik ke `count` atau `impact` tidak memindahkan penanda
 *   `Priority` dari `priorityBlock`.
 * - Klik pada blok tidak eligible (`no_schedule`, `no_valid_arrival`,
 *   `below_threshold`) tidak memicu `onSelectBlock`.
 * - Klik pada blok eligible dengan `blockOrder === 0` memanggil
 *   `onSelectBlock(0)` dengan tipe `number`.
 * - Blok `N/A` dan blok dengan nilai valid `0` dibedakan secara jelas.
 *
 * DEFINITION OF DONE:
 * - Default export `TimeBlockChart` tersedia pada
 *   `src/components/charts/TimeBlockChart.jsx` sesuai kontrak props.
 * - Menggunakan `./EChart.jsx` dan `src/utils/formatters.js`.
 * - Terverifikasi pada skenario AA (`rate`/`count`/`impact`), G4 `minRoute=10`,
 *   serta kasus sintetik blok 0 dan `no_valid_arrival`.
 * - `npm run lint`, `npm test`, dan `npm run build` lulus tanpa error/warning.
 * - Tidak ada perubahan pada `src/sections/` atau modul fondasi.
 */

import {
  useCallback,
  useMemo,
} from 'react'

import EChart from './EChart.jsx'
import {
  formatAverageDelay,
  formatCount,
  formatMinutes,
  formatPercent,
} from '../../utils/formatters.js'

const COLOR_PRIORITY = '#AD650E'
const COLOR_ELIGIBLE = '#087F83'
const COLOR_BELOW_THRESHOLD = '#94A3B8'
const COLOR_UNAVAILABLE_COUNT = '#CBD5E1'
const COLOR_SELECTED_BORDER = '#142D46'
const COLOR_TEXT_PRIMARY = '#152B43'
const COLOR_TEXT_SECONDARY = '#50657B'
const COLOR_GRID = '#DDE5ED'

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function getStatusLabel(status) {
  switch (status) {
    case 'eligible':
      return 'Eligible'
    case 'below_threshold':
      return 'Below threshold'
    case 'no_valid_arrival':
      return 'No valid arrivals'
    case 'no_schedule':
      return 'No schedule'
    default:
      return 'Unavailable'
  }
}

function getMetricValue(block, metric) {
  switch (metric) {
    case 'count':
      return typeof block.delayedFlights === 'number' ? block.delayedFlights : null
    case 'impact':
      return typeof block.totalDelayMinutes === 'number' ? block.totalDelayMinutes : null
    case 'rate':
    default:
      return typeof block.delayRate === 'number' ? block.delayRate : null
  }
}

function formatMetricValue(block, metric) {
  if (metric === 'count') {
    if (block.status === 'no_schedule') {
      return '0 (no schedule)'
    }
    if (block.status === 'no_valid_arrival') {
      return '0 (rate N/A)'
    }
    return formatCount(block.delayedFlights)
  }

  if (metric === 'impact') {
    return formatMinutes(block.totalDelayMinutes)
  }

  return formatPercent(block.delayRate)
}

export default function TimeBlockChart({
  blocks,
  selectedBlock,
  priorityBlock,
  timeMetric,
  onSelectBlock,
}) {
  const items = useMemo(
    () => (Array.isArray(blocks) ? blocks : []),
    [blocks],
  )

  const activeMetric =
    timeMetric === 'count' || timeMetric === 'impact' ? timeMetric : 'rate'

  // Jangan gunakan || karena blockOrder === 0 adalah indeks blok yang valid.
  const priorityOrder =
    typeof priorityBlock?.blockOrder === 'number'
      ? priorityBlock.blockOrder
      : null

  const selectedOrder =
    typeof selectedBlock?.blockOrder === 'number'
      ? selectedBlock.blockOrder
      : null

  const option = useMemo(() => {
    if (items.length === 0) {
      return null
    }

    const categories = items.map(block => {
      if (block.status === 'no_schedule') {
        return `${block.block}\n(No schedule)`
      }
      if (block.status === 'no_valid_arrival') {
        return `${block.block}\n(Rate N/A)`
      }
      return `${block.block}\n(n=${formatCount(block.validArrivals)})`
    })

    const seriesData = items.map(block => {
      const isPriority =
        typeof block.blockOrder === 'number' &&
        block.blockOrder === priorityOrder
      const isSelected =
        typeof block.blockOrder === 'number' &&
        block.blockOrder === selectedOrder
      const isEligible = block.eligible === true

      const numericValue = getMetricValue(block, activeMetric)
      const displayValue = formatMetricValue(block, activeMetric)

      let fillColor
      let borderColor = 'transparent'
      let borderWidth = 0
      let borderType = 'solid'

      if (!isEligible) {
        fillColor =
          block.status === 'below_threshold'
            ? COLOR_BELOW_THRESHOLD
            : COLOR_UNAVAILABLE_COUNT
        borderColor = '#64748B'
        borderWidth = numericValue !== null ? 1 : 0
        borderType = 'dashed'
      } else {
        fillColor = isPriority ? COLOR_PRIORITY : COLOR_ELIGIBLE
        if (isSelected) {
          borderColor = COLOR_SELECTED_BORDER
          borderWidth = 2.5
        }
      }

      const tags = []
      if (isPriority) tags.push('Priority')
      if (isSelected) tags.push('Selected')
      if (block.status === 'below_threshold') tags.push('Below min')

      const labelText =
        numericValue === null
          ? 'N/A'
          : tags.length > 0
            ? `${displayValue}\n[${tags.join(' · ')}]`
            : displayValue

      return {
        value: numericValue,
        itemStyle: {
          color: fillColor,
          borderColor,
          borderWidth,
          borderType,
          borderRadius: [4, 4, 0, 0],
        },
        label: {
          show: true,
          position: 'top',
          formatter: () => labelText,
          color: isSelected || isPriority ? COLOR_TEXT_PRIMARY : COLOR_TEXT_SECONDARY,
          fontWeight: isSelected || isPriority ? 600 : 500,
          fontSize: 11,
          lineHeight: 14,
          fontFamily: 'Inter, sans-serif',
        },
      }
    })

    const yAxisConfig =
      activeMetric === 'rate'
        ? {
            type: 'value',
            min: 0,
            max: 100,
            axisLabel: {
              formatter: '{value}%',
              color: COLOR_TEXT_SECONDARY,
              fontSize: 11,
            },
          }
        : {
            type: 'value',
            min: 0,
            name: activeMetric === 'impact' ? 'Minutes' : 'Flights',
            nameTextStyle: {
              color: COLOR_TEXT_SECONDARY,
              fontSize: 11,
            },
            axisLabel: {
              formatter: val => formatCount(val),
              color: COLOR_TEXT_SECONDARY,
              fontSize: 11,
            },
          }

    return {
      textStyle: {
        fontFamily: 'Inter, sans-serif',
      },
      grid: {
        top: 44,
        right: 16,
        bottom: 24,
        left: 16,
        containLabel: true,
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
        },
        backgroundColor: '#FFFFFF',
        borderColor: COLOR_GRID,
        borderWidth: 1,
        textStyle: {
          color: COLOR_TEXT_PRIMARY,
          fontFamily: 'Inter, sans-serif',
          fontSize: 12,
        },
        formatter: (params) => {
          const first = Array.isArray(params) ? params[0] : params
          const idx = first?.dataIndex
          const block = typeof idx === 'number' ? items[idx] : null
          if (!block) {
            return ''
          }

          const isPriority =
            typeof block.blockOrder === 'number' &&
            block.blockOrder === priorityOrder
          const isSelected =
            typeof block.blockOrder === 'number' &&
            block.blockOrder === selectedOrder

          const badges = [getStatusLabel(block.status)]
          if (isPriority) badges.push('Priority (by Delay Rate)')
          if (isSelected) badges.push('Selected')

          return [
            `<div style="font-weight:600;color:${COLOR_TEXT_PRIMARY};">${escapeHtml(block.block)}</div>`,
            `<div style="margin-top:2px;font-size:11px;font-weight:600;color:${isPriority ? COLOR_PRIORITY : COLOR_TEXT_SECONDARY};">${escapeHtml(badges.join(' · '))}</div>`,
            `<div style="margin-top:6px;display:grid;gap:2px;font-variant-numeric:tabular-nums;">`,
            `<div>Active Metric: <strong>${escapeHtml(formatMetricValue(block, activeMetric))}</strong></div>`,
            `<div>Delay Rate: <strong>${escapeHtml(formatPercent(block.delayRate))}</strong></div>`,
            `<div>Delayed Flights: <strong>${escapeHtml(formatCount(block.delayedFlights))}</strong></div>`,
            `<div>Valid Arrivals: <strong>${escapeHtml(formatCount(block.validArrivals))}</strong></div>`,
            `<div>Total Flights: <strong>${escapeHtml(formatCount(block.totalFlights))}</strong></div>`,
            `<div>Delay Impact: <strong>${escapeHtml(formatMinutes(block.totalDelayMinutes))}</strong></div>`,
            `<div>Average Delay: <strong>${escapeHtml(formatAverageDelay(block.averageDelay))}</strong></div>`,
            `</div>`,
          ].join('')
        },
      },
      xAxis: {
        type: 'category',
        data: categories,
        axisLine: {
          lineStyle: {
            color: COLOR_GRID,
          },
        },
        axisTick: {
          show: false,
        },
        axisLabel: {
          color: COLOR_TEXT_PRIMARY,
          fontSize: 11,
          lineHeight: 15,
          interval: 0,
        },
      },
      yAxis: {
        ...yAxisConfig,
        splitLine: {
          lineStyle: {
            color: COLOR_GRID,
            type: 'dashed',
          },
        },
      },
      series: [
        {
          name:
            activeMetric === 'count'
              ? 'Delayed Flights'
              : activeMetric === 'impact'
                ? 'Delay Impact'
                : 'Delay Rate',
          type: 'bar',
          barMaxWidth: 48,
          data: seriesData,
        },
      ],
    }
  }, [items, activeMetric, priorityOrder, selectedOrder])

  const handleChartClick = useCallback((params) => {
    if (
      params?.componentType !== 'series' ||
      typeof params?.dataIndex !== 'number'
    ) {
      return
    }

    const block = items[params.dataIndex]
    if (block?.eligible === true && typeof block.blockOrder === 'number') {
      onSelectBlock?.(block.blockOrder)
    }
  }, [items, onSelectBlock])

  if (items.length === 0) {
    return null
  }

  const eligibleCount = items.filter(block => block.eligible === true).length
  const metricLabel =
    activeMetric === 'count'
      ? 'delayed flights count'
      : activeMetric === 'impact'
        ? 'total delay impact in minutes'
        : 'arrival delay rate percentage'

  const ariaLabel = `Vertical bar chart showing ${metricLabel} across four chronological departure time blocks. ${eligibleCount} of ${items.length} blocks are eligible.`

  return (
    <div
      role="img"
      aria-label={ariaLabel}
      className="w-full min-w-0"
    >
      <EChart
        option={option}
        onClick={handleChartClick}
        className="h-72 w-full min-w-0"
      />
    </div>
  )
}

