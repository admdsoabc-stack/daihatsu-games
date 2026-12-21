import { useState, useMemo } from 'react'
import type { GameResult } from '../types'
import { generateGrid, type PlacedWord } from './words'

type Props = {
  stageId: number;
  onComplete: (result: GameResult) => void;
  onExit: () => void;
}

type Cell = { row: number; col: number }

export default function Game({ stageId, onComplete, onExit }: Props) {
  const [seed] = useState(0)
  const { grid, placed: initialPlaced } = useMemo(() => generateGrid(4), [seed])
  const [placed, setPlaced] = useState<PlacedWord[]>(initialPlaced)
  const [selectedStart, setSelectedStart] = useState<Cell | null>(null)
  const [selectedEnd, setSelectedEnd] = useState<Cell | null>(null)
  const [lives, setLives] = useState(5)
  const [score, setScore] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [startTime] = useState(Date.now())
  const [wrongCell, setWrongCell] = useState<Cell | null>(null)

  // Daftar sel yang sedang dipilih (untuk highlight visual)
  const selectedCells: Cell[] = useMemo(() => {
    if (!selectedStart || !selectedEnd) return []
    return getLineCells(selectedStart, selectedEnd)
  }, [selectedStart, selectedEnd])

  const handleCellClick = (row: number, col: number) => {
    if (gameOver) return

    if (!selectedStart) {
      setSelectedStart({ row, col })
      return
    }

    // Klik kedua
    const end = { row, col }
    setSelectedEnd(end)

    // Cari kata yang cocok
    const matched = findMatchingWord(placed, selectedStart, end)

    setTimeout(() => {
      if (matched) {
        const newPlaced = placed.map(p =>
          p.word === matched.word ? { ...p, found: true } : p
        )
        setPlaced(newPlaced)
        setScore(s => s + 10)

        if (newPlaced.every(p => p.found)) {
          const duration = Math.floor((Date.now() - startTime) / 1000)
          onComplete({ score: score + 10, pointsEarned: 10, duration })
        }
      } else {
        // Salah
        const newLives = lives - 1
        setLives(newLives)
        setWrongCell({ row: end.row, col: end.col })
        setTimeout(() => setWrongCell(null), 400)

        if (newLives === 0) {
          setGameOver(true)
          setTimeout(() => {
            onComplete({ score: 0, pointsEarned: 0, duration: 0 })
          }, 2000)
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

  return (
    <div className="min-h-screen bg-gray-100 p-4 flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center mb-4 bg-white p-4 rounded-xl shadow">
        <button onClick={onExit} className="text-gray-500 font-bold hover:text-red-600">← Keluar</button>
        <div className="text-center">
          <h2 className="font-bold">Cari Kata</h2>
          <p className="text-xs text-gray-500">Stage {stageId}</p>
          <p className="text-sm text-red-600 font-bold">
            {placed.filter(p => p.found).length} / {placed.length} Kata
          </p>
        </div>
        <div className="text-right">
          <div className="font-bold text-blue-600">Skor: {score}</div>
          <div className="text-sm">
            {Array(lives).fill('❤️').join('')}
            {Array(5 - lives).fill('🖤').join('')}
          </div>
        </div>
      </div>

      {/* Daftar kata yang dicari */}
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
            <h2 className="text-white text-3xl font-bold mb-2">GAME OVER</h2>
            <p className="text-gray-200">Nyawa habis! Poin tidak didapat.</p>
          </div>
        )}
      </div>

      <p className="text-center text-xs text-gray-400 mt-3">
        Klik huruf pertama, lalu klik huruf terakhir kata.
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

  // Cek apakah lurus (horizontal / vertikal / diagonal)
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

    // Cek apakah koordinat cells sama dengan koordinat kata (bisa urutan maju/mundur)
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