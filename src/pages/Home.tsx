import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { signOut } from '../lib/auth'
import { GAMES } from '../games/registry' // Import daftar game

type Profile = {
  full_name: string
  email: string
  points_balance: number
  license_plate: string
  vehicle_model: string
}

export default function Home() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [activeGame, setActiveGame] = useState<string | null>(null) // State buat buka game

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase
        .from('profiles')
        .select('full_name, email, points_balance, license_plate, vehicle_model')
        .eq('id', user.id)
        .maybeSingle()
      setProfile(data as Profile)
    }
    load()
  }, [])

  const handleGameComplete = (result: any) => {
    // Nanti di Step 11 kita akan simpan poin ini ke database lewat RPC
    console.log('Game selesai!', result)
    alert(`Hebat! Kamu menyelesaikan game dan mendapat ${result.pointsEarned} poin. (Penyimpanan poin ke DB belum diaktifkan).`)
    setActiveGame(null) // Kembali ke Home
  }

  // Cari game yang sedang aktif
  const CurrentGame = GAMES.find(g => g.id === activeGame)?.component

  // Jika ada game yang sedang dimainkan, tampilkan layarnya (Full Screen)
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
            {/* Tombol Logout yang sudah kamu perbaiki tetap aman di sini */}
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
        </div>

        {/* Area Game yang baru */}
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