export const DIMENSIONS = Object.freeze([
  'FlightDate',
  'Reporting_Airline',
  'Route',
  'DepartureTimeBlockOrder',
  'DepartureTimeBlock',
])

export const COUNT_MEASURES = Object.freeze([
  'FlightCount',
  'IsValidArrival',
  'IsDelayed',
  'IsCauseEligible',
])

export const IMPACT_MEASURES = Object.freeze([
  'DelayImpactMinutes',
  'CauseEligibleImpactMinutes',
])

export const CAUSE_MEASURES = Object.freeze([
  'CarrierDelay',
  'WeatherDelay',
  'NASDelay',
  'SecurityDelay',
  'LateAircraftDelay',
])

export const MEASURES = Object.freeze([
  ...COUNT_MEASURES,
  ...IMPACT_MEASURES,
  ...CAUSE_MEASURES,
])

// Daily data schema
export const REQUIRED_COLUMNS = Object.freeze([
  ...DIMENSIONS,
  ...MEASURES,
])

// Monthly data schema
export const MONTHLY_DIMENSIONS = Object.freeze(
  DIMENSIONS.filter((field) => field !== 'FlightDate'),
)

export const MONTHLY_COLUMNS = Object.freeze([
  ...MONTHLY_DIMENSIONS,
  ...MEASURES,
])
