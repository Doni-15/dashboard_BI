/**
 * NEXFORA — InfoTooltip
 *
 * STATUS:
 * TODO — Pending implementation.
 *
 * PURPOSE:
 * Menyediakan komponen informasi kontekstual (tooltip / disclosure popover)
 * yang aksesibel melalui mouse, keyboard, dan perangkat sentuh untuk
 * menampilkan penjelasan definisi KPI, penyebut indikator, atau batasan
 * analitis tanpa memenuhi permukaan dashboard dengan teks panjang.
 *
 * RESPONSIBILITY:
 * - Merender tombol ikon informasi dengan accessible name dari props `label`.
 * - Menampilkan konten penjelasan dari props `children` ketika diaktifkan
 *   oleh pengguna (klik, tekan Enter/Space, atau fokus/sentuh sesuai pola
 *   aksesibilitas).
 * - Mengelola state lokal buka/tutup secara aman (termasuk menutup dengan
 *   tombol `Escape` dan klik di luar popover) tanpa menyentuh analytical state.
 * - Menjaga agar konten popover tidak terpotong di tepi layar serta tidak
 *   meninggalkan fokus pada elemen tersembunyi saat ditutup.
 *
 * CONSUMERS:
 * - `src/sections/IndustryOverview.jsx`
 * - `src/sections/OperationalSummary.jsx`
 * - `src/sections/RouteAnalysisSection.jsx`
 * - `src/sections/TimeAnalysisSection.jsx`
 * - `src/sections/CauseAnalysisSection.jsx`
 *   (Dapat dipadukan pada `KpiCard` atau `SectionHeader` saat integrasi;
 *   jangan mengubah file section dari branch komponen ini.)
 *
 * PROPS CONTRACT:
 * - `label` (`string`):
 *   Accessible name berbahasa Inggris untuk kontrol pembuka informasi (mis.
 *   `'Delay Rate definition'`, `'About route eligibility threshold'`).
 * - `children` (`ReactNode`):
 *   Isi penjelasan kontekstual yang diteruskan oleh consumer. Komponen tidak
 *   boleh mengarang atau mengubah teks definisi metrik.
 *
 * IMPLEMENTATION REQUIREMENTS:
 * - Gunakan React dengan JavaScript/JSX dan default export `InfoTooltip`.
 * - Gunakan state UI lokal `const [isOpen, setIsOpen] = useState(false)` (ini
 *   state presentasi lokal yang diperbolehkan, bukan state analitis).
 * - Gunakan tombol semantik `<button type="button">` dengan `aria-label={label}`,
 *   `aria-expanded={isOpen}`, dan `aria-controls={contentId}` (dibuat melalui
 *   `useId()`).
 * - Dukung pembukaan dan penutupan melalui:
 *   - Klik / tap pada perangkat mouse dan layar sentuh (JANGAN hanya
 *     mengandalkan CSS `:hover`!).
 *   - Keyboard (`Enter` / `Space` untuk toggle, `Escape` untuk menutup).
 *   - Klik di luar container (`pointerdown` / `mousedown` listener yang
 *     dibersihkan saat unmount atau saat tertutup).
 * - Saat ditutup melalui tombol `Escape`, kembalikan fokus ke tombol trigger
 *   (`triggerRef.current?.focus()`).
 * - JANGAN menggunakan `dangerouslySetInnerHTML`; render `children` melalui
 *   JSX standar React agar aman terhadap injeksi HTML (NFR-11).
 * - Posisikan panel popover dengan z-index yang memadai dan lebar maksimum
 *   terbatas (`max-w-xs` / `w-64` dengan penyesuaian posisi agar tidak keluar
 *   viewport kanan/kiri pada layar sempit `360px`).
 * - Jangan menambah dependency tooltip eksternal (seperti Floating UI,
 *   Tippy.js, atau Radix).
 *
 * DATA RULES:
 * - Jangan menghitung angka, membaca config/metadata secara mandiri, atau
 *   mengarang definisi KPI di luar `children` yang diteruskan parent.
 *
 * INTERACTION:
 * - Toggle buka/tutup melalui klik/tap atau aktivasi keyboard.
 * - Tekan `Escape` saat terbuka menutup panel dan memastikan fokus tetap
 *   pada elemen yang terlihat (tombol trigger).
 * - Membuka atau menutup `InfoTooltip` tidak boleh mengubah filter maskapai,
 *   rute, blok waktu, atau metrik aktif.
 *
 * VISUAL REQUIREMENTS:
 * - Selaras dengan token NEXFORA:
 *   - Ikon `Info` dari `lucide-react` (`aria-hidden="true"`), warna `#50657B`
 *     dengan hover `#152B43` / `#087F83`.
 *   - Panel popover: surface `#FFFFFF` atau navy `#142D46` dengan kontras
 *     teks ≥ 4.5:1, border `#DDE5ED`, shadow halus, radius `rounded-lg`,
 *     font `Inter`, ukuran teks `text-xs leading-relaxed`.
 * - Area klik tombol mudah dijangkau tanpa merusak kepadatan kartu KPI.
 *
 * ACCESSIBILITY:
 * - Kontrol trigger wajib memiliki accessible name (`aria-label={label}`).
 * - Indikator `focus-visible` jelas (`focus-visible:outline-2` warna `#087F83`).
 * - Dapat diakses penuh melalui keyboard dan touch tanpa ketergantungan hover.
 * - Tidak menjebak fokus dan tidak membiarkan fokus tertinggal pada konten
 *   yang sudah ditutup.
 *
 * EDGE CASES:
 * - Beberapa `InfoTooltip` berada pada halaman yang sama (mis. pada 6 KPI
 *   card): setiap instance memiliki `id` unik (`useId()`) dan state independen.
 * - `children` kosong atau `null`: hindari menampilkan popover kosong yang
 *   membingungkan.
 * - Posisi di dekat tepi kanan viewport mobile `360px`: panel tidak boleh
 *   memicu horizontal page overflow (`document.documentElement.scrollWidth`).
 * - Unmount saat popover terbuka: pastikan event listener global (`keydown`,
 *   `pointerdown`) dibersihkan dengan benar.
 *
 * ALLOWED DEPENDENCIES:
 * - `react` (`useEffect`, `useId`, `useRef`, `useState`).
 * - `lucide-react` (`Info`).
 * - Tidak diperbolehkan menambah dependency eksternal.
 *
 * NON-GOALS:
 * - Tidak menggantikan `MethodologyPanel.jsx` untuk dokumentasi metodologi
 *   lengkap.
 * - Tidak menyimpan daftar definisi KPI hardcoded.
 * - Tidak mengubah `src/sections/` atau modul fondasi.
 *
 * INTEGRATION EXAMPLE:
 * // Contoh pemakaian di dalam OperationalSummary / KpiCard / SectionHeader:
 * // import InfoTooltip from '../components/ui/InfoTooltip.jsx'
 * //
 * // <InfoTooltip label="Delay Rate definition">
 * //   Delayed arrivals (≥ 15 min) divided by valid arrivals, expressed as a percentage.
 * // </InfoTooltip>
 *
 * ACCEPTANCE CRITERIA:
 * - Informasi dapat dibuka dan ditutup via keyboard (`Tab`, `Enter`/`Space`,
 *   `Escape`), mouse, dan touch.
 * - Kontrol memiliki accessible name sesuai props `label`.
 * - Menutup dengan `Escape` mengembalikan fokus ke tombol pembuka.
 * - Tidak memicu horizontal overflow pada viewport 360px–1440px.
 * - Tidak menggunakan `dangerouslySetInnerHTML` atau dependency tambahan.
 *
 * DEFINITION OF DONE:
 * - Default export `InfoTooltip` tersedia pada
 *   `src/components/ui/InfoTooltip.jsx` sesuai kontrak props
 *   `{ label, children }`.
 * - `npm run lint`, `npm test`, dan `npm run build` lulus tanpa error/warning.
 * - Tidak ada perubahan pada `src/sections/` atau modul fondasi.
 */

import {
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'

import { Info } from 'lucide-react'

export default function InfoTooltip({
  label,
  children,
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [alignRight, setAlignRight] = useState(false)

  const contentId = useId()
  const containerRef = useRef(null)
  const triggerRef = useRef(null)

  const hasContent =
    children !== null &&
    children !== undefined &&
    children !== false &&
    children !== ''

  useEffect(() => {
    if (!isOpen) {
      return undefined
    }

    const handlePointerDown = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false)
      }
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const handleToggle = () => {
    if (!hasContent) {
      return
    }

    if (!isOpen && triggerRef.current && typeof window !== 'undefined') {
      const rect = triggerRef.current.getBoundingClientRect()
      setAlignRight(rect.left > window.innerWidth / 2)
    }

    setIsOpen(prev => !prev)
  }

  return (
    <span
      ref={containerRef}
      className="relative inline-flex items-center"
    >
      <button
        ref={triggerRef}
        type="button"
        aria-label={label || 'More information'}
        aria-expanded={hasContent ? isOpen : false}
        aria-controls={hasContent ? contentId : undefined}
        onClick={handleToggle}
        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#50657B] transition-colors hover:bg-[#F3F6F9] hover:text-[#152B43] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087F83]"
      >
        <Info className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      {isOpen && hasContent && (
        <div
          id={contentId}
          role="region"
          aria-label={label || 'Information details'}
          className={
            alignRight
              ? 'absolute right-0 top-full z-30 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-lg border border-[#DDE5ED] bg-white p-3 text-left text-xs leading-relaxed text-[#152B43] shadow-lg'
              : 'absolute left-0 top-full z-30 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-lg border border-[#DDE5ED] bg-white p-3 text-left text-xs leading-relaxed text-[#152B43] shadow-lg'
          }
        >
          {children}
        </div>
      )}
    </span>
  )
}

