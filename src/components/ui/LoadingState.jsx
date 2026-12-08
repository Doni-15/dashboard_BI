import { Loader2 } from 'lucide-react'

export default function LoadingState() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="analysis-panel w-full max-w-md" role="status">
        <p className="flex items-center gap-2 font-semibold">
          <Loader2 size={18} className="motion-safe:animate-spin" aria-hidden="true" /> Memuat data penerbangan
        </p>
        <p className="panel-description">Dashboard sedang menyiapkan grafik keterlambatan.</p>
      </div>
    </main>
  )
}
