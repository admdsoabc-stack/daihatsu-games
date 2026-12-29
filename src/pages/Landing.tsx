import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import Navbar from '../components/Navbar'

const PROMOS = [
  {
    title: 'Promo Servis Berkala',
    subtitle: 'Diskon spesial bulan ini',
    emoji: '🔧',
    color: 'from-red-500 to-red-700',
  },
  {
    title: 'Ganti Sparepart',
    subtitle: 'Harga spesial + bonus poin',
    emoji: '⚙️',
    color: 'from-orange-500 to-red-600',
  },
  {
    title: 'Cuci Mobil Gratis',
    subtitle: 'Tukar poin di aplikasi',
    emoji: '🚗',
    color: 'from-red-600 to-pink-600',
  },
  {
    title: 'Servis di Rumah',
    subtitle: 'Kami datang ke lokasi Anda',
    emoji: '🏠',
    color: 'from-rose-500 to-red-700',
  },
]

const GAMES_PREVIEW = [
  { name: 'Cari Perbedaan', emoji: '🔍' },
  { name: 'Cari Kata', emoji: '🔤' },
  { name: 'Mewarnai', emoji: '🎨' },
  { name: 'Tidy Sort', emoji: '📦' },
  { name: 'Puzzle Geser', emoji: '🧩' },
  { name: 'Ular Tangga', emoji: '🐍' },
]

export default function Landing() {
  const navigate = useNavigate()
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [promoIdx, setPromoIdx] = useState(0)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setIsLoggedIn(!!data.user))
  }, [])

  // Auto-slide promo tiap 4 detik
  useEffect(() => {
    const interval = setInterval(() => {
      setPromoIdx(i => (i + 1) % PROMOS.length)
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  const handleMainGame = () => {
    if (isLoggedIn) navigate('/home')
    else setShowLoginModal(true)
  }

  const handleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/home` },
    })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
            {/* Contact Quick Access */}
            <div className="bg-white border-b border-gray-200">
        <div className="max-w-md mx-auto px-4 py-2 flex gap-2 justify-around">
          <a
            href="tel:+62265123456"
            className="flex-1 flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-700 font-semibold text-xs py-2 rounded-lg transition"
          >
            <span className="text-base">📞</span>
            <span className="hidden sm:inline">Telepon</span>
          </a>
          <a
            href="https://wa.me/6281234567890?text=Halo%20Bengkel%20Daihatsu%20Tasikmalaya"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-2 bg-green-50 hover:bg-green-100 text-green-700 font-semibold text-xs py-2 rounded-lg transition"
          >
            <span className="text-base">💬</span>
            <span className="hidden sm:inline">WhatsApp</span>
          </a>
          <a
            href="https://maps.google.com/?q=Jl.+Ir.+H.+Juanda+No.+20,+Tasikmalaya"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold text-xs py-2 rounded-lg transition"
          >
            <span className="text-base">📍</span>
            <span className="hidden sm:inline">Maps</span>
          </a>
        </div>
      </div>

      {/* ===== HERO ===== */}
      <div className="relative bg-gradient-to-br from-red-600 via-red-700 to-red-900 text-white overflow-hidden">
        {/* Decorative blobs */}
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

          {/* CTA dengan efek glow */}
          <div className="animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <button
              onClick={handleMainGame}
              className="animate-glow-pulse w-full bg-white text-red-600 font-bold py-4 rounded-2xl hover:scale-105 transition-transform duration-200 text-lg"
            >
              🎮 Main Game & Kumpulkan Poin
            </button>
            <a
              href="https://maps.google.com/?q=Jl.+Ir.+H.+Juanda+No.+20,+Tasikmalaya"
              target="_blank"
              rel="noopener noreferrer"
              className="block mt-3 text-xs text-red-100 underline hover:text-white transition"
            >
              📍 Kunjungi Bengkel Kami
            </a>
          </div>
        </div>
      </div>

      {/* ===== PROMO CAROUSEL ===== */}
      <div className="max-w-md mx-auto px-4 -mt-6 relative z-10">
        <div className="bg-white rounded-2xl shadow-lg p-4">
          <div className="flex justify-between items-center mb-3">
            <h2 className="font-bold text-gray-800 text-sm">🔥 Promo Aktif</h2>
            <div className="flex gap-1">
              {PROMOS.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPromoIdx(i)}
                  className={`w-2 h-2 rounded-full transition ${
                    i === promoIdx ? 'bg-red-600 w-4' : 'bg-gray-300'
                  }`}
                  aria-label={`Slide ${i + 1}`}
                />
              ))}
            </div>
          </div>

          <div className="relative h-28 overflow-hidden rounded-xl">
            {PROMOS.map((promo, i) => (
              <div
                key={i}
                className={`absolute inset-0 bg-gradient-to-br ${promo.color} text-white p-4 rounded-xl transition-all duration-500 ease-out flex items-center justify-between ${
                  i === promoIdx
                    ? 'opacity-100 translate-x-0'
                    : i < promoIdx
                    ? 'opacity-0 -translate-x-full'
                    : 'opacity-0 translate-x-full'
                }`}
              >
                <div>
                  <p className="font-bold text-base">{promo.title}</p>
                  <p className="text-xs text-white/90 mt-1">{promo.subtitle}</p>
                </div>
                <div className="text-5xl animate-float">{promo.emoji}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ===== GAMES PREVIEW ===== */}
      <div className="max-w-md mx-auto px-4 py-6">
        <h2 className="font-bold text-lg text-gray-800 mb-3">🎮 Game Seru</h2>
        <div className="grid grid-cols-3 gap-2">
          {GAMES_PREVIEW.map((g, i) => (
            <button
              key={i}
              onClick={handleMainGame}
              className="bg-white rounded-xl p-3 shadow-sm hover:shadow-md hover:scale-105 transition text-center"
            >
              <div className="text-3xl mb-1">{g.emoji}</div>
              <p className="text-[10px] font-semibold text-gray-700">{g.name}</p>
            </button>
          ))}
        </div>
      </div>

      {/* ===== LAYANAN ===== */}
      <div className="max-w-md mx-auto px-4 pb-6">
        <h2 className="font-bold text-lg text-gray-800 mb-3">🔧 Layanan Kami</h2>
        <div className="space-y-2">
          {[
            { icon: '🔧', title: 'Servis Rutin', desc: 'Perawatan berkala sesuai jadwal' },
            { icon: '🛠️', title: 'Perbaikan', desc: 'Perbaikan berbagai kerusakan' },
            { icon: '🏠', title: 'Layanan di Depan Pintu', desc: 'Servis langsung di lokasi Anda' },
            { icon: '🎁', title: 'Promo Spesial', desc: 'Diskon servis berkala & sparepart' },
          ].map((item, i) => (
            <div
              key={i}
              className="bg-white rounded-xl p-3 shadow-sm flex items-center gap-3 hover:shadow-md transition"
            >
              <div className="bg-red-50 w-10 h-10 rounded-lg flex items-center justify-center text-xl">
                {item.icon}
              </div>
              <div>
                <p className="font-semibold text-sm text-gray-800">{item.title}</p>
                <p className="text-xs text-gray-500">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ===== KONTAK & LOKASI ===== */}
      <div className="max-w-md mx-auto px-4 pb-6">
        <h2 className="font-bold text-lg text-gray-800 mb-3">📍 Kontak & Lokasi</h2>
        <div className="bg-white rounded-xl p-4 shadow-sm space-y-3">
          <div className="flex items-start gap-3">
            <span className="text-xl">📍</span>
            <div>
              <p className="text-sm font-medium text-gray-800">Alamat</p>
              <p className="text-xs text-gray-500">Jl. Ir. H. Juanda No. 20, Tasikmalaya</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="text-xl">👨‍🔧</span>
            <div>
              <p className="text-sm font-medium text-gray-800">Mekanik</p>
              <p className="text-xs text-gray-500">Reihan</p>
            </div>
          </div>
          <a
            href="https://maps.google.com/?q=Jl.+Ir.+H.+Juanda+No.+20,+Tasikmalaya"
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full text-center bg-red-600 hover:bg-red-700 text-white font-semibold py-2 rounded-lg text-sm transition"
          >
            📍 Buka di Google Maps
          </a>
        </div>
      </div>

      {/* ===== FOOTER ===== */}
      <div className="text-center text-xs text-gray-400 pb-6">
        © 2026 Astra Daihatsu Tasikmalaya
      </div>

      {/* ===== LOGIN MODAL ===== */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full text-center animate-fade-in-up">
            <div className="text-4xl mb-2">🎮</div>
            <h3 className="font-bold text-lg mb-2">Login Dulu Yuk</h3>
            <p className="text-sm text-gray-500 mb-4">
              Untuk main game & kumpulkan poin, login dengan Google.
            </p>
            <button
              onClick={handleLogin}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2 rounded-lg transition mb-2"
            >
              Login dengan Google
            </button>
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