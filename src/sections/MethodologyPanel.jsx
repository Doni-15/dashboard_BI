import { useId, useRef } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
import { formatCount, formatPeriod } from '../utils/formatters.js'

const COLAB_URL = 'https://colab.research.google.com/drive/1Q15hUmOPRo4RHe7WWN5BXo-sC8_kPtfs'
const BTS_URL = 'https://www.transtats.bts.gov/'

export default function MethodologyPanel({ metadata, manifest, config }) {
  const dialog = useRef(null)
  const titleId = useId()
  const period = formatPeriod(metadata.period)
  const archive = /^https?:\/\//i.test(metadata.source_used ?? '') ? metadata.source_used : null

  return (
    <div className="source-strip">
      <p><strong>Data source</strong> · U.S. Bureau of Transportation Statistics · {period}</p>
      <button type="button" className="control-button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        View methodology <ArrowUpRight size={16} aria-hidden="true" />
      </button>
      <dialog className="methodology-dialog" ref={dialog} aria-labelledby={titleId}>
        <div className="methodology-body">
          <header>
            <h2 id={titleId}>Data and methodology</h2>
            <form method="dialog">
              <button type="submit" className="control-button icon-button" aria-label="Close methodology"><X size={20} aria-hidden="true" /></button>
            </form>
          </header>
          <section>
            <h3>Dataset scope</h3>
            <p>Reporting Carrier On-Time Performance, {period}. A flight is assigned to its DOT reporting carrier, not its marketing carrier. Routes are directional and departure windows use the scheduled local time at the origin airport.</p>
            <p>The dashboard uses {formatCount(manifest.runtimeRows)} monthly aggregate rows, derived from {formatCount(manifest.sourceRows)} daily export rows. Grain: {manifest.grain.join(' × ')}.</p>
            <ul className="source-links">
              <li><a href={BTS_URL}>BTS TranStats</a></li>
              {archive && <li><a href={archive}>Source archive</a></li>}
              <li><a href={COLAB_URL}>Colab notebook</a></li>
            </ul>
          </section>
          <section>
            <h3>Arrival delay measures</h3>
            <p>A valid arrival is neither cancelled nor diverted and has a valid arrival delay observation. The dashboard groups all records without a valid arrival because the aggregate does not retain individual status counts.</p>
            <p>A delayed flight arrives at least 15 minutes late. Delay rate divides delayed flights by valid arrivals. Delay impact adds the full delay duration for delayed flights; average delay divides impact by delayed flights.</p>
          </section>
          <section>
            <h3>Route and block eligibility</h3>
            <p>Up to {formatCount(config.topN)} routes are ranked, each with at least {formatCount(config.minRoute)} valid arrivals. Each departure block needs {formatCount(config.minTime)} valid arrivals to qualify for selection.</p>
            <p>Priority uses unrounded delay rate, then higher valid-arrival volume, then route name or chronological block order. Changing the chart metric does not change priority. These thresholds are project policies, not statistical guarantees.</p>
          </section>
          <section>
            <h3>Cause contributions</h3>
            <p>Contribution is category minutes divided by all eligible cause minutes. Coverage is eligible delayed flights divided by all delayed flights in scope. An observed zero is different from N/A, which indicates unavailable data or an undefined rate.</p>
            <p>This is a historical snapshot, not a forecast. Recorded categories do not establish causality or guarantee that a schedule change will reduce delays.</p>
          </section>
        </div>
      </dialog>
    </div>
  )
}
