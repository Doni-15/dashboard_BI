/**
 * NEXFORA — DashboardLayout
 *
 * Kerangka halaman (page shell) dashboard: menerima slot `header`, konten
 * utama `children`, dan slot `methodology` tanpa mengetahui apakah mode aktif
 * ALL atau Selected Airline (tanpa data fetching maupun hooks aplikasi).
 */

export default function DashboardLayout({
  header,
  children,
  methodology,
}) {
  return (
    <div className="min-h-screen bg-[#F3F6F9] text-[#152B43]">
      {/* Skip link untuk navigasi keyboard langsung ke konten utama */}
      <a
        href="#dashboard-main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-lg focus:border focus:border-[#DDE5ED] focus:bg-white focus:px-4 focus:text-sm focus:font-medium focus:text-[#142D46] focus:shadow-lg focus:outline-2 focus:outline-offset-2 focus:outline-[#087F83]"
      >
        Skip to main content
      </a>

      {/* Dirender langsung: DashboardHeader sudah memakai landmark <header> */}
      {header}

      <div className="mx-auto w-full max-w-7xl min-w-0 px-4 py-6 sm:px-6">
        <main
          id="dashboard-main"
          tabIndex={-1}
          className="min-w-0 space-y-6 focus:outline-none"
        >
          {children}
        </main>

        {/* MethodologyPanel memakai <aside>, sehingga dibungkus blok non-landmark */}
        {methodology ? (
          <div className="mt-6 min-w-0">
            {methodology}
          </div>
        ) : null}
      </div>
    </div>
  )
}