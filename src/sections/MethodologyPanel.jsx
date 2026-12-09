import { useId, useRef } from 'react'
import { ExternalLink, Info, X } from 'lucide-react'
import { formatCount, formatPeriod } from '../utils/formatters.js'

const COLAB_URL = 'https://colab.research.google.com/drive/1Q15hUmOPRo4RHe7WWN5BXo-sC8_kPtfs'
const BTS_URL = 'https://www.transtats.bts.gov/'

export default function MethodologyPanel({ metadata, manifest, config }) {
  const dialog = useRef(null)
  const titleId = useId()
  const period = formatPeriod(metadata.period)
  const archive = /^https?:\/\//i.test(metadata.source_used ?? '') ? metadata.source_used : null

  function handleDialogClick(event) {
    if (event.target === dialog.current) {
      dialog.current.close()
    }
  }

  return (
    <div className="source-strip">
      <p>
        <strong>Sumber data:</strong> Bureau of Transportation Statistics (BTS) AS · Reporting Carrier On-Time Performance · {period}
      </p>
      <button
        type="button"
        className="control-button"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <Info size={15} aria-hidden="true" />
        <span>Sumber &amp; Metodologi</span>
      </button>

      <dialog
        className="methodology-dialog"
        ref={dialog}
        aria-labelledby={titleId}
        onClick={handleDialogClick}
      >
        <div className="methodology-body">
          <header>
            <h2 id={titleId}>Sumber Data &amp; Metodologi</h2>
            <form method="dialog">
              <button type="submit" className="control-button icon-button" aria-label="Tutup dialog metodologi">
                <X size={18} aria-hidden="true" />
              </button>
            </form>
          </header>

          <dl className="methodology-params" aria-label="Parameter aktif dataset dan analisis">
            <div>
              <dt>Periode data</dt>
              <dd>{period}</dd>
            </div>
            <div>
              <dt>Baris sumber / runtime</dt>
              <dd>{formatCount(manifest.sourceRows)} / {formatCount(manifest.runtimeRows)}</dd>
            </div>
            <div>
              <dt>Peringkat rute (Top N)</dt>
              <dd>Maks. {formatCount(config.topN)} rute</dd>
            </div>
            <div>
              <dt>Minimum rute (AQ-01)</dt>
              <dd>{formatCount(config.minRoute)} kedatangan valid</dd>
            </div>
            <div>
              <dt>Minimum blok (AQ-02)</dt>
              <dd>{formatCount(config.minTime)} kedatangan valid</dd>
            </div>
            <div>
              <dt>Definisi terlambat</dt>
              <dd>Kedatangan ≥15 menit</dd>
            </div>
          </dl>

          <section>
            <h3>Sumber &amp; Cakupan Data</h3>
            <p>
              Data ketepatan waktu penerbangan domestik AS bersumber dari Bureau of Transportation Statistics (BTS), U.S. Department of Transportation (<i>Reporting Carrier On-Time Performance</i>), periode {period}. Penerbangan dikelompokkan berdasarkan maskapai pelapor (<i>reporting carrier</i>), rute berarah dihitung terpisah, dan waktu keberangkatan mengikuti jadwal lokal bandara asal.
            </p>
            <p>
              Dashboard memuat {formatCount(manifest.runtimeRows)} baris agregasi bulanan yang direkonsiliasi dari {formatCount(manifest.sourceRows)} baris agregasi harian menurut maskapai, rute, dan blok waktu keberangkatan.
            </p>
            <ul className="source-links">
              <li>
                <a href={BTS_URL} target="_blank" rel="noopener noreferrer">
                  BTS TranStats <ExternalLink size={13} aria-hidden="true" />
                </a>
              </li>
              {archive && (
                <li>
                  <a href={archive} target="_blank" rel="noopener noreferrer">
                    Data sumber ekspor <ExternalLink size={13} aria-hidden="true" />
                  </a>
                </li>
              )}
              <li>
                <a href={COLAB_URL} target="_blank" rel="noopener noreferrer">
                  Notebook analisis Colab <ExternalLink size={13} aria-hidden="true" />
                </a>
              </li>
            </ul>
          </section>

          <section>
            <h3>Definisi Metrik &amp; Penyebut</h3>
            <p>
              <strong>Kedatangan valid</strong> adalah penerbangan yang tidak dibatalkan atau dialihkan serta memiliki data keterlambatan kedatangan yang valid. Data agregat runtime tidak memisahkan jumlah pembatalan dan pengalihan secara terpisah.
            </p>
            <p>
              Penerbangan dikategorikan <strong>terlambat</strong> jika tiba minimal 15 menit setelah jadwal.{' '}
              <strong>Tingkat keterlambatan</strong> = penerbangan terlambat ÷ kedatangan valid × 100%.{' '}
              Pada mode semua maskapai, <strong>distribusi status penerbangan</strong> menggunakan seluruh record penerbangan sebagai penyebut sehingga persentase penerbangan terlambat terhadap total record berbeda dari tingkat keterlambatan terhadap kedatangan valid.{' '}
              <strong>Total durasi keterlambatan</strong> menjumlahkan seluruh menit keterlambatan pada penerbangan terlambat, dan <strong>rata-rata keterlambatan</strong> membaginya dengan jumlah penerbangan terlambat.
            </p>
          </section>

          <section>
            <h3>Aturan Kelayakan &amp; Prioritas</h3>
            <p>
              Analisis menampilkan hingga {formatCount(config.topN)} rute teratas dengan minimum {formatCount(config.minRoute)} kedatangan valid per rute, serta mengevaluasi empat blok keberangkatan enam jam dengan minimum {formatCount(config.minTime)} kedatangan valid untuk kandidat prioritas.
            </p>
            <p>
              Prioritas selalu ditentukan berdasarkan tingkat keterlambatan tertinggi sebelum pembulatan. Apabila seri, sistem mendahulukan volume kedatangan valid yang lebih besar, kemudian urutan nama rute atau urutan kronologis blok waktu. Mengganti metrik tampilan grafik AQ-02 tidak mengubah blok prioritas. Batas minimum merupakan kebijakan eksplorasi proyek dan bukan standar resmi BTS atau jaminan signifikansi statistik.
            </p>
          </section>

          <section>
            <h3>Kontribusi Penyebab &amp; Batasan Interpretasi</h3>
            <p>
              <strong>Kontribusi penyebab</strong> dihitung dari menit pada masing-masing kategori dibagi total menit dari catatan penyebab valid. <strong>Cakupan data penyebab</strong> menunjukkan proporsi penerbangan terlambat yang memiliki catatan penyebab valid. Nilai <strong>0</strong> (atau <strong>0,00%</strong>) menyatakan hasil pengukuran nol yang valid, sedangkan simbol <strong>—</strong> menyatakan data tidak tersedia atau penyebut nol.
            </p>
            <p>
              Dataset ini merupakan potret historis satu bulan (bukan layanan real-time dan bukan peramalan). Kategori penyebab tercatat serta rekomendasi tindak lanjut merupakan petunjuk awal evaluasi operasional, bukan pembuktian kausalitas atau estimasi kerugian finansial.
            </p>
          </section>
        </div>
      </dialog>
    </div>
  )
}
