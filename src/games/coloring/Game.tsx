import { useState, useRef } from 'react'
import type { GameResult } from '../types'
import { COLORING_SHAPES, COLOR_PALETTE } from './shapes'

type Props = {
  stageId: number;
  onComplete: (result: GameResult) => void;
  onExit: () => void;
}

export default function Game({ onComplete, onExit }: Props) {
  const [selectedShape, setSelectedShape] = useState(COLORING_SHAPES[0])
  const [colors, setColors] = useState<Record<string, string>>({})
  const [activeColor, setActiveColor] = useState(COLOR_PALETTE[0])
  const [saved, setSaved] = useState(false)
  const svgRef = useRef<SVGSVGElement>(null)
  const [startTime] = useState(Date.now())

  const shapeColors = colors as Record<string, string>

  const handlePathClick = (pathId: string) => {
    setColors(prev => ({
      ...prev,
      [`${selectedShape.id}-${pathId}`]: activeColor
    }))
  }

  const getColor = (pathId: string, defaultColor?: string) => {
    const key = `${selectedShape.id}-${pathId}`
    return shapeColors[key] ?? defaultColor ?? '#ffffff'
  }

  const handleSave = async () => {
    if (!svgRef.current) return

    const svgData = new XMLSerializer().serializeToString(svgRef.current)
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' })
    const svgUrl = URL.createObjectURL(svgBlob)

    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const img = new Image()
    img.onload = () => {
      canvas.width = img.width
      canvas.height = img.height
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0)
      URL.revokeObjectURL(svgUrl)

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
          const duration = Math.floor((Date.now() - startTime) / 1000)
          onComplete({ score: 5, pointsEarned: 5, duration })
        }
      }, 'image/png')
    }
    img.src = svgUrl
  }

  const handleShare = async () => {
    if (!svgRef.current) return
    try {
      const svgData = new XMLSerializer().serializeToString(svgRef.current)
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml' })
      const file = new File([svgBlob], 'daihatsu-coloring.svg', { type: 'image/svg+xml' })

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'Daihatsu Coloring',
          text: 'Lihat hasil mewarnai saya!',
          files: [file]
        })
      } else {
        alert('Browser ini belum mendukung fitur share file. Gunakan tombol Download.')
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleExit = () => {
    if (Object.keys(colors).length === 0) {
      onExit()
      return
    }
    const confirmExit = confirm('Yakin keluar? Karya mewarnai belum disimpan.')
    if (confirmExit) onExit()
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4 flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center mb-4 bg-white p-4 rounded-xl shadow">
        <button onClick={handleExit} className="text-gray-500 font-bold hover:text-red-600">← Keluar</button>
        <h2 className="font-bold">Mewarnai</h2>
        <div className="w-16" />
      </div>

      {/* Pilih gambar */}
      <div className="bg-white rounded-xl shadow p-3 mb-3 max-w-xl mx-auto w-full">
        <p className="text-xs text-gray-500 mb-2">Pilih gambar:</p>
        <div className="flex gap-2">
          {COLORING_SHAPES.map(shape => (
            <button
              key={shape.id}
              onClick={() => { setSelectedShape(shape); setColors({}); setSaved(false) }}
              className={`flex-1 text-sm py-2 rounded-lg font-medium transition ${
                selectedShape.id === shape.id ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-700'
              }`}
            >
              {shape.name}
            </button>
          ))}
        </div>
      </div>

      {/* SVG canvas */}
      <div className="flex-1 flex items-center justify-center bg-white rounded-2xl shadow-lg p-6 max-w-xl mx-auto w-full">
        <svg
          ref={svgRef}
          viewBox={selectedShape.viewBox}
          className="w-full h-auto max-h-96"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect x="0" y="0" width="100%" height="100%" fill="#ffffff" />
          {selectedShape.paths.map(p => (
            <path
              key={p.id}
              d={p.d}
              fill={getColor(p.id, p.defaultColor)}
              stroke="#000000"
              strokeWidth="2"
              onClick={() => handlePathClick(p.id)}
              style={{ cursor: 'pointer' }}
            />
          ))}
        </svg>
      </div>

      {/* Palet warna */}
      <div className="bg-white rounded-xl shadow p-3 mt-3 max-w-xl mx-auto w-full">
        <p className="text-xs text-gray-500 mb-2">Pilih warna:</p>
        <div className="flex flex-wrap gap-2 justify-center">
          {COLOR_PALETTE.map(color => (
            <button
              key={color}
              onClick={() => setActiveColor(color)}
              className={`w-8 h-8 rounded-full border-2 transition ${
                activeColor === color ? 'border-gray-800 scale-110' : 'border-gray-300'
              }`}
              style={{ backgroundColor: color }}
              aria-label={`Warna ${color}`}
            />
          ))}
        </div>
      </div>

      {/* Tombol aksi */}
      <div className="flex gap-2 mt-3 max-w-xl mx-auto w-full">
        <button
          onClick={handleSave}
          className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2 rounded-lg transition"
        >
          💾 Download
        </button>
        <button
          onClick={handleShare}
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition"
        >
          📤 Share
        </button>
      </div>
    </div>
  )
}
