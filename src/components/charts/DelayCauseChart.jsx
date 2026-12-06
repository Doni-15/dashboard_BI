/**
 * NEXFORA — DelayCauseChart
 *
 * STATUS:
 * TODO — Pending implementation.
 *
 * PURPOSE:
 * Menyajikan visualisasi horizontal bar chart untuk kontribusi persentase
 * lima kategori penyebab keterlambatan BTS yang tercatat, dapat digunakan ulang
 * baik pada gambaran umum industri (`IndustryOverview.jsx`) maupun analisis
 * penyebab blok waktu terpilih AQ-03 (`CauseAnalysisSection.jsx`).
 *
 * RESPONSIBILITY:
 * - Membangun konfigurasi option Apache ECharts (horizontal bar chart) dari
 *   props `causes` dan `dominantCauses`, lalu merendernya melalui `EChart`.
 * - Menampilkan lima kategori penyebab keterlambatan dalam urutan persis dari
 *   Analytics Engine (menit menurun, tie-break mengikuti urutan kategori baku).
 * - Menandai seluruh kategori yang tercantum pada `dominantCauses` (termasuk
 *   ketika terjadi seri dua atau lebih kategori dominan).
 * - Menampilkan kontribusi persentase dan menit tercatat pada label/tooltip
 *   menggunakan formatter bersama.
 * - Tetap agnostik terhadap cakupan (tidak perlu mengetahui maskapai, rute,
 *   blok waktu, maupun mode ALL vs Selected Airline).
 *
 * CONSUMERS:
 * - `src/sections/IndustryOverview.jsx` (menggunakan `overallCauseAnalysis`)
 * - `src/sections/CauseAnalysisSection.jsx` (menggunakan `dashboard.causeAnalysis`)
 *   (Akan ditempatkan di atas tabel aksesibel pada kedua section; jangan
 *   mengubah file section dari branch komponen ini.)
 *
 * PROPS CONTRACT:
 * - `causes` (`CauseItem[]`):
 *   Array berisi lima kategori penyebab dari `analyzeCauses()`. Bentuk aktual
 *   tiap item pada `src/analytics/causes.js`:
 *   - `key` (`'CarrierDelay' | 'WeatherDelay' | 'NASDelay' | 'SecurityDelay' | 'LateAircraftDelay'`).
 *   - `label` (`string`): `'Carrier Delay'`, `'Weather Delay'`, `'NAS Delay'`,
 *     `'Security Delay'`, `'Late Aircraft Delay'`.
 *   - `order` (`0 | 1 | 2 | 3 | 4`): urutan baku kategori.
 *   - `minutes` (`number | null`): total menit penyebab pada record eligible.
 *   - `contribution` (`number | null`): persentase skala 0–100 terhadap
 *     `totalCauseMinutes`.
 * - `dominantCauses` (`CauseItem[]`):
 *   Array berisi seluruh kategori dengan menit maksimum positif yang sama
 *   (bisa berisi 1 item, beberapa item saat seri, atau array kosong `[]`).
 *
 * IMPLEMENTATION REQUIREMENTS:
 * - Gunakan React dengan JavaScript/JSX dan default export `DelayCauseChart`.
 * - Render grafik melalui `./EChart.jsx`; jangan menginisialisasi ECharts
 *   secara langsung di file ini.
 * - Gunakan horizontal bar chart dengan sumbu Y kategori penyebab (`inverse: true`
 *   agar kategori kontribusi terbesar tampil di baris paling atas) dan sumbu X
 *   numerik `min: 0`, `max: 100` (persen).
 * - Pertahankan urutan persis array `causes` dari Analytics Engine; jangan
 *   melakukan sorting ulang.
 * - Identifikasi kategori dominan dengan mencocokkan `cause.key` terhadap `Set`
 *   key dari `dominantCauses` (hanya bila `cause.contribution !== null` dan
 *   `cause.minutes !== null && cause.minutes > 0`).
 * - Masukkan nilai numerik mentah `cause.contribution` (atau `null` bila tidak
 *   tersedia) pada series ECharts; jangan mengirim string hasil formatting.
 * - Tampilkan label persentase dan/atau menit di sisi batang menggunakan
 *   `formatPercent` dan `formatMinutes` dari `src/utils/formatters.js`.
 * - Tooltip wajib memuat: nama kategori (`cause.label`), penanda `Dominant` /
 *   `Tied Dominant` bila berlaku, kontribusi persen (`formatPercent(cause.contribution)`),
 *   dan menit tercatat (`formatMinutes(cause.minutes)`).
 *
 * DATA RULES:
 * - `contribution` sudah berada pada skala 0–100 (jangan dikalikan 100 lagi).
 * - Jangan menghitung ulang kontribusi, jangan menormalisasi ulang total
 *   menjadi 100%, dan jangan menentukan kategori dominan secara mandiri dari
 *   angka yang sudah dibulatkan.
 * - Kontribusi `0` (`0.00%`, `0 min`, contohnya `Security Delay` pada AA
 *   `EGE → DFW` blok `12:00–17:59`) adalah nilai numerik valid yang tetap
 *   wajib ditampilkan.
 * - Kontribusi `null` berarti data tidak tersedia (`N/A`); jangan diganti
 *   menjadi `0` dan jangan diberi warna dominan.
 * - Informasi cause coverage, total menit penyebab eligible, partial coverage
 *   note, dan disclaimer non-kausalitas dikelola oleh section consumer.
 *
 * INTERACTION:
 * - Grafik bersifat read-only (hanya hover/focus tooltip untuk inspeksi detail);
 *   tidak memicu perubahan filter atau pemilihan ulang.
 * - Jangan menghasilkan atau menampilkan rekomendasi operasional di dalam chart.
 *
 * VISUAL REQUIREMENTS:
 * - Mengikuti `docs/desktop-airline.png` dan token warna NEXFORA:
 *   - Kategori dominan (tunggal maupun seri): Amber `#AD650E`.
 *   - Kategori non-dominan dengan data valid: Teal `#087F83`.
 *   - Kategori dengan `contribution === 0`: tampilkan label `0.00%` dan `0 min`
 *     dengan track latar tipis `#F3F6F9` / `#DDE5ED` agar tetap terbaca jelas.
 *   - Teks `#152B43`, teks sekunder `#50657B`, grid/border `#DDE5ED`.
 * - Sumbu X 0%–100% dimulai dari nol agar perbandingan proporsi jujur.
 * - Font `Inter`, bersih, padat informasi, tanpa efek 3D/gradient dekoratif.
 *
 * ACCESSIBILITY:
 * - Sediakan `aria-label` deskriptif pada kontainer grafik yang mencantumkan
 *   kategori dominan apabila tersedia.
 * - Bedakan kategori dominan tidak hanya lewat warna (misalnya penanda teks
 *   `Dominant` / `Tied Dominant` pada label atau tooltip).
 * - Melengkapi (bukan menggantikan) tabel data 5 kategori aksesibel yang sudah
 *   tersedia pada `IndustryOverview.jsx` dan `CauseAnalysisSection.jsx`.
 *
 * EDGE CASES:
 * - `causes` kosong, `null`, atau `undefined`: tangani aman tanpa crash.
 * - Seluruh `cause.contribution === null` atau `dominantCauses` kosong `[]`:
 *   jangan menandai satu pun batang sebagai dominan dan jangan menggambar
 *   batang 0% palsu.
 * - Seri kategori dominan (mis. `CarrierDelay` 50% dan `LateAircraftDelay` 50%):
 *   keduanya wajib mendapat warna dan penanda `Tied Dominant`.
 * - Nilai sangat kecil namun positif (mis. `Security Delay` 0.15% pada mode ALL):
 *   label persentase dan menit tetap terbaca rapi tanpa terpotong.
 *
 * ALLOWED DEPENDENCIES:
 * - `react` (`useMemo`).
 * - `./EChart.jsx`.
 * - `../../utils/formatters.js` (`formatPercent`, `formatMinutes`).
 * - Tidak diperbolehkan menambah dependency baru.
 *
 * NON-GOALS:
 * - Tidak menampilkan header panel, ringkasan coverage, catatan partial
 *   coverage, empty state teks, maupun rekomendasi operasional.
 * - Tidak menghitung penyebut baru dari total delay impact atau jumlah
 *   penerbangan.
 * - Tidak memanggil `analyzeCauses()` atau hooks aplikasi.
 * - Tidak mengubah `src/sections/IndustryOverview.jsx` maupun
 *   `src/sections/CauseAnalysisSection.jsx` dalam paket kerja ini.
 *
 * INTEGRATION EXAMPLE:
 * // Sesuai TODO(integrasi) pada CauseAnalysisSection.jsx dan IndustryOverview.jsx:
 * // import DelayCauseChart from '../components/charts/DelayCauseChart.jsx'
 * //
 * // <DelayCauseChart
 * //   causes={causeAnalysis.causes}
 * //   dominantCauses={causeAnalysis.dominantCauses}
 * // />
 * //
 * // // Pada IndustryOverview.jsx:
 * // <DelayCauseChart
 * //   causes={overallCauseAnalysis.causes}
 * //   dominantCauses={overallCauseAnalysis.dominantCauses}
 * // />
 *
 * ACCEPTANCE CRITERIA:
 * - Pada skenario AA baseline (`EGE → DFW`, `12:00–17:59`), `Late Aircraft Delay`
 *   tampil pertama dengan `51.89%` (`849 min`) dan berstatus dominan, sedangkan
 *   `Security Delay` tetap tampil dengan `0.00%` (`0 min`).
 * - Pada skenario mode ALL (`overallCauseAnalysis`), kelima kategori tampil
 *   akurat dengan `Carrier Delay` 36.16% (`2,510,886 min`) di posisi teratas.
 * - Pada skenario seri (mis. Carrier & Late Aircraft sama-sama maksimum),
 *   seluruh kategori seri ditandai dominan.
 * - `causes` kosong atau bernilai `null` tidak menimbulkan error atau warna
 *   dominan yang keliru.
 *
 * DEFINITION OF DONE:
 * - Default export `DelayCauseChart` tersedia pada
 *   `src/components/charts/DelayCauseChart.jsx` sesuai kontrak props.
 * - Menggunakan `./EChart.jsx` dan `src/utils/formatters.js`.
 * - Terverifikasi pada mode ALL, AA baseline, AA blok pagi, seri dominan,
 *   serta input kosong/null.
 * - `npm run lint`, `npm test`, dan `npm run build` lulus tanpa error/warning.
 * - Tidak ada perubahan pada `src/sections/` atau modul fondasi.
 */

import { useMemo } from 'react'

import EChart from './EChart.jsx'
import {
  formatMinutes,
  formatPercent,
} from '../../utils/formatters.js'

const COLOR_DOMINANT = '#AD650E'
const COLOR_STANDARD = '#087F83'
const COLOR_TEXT_PRIMARY = '#152B43'
const COLOR_TEXT_SECONDARY = '#50657B'
const COLOR_GRID = '#DDE5ED'
const COLOR_TRACK = '#F3F6F9'

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export default function DelayCauseChart({
  causes,
  dominantCauses,
}) {
  const items = useMemo(
    () => (Array.isArray(causes) ? causes : []),
    [causes],
  )

  const dominantKeys = useMemo(() => {
    if (!Array.isArray(dominantCauses)) {
      return new Set()
    }
    return new Set(dominantCauses.map(c => c?.key).filter(Boolean))
  }, [dominantCauses])

  const option = useMemo(() => {
    if (items.length === 0) {
      return null
    }

    const isTied = dominantKeys.size > 1
    const categories = items.map(cause => cause.label)

    const seriesData = items.map(cause => {
      const hasValidContribution =
        typeof cause.contribution === 'number' &&
        Number.isFinite(cause.contribution)

      const hasPositiveMinutes =
        typeof cause.minutes === 'number' &&
        Number.isFinite(cause.minutes) &&
        cause.minutes > 0

      const isDominant =
        dominantKeys.has(cause.key) &&
        hasValidContribution &&
        hasPositiveMinutes

      const dominantTag = isDominant
        ? (isTied ? ' · Tied Dominant' : ' · Dominant')
        : ''

      const labelText = hasValidContribution
        ? `${formatPercent(cause.contribution)} (${formatMinutes(cause.minutes)})${dominantTag}`
        : 'N/A'

      return {
        value: hasValidContribution ? cause.contribution : null,
        itemStyle: {
          color: isDominant ? COLOR_DOMINANT : COLOR_STANDARD,
          borderRadius: [0, 4, 4, 0],
        },
        label: {
          show: true,
          position: 'right',
          formatter: () => labelText,
          color: isDominant ? COLOR_TEXT_PRIMARY : COLOR_TEXT_SECONDARY,
          fontWeight: isDominant ? 600 : 500,
          fontSize: 11,
          fontFamily: 'Inter, sans-serif',
        },
      }
    })

    return {
      textStyle: {
        fontFamily: 'Inter, sans-serif',
      },
      grid: {
        top: 12,
        right: 184,
        bottom: 24,
        left: 12,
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
          const cause = typeof idx === 'number' ? items[idx] : null
          if (!cause) {
            return ''
          }

          const hasValid =
            typeof cause.contribution === 'number' &&
            typeof cause.minutes === 'number'
          const isDominant =
            dominantKeys.has(cause.key) &&
            hasValid &&
            cause.minutes > 0

          const badgeText = isDominant
            ? (isTied ? 'Tied Dominant' : 'Dominant')
            : ''

          const statusLine = badgeText
            ? `<div style="margin-top:2px;font-size:11px;font-weight:600;color:${COLOR_DOMINANT};">${badgeText}</div>`
            : ''

          return [
            `<div style="font-weight:600;color:${COLOR_TEXT_PRIMARY};">${escapeHtml(cause.label)}</div>`,
            statusLine,
            `<div style="margin-top:6px;display:grid;gap:2px;font-variant-numeric:tabular-nums;">`,
            `<div>Contribution: <strong>${escapeHtml(formatPercent(cause.contribution))}</strong></div>`,
            `<div>Recorded Minutes: <strong>${escapeHtml(formatMinutes(cause.minutes))}</strong></div>`,
            `</div>`,
          ].join('')
        },
      },
      xAxis: {
        type: 'value',
        min: 0,
        max: 100,
        splitLine: {
          lineStyle: {
            color: COLOR_GRID,
            type: 'dashed',
          },
        },
        axisLabel: {
          formatter: '{value}%',
          color: COLOR_TEXT_SECONDARY,
          fontSize: 11,
        },
      },
      yAxis: {
        type: 'category',
        inverse: true,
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
          fontSize: 12,
          fontWeight: 500,
        },
      },
      series: [
        {
          name: 'Cause Contribution',
          type: 'bar',
          barMaxWidth: 22,
          showBackground: true,
          backgroundStyle: {
            color: COLOR_TRACK,
            borderColor: COLOR_GRID,
            borderWidth: 1,
            borderRadius: [0, 4, 4, 0],
          },
          data: seriesData,
        },
      ],
    }
  }, [items, dominantKeys])

  if (items.length === 0) {
    return null
  }

  const dominantNames = items
    .filter(c => dominantKeys.has(c.key) && typeof c.minutes === 'number' && c.minutes > 0)
    .map(c => c.label)

  const ariaLabel = dominantNames.length > 0
    ? `Horizontal bar chart of recorded delay cause contributions across ${items.length} categories. Dominant cause: ${dominantNames.join(', ')}.`
    : `Horizontal bar chart of recorded delay cause contributions across ${items.length} categories.`

  return (
    <div
      role="img"
      aria-label={ariaLabel}
      className="w-full min-w-0"
    >
      <EChart
        option={option}
        className="h-64 w-full min-w-0"
      />
    </div>
  )
}

