export default function DashboardLayout({ header, children, methodology }) {
  return (
    <div className="dashboard-shell app-frame">
      <a href="#dashboard-main" className="skip-link">Lewati ke konten utama</a>
      {header}
      <main id="dashboard-main" className="dashboard-wrap dashboard-content" tabIndex={-1}>
        {children}
      </main>
      {methodology && <footer className="dashboard-wrap">{methodology}</footer>}
    </div>
  )
}
