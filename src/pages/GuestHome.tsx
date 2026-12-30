import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import Navbar from '../components/Navbar'
import { GAMES } from '../games/registry'
import { getGuestCount, incrementGuestCount, GUEST_LIMIT, setGuestGame, clearGuestGame } from '../lib/guest'

export default function GuestHome() {
  const navigate = useNavigate()
  const [activeGame, setActiveGame] = useState<string | null>(null)
  const [guestLeft, setGuestLeft] = useState(0)

  useEffect(() => {
    setGuestLeft(Math.max(0, GUEST_LIMIT - getGuestCount()))
  }, [])

  const startGame = (gameId: string) => {
    if (getGuestCount() >= GUEST_LIMIT) {
      alert('Kesempatan coba gratis sudah habis. Login untuk lanjut main!')
      navigate('/login')
      return
    }
    setGuestGame(gameId)
    setActiveGame(gameId)
  }

  const handleGameComplete = (result: any) => {
    clearGuestGame()
    setActiveGame(null)
    const newCount = incrementGuestCount()
    const remaining = Math.max(0, GUEST_LIMIT - newCount)
    setGuestLeft(remaining)

    if (result.score <= 0) {
      alert('Game Over! Login untuk menyimpan poin & lanjut main.')
    } else {
      alert(`Hebat! Tapi sebagai guest, poin tidak disimpan.\n\nLogin sekarang untuk kumpulkan poin & tukar hadiah!`)
    }

    if (remaining === 0) {
      if (confirm('Kesempatan coba gratis habis. Login sekarang?')) {
        navigate('/login')
      } else {
        navigate('/')
      }
    }
  }

  const CurrentGame = GAMES.find(g => g.id === activeGame)?.component

  if (CurrentGame) {
    return (
      <CurrentGame
        stageId={0}
        onComplete={handleGameComplete}
        onExit={() => {
          clearGuestGame()
          setActiveGame(null)
        }}
      />
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-md mx-auto p-6">
        <div className="bg-yellow-50 border-2 border-yellow-400 rounded-2xl p-4 mb-4 text-center">
          <p className="text-sm font-bold text-yellow-800">🎮 Mode Coba Gratis</p>
          <p className="text-xs text-yellow-700 mt-1">
            Kamu punya <b>{guestLeft}x</b> kesempatan main. Login untuk simpan poin!
          </p>
          <button
            onClick={() => navigate('/login')}
            className="mt-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold px-4 py-1.5 rounded-lg"
          >
            Login Sekarang
          </button>
        </div>

        <h2 className="text-lg font-bold text-gray-800 mb-3">Pilih Game</h2>
        <div className="grid grid-cols-1 gap-3">
          {GAMES.map(game => (
            <button
              key={game.id}
              onClick={() => startGame(game.id)}
              className="bg-white p-4 rounded-xl shadow hover:shadow-md transition text-left border border-gray-100 flex items-center gap-4 w-full"
            >
              <div className="bg-red-100 text-red-600 p-3 rounded-lg text-2xl">
                🎮
              </div>
              <div>
                <h3 className="font-bold text-gray-800">{game.name}</h3>
                <p className="text-sm text-gray-500">{game.description}</p>
              </div>
            </button>
          ))}
        </div>

        <p className="text-center text-xs text-gray-400 mt-4">
          Guest tidak dapat poin. Login untuk kumpulkan poin & tukar hadiah!
        </p>
      </div>
    </div>
  )
}