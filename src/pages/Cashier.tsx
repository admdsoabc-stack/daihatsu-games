import { useEffect, useState, useRef } from 'react'
import QRCode from 'qrcode'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { signOut } from '../lib/auth'

type Tab = 'credit' | 'voucher' | 'redemptions'

type Redemption = {
  id: string
  customer_email: string
  customer_name: string
  reward_name: string
  points_spent: number
  status: string
  created_at: string
}

export default function Cashier() {
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('credit')
  const [role, setRole] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const qrRef = useRef<HTMLCanvasElement>(null)

  // Form credit
  const [creditEmail, setCreditEmail] = useState('')
  const [creditAmount, setCreditAmount] = useState('')
  const [creditMsg, setCreditMsg] = useState('')

  // Form voucher
  const [voucherEmail, setVoucherEmail] = useState('')
  const [voucherAmount, setVoucherAmount] = useState('')
  const [voucherInvoice, setVoucherInvoice] = useState('')
  const [voucherMsg, setVoucherMsg] = useState('')
  const [voucherResult, setVoucherResult] = useState<{code:string,points:number}|null>(null)

  // Redemptions
  const [redemptions, setRedemptions] = useState<Redemption[]>([])

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { navigate('/login'); return }
      const { data: prof } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle()
      if (prof?.role !== 'cashier' && prof?.role !== 'admin') {
        alert('Akses ditolak. Halaman ini khusus kasir.')
        navigate('/home')
        return
      }
      setRole(prof.role)
      setLoading(false)
    }
    init()
  }, [navigate])

  const loadRedemptions = async () => {
    const { data, error } = await supabase.rpc('list_redemptions_for_cashier')
    if (!error && data) setRedemptions(data)
  }

  useEffect(() => {
    if (tab === 'redemptions') loadRedemptions()
  }, [tab])

  // Generate QR setiap voucherResult berubah
  useEffect(() => {
    if (voucherResult && qrRef.current) {
      const redeemUrl = `${window.location.origin}/redeem?code=${voucherResult.code}`
      QRCode.toCanvas(qrRef.current, redeemUrl, { width: 220, margin: 1 })
        .catch(err => console.error('QR error:', err))
    }
  }, [voucherResult])

  const handleAddCredit = async (e: React.FormEvent) => {
    e.preventDefault()
    setCreditMsg('')
    const amount = parseInt(creditAmount)
    if (!creditEmail.trim() || !amount || amount <= 0) {
      setCreditMsg('Isi email customer dan jumlah credit (1-100)')
      return
    }
    const { data, error } = await supabase.rpc('add_credits_by_cashier', {
      p_customer_email: creditEmail.trim(),
      p_credits: amount
    })
    if (error) { setCreditMsg('Error: ' + error.message); return }
    if (data?.success) {
      setCreditMsg(`✅ Berhasil! ${creditEmail} sekarang punya ${data.new_credits} credit.`)
      setCreditEmail(''); setCreditAmount('')
    } else {
      const reasons: Record<string,string> = {
        unauthorized: 'Kamu bukan kasir/admin',
        invalid_amount: 'Jumlah credit tidak valid (1-100)',
        customer_not_found: 'Email customer tidak ditemukan'
      }
      setCreditMsg('❌ ' + (reasons[data?.reason] ?? data?.reason ?? 'Gagal'))
    }
  }

  const handleGenerateVoucher = async (e: React.FormEvent) => {
    e.preventDefault()
    setVoucherMsg(''); setVoucherResult(null)
    const amount = parseInt(voucherAmount)
    if (!voucherEmail.trim() || !amount || amount < 100000) {
      setVoucherMsg('Isi email customer dan nominal minimal Rp 100.000')
      return
    }
    const { data, error } = await supabase.rpc('generate_voucher_auto', {
      p_customer_email: voucherEmail.trim(),
      p_purchase_amount: amount,
      p_invoice_number: voucherInvoice.trim() || null
    })
    if (error) { setVoucherMsg('Error: ' + error.message); return }
    if (data?.success) {
      setVoucherResult({ code: data.code, points: data.points })
      setVoucherEmail(''); setVoucherAmount(''); setVoucherInvoice('')
    } else {
      setVoucherMsg('❌ ' + (data?.reason ?? 'Gagal'))
    }
  }

  const handleUpdateRedemption = async (id: string, status: string) => {
    const { data, error } = await supabase.rpc('update_redemption_status', {
      p_redemption_id: id,
      p_status: status
    })
    if (error) { alert('Error: ' + error.message); return }
    if (data?.success) loadRedemptions()
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow p-4 mb-4 flex justify-between items-center">
          <div>
            <h1 className="font-bold text-lg">Panel Kasir</h1>
            <p className="text-xs text-gray-500">Role: {role}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => navigate('/home')} className="text-sm text-gray-600 hover:text-red-600 px-3 py-1 border border-gray-300 rounded-lg">Home</button>
            <button onClick={signOut} className="text-sm text-gray-600 hover:text-red-600 px-3 py-1 border border-gray-300 rounded-lg">Logout</button>
          </div>
        </div>

        <div className="flex gap-2 mb-4">
          {(['credit','voucher','redemptions'] as Tab[]).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium ${tab===t?'bg-red-600 text-white':'bg-white text-gray-700'}`}
            >
              {t === 'credit' ? 'Tambah Credit' : t === 'voucher' ? 'Voucher Belanja' : 'Redemptions'}
            </button>
          ))}
        </div>

        {tab === 'credit' && (
          <form onSubmit={handleAddCredit} className="bg-white rounded-2xl shadow p-6 space-y-4">
            <h2 className="font-bold">Tambah Credit Main</h2>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Email Customer</label>
              <input type="email" value={creditEmail} onChange={e=>setCreditEmail(e.target.value)}
                className="w-full border rounded-lg px-3 py-2" placeholder="customer@gmail.com" />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Jumlah Credit (1-100)</label>
              <input type="number" value={creditAmount} onChange={e=>setCreditAmount(e.target.value)}
                className="w-full border rounded-lg px-3 py-2" placeholder="10" min={1} max={100} />
            </div>
            {creditMsg && <div className="text-sm bg-blue-50 text-blue-700 p-3 rounded-lg">{creditMsg}</div>}
            <button type="submit" className="w-full bg-red-600 text-white py-2 rounded-lg font-semibold">Tambah Credit</button>
          </form>
        )}

        {tab === 'voucher' && (
          <form onSubmit={handleGenerateVoucher} className="bg-white rounded-2xl shadow p-6 space-y-4">
            <h2 className="font-bold">Generate Voucher Pembelian</h2>
            <p className="text-xs text-gray-500">
              Min. belanja Rp 100.000 • 10 poin per Rp 100.000 • Bonus +25 poin tiap Rp 500.000
            </p>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Email Customer</label>
              <input type="email" value={voucherEmail} onChange={e=>setVoucherEmail(e.target.value)}
                className="w-full border rounded-lg px-3 py-2" placeholder="customer@gmail.com" />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Nominal Belanja (Rp)</label>
              <input type="number" value={voucherAmount} onChange={e=>setVoucherAmount(e.target.value)}
                className="w-full border rounded-lg px-3 py-2" placeholder="500000" min={100000} />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">No. Invoice (opsional)</label>
              <input type="text" value={voucherInvoice} onChange={e=>setVoucherInvoice(e.target.value)}
                className="w-full border rounded-lg px-3 py-2" placeholder="INV-001" />
            </div>
            {voucherMsg && <div className="text-sm bg-red-50 text-red-700 p-3 rounded-lg">{voucherMsg}</div>}
            {voucherResult && (
              <div className="bg-green-50 border-2 border-green-500 rounded-lg p-4 text-center">
                <p className="text-sm text-green-700">✅ Voucher berhasil dibuat!</p>
                <p className="text-3xl font-bold text-green-900 my-2 tracking-wider">{voucherResult.code}</p>
                <div className="text-sm text-green-700 space-y-1">
                  <p>Total Poin: <b>{voucherResult.points}</b></p>
                  {(voucherResult as any).points_base !== undefined && (
                    <p className="text-xs text-green-600">
                      (Dasar: {(voucherResult as any).points_base} + Bonus: {(voucherResult as any).points_bonus})
                    </p>
                  )}
                </div>
                
                <div className="mt-3 bg-white inline-block p-2 rounded-lg">
                  <canvas ref={qrRef} />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Customer scan QR pakai kamera HP (Google Lens / kamera bawaan), atau ketik kode di menu Tukar Poin.
                </p>
              </div>
            )}
            <button type="submit" className="w-full bg-red-600 text-white py-2 rounded-lg font-semibold">Generate Voucher</button>
          </form>
        )}

        {tab === 'redemptions' && (
          <div className="space-y-3">
            {redemptions.length === 0 && (
              <div className="bg-white rounded-2xl shadow p-6 text-center text-gray-400">Belum ada redemption.</div>
            )}
            {redemptions.map(r => (
              <div key={r.id} className="bg-white rounded-xl shadow p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-bold">{r.reward_name}</p>
                    <p className="text-sm text-gray-600">{r.customer_name} ({r.customer_email})</p>
                    <p className="text-xs text-gray-400">{r.points_spent} poin</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${r.status==='pending'?'bg-yellow-100 text-yellow-800':r.status==='ready'?'bg-blue-100 text-blue-800':r.status==='claimed'?'bg-green-100 text-green-800':'bg-gray-100 text-gray-800'}`}>
                    {r.status}
                  </span>
                </div>
                {r.status === 'pending' && (
                  <div className="flex gap-2 mt-2">
                    <button onClick={()=>handleUpdateRedemption(r.id,'ready')} className="flex-1 bg-blue-600 text-white text-sm py-1 rounded-lg">Tandai Siap</button>
                    <button onClick={()=>handleUpdateRedemption(r.id,'cancelled')} className="flex-1 bg-gray-200 text-gray-700 text-sm py-1 rounded-lg">Batalkan</button>
                  </div>
                )}
                {r.status === 'ready' && (
                  <button onClick={()=>handleUpdateRedemption(r.id,'claimed')} className="w-full bg-green-600 text-white text-sm py-1 rounded-lg mt-2">Tandai Sudah Diambil</button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}