import { useState } from 'react'
import type { GameResult } from '../types'

type Props = {
  stageId: number;
  onComplete: (result: GameResult) => void;
  onExit: () => void;
}

// Koordinat (persentase) tempat perbedaan berada.
// Nanti ini disesuaikan dengan gambar mobil Daihatsu asli.
const DIFFERENCES = [
  { id: 1, x: 30, y: 40, radius: 30 }, // x: 30%, y: 40%
  { id: 2, x: 70, y: 50, radius: 30 },
  { id: 3, x: 50, y: 80, radius: 30 },
]

// Gambar dummy dari Unsplash (bebas royalti) untuk testing
const IMG_ASLI = "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80"
const IMG_MODIF = "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80" // Sementara sama dulu

export default function Game({ stageId, onComplete, onExit }: Props) {
  const [foundIds, setFoundIds] = useState<number[]>([])
  const [startTime] = useState(Date.now())
  const [score, setScore] = useState(0)

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    // Hitung persentase klik terhadap lebar/tinggi gambar
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100

    // Cari apakah klik kena area perbedaan (toleransi kelipatan radius)
    const hit = DIFFERENCES.find(d => 
      !foundIds.includes(d.id) && 
      Math.abs(d.x - x) < (d.radius / rect.width) * 100 && 
      Math.abs(d.y - y) < (d.radius / rect.height) * 100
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
    } else {
      // (Opsional) Efek kalau salah klik: kurangi skor atau kasih getar
      // setScore(s => Math.max(0, s - 2)) 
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
        <div className="font-bold text-blue-600">Skor: {score}</div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row gap-4 max-w-4xl mx-auto w-full">
        
        {/* Gambar Kiri (Bisa Diklik) */}
        <div 
          onClick={handleImageClick}
          className="flex-1 w-full relative cursor-crosshair overflow-hidden border-4 border-white shadow-lg rounded-xl bg-gray-200"
        >
          <img src={IMG_ASLI} alt="Gambar Asli" className="w-full h-full object-cover" />
          
          {/* Tanda Silang (X) jika area ditemukan */}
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

        {/* Gambar Kanan (Acuan, Tidak bisa diklik) */}
        <div className="flex-1 w-full relative overflow-hidden border-4 border-white shadow-lg rounded-xl bg-gray-200 pointer-events-none">
           <img src={IMG_MODIF} alt="Gambar Modifikasi" className="w-full h-full object-cover" />
        </div>
      </div>
      
      <p className="text-center text-xs text-gray-400 mt-4">
        *Ini menggunakan gambar dummy dari Unsplash. Klik di sekitar roda belakang, spion, atau lampu depan untuk testing.
      </p>
    </div>
  )
}