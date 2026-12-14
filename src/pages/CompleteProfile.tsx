import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function CompleteProfile() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    license_plate: '',
    vehicle_model: ''
  })
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { navigate('/login'); return }

      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle()

      if (profile?.profile_completed) {
        // Beri jeda 500ms agar data database selesai commit, lalu reload bersih
        setTimeout(() => {
            window.location.href = '/'
        }, 500)
        return
      }

      setForm({
        full_name: profile?.full_name || user.user_metadata?.full_name || '',
        phone: profile?.phone || '',
        license_plate: profile?.license_plate || '',
        vehicle_model: profile?.vehicle_model || ''
      })
      setLoading(false)
    }
    load()
  }, [navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    
    // 1. Tampilkan status loading
    setSubmitting(true)

    if (!form.full_name.trim() || !form.phone.trim() || !form.license_plate.trim() || !form.vehicle_model.trim()) {
      setErrorMsg('Semua field wajib diisi')
      setSubmitting(false)
      return
    }

    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser()
      if (authError || !user) { 
        setErrorMsg('Sesi login habis, silakan login ulang.')
        setSubmitting(false)
        return 
      }

      // 2. Proses Update ke Database
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: form.full_name.trim(),
          phone: form.phone.trim(),
          license_plate: form.license_plate.trim().toUpperCase(),
          vehicle_model: form.vehicle_model.trim(),
          profile_completed: true
        })
        .eq('id', user.id)

      if (error) {
        setErrorMsg('Gagal database: ' + error.message)
        setSubmitting(false)
        return
      }

      // 3. Jika sukses, beri notifikasi dan pindah halaman
      alert('Data berhasil disimpan!')
      window.location.href = '/'
      
    } catch (err) {
      setErrorMsg('Error sistem: ' + (err as Error).message)
      setSubmitting(false)
    }
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full">
        <h1 className="text-2xl font-bold text-gray-800 mb-1">Lengkapi Data Diri</h1>
        <p className="text-gray-500 text-sm mb-6">Sekali saja, untuk aktivasi poin & hadiah.</p>

        {errorMsg && (
          <div className="bg-red-50 text-red-700 text-sm p-3 rounded-lg mb-4">{errorMsg}</div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
            <input
              type="text"
              value={form.full_name}
              onChange={e => setForm({ ...form, full_name: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">No. HP / WhatsApp</label>
            <input
              type="tel"
              value={form.phone}
              onChange={e => setForm({ ...form, phone: e.target.value })}
              placeholder="08xxxxxxxxxx"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">No. Polisi</label>
            <input
              type="text"
              value={form.license_plate}
              onChange={e => setForm({ ...form, license_plate: e.target.value })}
              placeholder="B 1234 XYZ"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tipe Mobil Daihatsu</label>
            <input
              type="text"
              value={form.vehicle_model}
              onChange={e => setForm({ ...form, vehicle_model: e.target.value })}
              placeholder="Ayla, Xenia, Terios, dll"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full mt-6 bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white font-semibold py-3 rounded-lg transition"
        >
          {submitting ? 'Menyimpan...' : 'Simpan & Lanjut'}
        </button>
      </form>
    </div>
  )
}