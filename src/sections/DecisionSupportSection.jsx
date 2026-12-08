import SectionHeader from '../components/ui/SectionHeader.jsx'
import { getCauseLabel } from '../utils/causeLabels.js'
import { formatMinutes, formatPercent } from '../utils/formatters.js'

export default function DecisionSupportSection({ insight, selectedRoute, selectedBlock }) {
  if (!insight) return null

  const isPriority = insight.status === 'priority'
  const recommendations = insight.recommendations

  return (
    <section className="analysis-panel investigation-panel" aria-labelledby="decision-support-heading">
      <SectionHeader
        id="decision-support-heading"
        title="Saran pemeriksaan"
        description={isPriority ? 'Rute dan rentang waktu ini sama-sama berada di peringkat pertama berdasarkan persentase keterlambatan.' : 'Ringkasan untuk rute dan waktu keberangkatan yang dipilih.'}
      />
      <div aria-live="polite">
        {selectedRoute && (
          <dl className="investigation-context">
            <div><dt>{insight.isPriorityRoute ? 'Rute prioritas' : 'Rute pilihan'}</dt><dd>{selectedRoute.route} · {formatPercent(selectedRoute.delayRate)}</dd></div>
            {selectedBlock && <div><dt>{insight.isPriorityBlock ? 'Waktu prioritas' : 'Waktu pilihan'}</dt><dd>{selectedBlock.block} · {formatPercent(selectedBlock.delayRate)}</dd></div>}
          </dl>
        )}
        {recommendations.length > 0 ? (
          <div className="investigation-action">
            <h3>Yang bisa diperiksa</h3>
            <ul>
              {insight.dominantCauses.map(cause => (
                <li key={cause.key}>
                  <strong>{getCauseLabel(cause)}</strong> · {formatPercent(cause.contribution)} ({formatMinutes(cause.minutes)})
                  <p>{recommendations.find(item => item.key === cause.key)?.text}</p>
                </li>
              ))}
            </ul>
          </div>
        ) : <p className="panel-description">{insight.message}</p>}
        {insight.coverageNote && <p className="panel-note">{insight.coverageNote}</p>}
      </div>
      <p className="panel-note">Penyebab yang tercatat bisa jadi petunjuk awal, tetapi tidak membuktikan penyebab utama.</p>
    </section>
  )
}
