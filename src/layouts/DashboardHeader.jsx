import { Plane, RotateCcw } from 'lucide-react'

import AirlineFilter from '../components/filters/AirlineFilter.jsx'
import { getAirlineName } from '../utils/airlines.js'
import { formatCount, formatPeriod } from '../utils/formatters.js'

export default function DashboardHeader({ period, airline, airlines, onAirlineChange, onReset }) {
  const isOverview = airline === 'ALL'
  const formattedPeriod = formatPeriod(period)
  const airlineCount = Array.isArray(airlines) ? airlines.length : 0

  return (
    <header>
      <div className="masthead">
        <div className="dashboard-wrap masthead-inner">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">
              <Plane size={17} />
            </span>
            <div className="brand-text">
              <span className="brand-name">NEXFORA</span>
              <span className="brand-subtitle">Flight Delay Intelligence</span>
            </div>
          </div>
          <p className="masthead-meta">
            <span>Penerbangan domestik AS</span>
            <time dateTime={period}>{formattedPeriod}</time>
          </p>
        </div>
      </div>

      <div className="dashboard-wrap dashboard-heading" data-enter="">
        <div className="heading-identity">
          <p className="view-label">{isOverview ? 'Ringkasan industri' : 'Analisis maskapai'}</p>
          <h1>
            {isOverview ? (
              'Keterlambatan penerbangan'
            ) : (
              <>
                <span>{getAirlineName(airline)}</span>
                <span className="airline-code">{airline}</span>
              </>
            )}
          </h1>
          <p className="view-description">
            {isOverview
              ? `Performa keterlambatan kedatangan · ${formatCount(airlineCount)} maskapai pelapor · ${formattedPeriod}`
              : `Performa keterlambatan kedatangan · ${formattedPeriod}`}
          </p>
        </div>

        <div className="scope-controls">
          <AirlineFilter airlines={airlines} value={airline} onChange={onAirlineChange} />
          {onReset && (
            <button
              type="button"
              className="control-button reset-button"
              onClick={onReset}
              aria-label="Atur ulang filter ke semua maskapai"
              title="Atur ulang filter"
            >
              <RotateCcw size={15} aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
