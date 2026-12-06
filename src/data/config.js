function validatePositiveInteger(value, field) {
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new Error(
      `Invalid configuration: ${field} must be a positive integer`,
    )
  }

  return value
}

export function createConfig(metadata) {
  if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata)) {
    throw new Error('Invalid metadata')
  }

  return Object.freeze({
    minRoute: validatePositiveInteger(
      metadata.min_route,
      'min_route',
    ),

    minTime: validatePositiveInteger(
      metadata.min_time,
      'min_time',
    ),

    topN: validatePositiveInteger(
      metadata.top,
      'top',
    ),
  })
}
