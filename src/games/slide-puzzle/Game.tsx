import { useState, useEffect, useRef } from 'react'
import type { GameResult } from '../types'
import { getRandomSlideImage } from './config'
import { playSuccess, playWrong, playWin, playGameOver, playTick, startBgm, stopBgm } from '../../lib/sounds'

type Props = {
  stageId: number;
  onComplete: (result: GameResult) => void;
  onExit: () => void;
}

const GRID = 3
const GAME_DURATION = 180
const GOAL = [1, 2, 3, 4, 5, 6, 7, 8, 0]

function isSolvable(arr: number[]): boolean {
  const tiles = arr.filter(x => x !== 0)
  let inversions = 0
  for (let i = 0; i < tiles.length; i++) {
    for (let j = i + 1; j < tiles.length; j++) {
      if (tiles[i] > tiles[j]) inversions++
    }
  }
  return inversions % 2 === 0
}

function isSolved(arr: number[]): boolean {
  return arr.every((v, i) => v === GOAL[i])
}

function shuffleBoard(): number[] {
  let arr = [...GOAL]
  let attempts = 0
  while (attempts < 200) {
    attempts++
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[arr[i], arr[j]] = [arr[j], arr[i]]
    }
    if (isSolvable(arr) && !isSolved(arr)) break
  }
  return arr
}

export default function Game({ stageId, onComplete, onExit }: Props) {
  const [image] = useState(() => getRandomSlideImage())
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

  useEffect(() => {
    if (gameOver || gameWon) return
    const interval = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(interval); return 0 }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [gameOver, gameWon])

  useEffect(() => {
    if (timeLeft === 0 && !gameWon && !gameOver && !completedRef.current) {
      completedRef.current = true
      setGameOver(true)
      playGameOver()
      const duration = Math.floor((Date.now() - startTime) / 1000)
      setTimeout(() => {
        onComplete({ score: 0, pointsEarned: 0, duration })
      }, 2000)
    }
  }, [timeLeft, gameWon, gameOver, onComplete, startTime])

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
    if (index === emptyIdx) return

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

    const newBoard = [...board]
    ;[newBoard[index], newBoard[emptyIdx]] = [newBoard[emptyIdx], newBoard[index]]
    setBoard(newBoard)
    setMoves(m => m + 1)
    setScore(s => s + 1)
    playSuccess()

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

  // ==== Render ====
  return (
    <div className="min-h-screen bg-gray-100 p-4 flex flex-col">
      <div className="flex justify-between items-center mb-4 bg-white p-4 rounded-xl shadow">
        <button onClick={handleExit} className="text-gray-500 font-bold hover:text-red-600">← Keluar</button>
        <div className="text-center">
          <h2 className="font-bold">Puzzle Geser</h2>
          <p className="text-xs text-gray-500">Susun: {image.name}</p>
          <p className="text-xs text-gray-400">{moves} langkah</p>
        </div>
        <div className="text-right">
          <div className="font-bold text-blue-600">Skor: {score}</div>
          <div className={`font-bold text-sm ${timeDanger ? 'text-red-600 animate-pulse' : 'text-gray-700'}`}>
            ⏱ {formatTime(timeLeft)}
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center gap-4">
        {/* Papan Puzzle */}
        <div
          className="bg-white rounded-xl shadow-lg p-2"
          style={{ width: 'min(90vw, 380px)' }}
        >
          <div
            className="grid gap-1"
            style={{ gridTemplateColumns: `repeat(${GRID}, 1fr)` }}
          >
            {board.map((tile, idx) => {
              const row = Math.floor((tile - 1) / GRID)
              const col = (tile - 1) % GRID
              return (
                <button
                  key={idx}
                  onClick={() => handleTileClick(idx)}
                  className={`aspect-square rounded-lg relative overflow-hidden transition ${
                    tile === 0 ? 'bg-gray-100 cursor-default' : 'cursor-pointer hover:opacity-90'
                  }`}
                  style={{
                    backgroundImage: tile === 0 ? 'none' : `url(${image.url})`,
                    backgroundSize: `${GRID * 100}% ${GRID * 100}%`,
                    backgroundPosition: tile === 0
                      ? 'center'
                      : `${col * 100 / (GRID - 1)}% ${row * 100 / (GRID - 1)}%`,
                    backgroundRepeat: 'no-repeat',
                    backgroundColor: tile === 0 ? '#f3f4f6' : '#fff',
                    border: tile === 0 ? '2px dashed #d1d5db' : '1px solid #e5e7eb',
                  }}
                >
                  {tile === 0 && (
                    <span className="absolute inset-0 flex items-center justify-center text-gray-300 text-xs">
                      kosong
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Hint */}
        <p className="text-xs text-gray-400 text-center max-w-xs">
          Klik potongan yang berdampingan dengan slot kosong untuk menggeser.
        </p>
      </div>

      {gameOver && (
        <div className="fixed inset-0 bg-black/70 flex flex-col items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full text-center">
            <h2 className="text-2xl font-bold text-red-600 mb-2">WAKTU HABIS</h2>
            <p className="text-gray-600 mb-4">Poin tidak didapat.</p>

            {/* Tampilkan gambar solusi */}
            <p className="text-xs text-gray-500 mb-2">Solusi puzzle:</p>
            <div className="bg-gray-100 rounded-xl p-2 mb-4">
              <img
                src={image.url}
                alt={image.name}
                className="w-full aspect-square object-contain"
              />
            </div>
            <p className="text-sm font-medium text-gray-800 mb-4">{image.name}</p>
          </div>
        </div>
      )}

      {gameWon && (
        <div className="fixed inset-0 bg-green-600/80 flex flex-col items-center justify-center z-50 p-4">
          <div className="text-center">
            <div className="text-6xl mb-3">🎉</div>
            <h2 className="text-white text-3xl font-bold mb-2">SELESAI!</h2>
            <p className="text-white">Puzzle berhasil disusun!</p>
            <p className="text-white/80 text-sm mt-2">Skor: {score} • {moves} langkah</p>
          </div>
        </div>
      )}
    </div>
  )
}