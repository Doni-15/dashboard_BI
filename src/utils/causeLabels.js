const CAUSE_LABELS = {
  CarrierDelay: { full: 'Operasional maskapai', short: 'Maskapai' },
  WeatherDelay: { full: 'Cuaca', short: 'Cuaca' },
  NASDelay: { full: 'Sistem penerbangan nasional (NAS)', short: 'Sistem udara (NAS)' },
  SecurityDelay: { full: 'Keamanan', short: 'Keamanan' },
  LateAircraftDelay: { full: 'Pesawat dari penerbangan sebelumnya terlambat', short: 'Pesawat terlambat' },
}

export function getCauseLabel(cause, { short = false } = {}) {
  const labels = Object.hasOwn(CAUSE_LABELS, cause.key) ? CAUSE_LABELS[cause.key] : null
  return labels?.[short ? 'short' : 'full'] ?? cause.label
}
