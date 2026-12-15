import { useState, useEffect } from 'react'
import type { GameResult } from '../types'

// ... (DIFFERENCES dan IMG_ASLI tetap sama) ...

export default function Game({ stageId, onComplete, onExit }: Props) {
  const [foundIds, setFoundIds] = useState<number[]>([])
  const [startTime] = useState(Date.now())
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(5) // <-- Nyawa awal 5
  const [gameOver, setGameOver] = useState(false)

  // Fungsi saat gambar diklik
  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (gameOver) return; // Kalau sudah game over, abaikan klik

    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100

    const hit = DIFFERENCES.find(d => 
      !foundIds.includes(d.id) && 
      Math.abs(d.x - x) < 10 && 
      Math.abs(d.y - y) < 10
    )

    if (hit) {
      // BENAR: Tambah skor
      const newFound = [...foundIds, hit.id]
      setFoundIds(newFound)
      setScore(s => s + 10)

      if (newFound.length === DIFFERENCES.length) {
        // MENANG
        const duration = Math.floor((Date.now() - startTime) / 1000)
        setTimeout(() => {
          onComplete({ score: score + 10, pointsEarned: 10, duration })
        }, 500)
      }
    } else {
      // SALAH: Kurangi nyawa
      const newLives = lives - 1
      setLives(newLives)
      
      if (newLives === 0) {
        setGameOver(true)
        // Beri jeda 2 detik sebelum keluar, biar user sadar
        setTimeout(() => {
          // Kirim score 0, poin 0 (Gagal)
          onComplete({ score: 0, pointsEarned: 0, duration: 0 })
        }, 2000)
      }
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4 flex flex-col">
      <div className="flex justify-between items-center mb-4 bg-white p-4 rounded-xl shadow">
        <button onClick={onExit} className="text-gray-500 font-bold hover:text-red-600">← Keluar</button>
        <div className="text-center">
          <h2 className="font-bold">Cari Perbedaan</h2>
          <p className="text-xs text-gray-500">Stage {stageId}</p>
          <p className="text-sm text-red-600 font-bold">{foundIds.length} / {DIFFERENCES.length} Ditemukan</p>
        </div>
        <div className="text-right">
          <div className="font-bold text-blue-600">Skor: {score}</div>
          <div className="text-red-500 font-bold text-sm">
            {Array(lives).fill('❤️').join('')} 
            {Array(5 - lives).fill('🖤').join('')}
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row gap-4 max-w-4xl mx-auto w-full relative">
        {/* Gambar Kiri */}
        <div 
          onClick={handleImageClick}
          className={`flex-1 w-full relative cursor-crosshair overflow-hidden border-4 border-white shadow-lg rounded-xl bg-gray-200 ${gameOver ? 'opacity-50' : ''}`}
        >
          <img src={IMG_ASLI} alt="Gambar Asli" className="w-full h-full object-cover" />
          {/* ... (render tanda silang X tetap sama) ... */}
        </div>

        {/* Gambar Kanan */}
        <div className="flex-1 w-full relative overflow-hidden border-4 border-white shadow-lg rounded-xl bg-gray-200 pointer-events-none">
           <img src={IMG_MODIF} alt="Gambar Modifikasi" className="w-full h-full object-cover" />
        </div>

        {/* Overlay Game Over */}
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