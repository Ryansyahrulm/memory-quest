import { useState, useMemo } from 'react'
import { Button, Field, Select, Badge, FrameTable } from '../components'
import { simulate as simulateFIFO } from '../algorithms/fifo'
import { simulate as simulateLRU } from '../algorithms/lru'
import { simulate as simulateOptimal } from '../algorithms/optimal'
import { parseReferenceString, PRESET_CLASSIC, PRESET_BELADY } from '../utils/parser'
import './Compare.css'

export default function Compare() {
  const [refStringInput, setRefStringInput] = useState(PRESET_CLASSIC)
  const [frameCount, setFrameCount] = useState(3)
  const [inputError, setInputError] = useState(null)
  const [isBeladyMode, setIsBeladyMode] = useState(false)

  // Eksekusi perbandingan ketiga algoritma secara serentak
  const comparisonData = useMemo(() => {
    const { valid, numbers, error } = parseReferenceString(refStringInput)
    if (!valid) {
      return { error, valid: false }
    }

    const count = Math.max(1, Math.min(7, Number(frameCount) || 3))
    const fifoResult = simulateFIFO(numbers, count)
    const lruResult = simulateLRU(numbers, count)
    const optResult = simulateOptimal(numbers, count)

    // Simulasi khusus Anomali Belady jika mode aktif (FIFO 3 vs 4 frame)
    const fifo3 = simulateFIFO(numbers, 3)
    const fifo4 = simulateFIFO(numbers, 4)

    const list = [
      { id: 'Optimal', name: 'Optimal (OPT)', ...optResult, desc: 'Batas Bawah Teoretis (Upper Bound)' },
      { id: 'LRU', name: 'Least Recently Used (LRU)', ...lruResult, desc: 'Lokalitas Temporal (Stack Algorithm)' },
      { id: 'FIFO', name: 'First-In, First-Out (FIFO)', ...fifoResult, desc: 'Antrean Kronologis' },
    ]

    // Cari page fault terendah
    const minFault = Math.min(...list.map((item) => item.totalFault))

    // Generator teks kesimpulan otomatis
    let conclusion = `Pada input ini, algoritma Optimal menghasilkan ${optResult.totalFault} page fault (${optResult.hitRatio}% hit ratio), `
    if (optResult.totalFault < lruResult.totalFault && lruResult.totalFault < fifoResult.totalFault) {
      conclusion += `lebih efisien dibandingkan LRU (${lruResult.totalFault} fault) dan FIFO (${fifoResult.totalFault} fault).`
    } else if (lruResult.totalFault === fifoResult.totalFault) {
      conclusion += `sementara LRU dan FIFO menghasilkan jumlah fault yang sama (${lruResult.totalFault} fault).`
    } else {
      conclusion += `sedangkan LRU menghasilkan ${lruResult.totalFault} fault dan FIFO menghasilkan ${fifoResult.totalFault} fault.`
    }

    return {
      valid: true,
      numbers,
      list,
      minFault,
      conclusion,
      fifoResult,
      lruResult,
      optResult,
      belady: {
        fifo3,
        fifo4,
        isAnomaly: fifo4.totalFault > fifo3.totalFault,
      },
    }
  }, [refStringInput, frameCount])

  const handleApplyBelady = () => {
    setRefStringInput(PRESET_BELADY)
    setFrameCount(3)
    setIsBeladyMode(true)
    setInputError(null)
  }

  const handleApplyClassic = () => {
    setRefStringInput(PRESET_CLASSIC)
    setFrameCount(3)
    setIsBeladyMode(false)
    setInputError(null)
  }

  // Hitung nilai maksimum fault untuk skala bar chart
  const maxFaultInChart = useMemo(() => {
    if (!comparisonData.valid) return 1
    const maxVal = Math.max(...comparisonData.list.map((i) => i.totalFault))
    return Math.max(maxVal, 1)
  }, [comparisonData])

  return (
    <div className="compare-workbench">
      <header className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-8)' }}>
          <div>
            <h1 className="page-title">Komparasi Antar-Algoritma</h1>
            <p className="page-subtitle">
              Evaluasi kinerja simultan FIFO, LRU, dan Optimal pada reference string dan kapasitas memori yang sama.
            </p>
          </div>
          <span className="academic-tag">ANALISIS EMPIRIS</span>
        </div>
      </header>

      {/* Formulir Input Parameter (Bukan Kartu Raksasa) */}
      <section className="compare-config-bar" aria-label="Konfigurasi Parameter Komparasi">
        <div className="compare-inputs-grid">
          <Field
            label="Reference String"
            id="compareRefString"
            value={refStringInput}
            onChange={(e) => {
              setRefStringInput(e.target.value)
              setIsBeladyMode(false)
            }}
            placeholder="Contoh: 7 0 1 2 0 3"
            hint="Pisahkan angka dengan spasi atau koma (maks. 30 angka)"
            error={comparisonData.valid ? null : comparisonData.error || inputError}
          />

          <Select
            label="Kapasitas Frame"
            id="compareFrameCount"
            value={frameCount}
            onChange={(e) => setFrameCount(Number(e.target.value))}
            options={['1', '2', '3', '4', '5', '6', '7'].map((n) => ({
              value: n,
              label: `${n} Frame Slot`,
            }))}
          />

          <div className="compare-preset-buttons">
            <Button variant="secondary" onClick={handleApplyClassic} className="btn-sm">
              Dataset Standar
            </Button>
            <Button variant="secondary" onClick={handleApplyBelady} className="btn-sm">
              Uji Anomali Belady
            </Button>
          </div>
        </div>

        {/* Informasi Khusus Analisis Anomali Belady */}
        {isBeladyMode && comparisonData.valid && (
          <div className="belady-scientific-box" role="region" aria-label="Analisis Anomali Belady">
            <span className="belady-title">Eksperimen Anomali Belady pada FIFO:</span>
            <p className="belady-content">
              Pada deretan referensi <code>{PRESET_BELADY}</code>:
              <br />
              • Kapasitas <strong>3 Frame</strong> menghasilkan <strong>{comparisonData.belady.fifo3.totalFault} Page Fault</strong>.
              <br />
              • Kapasitas <strong>4 Frame</strong> menghasilkan <strong>{comparisonData.belady.fifo4.totalFault} Page Fault</strong>.
            </p>
            <p style={{ fontSize: 'var(--font-size-12)', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
              <strong>Analisis:</strong> Penambahan kapasitas memori fisik sebesar 33% justru meningkatkan kegagalan halaman (+1 fault). Hal ini membuktikan bahwa FIFO tidak memenuhi properti stack (inclusion property), berbeda dengan LRU dan Optimal.
            </p>
          </div>
        )}
      </section>

      {comparisonData.valid && (
        <>
          {/* 1. TABEL KOMPARASI PERFORMA */}
          <section aria-label="Tabel Evaluasi Kinerja Algoritma">
            <div className="compare-table-container">
              <table className="compare-data-table">
                <thead>
                  <tr>
                    <th scope="col">Algoritma</th>
                    <th scope="col">Karakteristik Mekanisme</th>
                    <th scope="col">Page Hit</th>
                    <th scope="col">Page Fault</th>
                    <th scope="col">Hit Ratio</th>
                    <th scope="col">Evaluasi</th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonData.list.map((row) => {
                    const isBest = row.totalFault === comparisonData.minFault
                    return (
                      <tr key={row.id} className={isBest ? 'best-algo-row' : ''}>
                        <td>
                          <strong>{row.name}</strong>
                        </td>
                        <td style={{ color: 'var(--color-text-secondary)' }}>{row.desc}</td>
                        <td className="mono-cell">{row.totalHit}</td>
                        <td className="mono-cell">{row.totalFault}</td>
                        <td className="mono-cell">{row.hitRatio}%</td>
                        <td>
                          {isBest ? (
                            <Badge variant="hit">FAULT TERENDAH</Badge>
                          ) : (
                            <span style={{ fontSize: 'var(--font-size-12)', color: 'var(--color-text-muted)' }}>Standar</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* 2. GRAFIK BATANG HORIZONTAL PROPORSIONAL (Scientific Data Visualization) */}
          <section className="scientific-chart-panel" aria-label="Grafik Komparasi Page Fault">
            <div className="chart-header">
              <h2 className="chart-title">Visualisasi Komparasi Page Fault (Semakin Pendek Semakin Baik)</h2>
              <span style={{ fontSize: 'var(--font-size-11)', fontFamily: 'var(--font-mono)', color: 'var(--color-text-muted)' }}>
                SKALA RELATIF 0 – {maxFaultInChart} FAULT
              </span>
            </div>

            <div className="chart-body" role="img" aria-label="Diagram batang perbandingan page fault">
              {comparisonData.list.map((row) => {
                const percent = (row.totalFault / maxFaultInChart) * 100
                const isOptimal = row.id === 'Optimal'

                return (
                  <div key={row.id} className="chart-row">
                    <span className="chart-label">{row.name}</span>
                    <div className="chart-track">
                      <div
                        className={`chart-bar ${isOptimal ? 'is-optimal' : ''}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <span className="chart-metric">{row.totalFault} Fault</span>
                  </div>
                )
              })}

              <div className="chart-axis-scale">
                <span />
                <div className="axis-ticks">
                  <span>0</span>
                  <span className="axis-tick-mid">{Math.round(maxFaultInChart * 0.25)}</span>
                  <span className="axis-tick-mid">{Math.round(maxFaultInChart * 0.5)}</span>
                  <span className="axis-tick-mid">{Math.round(maxFaultInChart * 0.75)}</span>
                  <span>{maxFaultInChart} Fault</span>
                </div>
                <span />
              </div>
            </div>
          </section>

          {/* 3. KESIMPULAN ANALISIS INFORMATIF */}
          <section className="analysis-narrative-panel" aria-live="polite">
            <strong style={{ display: 'block', marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-13)', textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--color-accent)' }}>
              Sintesis Analisis Kinerja:
            </strong>
            <p>{comparisonData.conclusion}</p>
          </section>

          {/* 4. TIGA TABEL MATRIKS LANGKAH BERSEBELAHAN */}
          <section className="comparison-detail-section" aria-label="Detail Langkah Pergantian Tiap Algoritma">
            <div style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: 'var(--space-6)' }}>
              <h2 style={{ fontSize: 'var(--font-size-14)', fontWeight: 600, textTransform: 'uppercase', color: 'var(--color-text)' }}>
                Inspeksi Langkah Alokasi Frame per Algoritma
              </h2>
            </div>

              <div className="subtables-stack">
                {comparisonData.list.map((row) => (
                  <div key={row.id} className="subtable-container">
                    <div className="subtable-header">
                      <span className="subtable-name">
                        {row.name} — Total: {row.totalFault} Fault, {row.totalHit} Hit ({row.hitRatio}% Hit Ratio)
                      </span>
                      {row.totalFault === comparisonData.minFault && (
                        <Badge variant="hit">Optimal</Badge>
                      )}
                    </div>
                    <FrameTable
                      steps={row.steps}
                      frameCount={frameCount}
                      caption={`Visualisasi langkah ${row.name}`}
                    />
                  </div>
                ))}
              </div>
          </section>
        </>
      )}
    </div>
  )
}
