import EmptyState from '../components/ui/EmptyState.jsx'
import SectionHeader from '../components/ui/SectionHeader.jsx'
import { getCauseDisplayLabel } from '../components/ui/displayLabels.js'
import { formatMinutes, formatPercent } from '../utils/formatters.js'

function getSectionHeading(status) {
  if (status === 'priority') return 'Prioritas investigasi'
  if (status === 'selected') return 'Panduan investigasi terpilih'
  return 'Status evaluasi operasional'
}

function getSectionDescription(status) {
  if (status === 'priority') {
    return 'Rute dan blok waktu aktif sama-sama merupakan prioritas tertinggi menurut tingkat keterlambatan.'
  }
  if (status === 'selected') {
    return 'Ringkasan temuan berdasarkan kombinasi rute dan blok waktu yang dipilih secara manual.'
  }
  return 'Ringkasan ketersediaan evaluasi berdasarkan konteks aktif.'
}

export default function DecisionSupportSection({ insight, selectedRoute, selectedBlock, causeAnalysis }) {
  if (!insight) return null

  const isPriority = insight.status === 'priority'
  const dominantCauses = insight.dominantCauses ?? []
  const recommendations = insight.recommendations ?? []
  const isTied = dominantCauses.length > 1
  const totalCauseMinutes =
    causeAnalysis?.hasCauseData && Number.isFinite(causeAnalysis.totalCauseMinutes)
      ? causeAnalysis.totalCauseMinutes
      : null

  return (
    <section className="analysis-panel decision-panel" aria-labelledby="decision-support-heading">
      <SectionHeader
        id="decision-support-heading"
        code="Decision Support"
        title={getSectionHeading(insight.status)}
        description={getSectionDescription(insight.status)}
      />

      <div className="decision-panel" aria-live="polite">
        {selectedRoute && (
          <dl className="investigation-context">
            <div>
              <dt>{insight.isPriorityRoute ? 'Rute prioritas' : 'Rute dipilih'}</dt>
              <dd>
                <span>{selectedRoute.route}</span>
                <span className="context-rate" data-priority={insight.isPriorityRoute || undefined}>
                  {formatPercent(selectedRoute.delayRate)}
                </span>
              </dd>
            </div>
            {selectedBlock && (
              <div>
                <dt>{insight.isPriorityBlock ? 'Blok prioritas' : 'Blok dipilih'}</dt>
                <dd>
                  <span>{selectedBlock.block}</span>
                  <span className="context-rate" data-priority={insight.isPriorityBlock || undefined}>
                    {formatPercent(selectedBlock.delayRate)}
                  </span>
                </dd>
              </div>
            )}
          </dl>
        )}

        {dominantCauses.length > 0 && recommendations.length > 0 ? (
          <>
            <div className="decision-finding">
              <p className="decision-eyebrow">
                {isTied ? `Temuan dominan seri (${dominantCauses.length} kategori)` : 'Temuan dominan'}
              </p>
              <ul className="finding-list">
                {dominantCauses.map(cause => (
                  <li key={cause.key} className="finding-item">
                    <div className="finding-stat">
                      <span className="finding-percent">{formatPercent(cause.contribution)}</span>
                      <span className="finding-name">{getCauseDisplayLabel(cause)}</span>
                    </div>
                    <p className="finding-minutes">
                      {totalCauseMinutes !== null
                        ? `${formatMinutes(cause.minutes)} dari ${formatMinutes(totalCauseMinutes)} keterlambatan tercatat.`
                        : `${formatMinutes(cause.minutes)} keterlambatan tercatat.`}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="investigation-action" data-priority={isPriority || undefined}>
              <h3>Rekomendasi tindak lanjut</h3>
              <ul>
                {dominantCauses.map(cause => {
                  const guidance = recommendations.find(item => item.key === cause.key)?.text
                  if (!guidance) return null
                  return (
                    <li key={cause.key}>
                      {isTied && <span className="rec-cause-title">{getCauseDisplayLabel(cause)}</span>}
                      <p>{guidance}</p>
                    </li>
                  )
                })}
              </ul>
            </div>
          </>
        ) : (
          <EmptyState message={insight.message} />
        )}

        {insight.coverageNote && <p className="coverage-notice">{insight.coverageNote}</p>}
      </div>

      <p className="panel-note">
        Arah investigasi berbasis data historis; kategori penyebab tercatat merupakan indikasi awal dan tidak membuktikan kausalitas.
      </p>
    </section>
  )
}
