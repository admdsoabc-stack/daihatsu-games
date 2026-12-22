import { useState, useEffect } from 'react'
import type { GameResult } from '../types'
import { playSuccess, playWrong, playWin, playGameOver, startBgm, stopBgm } from '../../lib/sounds'

type Props = {
  stageId: number;
  onComplete: (result: GameResult) => void;
  onExit: () => void;
}

const DIFFERENCES = [
  { id: 1, x: 30, y: 40 },
  { id: 2, x: 70, y: 50 },
  { id: 3, x: 50, y: 80 },
]

const IMG_ASLI = "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80"
const IMG_MODIF = "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80"

export default function Game({ stageId, onComplete, onExit }: Props) {
  const [foundIds, setFoundIds] = useState<number[]>([])
  const [startTime] = useState(Date.now())
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(5)
  const [gameOver, setGameOver] = useState(false)

  useEffect(() => {
    startBgm()
    return () => stopBgm()
  }, [])

  const handleExit = () => {
    const allFound = foundIds.length === DIFFERENCES.length
    if (allFound || gameOver) {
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

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (gameOver) return

    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100

    const hit = DIFFERENCES.find(d =>
      !foundIds.includes(d.id) &&
      Math.abs(d.x - x) < 10 &&
      Math.abs(d.y - y) < 10
    )

    if (hit) {
      const newFound = [...foundIds, hit.id]
      setFoundIds(newFound)
      playSuccess()
      setScore(s => s + 10)

      if (newFound.length === DIFFERENCES.length) {
        const duration = Math.floor((Date.now() - startTime) / 1000)
        playWin()
        setTimeout(() => {
          onComplete({ score: score + 10, pointsEarned: 10, duration })
        }, 500)
      }
    } else {
      const newLives = lives - 1
      playWrong()
      setLives(newLives)

      if (newLives === 0) {
        playGameOver()
        setGameOver(true)
        setTimeout(() => {
          onComplete({ score: 0, pointsEarned: 0, duration: 0 })
        }, 2000)
      }
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4 flex flex-col">
      <div className="flex justify-between items-center mb-4 bg-white p-4 rounded-xl shadow">
        <button onClick={handleExit} className="text-gray-500 font-bold hover:text-red-600">← Keluar</button>
        <div className="text-center">
          <h2 className="font-bold">Cari Perbedaan</h2>
          <p className="text-xs text-gray-500">Stage {stageId}</p>
          <p className="text-sm text-red-600 font-bold">{foundIds.length} / {DIFFERENCES.length} Ditemukan</p>
        </div>
        <div className="text-right">
          <div className="font-bold text-blue-600">Skor: {score}</div>
          <div className="text-sm">
            {Array(lives).fill('❤️').join('')}
            {Array(5 - lives).fill('🖤').join('')}
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row gap-4 max-w-4xl mx-auto w-full relative">
        {/* Gambar Kiri — bisa diklik */}
        <div
          onClick={handleImageClick}
          className={`flex-1 w-full relative cursor-crosshair overflow-hidden border-4 border-white shadow-lg rounded-xl bg-gray-200 ${gameOver ? 'opacity-50' : ''}`}
        >
          <img src={IMG_ASLI} alt="Gambar Asli" className="w-full h-full object-cover" draggable={false} />
          {DIFFERENCES.map(d => foundIds.includes(d.id) && (
            <div
              key={d.id}
              className="absolute border-4 border-red-500 rounded-full -translate-x-1/2 -translate-y-1/2 w-12 h-12 flex items-center justify-center bg-red-500/20"
              style={{ left: `${d.x}%`, top: `${d.y}%` }}
            >
              <span className="text-red-600 font-bold text-xl">X</span>
            </div>
          ))}
        </div>

        {/* Gambar Kanan — juga bisa diklik */}
        <div
          onClick={handleImageClick}
          className={`flex-1 w-full relative cursor-crosshair overflow-hidden border-4 border-white shadow-lg rounded-xl bg-gray-200 ${gameOver ? 'opacity-50' : ''}`}
        >
          <img src={IMG_MODIF} alt="Gambar Modifikasi" className="w-full h-full object-cover" draggable={false} />
          {DIFFERENCES.map(d => foundIds.includes(d.id) && (
            <div
              key={d.id}
              className="absolute border-4 border-blue-500 rounded-full -translate-x-1/2 -translate-y-1/2 w-12 h-12 flex items-center justify-center bg-blue-500/20"
              style={{ left: `${d.x}%`, top: `${d.y}%` }}
            >
              <span className="text-blue-600 font-bold text-xl">X</span>
            </div>
          ))}
        </div>

        {gameOver && (
          <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center rounded-xl z-10">
            <h2 className="text-white text-3xl font-bold mb-2">GAME OVER</h2>
            <p className="text-gray-200">Nyawa habis! Poin tidak didapat.</p>
          </div>
        )}
      </div>
    </div>
  )
}
