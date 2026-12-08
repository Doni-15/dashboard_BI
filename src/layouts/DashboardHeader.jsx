import { Plane, RotateCcw } from 'lucide-react'

import AirlineFilter from '../components/filters/AirlineFilter.jsx'
import { getAirlineName } from '../utils/airlines.js'
import { formatPeriod } from '../utils/formatters.js'

export default function DashboardHeader({ period, airline, airlines, onAirlineChange, onReset }) {
  const isOverview = airline === 'ALL'

  return (
    <header>
      <div className="masthead">
        <div className="dashboard-wrap masthead-inner">
          <div className="brand"><Plane size={19} aria-hidden="true" /> NEXFORA</div>
          <p><span>Penerbangan domestik AS</span><time dateTime={period}>{formatPeriod(period)}</time></p>
        </div>
      </div>
      <div className="dashboard-wrap dashboard-heading" data-enter="">
        <div>
          <p className="view-label">{isOverview ? 'Ringkasan semua maskapai' : `Analisis maskapai / ${airline}`}</p>
          <h1>{isOverview ? 'Keterlambatan penerbangan' : getAirlineName(airline)}</h1>
          <p className="view-description">
            {isOverview
              ? 'Lihat berapa banyak penerbangan yang tiba terlambat dan penyebab yang tercatat.'
              : 'Bandingkan rute dan jadwal keberangkatan, lalu lihat penyebab keterlambatan yang tercatat.'}
          </p>
        </div>
        <div className="scope-controls">
          <AirlineFilter airlines={airlines} value={airline} onChange={onAirlineChange} />
          {onReset && (
            <button type="button" className="control-button reset-button" onClick={onReset} aria-label="Atur ulang filter" title="Atur ulang filter">
              <RotateCcw size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
