import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

type Stats = {
  total_users: number
  total_sessions: number
  total_points_awarded: number
  total_redemptions: number
  pending_redemptions: number
  total_vouchers_redeemed: number
  staff_active: number
  promos_active: number
}

export default function AdminStats() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      const { data, error } = await supabase.rpc('get_admin_stats')
      if (!error && data) setStats(data)
      setLoading(false)
    }
    load()
  }, [])

  if (loading) {
    return <div className="text-center text-gray-400 py-6">Memuat statistik...</div>
  }
  if (!stats) {
    return <div className="text-center text-red-500 py-6">Gagal memuat statistik.</div>
  }

  const cards = [
    { label: 'Total User', value: stats.total_users, icon: '👥', color: 'bg-blue-50 text-blue-700' },
    { label: 'Total Game Dimainkan', value: stats.total_sessions, icon: '🎮', color: 'bg-purple-50 text-purple-700' },
    { label: 'Total Poin dari Game', value: stats.total_points_awarded.toLocaleString('id-ID'), icon: '⭐', color: 'bg-yellow-50 text-yellow-700' },
    { label: 'Total Redemption', value: stats.total_redemptions, icon: '🎁', color: 'bg-pink-50 text-pink-700' },
    { label: 'Pending Redemption', value: stats.pending_redemptions, icon: '⏳', color: stats.pending_redemptions > 0 ? 'bg-orange-50 text-orange-700' : 'bg-gray-50 text-gray-500' },
    { label: 'Voucher Terpakai', value: stats.total_vouchers_redeemed, icon: '🎟️', color: 'bg-green-50 text-green-700' },
    { label: 'Petugas Aktif', value: stats.staff_active, icon: '👤', color: 'bg-teal-50 text-teal-700' },
    { label: 'Promo Aktif', value: stats.promos_active, icon: '🔥', color: 'bg-red-50 text-red-700' },
  ]

  return (
    <div>
      <div className="grid grid-cols-2 gap-3">
        {cards.map((c, i) => (
          <div key={i} className="bg-white rounded-2xl shadow p-4">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl mb-2 ${c.color}`}>
              {c.icon}
            </div>
            <p className="text-xs text-gray-500">{c.label}</p>
            <p className="text-xl font-bold text-gray-800">{c.value}</p>
          </div>
        ))}
      </div>
      <p className="text-xs text-gray-400 text-center mt-4">
        Statistik realtime dari database. Refresh halaman untuk update.
      </p>
    </div>
  )
}