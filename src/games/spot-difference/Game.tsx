import { useState, useMemo, useEffect, useRef } from 'react'
import type { GameResult } from '../types'
import { generateSpotSession } from './config'
import { playSuccess, playWrong, playWin, playGameOver, playTick, startBgm, stopBgm } from '../../lib/sounds'

type Props = {
  stageId: number;
  onComplete: (result: GameResult) => void;
  onExit: () => void;
}

const DIFFERENCE_COUNT = 10

export default function Game({ stageId, onComplete, onExit }: Props) {
  const session = useMemo(() => generateSpotSession(DIFFERENCE_COUNT), [stageId])
  const { bgImage, differences, timerSeconds } = session

  const [foundIds, setFoundIds] = useState<number[]>([])
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(timerSeconds)
  const [gameOver, setGameOver] = useState(false)
  const [gameWon, setGameWon] = useState(false)
  const [wrongCell, setWrongCell] = useState<{ x: number; y: number } | null>(null)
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

  // Waktu habis → game over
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

  // Tick saat waktu <= 20 detik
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

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (gameOver || gameWon) return

    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100

    // Cari perbedaan yang cocok (dalam radius 8%)
    const hit = differences.find(d =>
      !foundIds.includes(d.id) &&
      Math.abs(d.x - x) < 8 &&
      Math.abs(d.y - y) < 8
    )

    if (hit) {
      const newFound = [...foundIds, hit.id]
      setFoundIds(newFound)
      setScore(s => s + 10)
      playSuccess()

      if (newFound.length === differences.length && !completedRef.current) {
        completedRef.current = true
        setGameWon(true)
        playWin()
        const duration = Math.floor((Date.now() - startTime) / 1000)
        setTimeout(() => {
          onComplete({ score: score + 10, pointsEarned: 10, duration })
        }, 1200)
      }
    } else {
      // Salah → kurangi waktu 5 detik
      setTimeLeft(t => Math.max(0, t - 5))
      setWrongCell({ x, y })
      setTimeout(() => setWrongCell(null), 400)
      playWrong()
    }
  }

  const timeDanger = timeLeft <= 20

  return (
    <div className="min-h-screen bg-gray-100 p-4 flex flex-col">
      <div className="flex justify-between items-center mb-4 bg-white p-4 rounded-xl shadow">
        <button onClick={handleExit} className="text-gray-500 font-bold hover:text-red-600">← Keluar</button>
        <div className="text-center">
          <h2 className="font-bold">Cari Perbedaan</h2>
          <p className="text-xs text-gray-500">Stage {stageId}</p>
          <p className="text-sm text-red-600 font-bold">
            {foundIds.length} / {differences.length} Ditemukan
          </p>
        </div>
        <div className="text-right">
          <div className="font-bold text-blue-600">Skor: {score}</div>
          <div className={`font-bold text-sm ${timeDanger ? 'text-red-600 animate-pulse' : 'text-gray-700'}`}>
            ⏱ {formatTime(timeLeft)}
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row gap-4 max-w-4xl mx-auto w-full relative">
        {/* Gambar Kiri — bisa diklik (tapi tanpa perbedaan visual) */}
        <div
          onClick={handleImageClick}
          className={`flex-1 w-full relative cursor-crosshair overflow-hidden border-4 border-white shadow-lg rounded-xl bg-gray-200 ${gameOver || gameWon ? 'opacity-50' : ''}`}
        >
          <img src={bgImage} alt="Gambar Asli" className="w-full h-full object-cover" draggable={false} />
          {/* Tanda X untuk perbedaan yang ditemukan */}
          {differences.filter(d => foundIds.includes(d.id)).map(d => (
            <div
              key={d.id}
              className="absolute border-4 border-red-500 rounded-full -translate-x-1/2 -translate-y-1/2 flex items-center justify-center bg-red-500/20"
              style={{
                left: `${d.x}%`,
                top: `${d.y}%`,
                width: `${d.size + 4}%`,
                height: `${d.size + 4}%`,
              }}
            >
              <span className="text-red-600 font-bold text-xl">X</span>
            </div>
          ))}
        </div>

        {/* Gambar Kanan — dengan overlay perbedaan */}
        <div
          onClick={handleImageClick}
          className={`flex-1 w-full relative cursor-crosshair overflow-hidden border-4 border-white shadow-lg rounded-xl bg-gray-200 ${gameOver || gameWon ? 'opacity-50' : ''}`}
        >
          <img src={bgImage} alt="Gambar Modifikasi" className="w-full h-full object-cover" draggable={false} />

          {/* Overlay perbedaan */}
          {differences.map(d => (
            <div
              key={d.id}
              className="absolute pointer-events-none"
              style={{
                left: `${d.x}%`,
                top: `${d.y}%`,
                width: `${d.size}%`,
                height: `${d.size}%`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              {d.type === 'blur' && (
                <div
                  className="w-full h-full rounded-full"
                  style={{
                    backdropFilter: 'blur(6px)',
                    WebkitBackdropFilter: 'blur(6px)',
                    background: 'rgba(255,255,255,0.15)',
                  }}
                />
              )}
              {d.type === 'emoji' && (
                <div className="w-full h-full flex items-center justify-center" style={{ fontSize: 'clamp(16px, 3vw, 32px)' }}>
                  {d.content}
                </div>
              )}
              {d.type === 'text' && (
                <div className="w-full h-full flex items-center justify-center text-xs font-bold bg-white/70 rounded px-1 text-gray-800">
                  {d.content}
                </div>
              )}
              {d.type === 'dot' && (
                <div
                  className="w-full h-full rounded-full"
                  style={{
                    background: d.content,
                    opacity: 0.55,     // 55% transparan (soft)
                    transform: 'scale(0.5)',  // 50% dari ukuran asli
                  }}
                />
              )}
            </div>
          ))}

          {/* Tanda X untuk perbedaan yang ditemukan */}
          {differences.filter(d => foundIds.includes(d.id)).map(d => (
            <div
              key={d.id}
              className="absolute border-4 border-blue-500 rounded-full -translate-x-1/2 -translate-y-1/2 flex items-center justify-center bg-blue-500/20"
              style={{
                left: `${d.x}%`,
                top: `${d.y}%`,
                width: `${d.size + 4}%`,
                height: `${d.size + 4}%`,
              }}
            >
              <span className="text-blue-600 font-bold text-xl">X</span>
            </div>
          ))}
        </div>

        {/* Efek klik salah */}
        {wrongCell && (
          <div
            className="absolute pointer-events-none border-4 border-red-500 rounded-full animate-ping"
            style={{
              left: `${wrongCell.x}%`,
              top: `${wrongCell.y}%`,
              width: '8%',
              height: '8%',
              transform: 'translate(-50%, -50%)',
              zIndex: 100,
            }}
          />
        )}

        {gameOver && (
          <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center rounded-xl z-50">
            <h2 className="text-white text-3xl font-bold mb-2">WAKTU HABIS</h2>
            <p className="text-gray-200">Poin tidak didapat.</p>
          </div>
        )}
        {gameWon && (
          <div className="absolute inset-0 bg-green-600/80 flex flex-col items-center justify-center rounded-xl z-50">
            <h2 className="text-white text-3xl font-bold mb-2">🎉 SELESAI!</h2>
            <p className="text-white">Semua perbedaan ditemukan!</p>
          </div>
        )}
      </div>

      <p className="text-center text-xs text-gray-400 mt-3">
        Klik area yang berbeda di gambar kanan. Salah klik = -5 detik.
      </p>
    </div>
  )
}