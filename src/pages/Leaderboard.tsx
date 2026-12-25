import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

type LeaderRow = {
  rank: number
  user_id: string
  full_name: string | null
  points_balance: number
  is_current_user: boolean
}

export default function Leaderboard() {
  const navigate = useNavigate()
  const [rows, setRows] = useState<LeaderRow[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      const { data, error } = await supabase.rpc('get_leaderboard', { p_limit: 20 })
      if (!error && data) setRows(data)
      setLoading(false)
    }
    load()
  }, [])

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  const top20 = rows.filter(r => r.rank <= 20)
  const myRow = rows.find(r => r.is_current_user)
  const isMeInTop20 = myRow ? myRow.rank <= 20 : false

  const getMedal = (rank: number) => {
    if (rank === 1) return '🥇'
    if (rank === 2) return '🥈'
    if (rank === 3) return '🥉'
    return `#${rank}`
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow p-4 mb-4 flex justify-between items-center">
          <button onClick={() => navigate('/')} className="text-gray-600 font-medium">← Home</button>
          <h1 className="font-bold text-lg">🏆 Leaderboard</h1>
          <div className="w-12" />
        </div>

        {/* Top 20 */}
        <div className="bg-white rounded-2xl shadow overflow-hidden">
          {top20.length === 0 && (
            <div className="p-6 text-center text-gray-400">Belum ada pemain.</div>
          )}
          {top20.map((row, idx) => (
            <div
              key={row.user_id}
              className={`flex items-center justify-between px-4 py-3 border-b last:border-b-0 ${
                row.is_current_user ? 'bg-red-50 border-l-4 border-l-red-600' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 text-center font-bold ${row.rank <= 3 ? 'text-xl' : 'text-gray-500 text-sm'}`}>
                  {getMedal(row.rank)}
                </div>
                <div>
                  <p className={`font-medium ${row.is_current_user ? 'text-red-700' : 'text-gray-800'}`}>
                    {row.full_name ?? 'Anonim'}
                    {row.is_current_user && <span className="text-xs ml-1">(Kamu)</span>}
                  </p>
                </div>
              </div>
              <div className={`font-bold ${row.is_current_user ? 'text-red-700' : 'text-gray-700'}`}>
                {row.points_balance.toLocaleString('id-ID')} poin
              </div>
            </div>
          ))}
        </div>

        {/* Baris user sendiri (kalau di luar top 20) */}
        {myRow && !isMeInTop20 && (
          <>
            <div className="text-center text-gray-400 text-xs my-3">• • •</div>
            <div className="bg-red-50 rounded-2xl shadow border-2 border-red-500 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 text-center font-bold text-red-700 text-sm">
                    #{myRow.rank}
                  </div>
                  <div>
                    <p className="font-medium text-red-700">
                      {myRow.full_name ?? 'Kamu'}
                      <span className="text-xs ml-1">(Kamu)</span>
                    </p>
                  </div>
                </div>
                <div className="font-bold text-red-700">
                  {myRow.points_balance.toLocaleString('id-ID')} poin
                </div>
              </div>
            </div>
          </>
        )}

        <p className="text-center text-xs text-gray-400 mt-4">
          Peringkat berdasarkan total poin keseluruhan. Terus kumpulkan poin!
        </p>
      </div>
    </div>
  )
}
