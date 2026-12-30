import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import Navbar from '../components/Navbar'
import { getStaff, getPromos, type Staff, type Promo } from '../lib/contentApi'

export default function AdminContent() {
  const [tab, setTab] = useState<'staff' | 'promos'>('staff')
  const [staff, setStaff] = useState<Staff[]>([])
  const [promos, setPromos] = useState<Promo[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)

  const loadAll = async () => {
    setStaff(await getStaff())
    setPromos(await getPromos())
    setLoading(false)
  }

  useEffect(() => {
    loadAll()
  }, [])

  // ============ STAFF CRUD ============
  const addStaff = async () => {
    const name = prompt('Nama petugas:')
    if (!name) return
    const role = prompt('Role (Service Advisor / Service Reminder Officer / DMS Mobile):')
    if (!role) return
    const whatsapp = prompt('Nomor WhatsApp (format: 628xxxx):') || null
    await supabase.from('staff').insert({ name, role, whatsapp })
    loadAll()
  }

  const updateStaff = async (s: Staff) => {
    const name = prompt('Nama:', s.name) ?? s.name
    const role = prompt('Role:', s.role) ?? s.role
    const whatsapp = prompt('WhatsApp:', s.whatsapp ?? '') ?? s.whatsapp
    await supabase.from('staff').update({ name, role, whatsapp }).eq('id', s.id)
    loadAll()
  }

  const deleteStaff = async (id: string) => {
    if (!confirm('Hapus petugas ini?')) return
    await supabase.from('staff').delete().eq('id', id)
    loadAll()
  }

  const uploadStaffPhoto = async (staffId: string, file: File) => {
    if (file.size > 2 * 1024 * 1024) {
      alert('Ukuran maksimal 2MB')
      return
    }
    setUploading(true)
    const ext = file.name.split('.').pop()
    const path = `staff/${staffId}.${ext}`
    const { error } = await supabase.storage
      .from('public-assets')
      .upload(path, file, { upsert: true })
    if (error) { alert('Upload gagal: ' + error.message); setUploading(false); return }

    const { data } = supabase.storage.from('public-assets').getPublicUrl(path)
    await supabase.from('staff').update({ photo_url: data.publicUrl }).eq('id', staffId)
    setUploading(false)
    loadAll()
  }

  // ============ PROMO CRUD ============
  const addPromo = async () => {
    const title = prompt('Judul promo:')
    if (!title) return
    const subtitle = prompt('Deskripsi singkat:') || null
    await supabase.from('promos').insert({ title, subtitle })
    loadAll()
  }

  const deletePromo = async (id: string) => {
    if (!confirm('Hapus promo ini?')) return
    await supabase.from('promos').delete().eq('id', id)
    loadAll()
  }

  const uploadPromoImage = async (promoId: string, file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      alert('Ukuran maksimal 5MB')
      return
    }
    setUploading(true)
    const ext = file.name.split('.').pop()
    const path = `promos/${promoId}.${ext}`
    const { error } = await supabase.storage
      .from('public-assets')
      .upload(path, file, { upsert: true })
    if (error) { alert('Upload gagal: ' + error.message); setUploading(false); return }

    const { data } = supabase.storage.from('public-assets').getPublicUrl(path)
    await supabase.from('promos').update({ image_url: data.publicUrl }).eq('id', promoId)
    setUploading(false)
    loadAll()
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-2xl mx-auto p-4">
        <h1 className="font-bold text-lg mb-4">🛠️ Panel Admin — Konten</h1>

        {/* Tab */}
        <div className="flex gap-2 mb-4">
          {(['staff','promos'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium ${
                tab === t ? 'bg-red-600 text-white' : 'bg-white text-gray-700'
              }`}
            >
              {t === 'staff' ? '👥 Petugas' : '🔥 Promo'}
            </button>
          ))}
        </div>

        {/* STAFF */}
        {tab === 'staff' && (
          <div className="space-y-3">
            <button onClick={addStaff} className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2 rounded-lg">
              + Tambah Petugas
            </button>
            {staff.map(s => (
              <div key={s.id} className="bg-white rounded-xl shadow p-4">
                <div className="flex items-start gap-3">
                  <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-200 flex-shrink-0">
                    {s.photo_url ? (
                      <img src={s.photo_url} alt={s.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">👤</div>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold">{s.name}</p>
                    <p className="text-xs text-gray-500">{s.role}</p>
                    {s.whatsapp && <p className="text-xs text-green-600">💬 {s.whatsapp}</p>}
                    <div className="flex gap-2 mt-2">
                      <label className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded cursor-pointer hover:bg-blue-100">
                        {uploading ? '...' : '📷 Upload Foto'}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={e => {
                            const f = e.target.files?.[0]
                            if (f) uploadStaffPhoto(s.id, f)
                          }}
                        />
                      </label>
                      <button onClick={() => updateStaff(s)} className="text-xs bg-yellow-50 text-yellow-700 px-2 py-1 rounded hover:bg-yellow-100">✏️ Edit</button>
                      <button onClick={() => deleteStaff(s.id)} className="text-xs bg-red-50 text-red-700 px-2 py-1 rounded hover:bg-red-100">🗑️ Hapus</button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* PROMOS */}
        {tab === 'promos' && (
          <div className="space-y-3">
            <button onClick={addPromo} className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2 rounded-lg">
              + Tambah Promo
            </button>
            {promos.map(p => (
              <div key={p.id} className="bg-white rounded-xl shadow p-4">
                <div className="flex items-start gap-3">
                  <div className="w-24 h-16 rounded-lg overflow-hidden bg-gray-200 flex-shrink-0">
                    {p.image_url ? (
                      <img src={p.image_url} alt={p.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xl">🔥</div>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold">{p.title}</p>
                    {p.subtitle && <p className="text-xs text-gray-500">{p.subtitle}</p>}
                    <div className="flex gap-2 mt-2">
                      <label className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded cursor-pointer hover:bg-blue-100">
                        {uploading ? '...' : '📷 Upload Gambar'}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={e => {
                            const f = e.target.files?.[0]
                            if (f) uploadPromoImage(p.id, f)
                          }}
                        />
                      </label>
                      <button onClick={() => deletePromo(p.id)} className="text-xs bg-red-50 text-red-700 px-2 py-1 rounded hover:bg-red-100">🗑️ Hapus</button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <p className="text-xs text-gray-400 mt-4 text-center">
          ⚠️ Aturan upload: foto petugas maks 2MB (disarankan 1:1), gambar promo maks 5MB (disarankan 16:9)
        </p>
      </div>
    </div>
  )
}