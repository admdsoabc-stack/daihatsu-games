import { useState, useMemo, useEffect, useRef } from 'react'
import type { GameResult } from '../types'
import { BG_IMAGES, generatePuzzleSession, type PuzzleCategory, type PuzzleItem } from './config'
import { playSuccess, playWrong, playWin, startBgm, stopBgm } from '../../lib/sounds'

type Props = {
  stageId: number;
  onComplete: (result: GameResult) => void;
  onExit: () => void;
}

type PositionedItem = PuzzleItem & {
  x: number
  y: number
  zIndex: number
  solved: boolean
  flying: boolean
}

const MAX_ACTIVE_BINS = 3

export default function Game({ stageId, onComplete, onExit }: Props) {
  // Generate sesi baru: 3 kategori acak × 3 item = 9 item
  const session = useMemo(() => generatePuzzleSession(), [stageId])
  const categories: PuzzleCategory[] = session.categories
  const allItems: PuzzleItem[] = session.items

  const initialItems = useMemo<PositionedItem[]>(() => {
    const shuffled = [...allItems].sort(() => Math.random() - 0.5)
    return shuffled.map((item, idx) => ({
      ...item,
      x: 8 + Math.random() * 74,
      y: 8 + Math.random() * 64,
      zIndex: idx + 1,
      solved: false,
      flying: false,
    }))
  }, [allItems])

  const [bgImage] = useState(() => BG_IMAGES[Math.floor(Math.random() * BG_IMAGES.length)])
  const [items, setItems] = useState<PositionedItem[]>(initialItems)
  const [collected, setCollected] = useState<Record<string, string[]>>({})
  const [activeSlotCategories, setActiveSlotCategories] = useState<string[]>(() =>
    categories.slice(0, MAX_ACTIVE_BINS).map(c => c.id)
  )
  const [score, setScore] = useState(0)
  const [gameWon, setGameWon] = useState(false)
  const [startTime] = useState(Date.now())
  const completedRef = useRef(false)

  const handleExit = () => {
    if (gameWon) { onExit(); return }
    if (confirm('Yakin keluar? Credit sudah terpotong dan poin tidak akan didapat.')) {
      onExit()
    }
  }

  useEffect(() => {
    startBgm()
    return () => stopBgm()
  }, [])

  const isTopmost = (item: PositionedItem): boolean => {
    return !items.some(other =>
      !other.solved &&
      other.id !== item.id &&
      other.zIndex > item.zIndex &&
      Math.abs(other.x - item.x) < 20 &&
      Math.abs(other.y - item.y) < 20
    )
  }

  const handleItemClick = (item: PositionedItem) => {
    if (gameWon || item.solved || item.flying) return

    if (!isTopmost(item)) {
      playWrong()
      return
    }

    if (!activeSlotCategories.includes(item.category)) {
      playWrong()
      return
    }

    setItems(prev => prev.map(p => p.id === item.id ? { ...p, flying: true } : p))

    setTimeout(() => {
      const newCollected = {
        ...collected,
        [item.category]: [...(collected[item.category] ?? []), item.id]
      }
      setCollected(newCollected)

      setItems(prev => prev.map(p => p.id === item.id ? { ...p, solved: true, flying: false } : p))
      setScore(s => s + 10)
      playSuccess()

      const totalInCat = allItems.filter(i => i.category === item.category).length
      const collectedInCat = newCollected[item.category].length

      if (collectedInCat >= totalInCat) {
        setActiveSlotCategories(prev => {
          const done = new Set<string>()
          categories.forEach(cat => {
            const total = allItems.filter(i => i.category === cat.id).length
            const col = newCollected[cat.id]?.length ?? 0
            if (col >= total) done.add(cat.id)
          })
          const remaining = categories
            .map(c => c.id)
            .filter(id => !done.has(id) && !prev.includes(id))
          const nextSlots = prev
            .filter(id => !done.has(id))
            .concat(remaining.slice(0, MAX_ACTIVE_BINS))
            .slice(0, MAX_ACTIVE_BINS)
          return nextSlots
        })
      }

      const totalCollected = Object.values(newCollected).flat().length
      if (totalCollected === items.length && !completedRef.current) {
        completedRef.current = true
        setGameWon(true)
        playWin()
        const duration = Math.floor((Date.now() - startTime) / 1000)
        setTimeout(() => {
          onComplete({ score: score + 10, pointsEarned: 10, duration })
        }, 1200)
      }
    }, 400)
  }

  const activeCats = categories.filter(c => activeSlotCategories.includes(c.id))

  return (
    <div className="min-h-screen bg-gray-100 p-4 flex flex-col">
      <div className="flex justify-between items-center mb-4 bg-white p-4 rounded-xl shadow">
        <button onClick={handleExit} className="text-gray-500 font-bold hover:text-red-600">← Keluar</button>
        <div className="text-center">
          <h2 className="font-bold">Tidy Sort</h2>
          <p className="text-xs text-gray-500">
            {items.filter(i => i.solved).length} / {items.length} Dibereskan
          </p>
        </div>
        <div className="text-right">
          <div className="font-bold text-blue-600">Skor: {score}</div>
        </div>
      </div>

      <div className="flex-1 relative bg-white rounded-2xl shadow-lg overflow-hidden max-w-4xl mx-auto w-full min-h-[340px]">
        <img src={bgImage} alt="Showroom" className="absolute inset-0 w-full h-full object-cover opacity-75" draggable={false} />

        {items.filter(i => !i.solved).map(item => {
          const isActive = activeSlotCategories.includes(item.category)
          return (
            <button
              key={item.id}
              onClick={() => handleItemClick(item)}
              className={`
                absolute w-16 h-16 md:w-20 md:h-20
                transition-all duration-500 ease-out
                ${item.flying ? 'opacity-0 scale-50' : 'opacity-100 scale-100'}
                ${isActive ? 'hover:scale-110 active:scale-95 cursor-pointer' : 'cursor-not-allowed'}
              `}
              style={{
                left: `${item.x}%`,
                top: `${item.y}%`,
                zIndex: item.zIndex,
                filter: isActive
                  ? 'drop-shadow(0 4px 8px rgba(0,0,0,0.4))'
                  : 'drop-shadow(0 2px 4px rgba(0,0,0,0.3)) grayscale(0.6) brightness(0.85)',
              }}
            >
              <img
                src={item.image}
                alt={item.name}
                className="w-full h-full object-contain"
                draggable={false}
              />
            </button>
          )
        })}

        {gameWon && (
          <div className="absolute inset-0 bg-green-600/80 flex flex-col items-center justify-center z-50">
            <h2 className="text-white text-3xl font-bold mb-2">🎉 SELESAI!</h2>
            <p className="text-white">Semua item berhasil dibereskan!</p>
          </div>
        )}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 max-w-4xl mx-auto w-full">
        {activeCats.map(cat => {
          const total = allItems.filter(i => i.category === cat.id).length
          const count = collected[cat.id]?.length ?? 0
          const isDone = count >= total
          return (
            <div
              key={cat.id}
              className={`rounded-xl p-2 text-center border-2 transition ${
                isDone
                  ? 'bg-green-50 border-green-500 scale-105'
                  : 'bg-white border-gray-300'
              }`}
            >
              <div className="w-10 h-10 mx-auto rounded-lg overflow-hidden mb-1 border border-gray-200 bg-white flex items-center justify-center">
                <img src={cat.image} alt={cat.name} className="w-full h-full object-contain" />
              </div>
              <p className="text-xs font-bold text-gray-700">{cat.name}</p>
              <p className={`text-xs ${isDone ? 'text-green-600 font-bold' : 'text-gray-500'}`}>
                {count} / {total} {isDone && '✅'}
              </p>
            </div>
          )
        })}
      </div>

      <p className="text-center text-xs text-gray-400 mt-3">
        Klik item paling atas (yang tidak tertutup). Wadah muncul 3 slot — begitu penuh, slot diganti kategori berikutnya.
      </p>
    </div>
  )
}