const INVESTIGATION_GUIDANCE = Object.freeze({
  CarrierDelay:
    'Periksa proses operasional yang berada dalam kendali maskapai.',

  WeatherDelay:
    'Periksa cara maskapai menangani gangguan cuaca dan rencana cadangannya.',

  NASDelay:
    'Periksa pembatasan lalu lintas udara dan catatan kepadatan bandara.',

  SecurityDelay:
    'Periksa catatan gangguan operasional terkait keamanan.',

  LateAircraftDelay:
    'Periksa urutan perjalanan pesawat, keterlambatan penerbangan sebelumnya, dan waktu persiapan pesawat sebelum berangkat lagi.',
})

function createInsight(status, message, details = {}) {
  return {
    status,
    message,
    isPriorityRoute: false,
    isPriorityBlock: false,
    dominantCauses: [],
    recommendations: [],
    coverageNote: null,
    ...details,
  }
}

export function buildInsight({
  airline,
  routeAnalysis,
  timeAnalysis,
  causeAnalysis,
  selectedRoute,
  selectedBlockOrder,
}) {
  // Industry overview
  if (airline === 'ALL') {
    return createInsight(
      'overview',
      'Pilih satu maskapai untuk melihat rute, waktu keberangkatan, dan penyebab keterlambatan.',
    )
  }

  // AQ-01 availability
  if (!routeAnalysis?.ranking.length) {
    return createInsight(
      'no_eligible_route',
      'Tidak ada rute yang mencapai jumlah minimum kedatangan valid.',
    )
  }

  const route = routeAnalysis.ranking.find(
    item => item.route === selectedRoute,
  )

  if (!route) {
    return createInsight(
      'no_selected_route',
      'Pilih rute yang memenuhi syarat untuk melanjutkan.',
    )
  }

  const isPriorityRoute =
    route.route === routeAnalysis.priorityRoute?.route

  // AQ-02 availability
  if (!timeAnalysis?.eligibleCount) {
    return createInsight(
      'no_eligible_block',
      'Pada rute ini, tidak ada rentang waktu yang mencapai jumlah minimum kedatangan valid.',
      { isPriorityRoute },
    )
  }

  const block = timeAnalysis.blocks.find(
    item =>
      item.blockOrder === selectedBlockOrder &&
      item.eligible,
  )

  if (!block) {
    return createInsight(
      'no_selected_block',
      'Pilih rentang waktu keberangkatan yang memenuhi syarat.',
      { isPriorityRoute },
    )
  }

  const isPriorityBlock =
    block.blockOrder ===
    timeAnalysis.priorityBlock?.blockOrder

  const selection = {
    isPriorityRoute,
    isPriorityBlock,
  }

  if (block.delayedFlights === 0) {
    return createInsight(
      'no_delays',
      'Tidak ada kedatangan terlambat yang tercatat pada rentang waktu ini.',
      selection,
    )
  }

  // AQ-03 availability
  if (!causeAnalysis?.hasCauseData) {
    return createInsight(
      'no_cause_data',
      'Catatan penyebab keterlambatan tidak tersedia untuk rentang waktu ini.',
      selection,
    )
  }

  const dominantCauses =
    causeAnalysis.dominantCauses

  const recommendations = dominantCauses.map(
    cause => ({
      key: cause.key,
      text: INVESTIGATION_GUIDANCE[cause.key],
    }),
  )

  const isPriority =
    isPriorityRoute && isPriorityBlock

  const scope = isPriority
    ? 'Rute dan rentang waktu prioritas'
    : 'Rute dan rentang waktu yang dipilih'

  const coverageNote =
    causeAnalysis.causeCoverage < 100
      ? 'Kontribusi penyebab hanya mencakup penerbangan yang punya catatan penyebab valid.'
      : null

  return createInsight(
    isPriority ? 'priority' : 'selected',
    `${scope} bisa diperiksa lebih lanjut dengan melihat kontribusi tiap penyebab yang tercatat.`,
    {
      ...selection,
      dominantCauses,
      recommendations,
      coverageNote,
    },
  )
}
