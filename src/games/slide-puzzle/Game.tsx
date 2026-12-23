import { useState, useMemo, useEffect, useRef } from 'react'
import type { GameResult } from '../types'
import { playSuccess, playWrong, playWin, playGameOver, playTick, startBgm, stopBgm } from '../../lib/sounds'

type Props = {
  stageId: number;
  onComplete: (result: GameResult) => void;
  onExit: () => void;
}

const GRID = 3 // 3x3 = 8 potongan + 1 kosong
const GAME_DURATION = 180 // 3 menit
const IMG_URL = 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=600&q=80'

// State: array of 9 numbers (0 = kosong, 1-8 = potongan)
const GOAL = [1, 2, 3, 4, 5, 6, 7, 8, 0]

function shuffleBoard(): number[] {
  // Shuffle dengan Fisher-Yates lalu cek solvability
  let arr = [...GOAL]
  let solvable = false
  let attempts = 0

  while (!solvable && attempts < 200) {
    attempts++
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[arr[i], arr[j]] = [arr[j], arr[i]]
    }
    solvable = isSolvable(arr)
  }

  // Pastikan bukan langsung solved
  if (isSolved(arr)) {
    // swap 2 elemen acak
    const i = Math.floor(Math.random() * 9)
    let j = Math.floor(Math.random() * 9)
    while (j === i) j = Math.floor(Math.random() * 9)
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }

  return arr
}

function isSolvable(arr: number[]): boolean {
  // Hitung inversi (abaikan 0)
  const tiles = arr.filter(x => x !== 0)
  let inversions = 0
  for (let i = 0; i < tiles.length; i++) {
    for (let j = i + 1; j < tiles.length; j++) {
      if (tiles[i] > tiles[j]) inversions++
    }
  }
  // Untuk grid 3x3 (odd), solvable jika inversions genap
  return inversions % 2 === 0
}

function isSolved(arr: number[]): boolean {
  return arr.every((v, i) => v === GOAL[i])
}

export default function Game({ onComplete, onExit }: Props) {
  const [board, setBoard] = useState<number[]>(() => shuffleBoard())
  const [moves, setMoves] = useState(0)
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION)
  const [gameOver, setGameOver] = useState(false)
  const [gameWon, setGameWon] = useState(false)
  const [startTime] = useState(Date.now())
  const completedRef = useRef(false)

  const handleExit = () => {
    if (gameWon || gameOver) { onExit(); return }
    if (confirm('Yakin keluar? Credit sudah terpotong dan poin tidak akan didapat.')) {
      onExit()
    }
  }

  useEffect(() => {
    startBgm()
    return () => stopBgm()
  }, [])

  // Timer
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

  // Waktu habis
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

  // Tick saat waktu <= 20
  useEffect(() => {
    if (timeLeft > 0 && timeLeft <= 20 && !gameOver && !gameWon) {
      playTick()
    }
  }, [timeLeft, gameOver, gameWon])

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${m}:${sec.toString().padStart(2, '0')}`
  }

  const handleTileClick = (index: number) => {
    if (gameOver || gameWon) return

    const emptyIdx = board.indexOf(0)
    if (index === emptyIdx) return // klik slot kosong

    const row = Math.floor(index / GRID)
    const col = index % GRID
    const emptyRow = Math.floor(emptyIdx / GRID)
    const emptyCol = emptyIdx % GRID

    const isAdjacent =
      (Math.abs(row - emptyRow) === 1 && col === emptyCol) ||
      (Math.abs(col - emptyCol) === 1 && row === emptyRow)

    if (!isAdjacent) {
      playWrong()
      return
    }

    // Swap
    const newBoard = [...board]
    ;[newBoard[index], newBoard[emptyIdx]] = [newBoard[emptyIdx], newBoard[index]]
    setBoard(newBoard)
    setMoves(m => m + 1)
    setScore(s => s + 1)
    playSuccess()

    // Cek selesai
    if (isSolved(newBoard) && !completedRef.current) {
      completedRef.current = true
      setGameWon(true)
      playWin()
      const duration = Math.floor((Date.now() - startTime) / 1000)
      setTimeout(() => {
        onComplete({ score: 10, pointsEarned: 10, duration })
      }, 1200)
    }
  }

  const timeDanger = timeLeft <= 20

  return (
    <div className="min-h-screen bg-gray-100 p-4 flex flex-col">
      <div className="flex justify-between items-center mb-4 bg-white p-4 rounded-xl shadow">
        <button onClick={handleExit} className="text-gray-500 font-bold hover:text-red-600">← Keluar</button>
        <div className="text-center">
          <h2 className="font-bold">Puzzle Geser</h2>
          <p className="text-xs text-gray-500">{moves} langkah</p>
        </div>
        <div className="text-right">
          <div className="font-bold text-blue-600">Skor: {score}</div>
          <div className={`font-bold text-sm ${timeDanger ? 'text-red-600 animate-pulse' : 'text-gray-700'}`}>
            ⏱ {formatTime(timeLeft)}
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center relative">
        <div
          className="grid gap-1 bg-white p-2 rounded-xl shadow-lg"
          style={{
            gridTemplateColumns: `repeat(${GRID}, minmax(0, 1fr))`,
            width: 'min(90vw, 400px)',
          }}
        >
          {board.map((tile, idx) => (
            <button
              key={idx}
              onClick={() => handleTileClick(idx)}
              className="aspect-square rounded-lg transition relative overflow-hidden"
              style={{
                backgroundImage: tile === 0 ? 'none' : `url(${IMG_URL})`,
                backgroundSize: `${GRID * 100}% ${GRID * 100}%`,
                backgroundPosition: tile === 0 ? 'center' : `${((tile - 1) % GRID) * 100 / (GRID - 1)}% ${Math.floor((tile - 1) / GRID) * 100 / (GRID - 1)}%`,
                backgroundColor: tile === 0 ? '#e5e7eb' : 'transparent',
              }}
            >
              {tile === 0 && (
                <span className="text-gray-400 text-xs flex items-center justify-center h-full">kosong</span>
              )}
            </button>
          ))}
        </div>

        {gameOver && (
          <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center rounded-xl z-10">
            <h2 className="text-white text-3xl font-bold mb-2">WAKTU HABIS</h2>
            <p className="text-gray-200">Poin tidak didapat.</p>
          </div>
        )}
        {gameWon && (
          <div className="absolute inset-0 bg-green-600/80 flex flex-col items-center justify-center rounded-xl z-10">
            <h2 className="text-white text-3xl font-bold mb-2">🎉 SELESAI!</h2>
            <p className="text-white">Puzzle berhasil disusun!</p>
          </div>
        )}
      </div>

      <p className="text-center text-xs text-gray-400 mt-3">
        Klik potongan yang berdampingan dengan slot kosong untuk menggeser.
      </p>
    </div>
  )
}
