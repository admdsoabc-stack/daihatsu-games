import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import Navbar from '../components/Navbar'
import {
  getStaff,
  getPromos,
  getOperatingHours,
  isOpenNow,
  formatHour,
  DAY_NAMES,
  type Staff,
  type Promo,
  type OperatingHour,
} from '../lib/contentApi'
import { getGuestCount, GUEST_LIMIT } from '../lib/guest'

const SERVICES = [
  { icon: '📅', title: 'Booking Service', desc: 'Jadwalkan servis untuk hindari antrian', color: 'bg-red-50 text-red-600' },
  { icon: '💬', title: 'Konsultasi', desc: 'Konsultasi kondisi mobil dengan ahli kami', color: 'bg-blue-50 text-blue-600' },
  { icon: '🏠', title: 'Daihatsu Mobile Service', desc: 'Servis di rumah atau kantor Anda', color: 'bg-green-50 text-green-600' },
  { icon: '🚗', title: 'Pembelian Mobil', desc: 'Beli mobil, tukar tambah, ganti mobil', color: 'bg-purple-50 text-purple-600' },
]

const GAMES_PREVIEW = [
  { name: 'Cari Perbedaan', emoji: '🔍', id: 'spot_difference' },
  { name: 'Cari Kata', emoji: '🔤', id: 'word_search' },
  { name: 'Mewarnai', emoji: '🎨', id: 'coloring' },
  { name: 'Tidy Sort', emoji: '📦', id: 'room_puzzle' },
  { name: 'Puzzle Geser', emoji: '🧩', id: 'slide_puzzle' },
  { name: 'Ular Tangga', emoji: '🐍', id: 'snakes_ladders' },
]

const TESTIMONIALS = [
  { name: 'Budi S.', car: 'Ayla', rating: 5, text: 'Servis cepat dan rapi, sambil nunggu bisa main game!' },
  { name: 'Siti A.', car: 'Xenia', rating: 5, text: 'Booking online gampang, gak perlu antre lama.' },
  { name: 'Andi W.', car: 'Terios', rating: 5, text: 'Mekaniknya ramah dan profesional. Recommended!' },
]

export default function Landing() {
  const navigate = useNavigate()
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [promoIdx, setPromoIdx] = useState(0)
  const [staff, setStaff] = useState<Staff[]>([])
  const [promos, setPromos] = useState<Promo[]>([])
  const [guestLeft, setGuestLeft] = useState(0)
  const [operatingHours, setOperatingHours] = useState<OperatingHour[]>([])
  const [openStatus, setOpenStatus] = useState(false)
  const [todayHours, setTodayHours] = useState<OperatingHour | null>(null)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setIsLoggedIn(!!data.user))
    getStaff().then(setStaff)
    getPromos().then(setPromos)
    setGuestLeft(Math.max(0, GUEST_LIMIT - getGuestCount()))

    getOperatingHours().then(hours => {
      setOperatingHours(hours)
      const check = isOpenNow(hours)
      setOpenStatus(check.open)
      setTodayHours(check.today)
    })
  }, [])

  useEffect(() => {
    if (operatingHours.length === 0) return
    const interval = setInterval(() => {
      const check = isOpenNow(operatingHours)
      setOpenStatus(check.open)
      setTodayHours(check.today)
    }, 60000)
    return () => clearInterval(interval)
  }, [operatingHours])

  useEffect(() => {
    if (promos.length === 0) return
    const interval = setInterval(() => {
      setPromoIdx(i => (i + 1) % promos.length)
    }, 4000)
    return () => clearInterval(interval)
  }, [promos])

  const handleMainGame = () => {
    if (isLoggedIn) navigate('/home')
    else setShowLoginModal(true)
  }

  // BARU: klik card game — kalau sudah login, langsung deep-link ke game
  const handleGameCard = (gameId: string) => {
    if (isLoggedIn) {
      navigate(`/home?game=${gameId}`)
    } else {
      setShowLoginModal(true)
    }
  }

  const handleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/home` },
    })
  }

  const handleGuestPlay = () => {
    setShowLoginModal(false)
    navigate('/guest')
  }

  const handlePromoClick = (promo: Promo) => {
    if (promo.cta_url) {
      window.open(promo.cta_url, '_blank')
    } else {
      window.open('https://wa.me/6281234567890?text=Halo%20saya%20tertarik%20promo%20' + encodeURIComponent(promo.title), '_blank')
    }
  }

  const mapEmbedUrl = 'https://www.google.com/maps?q=Jl.+Ir.+H.+Juanda+No.+20,+Tasikmalaya&output=embed'

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Contact Quick Access */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-md mx-auto px-4 py-2 flex gap-2 justify-around">
          <a href="tel:+62265123456" className="flex-1 flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-700 font-semibold text-xs py-2 rounded-lg transition">
            <span className="text-base">📞</span>
            <span className="hidden sm:inline">Telepon</span>
          </a>
          <a href="https://wa.me/6281234567890?text=Halo%20Bengkel%20Daihatsu%20Tasikmalaya" target="_blank" rel="noopener noreferrer" className="flex-1 flex items-center justify-center gap-2 bg-green-50 hover:bg-green-100 text-green-700 font-semibold text-xs py-2 rounded-lg transition">
            <span className="text-base">💬</span>
            <span className="hidden sm:inline">WhatsApp</span>
          </a>
          <a href="https://maps.google.com/?q=Jl.+Ir.+H.+Juanda+No.+20,+Tasikmalaya" target="_blank" rel="noopener noreferrer" className="flex-1 flex items-center justify-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold text-xs py-2 rounded-lg transition">
            <span className="text-base">📍</span>
            <span className="hidden sm:inline">Maps</span>
          </a>
        </div>
      </div>

      {/* Hero */}
      <div className="relative bg-gradient-to-br from-red-600 via-red-700 to-red-900 text-white overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-red-400 rounded-full blur-3xl opacity-30 -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-red-300 rounded-full blur-3xl opacity-20 translate-y-1/2 -translate-x-1/2" />
        <div className="relative max-w-md mx-auto px-6 py-12 text-center">
          <div className="animate-fade-in-up">
            <div className="inline-block bg-white/20 backdrop-blur px-3 py-1 rounded-full text-xs mb-4">
              ✨ Bengkel Astra Daihatsu Tasikmalaya
            </div>
            <h1 className="text-4xl font-black mb-2">
              <span className="shimmer-text">Daihatsu FunTasik</span>
            </h1>
            <p className="text-red-100 text-sm mb-8">
              Servis mobil sambil main game. Kumpulkan poin, tukar hadiah!
            </p>
          </div>

          <div className="flex justify-center mb-6 animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold ${
              openStatus ? 'bg-green-500 text-white' : 'bg-gray-700 text-gray-200'
            }`}>
              <span className={`w-2 h-2 rounded-full ${openStatus ? 'bg-white animate-pulse' : 'bg-gray-400'}`} />
              {openStatus ? 'Buka Sekarang' : 'Sedang Tutup'}
            </div>
          </div>

          <div className="animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <button onClick={handleMainGame} className="animate-glow-pulse w-full bg-white text-red-600 font-bold py-4 rounded-2xl hover:scale-105 transition-transform duration-200 text-lg">
              🎮 Main Game & Kumpulkan Poin
            </button>
          </div>
        </div>
      </div>

      {/* Layanan Utama */}
      <div className="max-w-md mx-auto px-4 py-6">
        <h2 className="font-bold text-lg text-gray-800 mb-3">🔧 Layanan Kami</h2>
        <div className="grid grid-cols-2 gap-3">
          {SERVICES.map((s, i) => (
            <div key={i} className="bg-white rounded-2xl p-4 shadow-sm hover:shadow-md transition flex flex-col">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-2xl mb-2 ${s.color}`}>{s.icon}</div>
              <p className="font-bold text-sm text-gray-800 leading-tight">{s.title}</p>
              <p className="text-xs text-gray-500 mt-1 leading-snug">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Promo Carousel */}
      {promos.length > 0 && (
        <div className="max-w-md mx-auto px-4 pb-6">
          <div className="bg-white rounded-2xl shadow-lg p-4">
            <div className="flex justify-between items-center mb-3">
              <h2 className="font-bold text-gray-800 text-sm">🔥 Promo Aktif</h2>
              <div className="flex gap-1">
                {promos.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setPromoIdx(i)}
                    className={`w-2 h-2 rounded-full transition ${i === promoIdx ? 'bg-red-600 w-4' : 'bg-gray-300'}`}
                    aria-label={`Slide ${i + 1}`}
                  />
                ))}
              </div>
            </div>
            <div className="relative h-36 overflow-hidden rounded-xl">
              {promos.map((promo, i) => (
                <div
                  key={promo.id}
                  className={`absolute inset-0 transition-all duration-500 ease-out rounded-xl overflow-hidden cursor-pointer ${
                    i === promoIdx ? 'opacity-100 translate-x-0' : i < promoIdx ? 'opacity-0 -translate-x-full' : 'opacity-0 translate-x-full'
                  }`}
                  onClick={() => i === promoIdx && handlePromoClick(promo)}
                >
                  {promo.image_url ? (
                    <img src={promo.image_url} alt={promo.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-between p-4 text-white">
                      <div>
                        <p className="font-bold text-base">{promo.title}</p>
                        <p className="text-xs text-white/90 mt-1">{promo.subtitle}</p>
                      </div>
                      <div className="text-5xl animate-float">🔥</div>
                    </div>
                  )}
                  {promo.image_url && (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 text-white">
                      <p className="font-bold text-sm">{promo.title}</p>
                      {promo.subtitle && <p className="text-xs text-white/90">{promo.subtitle}</p>}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <p className="text-center text-[10px] text-gray-400 mt-2">Klik promo untuk info lebih lanjut via WhatsApp</p>
          </div>
        </div>
      )}

      {/* Game Preview */}
      <div className="max-w-md mx-auto px-4 pb-6">
        <h2 className="font-bold text-lg text-gray-800 mb-3">🎮 Game Seru</h2>
        <div className="grid grid-cols-3 gap-2">
          {GAMES_PREVIEW.map((g) => (
            <button
              key={g.id}
              onClick={() => handleGameCard(g.id)}
              className="bg-white rounded-xl p-3 shadow-sm hover:shadow-md hover:scale-105 transition text-center"
            >
              <div className="text-3xl mb-1">{g.emoji}</div>
              <p className="text-[10px] font-semibold text-gray-700">{g.name}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Tim Petugas */}
      {staff.length > 0 && (
        <div className="max-w-md mx-auto px-4 pb-6">
          <h2 className="font-bold text-lg text-gray-800 mb-3">👥 Tim Kami</h2>
          <div className="grid grid-cols-2 gap-3">
            {staff.map(s => (
              <div key={s.id} className="bg-white rounded-2xl p-3 shadow-sm text-center">
                <div className="w-20 h-20 mx-auto rounded-full overflow-hidden bg-gray-200 mb-2">
                  {s.photo_url ? (
                    <img src={s.photo_url} alt={s.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl">👤</div>
                  )}
                </div>
                <p className="font-bold text-sm text-gray-800">{s.name}</p>
                <p className="text-[10px] text-gray-500 mb-2">{s.role}</p>
                {s.whatsapp && (
                  <a
                    href={`https://wa.me/${s.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full bg-green-500 hover:bg-green-600 text-white text-xs font-semibold py-1 rounded-lg transition"
                  >
                    💬 WhatsApp
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Testimoni */}
      <div className="max-w-md mx-auto px-4 pb-6">
        <h2 className="font-bold text-lg text-gray-800 mb-3">⭐ Kata Customer</h2>
        <div className="space-y-2">
          {TESTIMONIALS.map((t, i) => (
            <div key={i} className="bg-white rounded-xl p-3 shadow-sm">
              <div className="flex items-start gap-2">
                <div className="bg-red-100 text-red-600 w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                  {t.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-sm text-gray-800">{t.name}</p>
                    <span className="text-[10px] text-gray-400">• {t.car}</span>
                  </div>
                  <div className="text-xs text-yellow-500">{'★'.repeat(t.rating)}</div>
                  <p className="text-xs text-gray-600 mt-1 italic">"{t.text}"</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Kontak & Lokasi */}
      <div className="max-w-md mx-auto px-4 pb-6">
        <h2 className="font-bold text-lg text-gray-800 mb-3">📍 Kontak & Lokasi</h2>
        <div className="bg-white rounded-xl p-4 shadow-sm space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-gray-400">Alamat</p>
              <p className="text-xs font-medium text-gray-800 leading-tight">Jl. Ir. H. Juanda No. 20, Tasikmalaya</p>
            </div>
            <div>
              <p className="text-xs text-gray-400">Jam Operasional</p>
              {todayHours && todayHours.is_open && todayHours.open_time && todayHours.close_time ? (
                <p className="text-xs font-medium text-gray-800">
                  {DAY_NAMES[todayHours.day_of_week]}: {formatHour(todayHours.open_time)}–{formatHour(todayHours.close_time)}
                </p>
              ) : (
                <p className="text-xs font-medium text-gray-800">Tutup hari ini</p>
              )}
              <p className="text-[10px] text-gray-400 mt-0.5">
                Sen–Jum 08.00–16.00 • Sab 08.00–12.00
              </p>
            </div>
          </div>

          <div className="rounded-xl overflow-hidden border border-gray-200">
            <iframe
              title="Lokasi Bengkel"
              src={mapEmbedUrl}
              width="100%"
              height="180"
              style={{ border: 0 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          <a href="https://maps.google.com/?q=Jl.+Ir.+H.+Juanda+No.+20,+Tasikmalaya" target="_blank" rel="noopener noreferrer" className="block w-full text-center bg-red-600 hover:bg-red-700 text-white font-semibold py-2 rounded-lg text-sm transition">
            📍 Buka di Google Maps
          </a>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center text-xs text-gray-400 pb-6">
        © 2026 Astra Daihatsu Tasikmalaya
      </div>

      {/* Modal Login / Guest */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full text-center animate-fade-in-up">
            <div className="text-4xl mb-2">🎮</div>
            <h3 className="font-bold text-lg mb-2">Mau Main Game?</h3>
            <p className="text-sm text-gray-500 mb-4">
              Login untuk kumpulkan poin & tukar hadiah, atau coba gratis dulu!
            </p>
            <button
              onClick={handleLogin}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 rounded-lg transition mb-2"
            >
              🔐 Login dengan Google
            </button>
            {guestLeft > 0 ? (
              <button
                onClick={handleGuestPlay}
                className="w-full bg-green-100 hover:bg-green-200 text-green-700 font-semibold py-2.5 rounded-lg transition mb-2"
              >
                🎮 Coba Gratis ({guestLeft}x tersisa)
              </button>
            ) : (
              <div className="bg-yellow-50 border border-yellow-300 text-yellow-800 text-xs p-2 rounded-lg mb-2">
                Kesempatan coba gratis sudah habis. Login untuk lanjut main!
              </div>
            )}
            <button
              onClick={() => setShowLoginModal(false)}
              className="w-full text-sm text-gray-400 hover:text-gray-600"
            >
              Nanti saja
            </button>
          </div>
        </div>
      )}
    </div>
  )
}