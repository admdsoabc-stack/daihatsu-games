import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import Navbar from '../components/Navbar'
import AdminStats from '../components/AdminStats'
import { DAY_NAMES, type Staff, type Promo, type OperatingHour } from '../lib/contentApi'

type StaffForm = {
  id?: string
  name: string
  role: string
  whatsapp: string
  photo_url: string
  display_order: number
  is_active: boolean
}

type PromoForm = {
  id?: string
  title: string
  subtitle: string
  image_url: string
  display_order: number
  is_active: boolean
}

function validateImageDimensions(file: File, targetAspect: number, tolerance = 0.15): Promise<{ ok: boolean; width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(url)
      const ratio = img.width / img.height
      const ok = Math.abs(ratio - targetAspect) <= tolerance
      resolve({ ok, width: img.width, height: img.height })
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      resolve({ ok: false, width: 0, height: 0 })
    }
    img.src = url
  })
}

export default function AdminContent() {
  const [tab, setTab] = useState<'staff' | 'promos' | 'hours' | 'stats'>('staff')
  const [staff, setStaff] = useState<Staff[]>([])
  const [promos, setPromos] = useState<Promo[]>([])
  const [operatingHours, setOperatingHours] = useState<OperatingHour[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState<string | null>(null)

  const [staffForm, setStaffForm] = useState<StaffForm | null>(null)
  const [promoForm, setPromoForm] = useState<PromoForm | null>(null)
  const [saving, setSaving] = useState(false)

  const [draggingStaffId, setDraggingStaffId] = useState<string | null>(null)
  const [draggingPromoId, setDraggingPromoId] = useState<string | null>(null)

  const loadAll = async () => {
    const [s, p, h] = await Promise.all([
      supabase.from('staff').select('*').order('display_order', { ascending: true }),
      supabase.from('promos').select('*').order('display_order', { ascending: true }),
      supabase.from('operating_hours').select('*').order('day_of_week', { ascending: true }),
    ])
    setStaff((s.data ?? []) as Staff[])
    setPromos((p.data ?? []) as Promo[])
    setOperatingHours((h.data ?? []) as OperatingHour[])
    setLoading(false)
  }

  useEffect(() => { loadAll() }, [])

  // ============ STAFF ============
  const openNewStaff = () => {
    setStaffForm({
      name: '', role: 'Service Advisor', whatsapp: '', photo_url: '',
      display_order: (staff.reduce((m, s) => Math.max(m, s.display_order), 0) + 1),
      is_active: true,
    })
  }

  const openEditStaff = (s: Staff) => {
    setStaffForm({
      id: s.id,
      name: s.name,
      role: s.role,
      whatsapp: s.whatsapp ?? '',
      photo_url: s.photo_url ?? '',
      display_order: s.display_order ?? 0,
      is_active: s.is_active ?? true,
    })
  }

  const saveStaff = async () => {
    if (!staffForm) return
    if (!staffForm.name.trim() || !staffForm.role.trim()) {
      alert('Nama dan role wajib diisi')
      return
    }
    setSaving(true)

    const payload = {
      name: staffForm.name.trim(),
      role: staffForm.role.trim(),
      whatsapp: staffForm.whatsapp.trim() || null,
      photo_url: staffForm.photo_url.trim() || null,
      display_order: staffForm.display_order,
      is_active: staffForm.is_active,
    }

    if (staffForm.id) {
      await supabase.from('staff').update(payload).eq('id', staffForm.id)
    } else {
      await supabase.from('staff').insert(payload)
    }

    setSaving(false)
    setStaffForm(null)
    loadAll()
  }

  const deleteStaff = async (id: string) => {
    if (!confirm('Hapus petugas ini?')) return
    await supabase.from('staff').delete().eq('id', id)
    loadAll()
  }

  const toggleStaffActive = async (s: Staff) => {
    await supabase.from('staff').update({ is_active: !s.is_active }).eq('id', s.id)
    loadAll()
  }

  const uploadStaffPhoto = async (staffId: string, file: File) => {
    if (file.size > 2 * 1024 * 1024) { alert('Ukuran maksimal 2MB'); return }

    const check = await validateImageDimensions(file, 1, 0.15)
    if (!check.ok) {
      alert(`Foto petugas harus persegi (1:1). Gambar kamu: ${check.width}×${check.height}. Disarankan 400×400 px.`)
      return
    }

    setUploading(staffId)
    const ext = file.name.split('.').pop()
    const path = `staff/${staffId}.${ext}`
    const { error } = await supabase.storage.from('public-assets').upload(path, file, { upsert: true })
    if (error) { alert('Upload gagal: ' + error.message); setUploading(null); return }

    const { data } = supabase.storage.from('public-assets').getPublicUrl(path)
    const url = data.publicUrl + '?v=' + Date.now()
    await supabase.from('staff').update({ photo_url: url }).eq('id', staffId)
    setUploading(null)
    loadAll()
  }

  // Geser staff ke atas/bawah (tukar display_order dengan tetangga)
  const moveStaffOrder = async (s: Staff, dir: 'up' | 'down') => {
    const sorted = [...staff].sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0))
    const idx = sorted.findIndex(x => x.id === s.id)
    const targetIdx = dir === 'up' ? idx - 1 : idx + 1
    if (targetIdx < 0 || targetIdx >= sorted.length) return

    const target = sorted[targetIdx]
    const currentOrder = s.display_order ?? 0
    const targetOrder = target.display_order ?? 0

    await Promise.all([
      supabase.from('staff').update({ display_order: targetOrder }).eq('id', s.id),
      supabase.from('staff').update({ display_order: currentOrder }).eq('id', target.id),
    ])
    loadAll()
  }

  // Drag handler untuk staff
  const handleStaffDrop = async (targetId: string) => {
    if (!draggingStaffId || draggingStaffId === targetId) return
    const from = staff.find(s => s.id === draggingStaffId)
    const to = staff.find(s => s.id === targetId)
    if (!from || !to) return

    await Promise.all([
      supabase.from('staff').update({ display_order: to.display_order }).eq('id', from.id),
      supabase.from('staff').update({ display_order: from.display_order }).eq('id', to.id),
    ])
    setDraggingStaffId(null)
    loadAll()
  }

  // ============ PROMOS ============
  const openNewPromo = () => {
    setPromoForm({
      title: '', subtitle: '', image_url: '',
      display_order: (promos.reduce((m, p) => Math.max(m, p.display_order), 0) + 1),
      is_active: true,
    })
  }

  const openEditPromo = (p: Promo) => {
    setPromoForm({
      id: p.id,
      title: p.title,
      subtitle: p.subtitle ?? '',
      image_url: p.image_url ?? '',
      display_order: p.display_order ?? 0,
      is_active: p.is_active ?? true,
    })
  }

  const savePromo = async () => {
    if (!promoForm) return
    if (!promoForm.title.trim()) { alert('Judul promo wajib diisi'); return }
    setSaving(true)

    const payload = {
      title: promoForm.title.trim(),
      subtitle: promoForm.subtitle.trim() || null,
      image_url: promoForm.image_url.trim() || null,
      display_order: promoForm.display_order,
      is_active: promoForm.is_active,
    }

    if (promoForm.id) {
      await supabase.from('promos').update(payload).eq('id', promoForm.id)
    } else {
      await supabase.from('promos').insert(payload)
    }

    setSaving(false)
    setPromoForm(null)
    loadAll()
  }

  const deletePromo = async (id: string) => {
    if (!confirm('Hapus promo ini?')) return
    await supabase.from('promos').delete().eq('id', id)
    loadAll()
  }

  const togglePromoActive = async (p: Promo) => {
    await supabase.from('promos').update({ is_active: !p.is_active }).eq('id', p.id)
    loadAll()
  }

  const uploadPromoImage = async (promoId: string, file: File) => {
    if (file.size > 5 * 1024 * 1024) { alert('Ukuran maksimal 5MB'); return }

    const check = await validateImageDimensions(file, 16 / 9, 0.2)
    if (!check.ok) {
      alert(`Gambar promo harus mendekati 16:9. Gambar kamu: ${check.width}×${check.height}. Disarankan 800×450 px.`)
      return
    }

    setUploading(promoId)
    const ext = file.name.split('.').pop()
    const path = `promos/${promoId}.${ext}`
    const { error } = await supabase.storage.from('public-assets').upload(path, file, { upsert: true })
    if (error) { alert('Upload gagal: ' + error.message); setUploading(null); return }

    const { data } = supabase.storage.from('public-assets').getPublicUrl(path)
    const url = data.publicUrl + '?v=' + Date.now()
    await supabase.from('promos').update({ image_url: url }).eq('id', promoId)
    setUploading(null)
    loadAll()
  }

  const movePromoOrder = async (p: Promo, dir: 'up' | 'down') => {
    const sorted = [...promos].sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0))
    const idx = sorted.findIndex(x => x.id === p.id)
    const targetIdx = dir === 'up' ? idx - 1 : idx + 1
    if (targetIdx < 0 || targetIdx >= sorted.length) return

    const target = sorted[targetIdx]
    const currentOrder = p.display_order ?? 0
    const targetOrder = target.display_order ?? 0

    await Promise.all([
      supabase.from('promos').update({ display_order: targetOrder }).eq('id', p.id),
      supabase.from('promos').update({ display_order: currentOrder }).eq('id', target.id),
    ])
    loadAll()
  }

  const handlePromoDrop = async (targetId: string) => {
    if (!draggingPromoId || draggingPromoId === targetId) return
    const from = promos.find(p => p.id === draggingPromoId)
    const to = promos.find(p => p.id === targetId)
    if (!from || !to) return

    await Promise.all([
      supabase.from('promos').update({ display_order: to.display_order }).eq('id', from.id),
      supabase.from('promos').update({ display_order: from.display_order }).eq('id', to.id),
    ])
    setDraggingPromoId(null)
    loadAll()
  }

  // ============ OPERATING HOURS ============
  const updateHour = async (id: string, patch: Partial<OperatingHour>) => {
    await supabase
      .from('operating_hours')
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq('id', id)
    loadAll()
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-2xl mx-auto p-4">
        <h1 className="font-bold text-lg mb-4">🛠️ Panel Admin — Konten</h1>

        <div className="flex gap-2 mb-4">
          {(['staff','promos','hours','stats'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-2 rounded-lg text-xs sm:text-sm font-medium ${
                tab === t ? 'bg-red-600 text-white' : 'bg-white text-gray-700'
              }`}
            >
              {t === 'staff' ? '👥 Petugas' : t === 'promos' ? '🔥 Promo' : t === 'hours' ? '🕒 Jam' : '📊 Statistik'}
            </button>
          ))}
        </div>

        {/* STATS */}
        {tab === 'stats' && <AdminStats />}

        {/* STAFF LIST */}
        {tab === 'staff' && (
          <div className="space-y-3">
            <button onClick={openNewStaff} className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2 rounded-lg">
              + Tambah Petugas
            </button>
            <p className="text-[10px] text-gray-400 text-center">💡 Drag card untuk ubah urutan, atau pakai tombol ↑↓</p>
            {staff.map((s, idx) => (
              <div
                key={s.id}
                draggable
                onDragStart={() => setDraggingStaffId(s.id)}
                onDragOver={e => e.preventDefault()}
                onDrop={() => handleStaffDrop(s.id)}
                className={`bg-white rounded-xl shadow p-4 cursor-move ${!s.is_active ? 'opacity-60' : ''} ${draggingStaffId === s.id ? 'ring-2 ring-red-400' : ''}`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-200 flex-shrink-0">
                    {s.photo_url ? (
                      <img src={s.photo_url} alt={s.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">👤</div>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-bold">{s.name}</p>
                      {!s.is_active && <span className="text-[10px] bg-gray-200 text-gray-600 px-1.5 py-0.5 rounded">Nonaktif</span>}
                    </div>
                    <p className="text-xs text-gray-500">{s.role}</p>
                    {s.whatsapp && <p className="text-xs text-green-600">💬 {s.whatsapp}</p>}
                    <p className="text-[10px] text-gray-400 mt-0.5">Urutan: {s.display_order ?? 0}</p>

                    <div className="flex flex-wrap gap-2 mt-2">
                      <button onClick={() => moveStaffOrder(s, 'up')} disabled={idx === 0} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded hover:bg-gray-200 disabled:opacity-30">↑</button>
                      <button onClick={() => moveStaffOrder(s, 'down')} disabled={idx === staff.length - 1} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded hover:bg-gray-200 disabled:opacity-30">↓</button>
                      <label className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded cursor-pointer hover:bg-blue-100">
                        {uploading === s.id ? '...' : '📷 Upload Foto'}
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
                      <button onClick={() => openEditStaff(s)} className="text-xs bg-yellow-50 text-yellow-700 px-2 py-1 rounded hover:bg-yellow-100">✏️ Edit</button>
                      <button onClick={() => toggleStaffActive(s)} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded hover:bg-gray-200">
                        {s.is_active ? '🚫 Nonaktifkan' : '✅ Aktifkan'}
                      </button>
                      <button onClick={() => deleteStaff(s.id)} className="text-xs bg-red-50 text-red-700 px-2 py-1 rounded hover:bg-red-100">🗑️ Hapus</button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* PROMOS LIST */}
        {tab === 'promos' && (
          <div className="space-y-3">
            <button onClick={openNewPromo} className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2 rounded-lg">
              + Tambah Promo
            </button>
            <p className="text-[10px] text-gray-400 text-center">💡 Drag card untuk ubah urutan, atau pakai tombol ↑↓</p>
            {promos.map((p, idx) => (
              <div
                key={p.id}
                draggable
                onDragStart={() => setDraggingPromoId(p.id)}
                onDragOver={e => e.preventDefault()}
                onDrop={() => handlePromoDrop(p.id)}
                className={`bg-white rounded-xl shadow p-4 cursor-move ${!p.is_active ? 'opacity-60' : ''} ${draggingPromoId === p.id ? 'ring-2 ring-red-400' : ''}`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-24 h-16 rounded-lg overflow-hidden bg-gray-200 flex-shrink-0">
                    {p.image_url ? (
                      <img src={p.image_url} alt={p.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xl">🔥</div>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-bold">{p.title}</p>
                      {!p.is_active && <span className="text-[10px] bg-gray-200 text-gray-600 px-1.5 py-0.5 rounded">Nonaktif</span>}
                    </div>
                    {p.subtitle && <p className="text-xs text-gray-500">{p.subtitle}</p>}
                    <p className="text-[10px] text-gray-400 mt-0.5">Urutan: {p.display_order ?? 0}</p>

                    <div className="flex flex-wrap gap-2 mt-2">
                      <button onClick={() => movePromoOrder(p, 'up')} disabled={idx === 0} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded hover:bg-gray-200 disabled:opacity-30">↑</button>
                      <button onClick={() => movePromoOrder(p, 'down')} disabled={idx === promos.length - 1} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded hover:bg-gray-200 disabled:opacity-30">↓</button>
                      <label className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded cursor-pointer hover:bg-blue-100">
                        {uploading === p.id ? '...' : '📷 Upload Gambar'}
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
                      <button onClick={() => openEditPromo(p)} className="text-xs bg-yellow-50 text-yellow-700 px-2 py-1 rounded hover:bg-yellow-100">✏️ Edit</button>
                      <button onClick={() => togglePromoActive(p)} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded hover:bg-gray-200">
                        {p.is_active ? '🚫 Nonaktifkan' : '✅ Aktifkan'}
                      </button>
                      <button onClick={() => deletePromo(p.id)} className="text-xs bg-red-50 text-red-700 px-2 py-1 rounded hover:bg-red-100">🗑️ Hapus</button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* OPERATING HOURS */}
        {tab === 'hours' && (
          <div className="space-y-3">
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs text-blue-800">
              💡 Atur jam operasional per hari. Perubahan langsung tampil di Landing.
            </div>
            {operatingHours.map(h => (
              <div key={h.id} className="bg-white rounded-xl shadow p-4">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-3">
                    <p className="font-bold text-sm w-20">{DAY_NAMES[h.day_of_week]}</p>
                    <label className="flex items-center gap-1 text-xs">
                      <input
                        type="checkbox"
                        checked={h.is_open}
                        onChange={e => updateHour(h.id, { is_open: e.target.checked })}
                      />
                      Buka
                    </label>
                  </div>
                  {h.is_open && (
                    <div className="flex items-center gap-1">
                      <input
                        type="time"
                        value={h.open_time?.slice(0, 5) ?? ''}
                        onChange={e => updateHour(h.id, { open_time: e.target.value ? e.target.value + ':00' : null })}
                        className="border rounded px-2 py-1 text-xs"
                      />
                      <span className="text-gray-400">–</span>
                      <input
                        type="time"
                        value={h.close_time?.slice(0, 5) ?? ''}
                        onChange={e => updateHour(h.id, { close_time: e.target.value ? e.target.value + ':00' : null })}
                        className="border rounded px-2 py-1 text-xs"
                      />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <p className="text-xs text-gray-400 mt-4 text-center">
          ⚠️ Aturan upload: foto petugas harus <b>1:1</b> (maks 2MB), gambar promo harus <b>16:9</b> (maks 5MB)
        </p>
      </div>

      {/* ===== MODAL STAFF ===== */}
      {staffForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full max-h-[90vh] overflow-y-auto">
            <h2 className="font-bold text-lg mb-4">
              {staffForm.id ? 'Edit Petugas' : 'Tambah Petugas'}
            </h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Nama</label>
                <input
                  type="text"
                  value={staffForm.name}
                  onChange={e => setStaffForm({ ...staffForm, name: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  placeholder="Nama lengkap"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Role</label>
                <select
                  value={staffForm.role}
                  onChange={e => setStaffForm({ ...staffForm, role: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                >
                  <option value="Service Advisor">Service Advisor</option>
                  <option value="Service Reminder Officer">Service Reminder Officer</option>
                  <option value="DMS Mobile">DMS Mobile</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Nomor WhatsApp (format: 628xxxx)</label>
                <input
                  type="tel"
                  value={staffForm.whatsapp}
                  onChange={e => setStaffForm({ ...staffForm, whatsapp: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  placeholder="6281234567890"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Urutan Tampil</label>
                <input
                  type="number"
                  value={staffForm.display_order}
                  onChange={e => setStaffForm({ ...staffForm, display_order: parseInt(e.target.value) || 0 })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  min={0}
                />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={staffForm.is_active}
                  onChange={e => setStaffForm({ ...staffForm, is_active: e.target.checked })}
                />
                Tampilkan di Landing (aktif)
              </label>
            </div>
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => setStaffForm(null)}
                className="flex-1 bg-gray-100 text-gray-700 font-semibold py-2 rounded-lg"
              >
                Batal
              </button>
              <button
                onClick={saveStaff}
                disabled={saving}
                className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white font-semibold py-2 rounded-lg"
              >
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== MODAL PROMO ===== */}
      {promoForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full max-h-[90vh] overflow-y-auto">
            <h2 className="font-bold text-lg mb-4">
              {promoForm.id ? 'Edit Promo' : 'Tambah Promo'}
            </h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Judul</label>
                <input
                  type="text"
                  value={promoForm.title}
                  onChange={e => setPromoForm({ ...promoForm, title: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  placeholder="Promo Servis Berkala"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Deskripsi singkat</label>
                <input
                  type="text"
                  value={promoForm.subtitle}
                  onChange={e => setPromoForm({ ...promoForm, subtitle: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  placeholder="Diskon spesial bulan ini"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Urutan Tampil</label>
                <input
                  type="number"
                  value={promoForm.display_order}
                  onChange={e => setPromoForm({ ...promoForm, display_order: parseInt(e.target.value) || 0 })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  min={0}
                />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={promoForm.is_active}
                  onChange={e => setPromoForm({ ...promoForm, is_active: e.target.checked })}
                />
                Tampilkan di Landing (aktif)
              </label>
            </div>
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => setPromoForm(null)}
                className="flex-1 bg-gray-100 text-gray-700 font-semibold py-2 rounded-lg"
              >
                Batal
              </button>
              <button
                onClick={savePromo}
                disabled={saving}
                className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white font-semibold py-2 rounded-lg"
              >
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}