import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { signOut } from '../lib/auth'

type Profile = {
  full_name: string
  email: string
  points_balance: number
  license_plate: string
  vehicle_model: string
}

export default function Home() {
  const [profile, setProfile] = useState<Profile | null>(null)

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
                    e.preventDefault() // mencegah perilaku bawaan tombol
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

        <div className="bg-white rounded-2xl shadow p-6 text-center text-gray-400">
          <p className="text-sm">Area Game — coming soon</p>
          <p className="text-xs mt-1">Game akan hadir di step berikutnya</p>
        </div>
      </div>
    </div>
  )
}