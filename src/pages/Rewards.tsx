import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

type Reward = {
  id: string
  name: string
  description: string | null
  points_cost: number
  stock: number
}

export default function Rewards() {
  const navigate = useNavigate()
  const [rewards, setRewards] = useState<Reward[]>([])
  const [points, setPoints] = useState(0)
  const [loading, setLoading] = useState(true)
  const [voucherCode, setVoucherCode] = useState('')
  const [voucherMsg, setVoucherMsg] = useState('')
  const [redeeming, setRedeeming] = useState(false)

  const loadData = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const [profileRes, rewardsRes] = await Promise.all([
      supabase.from('profiles').select('points_balance').eq('id', user.id).maybeSingle(),
      supabase.from('rewards').select('*').eq('is_active', true).order('points_cost', { ascending: true })
    ])

    if (profileRes.data) setPoints(profileRes.data.points_balance ?? 0)
    if (rewardsRes.data) setRewards(rewardsRes.data as Reward[])
    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleRedeemVoucher = async (e: React.FormEvent) => {
    e.preventDefault()
    setVoucherMsg('')
    if (!voucherCode.trim()) {
      setVoucherMsg('Masukkan kode voucher')
      return
    }
    setRedeeming(true)
    const { data, error } = await supabase.rpc('redeem_voucher', {
      p_code: voucherCode.trim()
    })
    setRedeeming(false)

    if (error) {
      setVoucherMsg('Error: ' + error.message)
      return
    }
    if (data?.success) {
      setVoucherMsg(`✅ Berhasil! +${data.points} poin masuk ke akun kamu.`)
      setVoucherCode('')
      loadData()
    } else {
      setVoucherMsg('❌ Kode tidak valid atau sudah kedaluwarsa.')
    }
  }

  const handleClaimReward = async (reward: Reward) => {
    if (points < reward.points_cost) {
      alert(`Poin kamu belum cukup. Butuh ${reward.points_cost} poin, kamu punya ${points}.`)
      return
    }
    if (reward.stock <= 0) {
      alert('Stok hadiah ini sedang habis.')
      return
    }
    if (!confirm(`Tukar ${reward.points_cost} poin dengan ${reward.name}?`)) return

    const { data, error } = await supabase.rpc('claim_reward', {
      p_reward_id: reward.id
    })
    if (error) {
      alert('Error: ' + error.message)
      return
    }
    if (data?.success) {
      alert(`🎉 Berhasil! Hadiah "${reward.name}" sudah dipesan. Silakan tunjukkan ke kasir untuk pengambilan.`)
      loadData()
    } else {
      const reasons: Record<string, string> = {
        insufficient_points: 'Poin kamu tidak cukup',
        out_of_stock: 'Stok habis',
        reward_not_found: 'Hadiah tidak ditemukan'
      }
      alert('❌ ' + (reasons[data?.reason] ?? data?.reason ?? 'Gagal menukar'))
    }
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow p-4 mb-4 flex justify-between items-center">
          <button onClick={() => navigate('/home')} className="text-gray-600 font-medium">← Home</button>
          <h1 className="font-bold text-lg">Tukar Poin</h1>
          <div className="text-right">
            <p className="text-xs text-gray-500">Poin kamu</p>
            <p className="font-bold text-red-600">{points}</p>
          </div>
        </div>

        {/* Form Voucher */}
        <form onSubmit={handleRedeemVoucher} className="bg-white rounded-2xl shadow p-4 mb-4">
          <h2 className="font-bold mb-2">🎟️ Punya Kode Voucher?</h2>
          <p className="text-xs text-gray-500 mb-3">Masukkan kode dari kasir untuk klaim poin belanja.</p>
          <div className="flex gap-2">
            <input
              type="text"
              value={voucherCode}
              onChange={e => setVoucherCode(e.target.value.toUpperCase())}
              placeholder="ABCD1234"
              maxLength={8}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-center font-mono tracking-wider uppercase focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <button
              type="submit"
              disabled={redeeming}
              className="bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white font-semibold px-4 rounded-lg"
            >
              {redeeming ? '...' : 'Klaim'}
            </button>
          </div>
          {voucherMsg && (
            <p className={`text-sm mt-3 ${voucherMsg.startsWith('✅') ? 'text-green-700' : 'text-red-600'}`}>
              {voucherMsg}
            </p>
          )}
        </form>

        {/* Daftar Hadiah */}
        <h2 className="font-bold mb-2 mt-6">🎁 Tukar Hadiah</h2>
        <div className="space-y-3">
          {rewards.length === 0 && (
            <div className="bg-white rounded-xl p-6 text-center text-gray-400 text-sm">
              Belum ada hadiah tersedia.
            </div>
          )}
          {rewards.map(r => {
            const canAfford = points >= r.points_cost
            const inStock = r.stock > 0
            return (
              <div key={r.id} className="bg-white rounded-xl shadow p-4">
                <div className="flex justify-between items-start gap-3">
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-800">{r.name}</h3>
                    {r.description && <p className="text-xs text-gray-500 mt-1">{r.description}</p>}
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-sm font-bold text-red-600">{r.points_cost} poin</span>
                      <span className="text-xs text-gray-400">• Stok: {r.stock}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleClaimReward(r)}
                    disabled={!canAfford || !inStock}
                    className="bg-red-600 hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-sm font-semibold px-4 py-2 rounded-lg whitespace-nowrap"
                  >
                    {!inStock ? 'Habis' : canAfford ? 'Tukar' : 'Kurang'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}