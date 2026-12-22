import { useState, useMemo, useEffect, useRef } from 'react'
import type { GameResult } from '../types'
import { generateGrid, type PlacedWord } from './words'
import { playSuccess, playWrong, playWin, playGameOver, playTick, startBgm, stopBgm } from '../../lib/sounds'

type Props = {
  stageId: number;
  onComplete: (result: GameResult) => void;
  onExit: () => void;
}

type Cell = { row: number; col: number }

const GAME_DURATION = 180  // dari 120 → 180 (3 menit)
const PENALTY_SECONDS = 5
const WRONG_THRESHOLD = 2 // setelah 2x salah, tampilkan petunjuk

export default function Game({ stageId, onComplete, onExit }: Props) {
  const { grid, placed: initialPlaced } = useMemo(() => generateGrid(7), [stageId])
  const [placed, setPlaced] = useState<PlacedWord[]>(initialPlaced)
  const [selectedStart, setSelectedStart] = useState<Cell | null>(null)
  const [selectedEnd, setSelectedEnd] = useState<Cell | null>(null)
  const [score, setScore] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [gameWon, setGameWon] = useState(false)
  const [startTime] = useState(Date.now())
  const [wrongCell, setWrongCell] = useState<Cell | null>(null)
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION)
  const [wrongCount, setWrongCount] = useState(0)
  const [showHint, setShowHint] = useState(false)
  const completedRef = useRef(false)
  const handleExit = () => {
  if (gameWon || gameOver) {
    onExit()
    return
  }
  const confirmExit = confirm(
    'Yakin keluar? Credit sudah terpotong dan poin tidak akan didapat.'
  )
  if (confirmExit) {
    onExit()
  }
}

  // Timer countdown
  useEffect(() => {
    if (gameOver || gameWon) return

    const interval = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(interval)
          return 0
        }
        return t - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [gameOver, gameWon])

  useEffect(() => {
    if (timeLeft > 0 && timeLeft <= 20 && !gameOver && !gameWon) {
      playTick()
    }
  }, [timeLeft, gameOver, gameWon])

  //sound
  useEffect(() => {
    startBgm()
    return () => stopBgm()
  }, [])

  // Cek waktu habis
  useEffect(() => {
    if (timeLeft === 0 && !gameWon && !gameOver && !completedRef.current) {
      completedRef.current = true
      setGameOver(true)
      playGameOver()
      setTimeout(() => {
        onComplete({ score: 0, pointsEarned: 0, duration: GAME_DURATION })
      }, 2000)
    }
  }, [timeLeft, gameWon, gameOver, onComplete])

  // Auto-hide hint setelah 5 detik
  useEffect(() => {
    if (!showHint) return
    const t = setTimeout(() => setShowHint(false), 5000)
    return () => clearTimeout(t)
  }, [showHint])

  const selectedCells: Cell[] = useMemo(() => {
    if (!selectedStart) return []
    if (!selectedEnd) return [selectedStart]
    return getLineCells(selectedStart, selectedEnd)
  }, [selectedStart, selectedEnd])

  const handleCellClick = (row: number, col: number) => {
    if (gameOver || gameWon) return

    if (!selectedStart) {
      setSelectedStart({ row, col })
      return
    }

    const end = { row, col }
    setSelectedEnd(end)

    const matched = findMatchingWord(placed, selectedStart, end)

    setTimeout(() => {
      if (matched) {
        const newPlaced = placed.map(p =>
          p.word === matched.word ? { ...p, found: true } : p
        )
        setPlaced(newPlaced)
        setScore(s => s + 10)
        setWrongCount(0)
        setShowHint(false)
        playSuccess()

        if (newPlaced.every(p => p.found) && !completedRef.current) {
          completedRef.current = true
          playWin()
          setGameWon(true)
          const duration = Math.floor((Date.now() - startTime) / 1000)
          setTimeout(() => {
            onComplete({ score: score + 10, pointsEarned: 10, duration })
          }, 1000)
        }
      } else {
        // Salah: kurangi waktu 5 detik
        playWrong()
        setTimeLeft(t => Math.max(0, t - PENALTY_SECONDS))
        setWrongCell({ row: end.row, col: end.col })
        setTimeout(() => setWrongCell(null), 400)

        const newWrongCount = wrongCount + 1
        setWrongCount(newWrongCount)

        // Kalau sudah salah >= 2x, tampilkan petunjuk
        if (newWrongCount >= WRONG_THRESHOLD) {
          setShowHint(true)
        }
      }
      setSelectedStart(null)
      setSelectedEnd(null)
    }, 150)
  }

  const isHighlighted = (row: number, col: number) => {
    return selectedCells.some(c => c.row === row && c.col === col)
  }

  const isFound = (row: number, col: number) => {
    return placed.some(p => {
      if (!p.found) return false
      return wordCoversCell(p, row, col)
    })
  }

  // Format waktu mm:ss
  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${m}:${sec.toString().padStart(2, '0')}`
  }

  const timeDanger = timeLeft <= 20

  return (
    <div className="min-h-screen bg-gray-100 p-4 flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center mb-4 bg-white p-4 rounded-xl shadow">
        <button onClick={handleExit} className="text-gray-500 font-bold hover:text-red-600">← Keluar</button>
        <div className="text-center">
          <h2 className="font-bold">Cari Kata</h2>
          <p className="text-xs text-gray-500">Stage {stageId}</p>
          <p className="text-sm text-red-600 font-bold">
            {placed.filter(p => p.found).length} / {placed.length} Kata
          </p>
        </div>
        <div className="text-right">
          <div className="font-bold text-blue-600">Skor: {score}</div>
          <div className={`font-bold text-sm ${timeDanger ? 'text-red-600 animate-pulse' : 'text-gray-700'}`}>
            ⏱ {formatTime(timeLeft)}
          </div>
        </div>
      </div>

      {/* Daftar kata */}
      <div className="bg-white rounded-xl shadow p-3 mb-3 max-w-md mx-auto w-full">
        <p className="text-xs text-gray-500 mb-2">Cari kata-kata ini:</p>
        <div className="flex flex-wrap gap-2">
          {placed.map(p => (
            <span
              key={p.word}
              className={`text-sm px-2 py-1 rounded font-mono font-bold ${
                p.found
                  ? 'bg-green-100 text-green-700 line-through'
                  : 'bg-gray-100 text-gray-700'
              }`}
            >
              {p.word}
            </span>
          ))}
        </div>
      </div>

      {/* Petunjuk */}
      {showHint && (
        <div className="bg-yellow-50 border-2 border-yellow-400 rounded-xl p-3 mb-3 max-w-md mx-auto w-full text-center animate-pulse">
          <p className="text-sm font-semibold text-yellow-800">
            💡 Petunjuk: Klik huruf <b>pertama</b>, lalu klik huruf <b>terakhir</b> kata. Bukan didrag!
          </p>
        </div>
      )}

      {/* Grid */}
      <div className="flex-1 flex items-center justify-center relative">
        <div
          className="grid gap-1 bg-white p-2 rounded-xl shadow-lg"
          style={{ gridTemplateColumns: `repeat(${grid.length}, minmax(0, 1fr))` }}
        >
          {grid.map((row, r) =>
            row.map((letter, c) => {
              const highlighted = isHighlighted(r, c)
              const found = isFound(r, c)
              const wrong = wrongCell?.row === r && wrongCell?.col === c
              return (
                <button
                  key={`${r}-${c}`}
                  onClick={() => handleCellClick(r, c)}
                  className={`w-8 h-8 md:w-10 md:h-10 flex items-center justify-center font-bold text-sm md:text-base rounded transition
                    ${found ? 'bg-green-500 text-white' : ''}
                    ${highlighted && !found ? 'bg-blue-400 text-white' : ''}
                    ${!found && !highlighted ? 'bg-gray-100 text-gray-800 hover:bg-gray-200' : ''}
                    ${wrong ? 'bg-red-500 text-white animate-pulse' : ''}
                  `}
                >
                  {letter}
                </button>
              )
            })
          )}
        </div>

        {gameOver && (
          <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center rounded-xl z-10">
            <h2 className="text-white text-3xl font-bold mb-2">WAKTU HABIS</h2>
            <p className="text-gray-200">Poin tidak didapat. Coba lagi ya!</p>
          </div>
        )}

        {gameWon && (
          <div className="absolute inset-0 bg-green-600/80 flex flex-col items-center justify-center rounded-xl z-10">
            <h2 className="text-white text-3xl font-bold mb-2">🎉 SELESAI!</h2>
            <p className="text-white">Semua kata ditemukan!</p>
          </div>
        )}
      </div>

      <p className="text-center text-xs text-gray-400 mt-3">
        Klik huruf pertama, lalu klik huruf terakhir kata. Salah = -{PENALTY_SECONDS} detik.
      </p>
    </div>
  )
}

// ===== Helper Functions =====

function getLineCells(start: Cell, end: Cell): Cell[] {
  const dr = end.row - start.row
  const dc = end.col - start.col
  const steps = Math.max(Math.abs(dr), Math.abs(dc))

  if (steps === 0) return [start]

  const isLine =
    dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc)
  if (!isLine) return [start, end]

  const stepR = dr === 0 ? 0 : dr / Math.abs(dr)
  const stepC = dc === 0 ? 0 : dc / Math.abs(dc)
  const cells: Cell[] = []
  for (let i = 0; i <= steps; i++) {
    cells.push({ row: start.row + stepR * i, col: start.col + stepC * i })
  }
  return cells
}

function findMatchingWord(placed: PlacedWord[], start: Cell, end: Cell): PlacedWord | null {
  const cells = getLineCells(start, end)
  if (cells.length === 0) return null

  for (const p of placed) {
    if (p.found) continue
    if (p.word.length !== cells.length) continue

    const wordCells: Cell[] = []
    for (let i = 0; i < p.word.length; i++) {
      const r = p.direction === 'H' ? p.row : p.row + i
      const c = p.direction === 'V' ? p.col : p.col + i
      wordCells.push({ row: r, col: c })
    }

    const forward = wordCells.every((wc, i) => wc.row === cells[i].row && wc.col === cells[i].col)
    const backward = wordCells.every((wc, i) => wc.row === cells[cells.length - 1 - i].row && wc.col === cells[cells.length - 1 - i].col)

    if (forward || backward) return p
  }

  return null
}

function wordCoversCell(p: PlacedWord, row: number, col: number): boolean {
  for (let i = 0; i < p.word.length; i++) {
    const r = p.direction === 'H' ? p.row : p.row + i
    const c = p.direction === 'V' ? p.col : p.col + i
    if (r === row && c === col) return true
  }
  return false
}
