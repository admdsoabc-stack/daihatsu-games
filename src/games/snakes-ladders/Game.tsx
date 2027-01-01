import { useState, useEffect, useRef } from 'react'
import type { GameResult } from '../types'
import {
  generateBoard, resolvePosition, calculateNextPosition,
  BOARD_SIZE, GRID_COLS, GRID_ROWS,
  cellToRowCol, rowColToCell,
  type Snake, type Ladder
} from './board'
import { CAR_CHARACTERS, type CarCharacter } from './characters'
import { playSuccess, playWrong, playWin, playTick, startBgm, stopBgm } from '../../lib/sounds'

type Props = {
  stageId: number;
  onComplete: (result: GameResult) => void;
  onExit: () => void;
}

type Player = {
  id: number
  name: string
  isCpu: boolean
  character: CarCharacter
}

type Step = 'setup-count' | 'setup-players' | 'playing'

export default function Game({ onComplete, onExit }: Props) {
  const [step, setStep] = useState<Step>('setup-count')
  const [playerCount, setPlayerCount] = useState(2)
  const [players, setPlayers] = useState<Player[]>([])
  const [board, setBoard] = useState<{ snakes: Snake[]; ladders: Ladder[] } | null>(null)
  const [positions, setPositions] = useState<number[]>([])
  const [currentIdx, setCurrentIdx] = useState(0)
  const [dice, setDice] = useState<number | null>(null)
  const [rolling, setRolling] = useState(false)
  const [moving, setMoving] = useState(false)
  const [gameWon, setGameWon] = useState<Player | null>(null)
  const [message, setMessage] = useState<string>('')
  const [startTime, setStartTime] = useState(Date.now())
  const completedRef = useRef(false)

  useEffect(() => {
    startBgm()
    return () => stopBgm()
  }, [])

  const handleExit = () => {
    if (gameWon) { onExit(); return }
    if (confirm('Yakin keluar? Credit sudah terpotong dan poin tidak akan didapat.')) {
      onExit()
    }
  }

  const handleStartSetup = () => {
    const initialPlayers: Player[] = []
    for (let i = 0; i < playerCount; i++) {
      initialPlayers.push({
        id: i,
        name: i === 0 ? 'Kamu' : `Pemain ${i + 1}`,
        isCpu: i === 0 ? false : true,
        character: CAR_CHARACTERS[i % CAR_CHARACTERS.length],
      })
    }
    setPlayers(initialPlayers)
    setStep('setup-players')
  }

  const updatePlayer = (idx: number, patch: Partial<Player>) => {
    setPlayers(prev => prev.map((p, i) => i === idx ? { ...p, ...patch } : p))
  }

  const handleStartGame = () => {
    const charIds = players.map(p => p.character.id)
    const unique = new Set(charIds)
    if (unique.size !== charIds.length) {
      alert('Karakter mobil tidak boleh sama antar pemain!')
      return
    }
    setBoard(generateBoard())
    setPositions(Array(playerCount).fill(0))
    setCurrentIdx(0)
    setDice(null)
    setGameWon(null)
    setMessage('')
    setStartTime(Date.now())
    setStep('playing')
  }

  const rollDice = () => {
    if (rolling || moving || gameWon || !board) return
    setRolling(true)

    const rollInterval = setInterval(() => {
      setDice(1 + Math.floor(Math.random() * 6))
    }, 80)

    setTimeout(() => {
      clearInterval(rollInterval)
      const result = 1 + Math.floor(Math.random() * 6)
      setDice(result)
      setRolling(false)
      animateMove(result)
    }, 600)
  }

  // Animasikan perpindahan pion langkah demi langkah
  const animateMove = (dadu: number) => {
    if (!board) return
    setMoving(true)
    const startPos = positions[currentIdx]
    const finalPos = calculateNextPosition(startPos, dadu)

    // Buat path langkah (termasuk mundur kalau > 100)
    const path: number[] = []
    if (startPos + dadu <= BOARD_SIZE) {
      for (let p = startPos + 1; p <= finalPos; p++) path.push(p)
    } else {
      // Maju ke 100, lalu mundur
      for (let p = startPos + 1; p <= BOARD_SIZE; p++) path.push(p)
      for (let p = BOARD_SIZE - 1; p >= finalPos; p--) path.push(p)
    }

    let stepIdx = 0
    const moveInterval = setInterval(() => {
      if (stepIdx >= path.length) {
        clearInterval(moveInterval)
        finishMove(finalPos, dadu, startPos)
        return
      }
      const p = path[stepIdx]
      playTick()
      setPositions(prev => {
        const next = [...prev]
        next[currentIdx] = p
        return next
      })
      stepIdx++
    }, 180) // 180ms per langkah
  }

  // Setelah sampai kotak tujuan → cek ular/tangga
  const finishMove = (pos: number, dadu: number, startPos: number) => {
    if (!board) return
    let msg = `Dadu ${dadu}: kotak ${startPos} → ${pos}`
    const resolved = resolvePosition(pos, board.snakes, board.ladders)

    if (resolved.event === 'snake') {
      msg += ` → kena ular, turun ke ${resolved.newPos}`
      playWrong()
      // Update posisi ke ekor ular setelah jeda singkat
      setTimeout(() => {
        setPositions(prev => {
          const next = [...prev]
          next[currentIdx] = resolved.newPos
          return next
        })
        setMessage(msg)
        afterEffect(resolved.newPos)
      }, 300)
    } else if (resolved.event === 'ladder') {
      msg += ` → naik tangga ke ${resolved.newPos}`
      playSuccess()
      setTimeout(() => {
        setPositions(prev => {
          const next = [...prev]
          next[currentIdx] = resolved.newPos
          return next
        })
        setMessage(msg)
        afterEffect(resolved.newPos)
      }, 300)
    } else {
      playSuccess()
      setMessage(msg)
      afterEffect(pos)
    }
  }

  // Setelah efek ular/tangga selesai → cek menang / ganti giliran
  const afterEffect = (finalPos: number) => {
    if (finalPos === BOARD_SIZE && !completedRef.current) {
      completedRef.current = true
      const winner = players[currentIdx]
      setGameWon(winner)
      playWin()
      const duration = Math.floor((Date.now() - startTime) / 1000)
      const points = winner.id === 0 ? 10 : 0
      setTimeout(() => {
        onComplete({ score: points, pointsEarned: points, duration })
      }, 1500)
      setMoving(false)
      return
    }
    setCurrentIdx((currentIdx + 1) % players.length)
    setMoving(false)
  }

  // Auto roll untuk CPU
  useEffect(() => {
    if (step !== 'playing' || gameWon || rolling || moving || !players[currentIdx]) return
    const current = players[currentIdx]
    if (!current.isCpu) return

    const t = setTimeout(() => {
      rollDice()
    }, 1200)
    return () => clearTimeout(t)
  }, [currentIdx, step, gameWon, rolling, moving, players])

  // ===== Render =====

  if (step === 'setup-count') {
    return (
      <div className="min-h-screen bg-gray-100 p-4 flex flex-col">
        <Header onExit={handleExit} title="Ular Tangga" />
        <div className="flex-1 flex items-center justify-center">
          <div className="bg-white rounded-2xl shadow-lg p-6 max-w-sm w-full text-center">
            <h2 className="text-xl font-bold mb-2">Berapa Pemain?</h2>
            <p className="text-sm text-gray-500 mb-6">Pilih 1-4 pemain</p>
            <div className="grid grid-cols-4 gap-2 mb-6">
              {[1, 2, 3, 4].map(n => (
                <button
                  key={n}
                  onClick={() => setPlayerCount(n)}
                  className={`py-4 rounded-xl font-bold text-2xl transition ${
                    playerCount === n ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
            <button
              onClick={handleStartSetup}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl"
            >
              Lanjut →
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (step === 'setup-players') {
    return (
      <div className="min-h-screen bg-gray-100 p-4 flex flex-col">
        <Header onExit={handleExit} title="Ular Tangga" />
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-md mx-auto space-y-4 pb-24">
            <h2 className="text-lg font-bold text-center mb-2">Setup Pemain</h2>

            {players.map((p, idx) => {
              const usedByOthers = players
                .filter((_, i) => i !== idx)
                .map(x => x.character.id)
              return (
                <div key={idx} className="bg-white rounded-2xl shadow p-4">
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-bold">Pemain {idx + 1}</h3>
                    {idx !== 0 && (
                      <div className="flex gap-1">
                        <button
                          onClick={() => updatePlayer(idx, { isCpu: false })}
                          className={`text-xs px-3 py-1 rounded-lg ${!p.isCpu ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'}`}
                        >
                          👤 Manusia
                        </button>
                        <button
                          onClick={() => updatePlayer(idx, { isCpu: true })}
                          className={`text-xs px-3 py-1 rounded-lg ${p.isCpu ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-600'}`}
                        >
                          🤖 CPU
                        </button>
                      </div>
                    )}
                    {idx === 0 && <span className="text-xs text-gray-400">(Kamu)</span>}
                  </div>

                  <input
                    type="text"
                    value={p.name}
                    onChange={e => updatePlayer(idx, { name: e.target.value })}
                    placeholder="Nama pemain"
                    className="w-full border rounded-lg px-3 py-2 mb-3 text-sm"
                  />

                  <p className="text-xs text-gray-500 mb-2">Pilih mobil:</p>
                  <div className="grid grid-cols-4 gap-2">
                    {CAR_CHARACTERS.map(c => {
                      const isUsed = usedByOthers.includes(c.id)
                      const isSelected = p.character.id === c.id
                      return (
                        <button
                          key={c.id}
                          disabled={isUsed}
                          onClick={() => updatePlayer(idx, { character: c })}
                          className={`p-2 rounded-lg border-2 text-center transition ${
                            isSelected ? 'border-red-600 bg-red-50' : 'border-gray-200'
                          } ${isUsed ? 'opacity-30' : ''}`}
                        >
                          <div className="text-2xl">{c.emoji}</div>
                          <p className="text-[10px] font-medium mt-1">{c.name}</p>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
        <div className="fixed bottom-0 left-0 right-0 bg-white p-4 shadow-lg border-t">
          <button
            onClick={handleStartGame}
            className="w-full max-w-md mx-auto block bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl"
          >
            Mulai Permainan 🎲
          </button>
        </div>
      </div>
    )
  }

  if (!board) return null
  const currentPlayer = players[currentIdx]

  return (
    <div className="min-h-screen bg-gray-100 p-4 flex flex-col">
      <Header onExit={handleExit} title="Ular Tangga" />

      <div className="grid grid-cols-4 gap-2 max-w-2xl mx-auto w-full mb-3">
        {players.map((p, idx) => (
          <div
            key={p.id}
            className={`p-2 rounded-xl text-center transition ${
              idx === currentIdx ? 'bg-red-100 border-2 border-red-500' : 'bg-white border border-gray-200'
            }`}
          >
            <div className="text-2xl">{p.character.emoji}</div>
            <p className="text-[10px] font-bold truncate">{p.name}</p>
            <p className="text-xs text-gray-500">{positions[idx] ?? 0}</p>
            {p.isCpu && <p className="text-[8px] text-purple-600">CPU</p>}
          </div>
        ))}
      </div>

      {message && (
        <div className="text-center text-sm text-gray-700 mb-2 font-medium max-w-2xl mx-auto">
          {message}
        </div>
      )}

      <div className="flex items-center justify-center gap-4 mb-3">
        <Dice value={dice} rolling={rolling} />
        <button
          onClick={rollDice}
          disabled={rolling || moving || !!gameWon || currentPlayer.isCpu}
          className="bg-red-600 hover:bg-red-700 disabled:bg-gray-300 text-white font-bold py-3 px-6 rounded-xl"
        >
          {rolling ? '...' : moving ? 'Bergerak...' : currentPlayer.isCpu ? 'Giliran CPU...' : '🎲 Lempar Dadu'}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        <Board
          snakes={board.snakes}
          ladders={board.ladders}
          positions={positions}
          players={players}
        />
      </div>

      {gameWon && (
        <div className="fixed inset-0 bg-black/60 flex flex-col items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 text-center max-w-sm">
            <div className="text-6xl mb-2">{gameWon.character.emoji}</div>
            <h2 className="text-2xl font-bold mb-2">🎉 {gameWon.name} Menang!</h2>
            <p className="text-gray-600">
              {gameWon.id === 0 ? 'Kamu dapat +10 poin!' : 'Coba lagi ya!'}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

function Header({ onExit, title }: { onExit: () => void; title: string }) {
  return (
    <div className="flex justify-between items-center mb-3 bg-white p-3 rounded-xl shadow max-w-2xl mx-auto w-full">
      <button onClick={onExit} className="text-gray-500 font-bold hover:text-red-600 text-sm">← Keluar</button>
      <h2 className="font-bold text-sm">{title}</h2>
      <div className="w-12" />
    </div>
  )
}

function Board({
  snakes,
  ladders,
  positions,
  players,
}: {
  snakes: Snake[]
  ladders: Ladder[]
  positions: number[]
  players: Player[]
}) {
  const CELL = 100
  const W = CELL * GRID_COLS
  const H = CELL * GRID_ROWS

  const center = (n: number) => {
    const { row, col } = cellToRowCol(n)
    return { x: col * CELL + CELL / 2, y: row * CELL + CELL / 2 }
  }

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-xl shadow p-3">
      <div className="relative w-full" style={{ aspectRatio: '1 / 1' }}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          {/* Tangga */}
          {ladders.map((l, idx) => {
            const a = center(l.bottom)
            const b = center(l.top)
            const dx = b.x - a.x
            const dy = b.y - a.y
            const len = Math.sqrt(dx * dx + dy * dy) || 1
            const nx = -dy / len
            const ny = dx / len
            const rail = 8
            const steps = Math.max(2, Math.floor(len / 28))

            return (
              <g key={`ladder-${idx}`}>
                <line x1={a.x + nx * rail} y1={a.y + ny * rail}
                      x2={b.x + nx * rail} y2={b.y + ny * rail}
                      stroke="#8B4513" strokeWidth="3" />
                <line x1={a.x - nx * rail} y1={a.y - ny * rail}
                      x2={b.x - nx * rail} y2={b.y - ny * rail}
                      stroke="#8B4513" strokeWidth="3" />
                {Array.from({ length: steps - 1 }).map((_, i) => {
                  const t = (i + 1) / steps
                  const px = a.x + dx * t
                  const py = a.y + dy * t
                  return (
                    <line key={i}
                      x1={px + nx * rail} y1={py + ny * rail}
                      x2={px - nx * rail} y2={py - ny * rail}
                      stroke="#8B4513" strokeWidth="2" />
                  )
                })}
              </g>
            )
          })}

          {/* Ular */}
          {snakes.map((s, idx) => {
            const a = center(s.tail)
            const b = center(s.head)
            const mx = (a.x + b.x) / 2
            const my = (a.y + b.y) / 2
            const dx = b.x - a.x
            const dy = b.y - a.y
            const len = Math.sqrt(dx * dx + dy * dy) || 1
            const cx = mx - (dy / len) * len * 0.15
            const cy = my + (dx / len) * len * 0.15

            return (
              <g key={`snake-${idx}`}>
                <path
                  d={`M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}`}
                  stroke="#16a34a" strokeWidth="6" fill="none"
                  strokeLinecap="round"
                />
                <circle cx={b.x} cy={b.y} r="10" fill="#16a34a" />
                <circle cx={b.x - 3} cy={b.y - 2} r="2" fill="white" />
                <circle cx={b.x + 3} cy={b.y - 2} r="2" fill="white" />
              </g>
            )
          })}
        </svg>

        {/* Grid kotak */}
        <div className="grid grid-cols-10 absolute inset-0">
          {Array.from({ length: GRID_ROWS }, (_, row) =>
            Array.from({ length: GRID_COLS }, (_, col) => {
              const n = rowColToCell(row, col)
              const playersHere = positions
                .map((pos, idx) => pos === n ? idx : -1)
                .filter(idx => idx >= 0)

              return (
                <div
                  key={n}
                  className="relative border border-gray-200 flex items-center justify-center"
                >
                  <span className="absolute top-0.5 left-1 text-[10px] text-gray-400 font-bold">
                    {n}
                  </span>
                  {playersHere.length > 0 && (
                    <div className="flex -space-x-1">
                      {playersHere.map(idx => (
                        <span
                          key={idx}
                          className="text-lg md:text-2xl transition-all duration-150"
                          style={{ filter: `drop-shadow(0 0 2px ${players[idx].character.color})` }}
                        >
                          {players[idx].character.emoji}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}

function Dice({ value, rolling }: { value: number | null; rolling: boolean }) {
  const v = value ?? 1
  const dots: Record<number, { cx: number; cy: number }[]> = {
    1: [{ cx: 30, cy: 30 }],
    2: [{ cx: 18, cy: 18 }, { cx: 42, cy: 42 }],
    3: [{ cx: 18, cy: 18 }, { cx: 30, cy: 30 }, { cx: 42, cy: 42 }],
    4: [
      { cx: 18, cy: 18 }, { cx: 42, cy: 18 },
      { cx: 18, cy: 42 }, { cx: 42, cy: 42 },
    ],
    5: [
      { cx: 18, cy: 18 }, { cx: 42, cy: 18 }, { cx: 30, cy: 30 },
      { cx: 18, cy: 42 }, { cx: 42, cy: 42 },
    ],
    6: [
      { cx: 18, cy: 14 }, { cx: 42, cy: 14 },
      { cx: 18, cy: 30 }, { cx: 42, cy: 30 },
      { cx: 18, cy: 46 }, { cx: 42, cy: 46 },
    ],
  }

  return (
    <div className={`w-16 h-16 md:w-20 md:h-20 ${rolling ? 'animate-dice-shake' : 'animate-dice-pop'}`}>
      <svg viewBox="0 0 60 60" className="w-full h-full">
        <rect
          x="2" y="2" width="56" height="56" rx="10"
          fill={rolling ? '#f3f4f6' : '#ffffff'}
          stroke="#111827" strokeWidth="2.5"
        />
        {dots[v].map((d, i) => (
          <circle key={i} cx={d.cx} cy={d.cy} r="4.5" fill="#111827" />
        ))}
      </svg>
    </div>
  )
}