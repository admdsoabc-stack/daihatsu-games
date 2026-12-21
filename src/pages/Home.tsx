import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { signOut } from '../lib/auth'
import { saveGameResult } from '../lib/gameApi'
import { GAMES } from '../games/registry'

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
  const [profile, setProfile] = useState<Profile | null>(null)
  const [activeGame, setActiveGame] = useState<string | null>(null)
  const [activeStage, setActiveStage] = useState<number | null>(null)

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

  const startGame = async (gameId: string, stageId: number) => {
    if ((profile?.credits ?? 0) <= 0) {
      alert('Credit habis! Silakan hubungi Service Advisor (SA) untuk menambah credit.')
      return
    }

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase
      .from('profiles')
      .update({ credits: (profile?.credits ?? 1) - 1 })
      .eq('id', user.id)

    if (!error) {
      await loadProfile()
      setActiveStage(stageId)
      setActiveGame(gameId)
    }
  }

  const handleGameComplete = async (result: any) => {
    if (result.score <= 0) {
      alert('Game Over! Nyawa habis, poin tidak didapat. Coba lagi ya!')
      setActiveGame(null)
      setActiveStage(null)
      return
    }

    try {
      const response = await saveGameResult(
        activeGame!,
        activeStage ?? 1,
        result.score,
        result.duration
      )

      if (response?.success) {
        alert(`Hebat! Kamu menyelesaikan game dan mendapat ${response.points_earned} poin!`)
        await loadProfile()
      } else {
        alert(`Game selesai, tapi poin gagal disimpan: ${response?.reason ?? 'unknown'}`)
      }
    } catch (err) {
      alert('Terjadi kesalahan sistem saat menyimpan poin.')
    }

    setActiveGame(null)
    setActiveStage(null)
  }

  const CurrentGame = GAMES.find(g => g.id === activeGame)?.component

  if (CurrentGame && activeStage !== null) {
    return (
      <CurrentGame
        stageId={activeStage}
        onComplete={handleGameComplete}
        onExit={() => {
          setActiveGame(null)
          setActiveStage(null)
        }}
      />
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-4">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm text-gray-500">Selamat datang,</p>
              <h1 className="text-xl font-bold text-gray-800">{profile?.full_name ?? '...'}</h1>
            </div>
            <button
              onClick={(e) => {
                e.preventDefault()
                signOut()
              }}
              className="text-sm text-gray-500 hover:text-red-600 border border-gray-300 px-4 py-2 rounded-lg transition cursor-pointer"
            >
              Logout
            </button>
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
            <button
              onClick={() => navigate('/cashier')}
              className="w-full mt-4 bg-red-600 hover:bg-red-700 text-white font-semibold py-2 rounded-lg transition"
            >
              🧑‍💼 Panel Kasir
            </button>
          )}
        </div>

        <h2 className="text-lg font-bold text-gray-800 mb-3 mt-6">Pilih Game</h2>
        <div className="grid grid-cols-1 gap-3">
          {GAMES.map(game => (
            <div key={game.id} className="bg-white p-4 rounded-xl shadow border border-gray-100">
              <div className="flex items-center gap-4 mb-3">
                <div className="bg-red-100 text-red-600 p-3 rounded-lg text-2xl">
                  🎮
                </div>
                <div>
                  <h3 className="font-bold text-gray-800">{game.name}</h3>
                  <p className="text-sm text-gray-500">{game.description}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {game.stages.map(stage => (
                  <button
                    key={stage.id}
                    onClick={() => startGame(game.id, stage.id)}
                    className="text-sm bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-lg font-medium transition"
                  >
                    {stage.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}