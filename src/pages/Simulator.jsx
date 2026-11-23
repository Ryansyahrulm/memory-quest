import { useState } from 'react'
import { useSimulation } from '../hooks/useSimulation'
import { Button, Field, Select, StatBlock, Badge, FrameTable } from '../components'
import './Simulator.css'

export default function Simulator() {
  const {
    refStringInput,
    setRefStringInput,
    frameCount,
    setFrameCount,
    algorithmId,
    setAlgorithmId,
    inputError,
    runSimulation,
    fillClassic,
    randomize,
    result,
    currentStepIndex,
    currentExplanation,
    isPlaying,
    speed,
    setSpeed,
    nextStep,
    prevStep,
    resetPlayback,
    togglePlay,
  } = useSimulation()

  const [limitToCurrentStep, setLimitToCurrentStep] = useState(true)

  const handleSubmit = (e) => {
    e.preventDefault()
    runSimulation()
  }

  const totalSteps = result?.steps?.length || 0
  const activeStep = result?.steps?.[currentStepIndex] || null

  return (
    <div className="simulator-workbench">
      {/* Header Halaman Simulasi */}
      <header className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-8)' }}>
          <div>
            <h1 className="page-title">
              Simulasi Pergantian Halaman Memori
            </h1>
            <p className="page-subtitle">
              Eksplorasi alokasi frame fisik dan mekanisme algoritma demand paging langkah demi langkah.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-6)', alignItems: 'center' }}>
            <span className="academic-tag">ALGORITMA: {algorithmId}</span>
            <span className="academic-tag">FRAME: {frameCount} SLOT</span>
          </div>
        </div>
      </header>

      <div className="simulator-workspace-grid">
        {/* Panel Kiri: Konfigurasi Parameter Simulasi */}
        <aside className="config-panel">
          <div className="panel-header">
            <h2 className="panel-title">Parameter Simulasi</h2>
            <p className="panel-desc">Tentukan reference string, alokasi frame, dan algoritma.</p>
          </div>

          <form onSubmit={handleSubmit} className="simulator-form" noValidate>
            <Field
              label="Reference String"
              id="refString"
              value={refStringInput}
              onChange={(e) => setRefStringInput(e.target.value)}
              placeholder="Contoh: 7 0 1 2 0 3"
              hint="Maks. 30 angka (0-99), pisahkan spasi atau koma"
              error={inputError}
              required
            />

            <div className="config-quick-actions">
              <Button
                variant="secondary"
                onClick={fillClassic}
                type="button"
                className="btn-sm"
              >
                Isi Standar (Silberschatz)
              </Button>
              <Button
                variant="secondary"
                onClick={randomize}
                type="button"
                className="btn-sm"
              >
                Acak
              </Button>
            </div>

            <Select
              label="Jumlah Frame Fisik"
              id="frameCount"
              value={frameCount}
              onChange={(e) => setFrameCount(Number(e.target.value))}
              options={['1', '2', '3', '4', '5', '6', '7'].map((n) => ({
                value: n,
                label: `${n} Frame Slot`,
              }))}
            />

            <Select
              label="Algoritma Pergantian"
              id="algorithmId"
              value={algorithmId}
              onChange={(e) => setAlgorithmId(e.target.value)}
              options={[
                { value: 'FIFO', label: 'First-In, First-Out (FIFO)' },
                { value: 'LRU', label: 'Least Recently Used (LRU)' },
                { value: 'Optimal', label: 'Optimal (Belady)' },
              ]}
            />

            <Button variant="primary" type="submit" style={{ marginTop: 'var(--space-4)' }}>
              Terapkan & Jalankan
            </Button>
          </form>
        </aside>

        {/* Panel Kanan: Area Visualisasi Utama & Data Grid */}
        <main className="simulator-main-area">
          {result && totalSteps > 0 ? (
            <>
              {/* 1. AREA VISUALISASI FRAME FISIK (Fokus Utama) */}
              <section className="frame-visualizer-panel" aria-label="Visualisasi Slot Frame RAM Fisik">
                <div className="visualizer-topbar">
                  <div className="visualizer-title">
                    <span>Visualisasi Slot Frame Memori Fisik</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--font-size-11)', color: 'var(--color-text-muted)' }}>
                      [WAKTU t{currentStepIndex + 1}]
                    </span>
                  </div>

                  <div className="current-access-display">
                    <span>Akses Halaman:</span>
                    <span className="target-page-pill">{activeStep?.page}</span>
                    {activeStep?.isHit ? (
                      <Badge variant="hit">PAGE HIT</Badge>
                    ) : (
                      <Badge variant="fault">PAGE FAULT</Badge>
                    )}
                  </div>
                </div>

                {/* Grid Slot RAM Fisik */}
                <div className="ram-slots-grid">
                  {Array.from({ length: frameCount }, (_, fIdx) => {
                    const pageVal = activeStep?.frames[fIdx]
                    const isTarget = activeStep?.frameIndex === fIdx
                    const isHit = activeStep?.isHit
                    const isEmpty = pageVal === undefined

                    let slotClass = 'ram-slot-card'
                    let caption = 'TETAP'
                    let captionClass = 'caption-stable'

                    if (isEmpty) {
                      slotClass += ' is-empty-frame'
                      caption = 'KOSONG'
                      captionClass = 'caption-empty'
                    } else if (isTarget) {
                      if (isHit) {
                        slotClass += ' is-hit-frame'
                        caption = 'PAGE HIT'
                        captionClass = 'caption-hit'
                      } else {
                        slotClass += ' is-active-frame'
                        caption = activeStep?.replaced !== null ? 'DIGANTIKAN' : 'DIALOKASIKAN'
                        captionClass = 'caption-active'
                      }
                    }

                    return (
                      <div key={fIdx} className={slotClass}>
                        <span className="slot-index-label">Frame {fIdx + 1}</span>
                        <span className={`slot-page-value ${isEmpty ? 'is-empty' : ''}`}>
                          {isEmpty ? '—' : pageVal}
                        </span>
                        <span className={`slot-status-caption ${captionClass}`}>
                          {caption}
                        </span>
                      </div>
                    )
                  })}
                </div>

                {/* Penjelasan Akademis Langkah Aktif */}
                <div
                  className="step-narration-box"
                  aria-live="polite"
                  aria-atomic="true"
                >
                  {currentExplanation || 'Tekan tombol Putar atau Berikutnya untuk mengamati proses simulasi.'}
                </div>
              </section>

              {/* 2. TOOLBAR KONTROL PEMUTARAN (Debugger Toolbar Style) */}
              <div className="playback-toolbar">
                <div className="playback-nav-group">
                  <Button
                    variant="secondary"
                    onClick={prevStep}
                    disabled={currentStepIndex <= 0}
                    aria-label="Langkah sebelumnya"
                    className="btn-sm"
                  >
                    ← Sebelumnya
                  </Button>
                  <Button
                    variant="primary"
                    onClick={togglePlay}
                    aria-label={isPlaying ? 'Jeda otomatis' : 'Putar otomatis'}
                    className="btn-sm"
                  >
                    {isPlaying ? 'Jeda' : 'Putar Otomatis'}
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={nextStep}
                    disabled={currentStepIndex >= totalSteps - 1}
                    aria-label="Langkah berikutnya"
                    className="btn-sm"
                  >
                    Berikutnya →
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={resetPlayback}
                    disabled={currentStepIndex === 0 && !isPlaying}
                    aria-label="Reset langkah ke awal"
                    className="btn-sm"
                  >
                    Reset
                  </Button>
                </div>

                <span className="playback-counter">
                  Langkah {currentStepIndex + 1} / {totalSteps}
                </span>

                <div className="playback-speed-control">
                  <span>Kecepatan:</span>
                  <div className="speed-toggle-group" role="group" aria-label="Kecepatan pemutaran">
                    <button
                      type="button"
                      className={`speed-option-btn ${speed === 'slow' ? 'is-active' : ''}`}
                      onClick={() => setSpeed('slow')}
                    >
                      Lambat
                    </button>
                    <button
                      type="button"
                      className={`speed-option-btn ${speed === 'normal' ? 'is-active' : ''}`}
                      onClick={() => setSpeed('normal')}
                    >
                      Normal
                    </button>
                    <button
                      type="button"
                      className={`speed-option-btn ${speed === 'fast' ? 'is-active' : ''}`}
                      onClick={() => setSpeed('fast')}
                    >
                      Cepat
                    </button>
                  </div>
                </div>
              </div>

              {/* 3. TABEL RIWAYAT SIMULASI (History Matrix) */}
              <section aria-label="Riwayat Matriks Alokasi Frame">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-8)' }}>
                  <span style={{ fontSize: 'var(--font-size-12)', fontWeight: 600, textTransform: 'uppercase', color: 'var(--color-text-muted)' }}>
                    Matriks Riwayat Alokasi Halaman per Waktu
                  </span>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-6)', fontSize: 'var(--font-size-12)', cursor: 'pointer', color: 'var(--color-text-secondary)' }}>
                    <input
                      type="checkbox"
                      checked={limitToCurrentStep}
                      onChange={(e) => setLimitToCurrentStep(e.target.checked)}
                    />
                    Batasi visualisasi sampai langkah saat ini
                  </label>
                </div>

                <FrameTable
                  steps={result.steps}
                  frameCount={frameCount}
                  currentStepIndex={currentStepIndex}
                  limitToCurrentStep={limitToCurrentStep}
                />
                
                <span style={{ fontSize: 'var(--font-size-11)', color: 'var(--color-text-muted)', marginTop: 'var(--space-4)', display: 'block' }}>
                  Petunjuk Pintasan Keyboard: [←] Langkah Mundur | [→] Langkah Maju | [Spasi] Putar / Jeda
                </span>
              </section>

              {/* 4. STATISTIK HASIL RINGKAS & MUDAH DIBACA */}
              <section className="telemetry-grid" aria-label="Metrik Telemetri Simulasi">
                <StatBlock
                  label="Total Hit"
                  value={result.totalHit}
                  variant="hit"
                  description="Ditemukan di RAM"
                />
                <StatBlock
                  label="Total Fault"
                  value={result.totalFault}
                  variant="fault"
                  description="Pergantian frame"
                />
                <StatBlock
                  label="Hit Ratio"
                  value={`${result.hitRatio}%`}
                  variant="accent"
                  description="Efisiensi demand paging"
                />
                <StatBlock
                  label="Fault Ratio"
                  value={`${(100 - result.hitRatio).toFixed(2)}%`}
                  variant="default"
                  description="Frekuensi interupsi I/O"
                />
              </section>
            </>
          ) : (
            <div style={{ padding: 'var(--space-32)', textAlign: 'center', backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius)' }}>
              <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-13)' }}>
                {inputError || 'Masukkan parameter simulasi di panel samping dan klik "Terapkan & Jalankan".'}
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
