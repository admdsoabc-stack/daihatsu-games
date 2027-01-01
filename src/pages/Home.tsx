import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import Navbar from '../components/Navbar'
import { saveGameResult } from '../lib/gameApi'
import { GAMES } from '../games/registry'
import { getGuestCount, GUEST_LIMIT } from '../lib/guest'

type Profile = {
  full_name: string
  email: string
  points_balance: number
  credits: number
  license_plate: string
  vehicle_model: string
  role: string
}

export default function Home() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [activeGame, setActiveGame] = useState<string | null>(null)
  const [autoStartDone, setAutoStartDone] = useState(false)

  const loadProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase
      .from('profiles')
      .select('full_name, email, points_balance, credits, license_plate, vehicle_model, role')
      .eq('id', user.id)
      .maybeSingle()
    setProfile(data as Profile)
  }

  useEffect(() => {
    const init = async () => {
      await loadProfile()

      const pendingCode = localStorage.getItem('pending_voucher_code')
      if (pendingCode) {
        localStorage.removeItem('pending_voucher_code')
        const { data, error } = await supabase.rpc('redeem_voucher', {
          p_code: pendingCode
        })
        if (!error && data?.success) {
          alert(`🎉 Voucher ${pendingCode} berhasil diklaim! +${data.points} poin`)
          await loadProfile()
        }
      }
    }
    init()
  }, [])

  // Auto-start game dari query param (?game=xxx) — deep link dari Landing
  useEffect(() => {
    const gameParam = searchParams.get('game')
    if (!gameParam || autoStartDone || !profile) return

    const exists = GAMES.some(g => g.id === gameParam)
    if (!exists) {
      setAutoStartDone(true)
      return
    }

    if ((profile.credits ?? 0) <= 0) {
      alert('Credit habis! Silakan hubungi Service Advisor (SA) untuk menambah credit.')
      setAutoStartDone(true)
      navigate('/home', { replace: true })
      return
    }

    setAutoStartDone(true)
    startGame(gameParam, true)
    navigate('/home', { replace: true })
  }, [profile, searchParams, autoStartDone])

  const startGame = async (gameId: string, skipConfirm = false) => {
    if ((profile?.credits ?? 0) <= 0) {
      alert('Credit habis! Silakan hubungi Service Advisor (SA) untuk menambah credit.')
      return
    }

    if (!skipConfirm) {
      const confirmStart = confirm('Mulai game? 1 credit akan terpakai.')
      if (!confirmStart) return
    }

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase
      .from('profiles')
      .update({ credits: (profile?.credits ?? 1) - 1 })
      .eq('id', user.id)

    if (!error) {
      await loadProfile()
      setActiveGame(gameId)
    }
  }

  const handleGameComplete = async (result: any) => {
    if (result.score <= 0) {
      alert('Game Over! Poin tidak didapat. Coba lagi ya!')
      setActiveGame(null)
      return
    }

    try {
      const response = await saveGameResult(
        activeGame!,
        0,
        result.score,
        result.duration
      )

      if (response?.success) {
        alert(`Hebat! Kamu menyelesaikan game dan mendapat ${response.points_earned} poin!`)
        await loadProfile()
      } else {
        if (response?.reason === 'daily_cap_reached') {
          alert('Kamu sudah mencapai batas poin harian dari game. Besok bisa kumpulkan lagi ya!')
        } else {
          alert(`Game selesai, tapi poin gagal disimpan: ${response?.reason ?? 'unknown'}`)
        }
      }
    } catch (err) {
      alert('Terjadi kesalahan sistem saat menyimpan poin.')
    }

    setActiveGame(null)
  }

  const CurrentGame = GAMES.find(g => g.id === activeGame)?.component

  if (CurrentGame) {
    return (
      <CurrentGame
        stageId={0}
        onComplete={handleGameComplete}
        onExit={() => setActiveGame(null)}
      />
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-md mx-auto p-6">
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-4">
          <div className="mb-4">
            <p className="text-sm text-gray-500">Selamat datang,</p>
            <h1 className="text-xl font-bold text-gray-800">{profile?.full_name ?? '...'}</h1>
          </div>

          <div className="bg-red-50 rounded-xl p-4">
            <p className="text-sm text-red-600 font-medium">Poin Kamu</p>
            <p className="text-3xl font-bold text-red-700">{profile?.points_balance ?? 0}</p>
            <button
              onClick={() => navigate('/rewards')}
              className="w-full mt-3 bg-white border-2 border-red-600 text-red-600 hover:bg-red-50 font-semibold py-2 rounded-lg transition"
            >
              🎁 Tukar Poin & Voucher
            </button>
            <button
              onClick={() => navigate('/leaderboard')}
              className="w-full mt-2 bg-white border-2 border-yellow-500 text-yellow-700 hover:bg-yellow-50 font-semibold py-2 rounded-lg transition"
            >
              🏆 Leaderboard
            </button>
            <button
              onClick={() => navigate('/history')}
              className="w-full mt-2 bg-white border-2 border-blue-500 text-blue-700 hover:bg-blue-50 font-semibold py-2 rounded-lg transition"
            >
              📜 Riwayat Poin
            </button>
          </div>

          <div className="bg-blue-50 rounded-xl p-4 mt-3">
            <p className="text-sm text-blue-600 font-medium">Sisa Credit Main</p>
            <p className="text-3xl font-bold text-blue-700">{profile?.credits ?? 0}x</p>
          </div>

          <div className="mt-4 text-sm text-gray-600 space-y-1">
            <p>🚗 {profile?.vehicle_model ?? '-'}</p>
            <p>🔖 {profile?.license_plate ?? '-'}</p>
          </div>

          {(profile?.role === 'cashier' || profile?.role === 'admin') && (
            <>
              <button
                onClick={() => navigate('/cashier')}
                className="w-full mt-4 bg-red-600 hover:bg-red-700 text-white font-semibold py-2 rounded-lg transition"
              >
                🧑‍💼 Panel Kasir
              </button>
              <button
                onClick={() => navigate('/admin-content')}
                className="w-full mt-2 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 rounded-lg transition"
              >
                🛠️ Kelola Konten
              </button>
            </>
          )}
        </div>

        <h2 className="text-lg font-bold text-gray-800 mb-3 mt-6">Pilih Game</h2>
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
      </div>
    </div>
  )
}