import { Link } from 'react-router-dom'
import { Button } from '../components'
import './Home.css'

export default function Home() {
  return (
    <div className="home-layout">
      {/* Hero Section Sederhana & Informatif */}
      <section className="home-hero">
        <span className="home-hero-badge">MODUL PRAKTIKUM SISTEM OPERASI</span>
        <h1 className="home-hero-title">
          Memory Quest: Laboratorium Simulasi Manajemen Memori & Algoritma Page Replacement
        </h1>
        <p className="home-hero-desc">
          Perangkat lunak simulasi interaktif untuk menganalisis mekanisme pergantian halaman (Demand Paging), memvisualisasikan alokasi frame fisik secara real-time, serta membandingkan performa algoritma FIFO, LRU, dan Optimal secara empiris.
        </p>
        <div className="home-hero-actions">
          <Link to="/simulator" style={{ textDecoration: 'none' }}>
            <Button variant="primary">Buka Simulator</Button>
          </Link>
          <Link to="/compare" style={{ textDecoration: 'none' }}>
            <Button variant="secondary">Bandingkan Algoritma</Button>
          </Link>
          <Link to="/quest" style={{ textDecoration: 'none' }}>
            <Button variant="secondary">Uji Pemahaman (Quest)</Button>
          </Link>
          <Link to="/learn" style={{ textDecoration: 'none' }}>
            <Button variant="secondary">Materi Teori</Button>
          </Link>
        </div>
      </section>

      {/* Ringkasan Fitur Utama Berstruktur */}
      <section className="home-modules-section">
        <h2 className="section-label">Modul Fungsional Aplikasi</h2>
        <div className="modules-list">
          <article className="module-item">
            <div className="module-info">
              <h3 className="module-title">1. Simulator Langkah-demi-Langkah</h3>
              <p className="module-desc">
                Visualisasi dinamika alokasi frame fisik waktu-nyata dengan pemutaran otomatis (*playback*), navigasi keyboard, dan penjelasan akademis otomatis penyebab *Page Hit* maupun pergantian halaman (*Page Fault*).
              </p>
            </div>
            <Link to="/simulator">
              <Button variant="secondary" className="btn-sm">Akses</Button>
            </Link>
          </article>

          <article className="module-item">
            <div className="module-info">
              <h3 className="module-title">2. Komparasi Algoritma & Anomali Belady</h3>
              <p className="module-desc">
                Evaluasi komparatif performa FIFO, LRU, dan Optimal pada *reference string* yang sama dilengkapi diagram batang rasio kegagalan serta pembuktian empiris Anomali Belady (FIFO 3 vs 4 frame).
              </p>
            </div>
            <Link to="/compare">
              <Button variant="secondary" className="btn-sm">Akses</Button>
            </Link>
          </article>

          <article className="module-item">
            <div className="module-info">
              <h3 className="module-title">3. Mode Quest (Tantangan Interaktif)</h3>
              <p className="module-desc">
                Laboratorium interaktif untuk menguji pemahaman mahasiswa: menebak kejadian *Hit/Fault* dan memilih secara langsung frame korban (*victim frame*) pada kondisi memori penuh.
              </p>
            </div>
            <Link to="/quest">
              <Button variant="secondary" className="btn-sm">Akses</Button>
            </Link>
          </article>

          <article className="module-item">
            <div className="module-info">
              <h3 className="module-title">4. Materi Teori & Studi Kasus</h3>
              <p className="module-desc">
                Dokumentasi sistematis prinsip kerja memori virtual, demand paging, properti algoritma stack, serta analisis kelebihan dan kekurangan tiap algoritma dengan tabel statis.
              </p>
            </div>
            <Link to="/learn">
              <Button variant="secondary" className="btn-sm">Akses</Button>
            </Link>
          </article>
        </div>
      </section>

      {/* Tabel Spesifikasi Teknis & Parameter */}
      <section className="home-modules-section">
        <h2 className="section-label">Spesifikasi Parameter Sistem</h2>
        <div className="specs-table-wrapper">
          <table className="specs-table">
            <tbody>
              <tr>
                <th scope="row">Algoritma yang Didukung</th>
                <td>First-In, First-Out (FIFO), Least Recently Used (LRU), Optimal (Belady's OPT)</td>
              </tr>
              <tr>
                <th scope="row">Kapasitas Frame Fisik</th>
                <td>1 sampai dengan 7 slot frame memori fisik</td>
              </tr>
              <tr>
                <th scope="row">Rentang Input Reference String</th>
                <td>Maksimal 30 halaman (nilai integer 0 s.d. 99, pemisah spasi atau koma)</td>
              </tr>
              <tr>
                <th scope="row">Dataset Uji Baku</th>
                <td>Silberschatz Classic (20 akses, 3 frame) & Anomali Belady (12 akses, 3 vs 4 frame)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
