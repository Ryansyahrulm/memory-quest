import './Learn.css'

export default function Learn() {
  return (
    <div className="learn-workbench">
      <header className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-8)' }}>
          <div>
            <h1 className="page-title">Materi Teori: Manajemen Memori & Page Replacement</h1>
            <p className="page-subtitle">
              Modul pembelajaran akademik mengenai virtual memory, demand paging, dan analisis karakteristik algoritma.
            </p>
          </div>
          <span className="academic-tag">MODUL PEMBELAJARAN</span>
        </div>
      </header>

      {/* Modul 1: Konsep Dasar */}
      <section className="learn-module-section">
        <div className="module-section-header">
          <h2 className="module-section-title">1. Landasan Teori Demand Paging</h2>
          <span style={{ fontSize: 'var(--font-size-11)', fontFamily: 'var(--font-mono)', color: 'var(--color-text-muted)' }}>
            VIRTUAL MEMORY ARCHITECTURE
          </span>
        </div>

        <div className="concepts-academic-grid">
          <div className="academic-concept-box">
            <span className="concept-box-tag">DEFINISI #1</span>
            <h3 className="concept-box-heading">Page Fault</h3>
            <p className="concept-box-text">
              Interupsi perangkat keras (*trap*) saat CPU mencoba mengakses halaman memori virtual yang bit validasinya nol (belum berada di RAM fisik), memicu kernel memuatnya dari secondary storage.
            </p>
          </div>

          <div className="academic-concept-box">
            <span className="concept-box-tag">DEFINISI #2</span>
            <h3 className="concept-box-heading">Page Hit</h3>
            <p className="concept-box-text">
              Kondisi ketika alamat virtual yang dipetakan oleh MMU (*Memory Management Unit*) sudah berada di salah satu slot frame RAM fisik, memungkinkan akses data berkecepatan tinggi tanpa disk I/O.
            </p>
          </div>

          <div className="academic-concept-box">
            <span className="concept-box-tag">DEFINISI #3</span>
            <h3 className="concept-box-heading">Frame Fisik</h3>
            <p className="concept-box-text">
              Partisi memori fisik berukuran seragam (biasanya 4 KB) yang berfungsi menampung tepat satu halaman (*page*) memori virtual secara kontigu.
            </p>
          </div>

          <div className="academic-concept-box">
            <span className="concept-box-tag">DEFINISI #4</span>
            <h3 className="concept-box-heading">Reference String</h3>
            <p className="concept-box-text">
              Sekuens nomor halaman memori yang diminta oleh proses yang sedang dieksekusi secara kronologis, digunakan sebagai tolok ukur pengujian performa algoritma.
            </p>
          </div>
        </div>
      </section>

      {/* Modul 2: FIFO */}
      <section className="learn-module-section">
        <div className="module-section-header">
          <h2 className="module-section-title">2. Algoritma First-In, First-Out (FIFO)</h2>
          <span style={{ fontSize: 'var(--font-size-11)', fontFamily: 'var(--font-mono)', color: 'var(--color-text-muted)' }}>
            QUEUE-BASED REPLACEMENT
          </span>
        </div>

        <div className="algo-academic-card">
          <div className="algo-mechanism-box">
            <strong>Prinsip Operasional:</strong> Sistem operasi mencatat urutan waktu masuknya setiap halaman ke RAM menggunakan struktur antrean (FIFO queue). Ketika seluruh frame penuh dan terjadi *page fault*, halaman yang paling awal dimuat ke memori akan menjadi halaman pertama yang diev適/digantikan.
          </div>

          <div className="tradeoff-grid">
            <div className="tradeoff-column">
              <span className="tradeoff-title is-pro">Kelebihan</span>
              <ul className="tradeoff-items">
                <li>Implementasi struktur data antrean sangat sederhana dan mudah dipahami.</li>
                <li>Overhead pemeliharaan tabel halaman sangat rendah tanpa membutuhkan perangkat keras counter khusus.</li>
              </ul>
            </div>
            <div className="tradeoff-column">
              <span className="tradeoff-title is-con">Kekurangan</span>
              <ul className="tradeoff-items">
                <li>Dapat menggantikan halaman kritis yang sering diakses hanya karena halaman tersebut masuk lebih awal.</li>
                <li>Rentan mengalami <strong>Anomali Belady</strong>, di mana peningkatan kapasitas frame fisik justru memperbanyak total page fault.</li>
              </ul>
            </div>
          </div>

          <div>
            <span style={{ fontSize: 'var(--font-size-12)', fontWeight: 600, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 'var(--space-6)' }}>
              Studi Kasus Mini: 3 Frame, Reference String [1, 2, 3, 4, 1]
            </span>
            <div className="mini-table-wrapper">
              <table className="academic-mini-table">
                <thead>
                  <tr>
                    <th scope="col">Ref</th>
                    <th scope="col">1</th>
                    <th scope="col">2</th>
                    <th scope="col">3</th>
                    <th scope="col">4</th>
                    <th scope="col">1</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Frame 1</th>
                    <td>1</td>
                    <td>1</td>
                    <td>1</td>
                    <td className="static-fault">4</td>
                    <td>4</td>
                  </tr>
                  <tr>
                    <th scope="row">Frame 2</th>
                    <td>—</td>
                    <td>2</td>
                    <td>2</td>
                    <td>2</td>
                    <td className="static-fault">1</td>
                  </tr>
                  <tr>
                    <th scope="row">Frame 3</th>
                    <td>—</td>
                    <td>—</td>
                    <td>3</td>
                    <td>3</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <th scope="row">Status</th>
                    <td className="static-fault">FAULT</td>
                    <td className="static-fault">FAULT</td>
                    <td className="static-fault">FAULT</td>
                    <td className="static-fault">FAULT</td>
                    <td className="static-fault">FAULT</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Modul 3: LRU */}
      <section className="learn-module-section">
        <div className="module-section-header">
          <h2 className="module-section-title">3. Algoritma Least Recently Used (LRU)</h2>
          <span style={{ fontSize: 'var(--font-size-11)', fontFamily: 'var(--font-mono)', color: 'var(--color-text-muted)' }}>
            TEMPORAL LOCALITY HEURISTIC
          </span>
        </div>

        <div className="algo-academic-card">
          <div className="algo-mechanism-box">
            <strong>Prinsip Operasional:</strong> Mengasumsikan masa depan dekat menyerupai masa lalu dekat (*temporal locality*). Ketika terjadi *page fault*, algoritma mencari halaman yang paling lama tidak diakses (*oldest reference timestamp*) untuk dikeluarkan dari memori.
          </div>

          <div className="tradeoff-grid">
            <div className="tradeoff-column">
              <span className="tradeoff-title is-pro">Kelebihan</span>
              <ul className="tradeoff-items">
                <li>Menghasilkan performa mendekati optimal pada beban kerja realistis di berbagai sistem operasi modern.</li>
                <li>Merupakan kelas <strong>Stack Algorithm</strong>, sehingga secara matematis terbukti kebal dari Anomali Belady.</li>
              </ul>
            </div>
            <div className="tradeoff-column">
              <span className="tradeoff-title is-con">Kekurangan</span>
              <ul className="tradeoff-items">
                <li>Membutuhkan dukungan hardware khusus (logical clock/counter atau stack interkoneksi) untuk mencatat setiap akses memori.</li>
                <li>Overhead update state pada setiap siklus baca/tulis memori dapat menurunkan kecepatan eksekusi prosesor jika diimplementasikan murni via software.</li>
              </ul>
            </div>
          </div>

          <div>
            <span style={{ fontSize: 'var(--font-size-12)', fontWeight: 600, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 'var(--space-6)' }}>
              Studi Kasus Mini: 3 Frame, Reference String [1, 2, 3, 2, 4]
            </span>
            <div className="mini-table-wrapper">
              <table className="academic-mini-table">
                <thead>
                  <tr>
                    <th scope="col">Ref</th>
                    <th scope="col">1</th>
                    <th scope="col">2</th>
                    <th scope="col">3</th>
                    <th scope="col">2</th>
                    <th scope="col">4</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Frame 1</th>
                    <td>1</td>
                    <td>1</td>
                    <td>1</td>
                    <td>1</td>
                    <td className="static-fault">4</td>
                  </tr>
                  <tr>
                    <th scope="row">Frame 2</th>
                    <td>—</td>
                    <td>2</td>
                    <td>2</td>
                    <td className="static-hit">2</td>
                    <td>2</td>
                  </tr>
                  <tr>
                    <th scope="row">Frame 3</th>
                    <td>—</td>
                    <td>—</td>
                    <td>3</td>
                    <td>3</td>
                    <td>3</td>
                  </tr>
                  <tr>
                    <th scope="row">Status</th>
                    <td className="static-fault">FAULT</td>
                    <td className="static-fault">FAULT</td>
                    <td className="static-fault">FAULT</td>
                    <td className="static-hit">HIT</td>
                    <td className="static-fault">FAULT (1 diganti)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Modul 4: Optimal */}
      <section className="learn-module-section">
        <div className="module-section-header">
          <h2 className="module-section-title">4. Algoritma Optimal (OPT / Belady's Algorithm)</h2>
          <span style={{ fontSize: 'var(--font-size-11)', fontFamily: 'var(--font-mono)', color: 'var(--color-text-muted)' }}>
            THEORETICAL BENCHMARK
          </span>
        </div>

        <div className="algo-academic-card">
          <div className="algo-mechanism-box">
            <strong>Prinsip Operasional:</strong> Mengeluarkan halaman yang waktu pemakaian berikutnya paling jauh di masa depan, atau halaman yang tidak akan pernah diakses kembali. Algoritma ini menjamin jumlah page fault minimum absolut untuk alokasi frame tertentu.
          </div>

          <div className="tradeoff-grid">
            <div className="tradeoff-column">
              <span className="tradeoff-title is-pro">Kelebihan</span>
              <ul className="tradeoff-items">
                <li>Menghasilkan rasio keberhasilan (*hit ratio*) paling tinggi secara matematis.</li>
                <li>Menjadi standar tolok ukur (*upper bound theoretical limit*) untuk mengukur efisiensi algoritma praktis seperti LRU, Clock, dan Aging.</li>
              </ul>
            </div>
            <div className="tradeoff-column">
              <span className="tradeoff-title is-con">Kekurangan</span>
              <ul className="tradeoff-items">
                <li>Tidak dapat diterapkan pada sistem operasi tujuan umum (*general-purpose OS*) karena kernel tidak dapat memprediksi alur eksekusi di masa depan.</li>
                <li>Hanya dapat disimulasikan secara *post-mortem* menggunakan rekaman jejak (*trace-driven simulation*).</li>
              </ul>
            </div>
          </div>

          <div>
            <span style={{ fontSize: 'var(--font-size-12)', fontWeight: 600, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 'var(--space-6)' }}>
              Studi Kasus Mini: 3 Frame, Reference String [1, 2, 3, 2, 4]
            </span>
            <div className="mini-table-wrapper">
              <table className="academic-mini-table">
                <thead>
                  <tr>
                    <th scope="col">Ref</th>
                    <th scope="col">1</th>
                    <th scope="col">2</th>
                    <th scope="col">3</th>
                    <th scope="col">2</th>
                    <th scope="col">4</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Frame 1</th>
                    <td>1</td>
                    <td>1</td>
                    <td>1</td>
                    <td>1</td>
                    <td>1</td>
                  </tr>
                  <tr>
                    <th scope="row">Frame 2</th>
                    <td>—</td>
                    <td>2</td>
                    <td>2</td>
                    <td className="static-hit">2</td>
                    <td>2</td>
                  </tr>
                  <tr>
                    <th scope="row">Frame 3</th>
                    <td>—</td>
                    <td>—</td>
                    <td>3</td>
                    <td>3</td>
                    <td className="static-fault">4</td>
                  </tr>
                  <tr>
                    <th scope="row">Status</th>
                    <td className="static-fault">FAULT</td>
                    <td className="static-fault">FAULT</td>
                    <td className="static-fault">FAULT</td>
                    <td className="static-hit">HIT</td>
                    <td className="static-fault">FAULT (3 diganti)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
