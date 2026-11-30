import { useState, useEffect, useMemo, useCallback } from 'react'
import { Button, Badge, StatBlock } from '../components'
import { simulate as simulateFIFO } from '../algorithms/fifo'
import { simulate as simulateLRU } from '../algorithms/lru'
import { simulate as simulateOptimal } from '../algorithms/optimal'
import { getStepExplanation } from '../utils/explanation'
import './Quest.css'

const LEVELS = {
  mudah: {
    id: 'mudah',
    label: 'Mudah',
    algoId: 'FIFO',
    algoName: 'FIFO',
    frameCount: 3,
    pagesCount: 8,
    maxPageNum: 5,
    simulate: simulateFIFO,
  },
  sedang: {
    id: 'sedang',
    label: 'Sedang',
    algoId: 'LRU',
    algoName: 'LRU',
    frameCount: 3,
    pagesCount: 12,
    maxPageNum: 6,
    simulate: simulateLRU,
  },
  sulit: {
    id: 'sulit',
    label: 'Sulit',
    algoId: 'Optimal',
    algoName: 'Optimal',
    frameCount: 4,
    pagesCount: 15,
    maxPageNum: 7,
    simulate: simulateOptimal,
  },
}

// Pseudo-random generator sederhana berbasis seed (linear congruential generator)
function generateSeededArray(seed, count, maxVal) {
  let s = seed % 2147483647
  if (s <= 0) s += 2147483646
  const result = []
  for (let i = 0; i < count; i++) {
    s = (s * 16807) % 2147483647
    result.push(s % (maxVal + 1))
  }
  return result
}

export default function Quest() {
  const [levelKey, setLevelKey] = useState('mudah')
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 10000) + 1)

  // State Permainan
  const [stepIndex, setStepIndex] = useState(0)
  const [lives, setLives] = useState(3)
  const [score, setScore] = useState(0)
  const [phase, setPhase] = useState('guess_hit_fault') // 'guess_hit_fault' | 'select_victim' | 'step_done' | 'game_over'
  const [feedback, setFeedback] = useState(null)
  const [hintUsed, setHintUsed] = useState(false)
  const [hintText, setHintText] = useState('')
  const [mistakes, setMistakes] = useState([])
  const [correctAnswersCount, setCorrectAnswersCount] = useState(0)

  const activeLevel = LEVELS[levelKey]

  // Hitung deretan referensi dan simulasikan ground truth
  const { referenceString, simResult } = useMemo(() => {
    const refs = generateSeededArray(seed, activeLevel.pagesCount, activeLevel.maxPageNum)
    const result = activeLevel.simulate(refs, activeLevel.frameCount)
    return { referenceString: refs, simResult: result }
  }, [seed, activeLevel])

  // Skor tertinggi dari localStorage
  const storageKey = `mq_highscore_${levelKey}`
  const [highScore, setHighScore] = useState(() => {
    try {
      return Number(localStorage.getItem(storageKey)) || 0
    } catch {
      return 0
    }
  })

  // Selesaikan game dan update high score jika perlu
  const finishGame = useCallback((finalScore) => {
    setPhase('game_over')
    if (finalScore > highScore) {
      setHighScore(finalScore)
      try {
        localStorage.setItem(storageKey, String(finalScore))
      } catch {
        // Abaikan jika localStorage tidak tersedia
      }
    }
  }, [highScore, storageKey])

  // Mulai ulang game
  const resetGame = useCallback((newSeed = seed) => {
    setSeed(newSeed)
    setStepIndex(0)
    setLives(3)
    setScore(0)
    setPhase('guess_hit_fault')
    setFeedback(null)
    setHintUsed(false)
    setHintText('')
    setMistakes([])
    setCorrectAnswersCount(0)
  }, [seed])

  // Ganti level
  const handleSelectLevel = (newKey) => {
    setLevelKey(newKey)
    try {
      const stored = Number(localStorage.getItem(`mq_highscore_${newKey}`)) || 0
      setHighScore(stored)
    } catch {
      setHighScore(0)
    }
    setStepIndex(0)
    setLives(3)
    setScore(0)
    setPhase('guess_hit_fault')
    setFeedback(null)
    setHintUsed(false)
    setHintText('')
    setMistakes([])
    setCorrectAnswersCount(0)
  }

  // Kondisi frame sebelum langkah saat ini dieksekusi
  const currentGroundStep = simResult.steps[stepIndex] || null
  const prevFrames = useMemo(() => {
    if (stepIndex === 0) return []
    return simResult.steps[stepIndex - 1]?.frames || []
  }, [simResult, stepIndex])

  // Cek jika frame memori sebelum langkah ini sudah penuh
  const isMemoryFull = prevFrames.length >= activeLevel.frameCount

  // Handler tebakan Hit / Fault
  const handleGuess = useCallback((playerGuessIsHit) => {
    if (!currentGroundStep) return

    const actualIsHit = currentGroundStep.isHit
    const currentPage = currentGroundStep.page

    if (playerGuessIsHit === actualIsHit) {
      // Tebakan Benar
      if (actualIsHit || !isMemoryFull) {
        // Jika Hit atau (Fault tetapi memori belum penuh), langkah selesai langsung
        const points = hintUsed ? 10 : 15
        const newScore = score + points
        setScore(newScore)
        setCorrectAnswersCount((c) => c + 1)
        setFeedback({
          type: 'success',
          text: `Tepat! Halaman ${currentPage} ${actualIsHit ? 'sudah ada di memori (Page Hit)' : 'belum ada di memori dan dimuat ke frame kosong (Page Fault)'}. (+${points} poin)`,
        })
        setPhase('step_done')
      } else {
        // Fault dan memori penuh: pemain harus memilih frame yang digantikan
        setFeedback({
          type: 'hint',
          text: `Page Fault teridentifikasi. Seluruh ${activeLevel.frameCount} slot frame fisik telah terisi. Klik slot frame yang harus digantikan menurut aturan ${activeLevel.algoName}.`,
        })
        setPhase('select_victim')
      }
    } else {
      // Tebakan Salah
      const newLives = lives - 1
      setLives(newLives)
      const explanation = getStepExplanation(currentGroundStep, activeLevel.algoId)

      setMistakes((prev) => [
        ...prev,
        {
          step: stepIndex + 1,
          page: currentPage,
          yourAnswer: playerGuessIsHit ? 'Hit' : 'Fault',
          correctAnswer: actualIsHit ? 'Hit' : 'Fault',
          explanation,
        },
      ])

      setFeedback({
        type: 'error',
        text: `Kurang tepat. Halaman ${currentPage} sebenarnya adalah ${actualIsHit ? 'Page Hit' : 'Page Fault'}. ${explanation}`,
      })

      if (newLives <= 0) {
        finishGame(score)
      } else {
        setPhase('step_done')
      }
    }
  }, [currentGroundStep, isMemoryFull, hintUsed, score, activeLevel, lives, stepIndex, finishGame])

  // Handler memilih frame korban pergantian (select victim)
  const handleSelectVictim = useCallback((selectedFrameIndex) => {
    if (phase !== 'select_victim' || !currentGroundStep) return

    const correctFrameIndex = currentGroundStep.frameIndex
    const replacedPage = currentGroundStep.replaced
    const currentPage = currentGroundStep.page

    if (selectedFrameIndex === correctFrameIndex) {
      // Pilihan Benar
      const points = hintUsed ? 10 : 15
      const newScore = score + points
      setScore(newScore)
      setCorrectAnswersCount((c) => c + 1)
      setFeedback({
        type: 'success',
        text: `Tepat sekali! Halaman ${replacedPage} digantikan oleh ${currentPage} sesuai prinsip ${activeLevel.algoName}. (+${points} poin)`,
      })
      setPhase('step_done')
    } else {
      // Pilihan Salah
      const newLives = lives - 1
      setLives(newLives)
      const selectedPage = prevFrames[selectedFrameIndex]
      const explanation = getStepExplanation(currentGroundStep, activeLevel.algoId)

      setMistakes((prev) => [
        ...prev,
        {
          step: stepIndex + 1,
          page: currentPage,
          yourAnswer: `Mengganti hal. ${selectedPage}`,
          correctAnswer: `Mengganti hal. ${replacedPage}`,
          explanation,
        },
      ])

      setFeedback({
        type: 'error',
        text: `Kurang tepat. Bukan halaman ${selectedPage} yang digantikan. ${explanation}`,
      })

      if (newLives <= 0) {
        finishGame(score)
      } else {
        setPhase('step_done')
      }
    }
  }, [phase, currentGroundStep, hintUsed, score, activeLevel, lives, prevFrames, stepIndex, finishGame])

  // Lanjut ke langkah berikutnya
  const handleNextStep = useCallback(() => {
    if (stepIndex + 1 >= activeLevel.pagesCount) {
      // Semua langkah selesai
      finishGame(score)
    } else {
      setStepIndex((prev) => prev + 1)
      setPhase('guess_hit_fault')
      setFeedback(null)
      setHintUsed(false)
      setHintText('')
    }
  }, [stepIndex, activeLevel.pagesCount, finishGame, score])

  // Berikan petunjuk (hint)
  const handleUseHint = () => {
    if (hintUsed || !currentGroundStep) return
    setHintUsed(true)

    let clue
    switch (activeLevel.algoId) {
      case 'FIFO':
        clue = 'Petunjuk Teoretis FIFO: Identifikasi halaman di antara frame yang masuk paling awal dalam urutan waktu.'
        break
      case 'LRU':
        clue = 'Petunjuk Teoretis LRU: Periksa waktu akses lampau masing-masing frame. Halaman yang paling lama tidak diakses adalah korbannya.'
        break
      case 'Optimal':
        clue = 'Petunjuk Teoretis Optimal: Analisis sisa deretan halaman mendatang. Cari halaman di frame yang waktu pemakaiannya paling jauh atau tidak pernah diakses lagi.'
        break
      default:
        clue = 'Analisis riwayat akses memori.'
    }

    setHintText(clue)
  }

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return

      if (phase === 'guess_hit_fault') {
        if (e.key === 'h' || e.key === 'H') {
          e.preventDefault()
          handleGuess(true)
        } else if (e.key === 'f' || e.key === 'F') {
          e.preventDefault()
          handleGuess(false)
        }
      } else if (phase === 'select_victim') {
        const num = parseInt(e.key, 10)
        if (num >= 1 && num <= activeLevel.frameCount) {
          e.preventDefault()
          handleSelectVictim(num - 1)
        }
      } else if (phase === 'step_done') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          handleNextStep()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [phase, handleGuess, handleSelectVictim, handleNextStep, activeLevel.frameCount])

  const accuracy = stepIndex > 0 || phase === 'game_over'
    ? Math.round((correctAnswersCount / Math.max(1, stepIndex + (phase === 'step_done' || phase === 'game_over' ? 1 : 0))) * 100)
    : 100

  return (
    <div className="quest-workbench">
      <header className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-8)' }}>
          <div>
            <h1 className="page-title">Mode Quest: Laboratorium Evaluasi Interaktif</h1>
            <p className="page-subtitle">
              Uji pemahaman demand paging dengan memprediksi status akses dan menentukan frame korban secara tepat.
            </p>
          </div>
          <span className="academic-tag">EVALUASI KOMPETENSI</span>
        </div>
      </header>

      {/* Toolbar Pemilihan Level Kesulitan */}
      <section className="quest-level-toolbar" aria-label="Pemilihan Tingkat Kesulitan">
            <div className="quest-level-selector">
              <span className="quest-level-label">
                Tingkat Kesulitan:
              </span>
              <div className="level-buttons-group">
                {Object.values(LEVELS).map((lvl) => (
                  <button
                    key={lvl.id}
                    type="button"
                    className={`level-btn ${levelKey === lvl.id ? 'is-active' : ''}`}
                    onClick={() => handleSelectLevel(lvl.id)}
                  >
                    {lvl.label} ({lvl.algoName}, {lvl.frameCount} Frame)
                  </button>
                ))}
              </div>
            </div>

            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--font-size-11)', color: 'var(--color-text-muted)' }}>
              Seed ID: #{seed}
            </span>
          </section>

          {/* Bar Telemetri Quest */}
          <section className="quest-telemetry-row" aria-label="Telemetri Status Pemain">
            <div className="quest-telemetry-cell">
              <span className="telemetry-cell-label">Sisa Nyawa</span>
              <span className="telemetry-cell-value is-lives">{lives} / 3</span>
            </div>
            <div className="quest-telemetry-cell">
              <span className="telemetry-cell-label">Perolehan Skor</span>
              <span className="telemetry-cell-value is-score">{score} Poin</span>
            </div>
            <div className="quest-telemetry-cell">
              <span className="telemetry-cell-label">Skor Tertinggi ({activeLevel.label})</span>
              <span className="telemetry-cell-value">{highScore} Poin</span>
            </div>
            <div className="quest-telemetry-cell">
              <span className="telemetry-cell-label">Kemajuan Langkah</span>
              <span className="telemetry-cell-value">
                {Math.min(stepIndex + 1, activeLevel.pagesCount)} / {activeLevel.pagesCount}
              </span>
            </div>
          </section>

          {/* Papan Tantangan Interaktif */}
          {phase !== 'game_over' ? (
            <section className="quest-challenge-board" aria-label="Papan Pertanyaan dan Frame Memori">
              {/* Header Pertanyaan Halaman yang Diminta */}
              <div className="quest-question-header">
                <div className="target-page-container">
                  <span style={{ fontSize: 'var(--font-size-14)', fontWeight: 600, color: 'var(--color-text)' }}>
                    Halaman yang Diminta Prosesor:
                  </span>
                  <span className="target-page-display">
                    {currentGroundStep?.page}
                  </span>
                </div>

                <span style={{ fontSize: 'var(--font-size-12)', fontFamily: 'var(--font-mono)', color: 'var(--color-text-muted)' }}>
                  Langkah {stepIndex + 1} dari {activeLevel.pagesCount}
                </span>
              </div>

              {/* Kondisi Frame Memori Saat Ini */}
              <div className="quest-ram-section">
                    <div className="quest-ram-header">
                      <span className="quest-ram-title">
                        Kondisi {activeLevel.frameCount} Slot Frame Memori Fisik:
                      </span>
                      {phase === 'select_victim' && (
                <span className="quest-ram-prompt">
                  PILIH FRAME YANG AKAN DIKELUARKAN
                </span>
              )}
            </div>

            <div className="quest-slots-grid">
              {Array.from({ length: activeLevel.frameCount }, (_, idx) => {
                const val = prevFrames[idx]
                const isSelectable = phase === 'select_victim'
                const isEmpty = val === undefined

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={!isSelectable}
                    onClick={() => handleSelectVictim(idx)}
                    className={`quest-slot-btn ${isSelectable ? 'is-victim-selectable' : ''}`}
                    aria-label={`Frame ${idx + 1}: ${!isEmpty ? `berisi halaman ${val}` : 'kosong'}`}
                  >
                    <span style={{ fontSize: 'var(--font-size-11)', fontFamily: 'var(--font-mono)', color: 'var(--color-text-muted)' }}>
                      Frame {idx + 1}
                    </span>
                    <span className="slot-btn-num">
                      {!isEmpty ? val : '—'}
                    </span>
                    <span style={{ fontSize: 'var(--font-size-11)', color: isSelectable ? 'var(--color-frame-active)' : 'var(--color-text-muted)' }}>
                      {isSelectable ? `[Pilih ${idx + 1}]` : isEmpty ? 'Kosong' : 'Terisi'}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

                    {/* Sisa Deretan Halaman Mendatang (Dukungan Analisis Optimal) */}
                      <div className="quest-upcoming-refs">
                        Sisa deretan halaman mendatang:{' '}
                        <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-text)' }}>
                          {referenceString.slice(stepIndex + 1).join(', ') || '(akhir deretan)'}
                        </span>
                      </div>

                      {/* Kotak Petunjuk jika Diaktifkan */}
                      {hintText && (
                        <div className="quest-feedback-alert is-hint" role="note">
                          {hintText}
                        </div>
                      )}

                      {/* Kotak Umpan Balik Jawaban */}
                      {feedback && (
                        <div
                          className={`quest-feedback-alert ${feedback.type === 'success' ? 'is-success' : feedback.type === 'error' ? 'is-error' : 'is-hint'}`}
                          role="alert"
                        >
                          {feedback.text}
                        </div>
                      )}

                      {/* Tombol Kontrol Interaksi */}
                      <div className="quest-action-controls">
                        {phase === 'guess_hit_fault' && (
                          <>
                            <Button variant="primary" onClick={() => handleGuess(true)}>
                              Tebak Hit (H)
                            </Button>
                            <Button variant="secondary" onClick={() => handleGuess(false)}>
                              Tebak Fault (F)
                            </Button>
                            {!hintUsed && (
                                <Button variant="secondary" onClick={handleUseHint} className="btn-sm quest-hint-btn">
                                  Gunakan Petunjuk (-5 Poin)
                                </Button>
                )}
                              </>
                            )}

                            {phase === 'step_done' && (
                              <Button variant="primary" onClick={handleNextStep}>
                                {stepIndex + 1 >= activeLevel.pagesCount ? 'Buka Laporan Evaluasi' : 'Langkah Berikutnya (Spasi) →'}
                              </Button>
                            )}
                          </div>

                        <span style={{ fontSize: 'var(--font-size-11)', color: 'var(--color-text-muted)' }}>
                          Pintasan Keyboard: [H] Prediksi Hit | [F] Prediksi Fault | [1..{activeLevel.frameCount}] Pilih Slot Frame | [Enter / Spasi] Lanjutkan
                        </span>
                      </section>
                      ) : (
                      /* Laporan Hasil Akhir Evaluasi */
                      <section className="evaluation-report-panel" aria-label="Laporan Hasil Evaluasi">
                        <div style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: 'var(--space-8)' }}>
                          <h2 style={{ fontSize: 'var(--font-size-16)', fontWeight: 700, textTransform: 'uppercase', color: lives > 0 ? 'var(--color-hit)' : 'var(--color-fault)' }}>
                            {lives > 0 ? 'Evaluasi Selesai: Tantangan Berhasil Dituntaskan' : 'Evaluasi Berakhir: Seluruh Nyawa Habis'}
                          </h2>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 'var(--space-12)' }}>
                          <StatBlock label="Skor Akhir" value={score} variant="accent" description="Poin diperoleh" />
                          <StatBlock label="Skor Tertinggi" value={highScore} variant="default" description="Tersimpan di browser" />
                          <StatBlock label="Akurasi" value={`${accuracy}%`} variant={accuracy >= 70 ? 'hit' : 'fault'} description="Tingkat ketepatan" />
                          <StatBlock label="Sisa Nyawa" value={lives} variant={lives > 0 ? 'hit' : 'fault'} description="Dari 3 nyawa" />
                        </div>

                        {/* Log Evaluasi Kesalahan */}
                        <div>
                          <span style={{ fontSize: 'var(--font-size-13)', fontWeight: 600, textTransform: 'uppercase', color: 'var(--color-text)', display: 'block', marginBottom: 'var(--space-8)' }}>
                            Catatan Kesalahan dan Rekomendasi Pemahaman:
                          </span>
                          {mistakes.length === 0 ? (
                            <div style={{ padding: 'var(--space-12)', backgroundColor: 'var(--color-hit-subtle)', border: '1px solid var(--color-hit-border)', borderRadius: 'var(--radius)', color: 'var(--color-hit)', fontSize: 'var(--font-size-13)' }}>
                              Sempurna! Anda menyelesaikan seluruh langkah tanpa kesalahan. Konsep algoritma {activeLevel.algoName} telah Anda kuasai dengan baik.
                            </div>
                          ) : (
                            <div className="mistakes-table-wrapper">
                              <table className="mistakes-table">
                                <thead>
                                  <tr>
                                    <th scope="col">Langkah</th>
                                    <th scope="col">Akses</th>
                                    <th scope="col">Jawaban Anda</th>
                                    <th scope="col">Jawaban Benar</th>
                                    <th scope="col">Penjelasan Akademis</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {mistakes.map((m, idx) => (
                                    <tr key={idx}>
                                      <td style={{ fontFamily: 'var(--font-mono)' }}>t{m.step}</td>
                                      <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{m.page}</td>
                                      <td>
                                        <Badge variant="fault">{m.yourAnswer}</Badge>
                                      </td>
                                      <td>
                                        <Badge variant="hit">{m.correctAnswer}</Badge>
                                      </td>
                                      <td style={{ color: 'var(--color-text-secondary)' }}>{m.explanation}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>

                          <div className="quest-report-actions">
                            <Button variant="primary" onClick={() => resetGame(seed)}>
                              Ulangi Dataset Ini (Seed #{seed})
                            </Button>
                            <Button variant="secondary" onClick={() => resetGame(Math.floor(Math.random() * 10000) + 1)}>
                              Acak Dataset Baru
                            </Button>
                          </div>
                      </section>
      )}
                    </div>
                    )
}
