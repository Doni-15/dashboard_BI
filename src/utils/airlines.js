const AIRLINE_NAMES = Object.freeze({
  AA: 'American Airlines',
  AS: 'Alaska Airlines',
  B6: 'JetBlue Airways',
  DL: 'Delta Air Lines',
  F9: 'Frontier Airlines',
  G4: 'Allegiant Air',
  HA: 'Hawaiian Airlines',
  MQ: 'Envoy Air',
  NK: 'Spirit Airlines',
  OH: 'PSA Airlines',
  OO: 'SkyWest Airlines',
  UA: 'United Airlines',
  WN: 'Southwest Airlines',
  YX: 'Republic Airlines',
})

export function getAirlineName(code) {
  if (code === 'ALL') {
    return 'Semua maskapai'
  }

  return Object.hasOwn(AIRLINE_NAMES, code)
    ? AIRLINE_NAMES[code]
    : code
}

export function getAirlineLabel(code) {
  if (code === 'ALL') {
    return getAirlineName(code)
  }

  const name = getAirlineName(code)

  return name === code
    ? code
    : `${code} — ${name}`
}

export function createAirlineOptions(codes) {
  const uniqueCodes = Array.from(
    new Set(codes),
  ).filter(code => code !== 'ALL').sort()

  return [
    {
      value: 'ALL',
      label: getAirlineName('ALL'),
    },

    ...uniqueCodes.map(code => ({
      value: code,
      label: getAirlineLabel(code),
    })),
  ]
}
