import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import Navbar from '../components/Navbar'

type HistoryRow = {
  id: string
  type: 'game' | 'voucher' | 'redemption'
  description: string
  points: number
  created_at: string
}

export default function History() {
  const [rows, setRows] = useState<HistoryRow[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      const { data, error } = await supabase.rpc('get_point_history', { p_limit: 50 })
      if (!error && data) setRows(data)
      setLoading(false)
    }
    load()
  }, [])

  const formatDate = (iso: string) => {
    const d = new Date(iso)
    const now = new Date()
    const diffMs = now.getTime() - d.getTime()
    const diffMin = Math.floor(diffMs / 60000)
    const diffHour = Math.floor(diffMs / 3600000)
    const diffDay = Math.floor(diffMs / 86400000)

    if (diffMin < 1) return 'Baru saja'
    if (diffMin < 60) return `${diffMin} menit lalu`
    if (diffHour < 24) return `${diffHour} jam lalu`
    if (diffDay < 7) return `${diffDay} hari lalu`
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
  }

  const getIcon = (type: string) => {
    if (type === 'game') return '🎮'
    if (type === 'voucher') return '🎟️'
    if (type === 'redemption') return '🎁'
    return '•'
  }

  const getTypeLabel = (type: string) => {
    if (type === 'game') return 'Main Game'
    if (type === 'voucher') return 'Voucher Belanja'
    if (type === 'redemption') return 'Tukar Hadiah'
    return ''
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-md mx-auto p-4">
        <h1 className="font-bold text-lg mb-4">📜 Riwayat Poin</h1>

        {rows.length === 0 && (
          <div className="bg-white rounded-2xl shadow p-6 text-center text-gray-400">
            Belum ada transaksi poin.
          </div>
        )}

        <div className="bg-white rounded-2xl shadow overflow-hidden">
          {rows.map((row, idx) => {
            const isPositive = row.points > 0
            return (
              <div
                key={row.id}
                className={`flex items-center justify-between px-4 py-3 ${
                  idx !== rows.length - 1 ? 'border-b' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${
                    isPositive ? 'bg-green-50' : 'bg-red-50'
                  }`}>
                    {getIcon(row.type)}
                  </div>
                  <div>
                    <p className="font-medium text-sm text-gray-800">{row.description}</p>
                    <p className="text-xs text-gray-400">
                      {getTypeLabel(row.type)} • {formatDate(row.created_at)}
                    </p>
                  </div>
                </div>
                <div className={`font-bold text-sm whitespace-nowrap ${
                  isPositive ? 'text-green-600' : 'text-red-600'
                }`}>
                  {isPositive ? '+' : ''}{row.points.toLocaleString('id-ID')}
                </div>
              </div>
            )
          })}
        </div>

        <p className="text-center text-xs text-gray-400 mt-4">
          Riwayat 50 transaksi terakhir.
        </p>
      </div>
    </div>
  )
}