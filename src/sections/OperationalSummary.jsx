import {
  formatAverageDelay,
  formatCount,
  formatMinutes,
  formatPercent,
} from '../utils/formatters.js'

// TODO(integrasi): Ganti markup kartu KPI sementara dengan komponen UI bersama
// setelah tersedia export valid:
// import KpiCard from '../components/ui/KpiCard.jsx'
// import InfoTooltip from '../components/ui/InfoTooltip.jsx'
//
// Contoh wiring KpiCard untuk setiap item pada `metrics`:
// <KpiCard
//   key={metric.id}
//   label={metric.label}
//   value={metric.value}
//   description={metric.description}
// />

export default function OperationalSummary({ summary }) {
  const validArrivalsText = formatCount(summary?.validArrivals)

  const metrics = [
    {
      id: 'total-flights',
      label: 'Total Flights',
      value: formatCount(summary?.totalFlights),
      description: 'All recorded flights',
      highlight: false,
    },
    {
      id: 'valid-arrivals',
      label: 'Valid Arrivals',
      value: validArrivalsText,
      description: 'Delay rate denominator',
      highlight: false,
    },
    {
      id: 'delayed-flights',
      label: 'Delayed Flights',
      value: formatCount(summary?.delayedFlights),
      description: 'Arrival delay ≥ 15 min',
      highlight: false,
    },
    {
      id: 'delay-rate',
      label: 'Delay Rate',
      value: formatPercent(summary?.delayRate),
      description: `Of ${validArrivalsText} valid arrivals`,
      highlight: true,
    },
    {
      id: 'delay-impact',
      label: 'Delay Impact',
      value: formatMinutes(summary?.totalDelayMinutes),
      description: 'Total delay across delayed flights',
      highlight: false,
    },
    {
      id: 'average-delay',
      label: 'Average Delay',
      value: formatAverageDelay(summary?.averageDelay),
      description: 'Mean delay per delayed flight',
      highlight: false,
    },
  ]

  return (
    <section aria-labelledby="operational-summary-heading" className="min-w-0">
      <h2 id="operational-summary-heading" className="sr-only">
        Selected Airline Operational Summary
      </h2>

      {/* Enam KPI operasional tingkat maskapai; tidak berubah saat rute atau blok diganti */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {metrics.map(metric => (
          <article
            key={metric.id}
            className={
              metric.highlight
                ? 'min-w-0 rounded-xl border border-[#DDE5ED] border-t-4 border-t-[#AD650E] bg-white p-4'
                : 'min-w-0 rounded-xl border border-[#DDE5ED] bg-white p-4'
            }
          >
            <p className="text-xs font-medium text-[#50657B]">
              {metric.label}
            </p>

            <p
              className={
                metric.highlight
                  ? 'mt-2 break-words text-2xl font-bold tracking-tight tabular-nums text-[#AD650E]'
                  : 'mt-2 break-words text-2xl font-bold tracking-tight tabular-nums text-[#152B43]'
              }
            >
              {metric.value}
            </p>

            <p className="mt-1.5 text-xs text-[#50657B]">
              {metric.description}
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}
