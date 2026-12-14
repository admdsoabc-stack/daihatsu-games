import { useState } from 'react'
import type { GameResult } from '../types'

type Props = {
  stageId: number;
  onComplete: (result: GameResult) => void;
  onExit: () => void;
}

const DIFFERENCES = [
  { id: 1, x: 30, y: 40, found: false },
  { id: 2, x: 70, y: 50, found: false },
  { id: 3, x: 50, y: 80, found: false },
]

export default function Game({ stageId, onComplete, onExit }: Props) {
  const [foundIds, setFoundIds] = useState<number[]>([])
  const [startTime] = useState(Date.now())
  const [score, setScore] = useState(0)

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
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
      setScore(s => s + 10)

      if (newFound.length === DIFFERENCES.length) {
        const duration = Math.floor((Date.now() - startTime) / 1000)
        setTimeout(() => {
          onComplete({ score: score + 10, pointsEarned: 10, duration })
        }, 500)
      }
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4 flex flex-col">
      {/* Header Game */}
      <div className="flex justify-between items-center mb-4 bg-white p-4 rounded-xl shadow">
        <button onClick={onExit} className="text-gray-500 font-bold">← Keluar</button>
        <div className="text-center">
            <h2 className="font-bold">Cari Perbedaan - Stage {stageId}</h2>
            <p className="text-sm text-red-600 font-bold">{foundIds.length} / {DIFFERENCES.length} Ditemukan</p>
        </div>
        <div className="font-bold text-blue-600">Skor: {score}</div>
      </div>

      {/* Area Gambar - Responsive (Atas-Bawah di HP, Kiri-Kanan di PC) */}
      <div className="flex-1 flex flex-col md:flex-row gap-4 max-w-4xl mx-auto w-full">
        
        {/* Gambar Kiri (Area Klik) */}
        {/* Gunakan aspect-[4/3] atau rasio lain agar tingginya proporsional, tidak gepeng */}
        <div 
          onClick={handleImageClick}
          className="flex-1 w-full min-h-[250px] md:min-h-0 bg-gray-300 rounded-xl relative cursor-crosshair overflow-hidden border-4 border-white shadow-inner flex items-center justify-center aspect-video md:aspect-auto"
        >
          <span className="text-gray-500 text-sm text-center px-4 font-medium">Gambar Asli<br/>(Klik yang beda)</span>
          
          {DIFFERENCES.map(d => foundIds.includes(d.id) && (
            <div 
              key={d.id}
              className="absolute w-10 h-10 md:w-12 md:h-12 border-4 border-red-500 rounded-full -translate-x-1/2 -translate-y-1/2 animate-ping-once"
              style={{ left: `${d.x}%`, top: `${d.y}%` }}
            />
          ))}
        </div>

        {/* Gambar Kanan (Acuan) */}
        <div className="flex-1 w-full min-h-[250px] md:min-h-0 bg-gray-300 rounded-xl relative overflow-hidden border-4 border-white shadow-inner flex items-center justify-center aspect-video md:aspect-auto">
           <span className="text-gray-500 text-sm text-center px-4 font-medium">Gambar Modifikasi</span>
        </div>
      </div>
      
      <p className="text-center text-xs text-gray-400 mt-4">
        *Ini masih menggunakan placeholder. Nanti gambar akan diganti dengan mobil Daihatsu.
      </p>
    </div>
  )
}