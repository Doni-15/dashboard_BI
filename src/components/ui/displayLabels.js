import { getCauseLabel } from '../../utils/causeLabels.js'
import { getBlockStatusLabel, TIME_METRIC_LABELS } from '../../utils/timeLabels.js'

const CAUSE_DISPLAY_LABELS = Object.freeze({
  CarrierDelay: {
    full: 'Operasional maskapai',
    multiline: 'Operasional maskapai',
  },
  WeatherDelay: {
    full: 'Cuaca',
    multiline: 'Cuaca',
  },
  NASDelay: {
    full: 'Sistem penerbangan nasional (NAS)',
    multiline: 'Sistem penerbangan\nnasional (NAS)',
  },
  SecurityDelay: {
    full: 'Keamanan',
    multiline: 'Keamanan',
  },
  LateAircraftDelay: {
    full: 'Keterlambatan pesawat sebelumnya',
    multiline: 'Keterlambatan\npesawat sebelumnya',
  },
})

export function getCauseDisplayLabel(cause, { multiline = false } = {}) {
  const key = cause?.key
  if (key && Object.hasOwn(CAUSE_DISPLAY_LABELS, key)) {
    return CAUSE_DISPLAY_LABELS[key][multiline ? 'multiline' : 'full']
  }
  return getCauseLabel(cause)
}

export const TIME_METRIC_DISPLAY_LABELS = Object.freeze({
  rate: 'Tingkat keterlambatan',
  count: 'Penerbangan terlambat',
  impact: 'Total menit',
})

export function getTimeMetricDisplayLabel(metric) {
  if (Object.hasOwn(TIME_METRIC_DISPLAY_LABELS, metric)) {
    return TIME_METRIC_DISPLAY_LABELS[metric]
  }
  return TIME_METRIC_LABELS[metric] ?? 'Metrik tidak dikenal'
}

const BLOCK_STATUS_DISPLAY = Object.freeze({
  no_schedule: { full: 'Tidak ada jadwal', short: 'Tanpa jadwal' },
  no_valid_arrival: { full: 'Tidak ada kedatangan valid', short: 'Tanpa data valid' },
  below_threshold: { full: 'Di bawah batas minimum', short: 'Di bawah batas' },
  eligible: { full: 'Memenuhi syarat', short: 'Memenuhi syarat' },
})

export function getBlockStatusDisplayLabel(status, { short = false } = {}) {
  if (Object.hasOwn(BLOCK_STATUS_DISPLAY, status)) {
    return BLOCK_STATUS_DISPLAY[status][short ? 'short' : 'full']
  }
  return getBlockStatusLabel(status, { short })
}
