import SectionHeader from '../components/ui/SectionHeader.jsx'
import { formatMinutes, formatPercent } from '../utils/formatters.js'

export default function DecisionSupportSection({ insight, selectedRoute, selectedBlock }) {
  if (!insight) return null

  const isPriority = insight.status === 'priority'
  const recommendations = insight.recommendations

  return (
    <section className="analysis-panel investigation-panel" aria-labelledby="decision-support-heading">
      <SectionHeader
        id="decision-support-heading"
        title="Investigation notes"
        description={isPriority ? 'Both the route and departure block rank first by delay rate.' : 'Decision support for the active selection.'}
      />
      <div aria-live="polite">
        {selectedRoute && (
          <dl className="investigation-context">
            <div><dt>{insight.isPriorityRoute ? 'Priority route' : 'Selected route'}</dt><dd>{selectedRoute.route} · {formatPercent(selectedRoute.delayRate)}</dd></div>
            {selectedBlock && <div><dt>{insight.isPriorityBlock ? 'Priority block' : 'Selected block'}</dt><dd>{selectedBlock.block} · {formatPercent(selectedBlock.delayRate)}</dd></div>}
          </dl>
        )}
        {recommendations.length > 0 ? (
          <div className="investigation-action">
            <h3>Suggested investigation</h3>
            <ul>
              {insight.dominantCauses.map(cause => (
                <li key={cause.key}>
                  <strong>{cause.label}</strong> · {formatPercent(cause.contribution)} ({formatMinutes(cause.minutes)})
                  <p>{recommendations.find(item => item.key === cause.key)?.text}</p>
                </li>
              ))}
            </ul>
          </div>
        ) : <p className="panel-description">{insight.message}</p>}
        {insight.coverageNote && <p className="panel-note">{insight.coverageNote}</p>}
      </div>
      <p className="panel-note">Recorded categories guide investigation; they do not establish causality.</p>
    </section>
  )
}
