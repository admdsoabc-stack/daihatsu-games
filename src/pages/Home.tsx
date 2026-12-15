import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { signOut } from '../lib/auth'
import { saveGameResult } from '../lib/gameApi' // Import fungsi baru
import { GAMES } from '../games/registry'

type Profile = {
  full_name: string
  email: string
  points_balance: number
  credits: number // <-- Tambahan baru
  license_plate: string
  vehicle_model: string
}

export default function Home() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [activeGame, setActiveGame] = useState<string | null>(null)

  // Pindahkan fungsi load profil ke luar useEffect agar bisa dipanggil ulang
  const loadProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase
      .from('profiles')
      .select('full_name, email, points_balance, license_plate, vehicle_model')
      .eq('id', user.id)
      .maybeSingle()
    setProfile(data as Profile)
  }

  useEffect(() => {
    loadProfile()
  }, [])

  const startGame = async (gameId: string) => {
    if ((profile?.credits ?? 0) <= 0) {
      alert('Credit habis! Silakan hubungi Service Advisor (SA) untuk menambah credit.')
      return
    }
  
    // Potong 1 credit di database
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
  
    const { error } = await supabase
      .from('profiles')
      .update({ credits: (profile?.credits || 1) - 1 })
      .eq('id', user.id)
  
    if (!error) {
      // Refresh profil agar tampilan credit berkurang, lalu buka game
      await loadProfile()
      setActiveGame(gameId)
    }
  }

  const handleGameComplete = async (result: any) => {
    try {
      // 1. Simpan ke database lewat RPC
      const response = await saveGameResult(
        activeGame!, // id game (misal: 'spot_difference')
        1,           // stageId
        result.score,
        result.duration
      )

      if (response?.success) {
        alert(`Hebat! Kamu mendapat ${response.points_earned} poin.`)
        // 2. Refresh data profil agar poin di layar terupdate
        await loadProfile() 
      } else {
        alert('Game selesai, tapi poin gagal disimpan (mungkin limit harian).')
      }
    } catch (err) {
      alert('Terjadi kesalahan sistem saat menyimpan poin.')
    }
    
    setActiveGame(null) // Kembali ke Home
  }

  const CurrentGame = GAMES.find(g => g.id === activeGame)?.component

  if (CurrentGame) {
    return (
      <CurrentGame 
        stageId={1} 
        onComplete={handleGameComplete} 
        onExit={() => setActiveGame(null)} 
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
          </div>
          <div className="mt-4 text-sm text-gray-600 space-y-1">
            <p>🚗 {profile?.vehicle_model ?? '-'}</p>
            <p>🔖 {profile?.license_plate ?? '-'}</p>
          </div>
          <div className="bg-blue-50 rounded-xl p-4 mt-3">
            <p className="text-sm text-blue-600 font-medium">Sisa Kesempatan Main (Credit)</p>
            <p className="text-3xl font-bold text-blue-700">{profile?.credits ?? 0}x</p>
          </div>
        </div>

        <h2 className="text-lg font-bold text-gray-800 mb-3 mt-6">Pilih Game</h2>
        <div className="grid grid-cols-1 gap-3">
          {GAMES.map(game => (
            <button
              key={game.id}
              onClick={() => setActiveGame(game.id)}
              className="bg-white p-4 rounded-xl shadow hover:shadow-md transition text-left border border-gray-100 flex items-center gap-4"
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