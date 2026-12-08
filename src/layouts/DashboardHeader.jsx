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
          <p><span>U.S. domestic flights</span><time dateTime={period}>{formatPeriod(period)}</time></p>
        </div>
      </div>
      <div className="dashboard-wrap dashboard-heading" data-enter="">
        <div>
          <p className="view-label">{isOverview ? 'Industry overview' : `Airline analysis / ${airline}`}</p>
          <h1>{isOverview ? 'Flight delay intelligence' : getAirlineName(airline)}</h1>
          <p className="view-description">
            {isOverview
              ? 'Compare arrival outcomes and recorded delay causes across reporting airlines.'
              : 'Explore the routes, scheduled departure times, and recorded causes behind arrival delays.'}
          </p>
        </div>
        <div className="scope-controls">
          <AirlineFilter airlines={airlines} value={airline} onChange={onAirlineChange} />
          {onReset && (
            <button type="button" className="control-button reset-button" onClick={onReset} aria-label="Reset filters" title="Reset filters">
              <RotateCcw size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
