import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'

import { useMemo } from 'react'

import { analyzeCauses } from './analytics/causes.js'
import { useDashboardData } from './hooks/useDashboardData.js'
import { useDashboardState } from './hooks/useDashboardState.js'

import ErrorState from './components/ui/ErrorState.jsx'
import LoadingState from './components/ui/LoadingState.jsx'
import DashboardHeader from './layouts/DashboardHeader.jsx'
import DashboardLayout from './layouts/DashboardLayout.jsx'
import AirlineAnalysis from './sections/AirlineAnalysis.jsx'
import IndustryOverview from './sections/IndustryOverview.jsx'
import MethodologyPanel from './sections/MethodologyPanel.jsx'

/**
 * NEXFORA — Flight Delay Intelligence
 *
 * Composition root: menyambungkan lifecycle data (`useDashboardData`),
 * Application State (`useDashboardState`), derived industry causes (FR-02),
 * lalu menyusun header, konten analitis, dan panel metodologi.
 *
 * Seluruh perhitungan analitis berasal dari fondasi; App tidak
 * mengimplementasikan ulang agregasi maupun ranking.
 */

// Komponen siklus data dimiliki paket kerja UI (`components/ui`).

function App() {
  // Seluruh hooks dipanggil tanpa kondisi, sebelum return bersyarat apa pun.
  const loader = useDashboardData()
  const dashboard = useDashboardState(loader.data)

  // FR-02: kontribusi penyebab industri dihitung sekali dari seluruh dataset,
  // karena `dashboard.causeAnalysis` khusus untuk AQ-03 blok waktu terpilih.
  const overallCauseAnalysis = useMemo(() => {
    if (!loader.data) {
      return null
    }

    return analyzeCauses(loader.data.rows)
  }, [loader.data])

  if (loader.isLoading) {
    return <LoadingState />
  }

  if (loader.isError) {
    return (
      <ErrorState
        error={loader.error}
        onRetry={loader.retry}
      />
    )
  }

  if (!loader.isReady || !loader.data) {
    return null
  }

  const { metadata, manifest, config } = loader.data

  return (
    <DashboardLayout
      header={
        <DashboardHeader
          period={metadata.period}
          airline={dashboard.airline}
          airlines={dashboard.airlines}
          onAirlineChange={dashboard.selectAirline}
          onReset={dashboard.reset}
        />
      }
      methodology={
        <MethodologyPanel
          metadata={metadata}
          manifest={manifest}
          config={config}
        />
      }
    >
      {dashboard.airline === 'ALL' ? (
        <IndustryOverview
          summary={dashboard.summary}
          overallCauseAnalysis={overallCauseAnalysis}
        />
      ) : (
        <AirlineAnalysis
          dashboard={dashboard}
          config={config}
        />
      )}
    </DashboardLayout>
  )
}

export default App