export const TIME_METRIC_LABELS = {
  rate: 'Persentase terlambat',
  count: 'Jumlah terlambat',
  impact: 'Total menit',
}

const BLOCK_STATUS = {
  no_schedule: { full: 'Tidak ada jadwal', short: 'Tanpa jadwal' },
  no_valid_arrival: { full: 'Tidak ada kedatangan valid', short: 'Tanpa data valid' },
  below_threshold: { full: 'Jumlah kedatangan valid di bawah batas minimum', short: 'Di bawah batas' },
  eligible: { full: 'Memenuhi syarat', short: 'Bisa dipilih' },
}

export function getBlockStatusLabel(status, { short = false } = {}) {
  return Object.hasOwn(BLOCK_STATUS, status)
    ? BLOCK_STATUS[status][short ? 'short' : 'full']
    : 'Tidak tersedia'
}
