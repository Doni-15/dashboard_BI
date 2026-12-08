import { AlertCircle, RotateCcw } from 'lucide-react'

export default function ErrorState({ onRetry }) {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <section role="alert" className="analysis-panel w-full max-w-lg">
        <h1 className="flex items-center gap-2 text-lg font-semibold">
          <AlertCircle size={18} aria-hidden="true" /> Data gagal dimuat
        </h1>
        <p className="panel-description">Coba periksa koneksi internet, lalu muat ulang data. Jika masih gagal, data mungkin sedang tidak tersedia.</p>
        {onRetry && (
          <button type="button" onClick={onRetry} className="control-button self-start">
            <RotateCcw size={16} aria-hidden="true" /> Coba lagi
          </button>
        )}
      </section>
    </main>
  )
}
