import { useState, useEffect, useRef } from 'react'
import type { GameResult } from '../types'
import { COLORING_CARS, COLOR_PALETTE } from './config'
import { generateLineArt } from './lineArt'
import { playSuccess, playTick, startBgm, stopBgm } from '../../lib/sounds'

type Props = {
  stageId: number;
  onComplete: (result: GameResult) => void;
  onExit: () => void;
}

// Flood fill pada canvas
function floodFill(
  ctx: CanvasRenderingContext2D,
  startX: number,
  startY: number,
  fillColor: [number, number, number]
) {
  const canvas = ctx.canvas
  const w = canvas.width
  const h = canvas.height
  const imageData = ctx.getImageData(0, 0, w, h)
  const data = imageData.data

  const startIdx = (startY * w + startX) * 4
  const startR = data[startIdx]
  const startG = data[startIdx + 1]
  const startB = data[startIdx + 2]

  if (startR === fillColor[0] && startG === fillColor[1] && startB === fillColor[2]) return
  if (startR < 50 && startG < 50 && startB < 50) return

  const stack: [number, number][] = [[startX, startY]]
  const visited = new Uint8Array(w * h)

  while (stack.length > 0) {
    const [x, y] = stack.pop()!
    if (x < 0 || x >= w || y < 0 || y >= h) continue

    const idx = y * w + x
    if (visited[idx]) continue
    visited[idx] = 1

    const i = idx * 4
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]

    if (Math.abs(r - startR) > 30 || Math.abs(g - startG) > 30 || Math.abs(b - startB) > 30) continue

    data[i] = fillColor[0]
    data[i + 1] = fillColor[1]
    data[i + 2] = fillColor[2]
    data[i + 3] = 255

    stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1])
  }

  ctx.putImageData(imageData, 0, 0)
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  return [
    parseInt(h.substring(0, 2), 16),
    parseInt(h.substring(2, 4), 16),
    parseInt(h.substring(4, 6), 16),
  ]
}

export default function Game({ onComplete, onExit }: Props) {
  const [image] = useState(() => COLORING_CARS[Math.floor(Math.random() * COLORING_CARS.length)])
  const [activeColor, setActiveColor] = useState(COLOR_PALETTE[0])
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [startTime] = useState(Date.now())

  const CANVAS_SIZE = 500

  useEffect(() => {
    startBgm()
    return () => stopBgm()
  }, [])

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setErrorMsg('')
      try {
        const lineArtCanvas = await generateLineArt(image.url, CANVAS_SIZE)
        const target = canvasRef.current
        if (!target) return
        target.width = CANVAS_SIZE
        target.height = CANVAS_SIZE
        const ctx = target.getContext('2d')!
        ctx.drawImage(lineArtCanvas, 0, 0)
      } catch (err) {
        console.error('Load error:', err)
        setErrorMsg((err as Error).message)
      }
      setLoading(false)
    }
    load()
  }, [image.url])

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    const x = Math.floor((e.clientX - rect.left) * scaleX)
    const y = Math.floor((e.clientY - rect.top) * scaleY)

    const ctx = canvas.getContext('2d')!
    const rgb = hexToRgb(activeColor)
    floodFill(ctx, x, y, rgb)
    playTick()
  }

  const handleSave = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    canvas.toBlob((blob) => {
      if (!blob) return
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `daihatsu-coloring-${Date.now()}.png`
      a.click()
      URL.revokeObjectURL(url)

      if (!saved) {
        setSaved(true)
        playSuccess()
        const duration = Math.floor((Date.now() - startTime) / 1000)
        onComplete({ score: 5, pointsEarned: 5, duration })
      }
    }, 'image/png')
  }

  const handleShare = async () => {
    const canvas = canvasRef.current
    if (!canvas) return

    canvas.toBlob(async (blob) => {
      if (!blob) return
      try {
        const file = new File([blob], 'daihatsu-coloring.png', { type: 'image/png' })
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: 'Daihatsu Coloring',
            text: 'Lihat hasil mewarnai saya!',
            files: [file],
          })
        } else {
          alert('Browser ini belum mendukung fitur share file. Gunakan tombol Download.')
        }
      } catch (err) {
        console.error(err)
      }
    }, 'image/png')
  }

  const handleExit = () => {
    if (confirm('Yakin keluar? Karya mewarnai belum disimpan.')) {
      onExit()
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4 flex flex-col">
      <div className="flex justify-between items-center mb-4 bg-white p-4 rounded-xl shadow">
        <button onClick={handleExit} className="text-gray-500 font-bold hover:text-red-600">← Keluar</button>
        <div className="text-center">
          <h2 className="font-bold">Mewarnai</h2>
          <p className="text-xs text-gray-500">{image.name}</p>
        </div>
        <div className="w-16" />
      </div>

      <div className="flex-1 flex items-center justify-center bg-white rounded-2xl shadow-lg p-4 max-w-xl mx-auto w-full">
        {loading ? (
          <div className="text-center text-gray-500">
            <div className="text-2xl mb-2">⏳</div>
            <p className="text-sm">Memuat gambar...</p>
          </div>
        ) : errorMsg ? (
          <div className="text-center text-red-500">
            <div className="text-3xl mb-2">⚠️</div>
            <p className="text-sm font-semibold mb-1">Gagal memuat gambar</p>
            <p className="text-xs text-gray-500">{errorMsg}</p>
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            onClick={handleCanvasClick}
            className="w-full h-auto max-h-[60vh] cursor-pointer rounded-lg"
            style={{ aspectRatio: '1 / 1', touchAction: 'manipulation' }}
          />
        )}
      </div>

      <div className="bg-white rounded-xl shadow p-3 mt-3 max-w-xl mx-auto w-full">
        <p className="text-xs text-gray-500 mb-2">Pilih warna:</p>
        <div className="flex flex-wrap gap-2 justify-center">
          {COLOR_PALETTE.map(color => (
            <button
              key={color}
              onClick={() => setActiveColor(color)}
              className={`w-9 h-9 rounded-full border-2 transition ${
                activeColor === color ? 'border-gray-800 scale-110' : 'border-gray-300'
              }`}
              style={{ backgroundColor: color }}
              aria-label={`Warna ${color}`}
            />
          ))}
        </div>
      </div>

      <div className="flex gap-2 mt-3 max-w-xl mx-auto w-full">
        <button
          onClick={handleSave}
          disabled={loading || !!errorMsg}
          className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-300 text-white font-semibold py-2 rounded-lg transition"
        >
          💾 Download
        </button>
        <button
          onClick={handleShare}
          disabled={loading || !!errorMsg}
          className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-semibold py-2 rounded-lg transition"
        >
          📤 Share
        </button>
      </div>

      <p className="text-center text-xs text-gray-400 mt-3">
        Klik area putih untuk mengisi warna. Klik garis hitam tidak akan mengisi.
      </p>
    </div>
  )
}