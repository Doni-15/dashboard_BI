import { useId, useRef } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
import { formatCount, formatPeriod } from '../utils/formatters.js'

const COLAB_URL = 'https://colab.research.google.com/drive/1Q15hUmOPRo4RHe7WWN5BXo-sC8_kPtfs'
const BTS_URL = 'https://www.transtats.bts.gov/'

export default function MethodologyPanel({ metadata, manifest, config }) {
  const dialog = useRef(null)
  const titleId = useId()
  const period = formatPeriod(metadata.period)
  const archive = /^https?:\/\//i.test(metadata.source_used ?? '') ? metadata.source_used : null

  return (
    <div className="source-strip">
      <p><strong>Sumber data</strong> · Biro Statistik Transportasi AS (BTS) · {period}</p>
      <button type="button" className="control-button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        Lihat cara hitung <ArrowUpRight size={16} aria-hidden="true" />
      </button>
      <dialog className="methodology-dialog" ref={dialog} aria-labelledby={titleId}>
        <div className="methodology-body">
          <header>
            <h2 id={titleId}>Sumber data dan cara hitung</h2>
            <form method="dialog">
              <button type="submit" className="control-button icon-button" aria-label="Tutup penjelasan"><X size={20} aria-hidden="true" /></button>
            </form>
          </header>
          <section>
            <h3>Data yang digunakan</h3>
            <p>Data ketepatan waktu penerbangan domestik AS dari BTS (<i>Reporting Carrier On-Time Performance</i>), periode {period}. Penerbangan dikelompokkan menurut maskapai yang melaporkannya, bukan maskapai yang menjual tiket. Rute pergi dan balik dihitung terpisah. Jam keberangkatan mengikuti jadwal setempat di bandara asal.</p>
            <p>Dashboard menggunakan {formatCount(manifest.runtimeRows)} baris ringkasan bulanan dari {formatCount(manifest.sourceRows)} baris data harian, dikelompokkan menurut maskapai, rute, dan rentang waktu keberangkatan.</p>
            <ul className="source-links">
              <li><a href={BTS_URL}>BTS TranStats</a></li>
              {archive && <li><a href={archive}>Unduh data sumber</a></li>}
              <li><a href={COLAB_URL}>Buka analisis di Colab</a></li>
            </ul>
          </section>
          <section>
            <h3>Cara menghitung keterlambatan</h3>
            <p>Kedatangan dianggap valid jika penerbangan tidak batal atau dialihkan dan data keterlambatan saat tiba bisa dipakai. Data ringkasan tidak menyimpan jumlah pembatalan dan pengalihan secara terpisah.</p>
            <p>Penerbangan dihitung terlambat jika tiba minimal 15 menit setelah jadwal. <strong>Persentase terlambat</strong> = jumlah penerbangan terlambat ÷ jumlah kedatangan valid × 100%. <strong>Total durasi</strong> menjumlahkan semua menit keterlambatan penerbangan yang terlambat. <strong>Rata-rata</strong> membagi total durasi itu dengan jumlah penerbangan yang terlambat.</p>
          </section>
          <section>
            <h3>Cara menentukan prioritas</h3>
            <p>Dashboard menampilkan hingga {formatCount(config.topN)} rute teratas. Tiap rute harus punya minimal {formatCount(config.minRoute)} kedatangan valid, dan tiap rentang waktu minimal {formatCount(config.minTime)} agar bisa dipilih.</p>
            <p>Prioritas ditentukan dari persentase keterlambatan sebelum pembulatan. Jika sama, dahulukan yang punya lebih banyak kedatangan valid. Jika masih sama, gunakan urutan nama rute atau waktu keberangkatan. Mengganti ukuran yang tampil di grafik tidak mengubah prioritas. Batas minimum ini ditetapkan untuk proyek dan bukan jaminan statistik.</p>
          </section>
          <section>
            <h3>Cara membaca grafik penyebab</h3>
            <p>Kontribusi tiap penyebab dihitung dari menit pada kategori itu dibagi total menit dari catatan penyebab yang valid. Cakupan menunjukkan berapa banyak penerbangan terlambat yang memiliki catatan penyebab valid. Angka nol berarti hasil pengukuran memang nol; tanda (—) berarti data tidak tersedia atau persentase tidak bisa dihitung.</p>
            <p>Dashboard ini merangkum data historis, bukan meramal keterlambatan. Kategori yang dilaporkan bisa jadi petunjuk awal, tetapi tidak membuktikan penyebab utama atau menjamin bahwa perubahan jadwal akan mengurangi keterlambatan.</p>
          </section>
        </div>
      </dialog>
    </div>
  )
}
