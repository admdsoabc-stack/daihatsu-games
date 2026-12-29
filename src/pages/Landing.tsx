import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function Landing() {
  const navigate = useNavigate()
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [showLoginModal, setShowLoginModal] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setIsLoggedIn(!!data.user)
    })
  }, [])

  const handleMainGame = () => {
    if (isLoggedIn) {
      navigate('/home')
    } else {
      setShowLoginModal(true)
    }
  }

  const handleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/home`,
      },
    })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-red-600 to-red-800 text-white">
        <div className="max-w-md mx-auto px-6 py-12">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold mb-2">Daihatsu FunTasik</h1>
            <p className="text-red-100 text-sm">Bengkel Astra Daihatsu Tasikmalaya</p>
          </div>
          <div className="bg-white/10 rounded-2xl p-4 text-center">
            <p className="text-sm mb-3">Servis mobil sambil main game?</p>
            <p className="text-xs text-red-100 mb-4">Kumpulkan poin, tukar hadiah menarik!</p>
            <button
              onClick={handleMainGame}
              className="w-full bg-white text-red-600 font-bold py-3 rounded-xl hover:bg-red-50 transition"
            >
              🎮 Main Game & Kumpulkan Poin
            </button>
          </div>
        </div>
      </div>

      {/* Layanan */}
      <div className="max-w-md mx-auto px-4 py-6">
        <h2 className="font-bold text-lg text-gray-800 mb-3">Layanan Kami</h2>
        <div className="space-y-2">
          {[
            { icon: '🔧', title: 'Servis Rutin', desc: 'Perawatan berkala sesuai jadwal' },
            { icon: '🛠️', title: 'Perbaikan', desc: 'Perbaikan berbagai kerusakan' },
            { icon: '🚗', title: 'Layanan di Depan Pintu', desc: 'Servis langsung di lokasi Anda' },
            { icon: '🎁', title: 'Promo Spesial', desc: 'Diskon servis berkala & sparepart' },
          ].map((item, i) => (
            <div key={i} className="bg-white rounded-xl p-3 shadow-sm flex items-center gap-3">
              <div className="text-2xl">{item.icon}</div>
              <div>
                <p className="font-semibold text-sm text-gray-800">{item.title}</p>
                <p className="text-xs text-gray-500">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Kontak & Lokasi */}
      <div className="max-w-md mx-auto px-4 pb-6">
        <h2 className="font-bold text-lg text-gray-800 mb-3">Kontak & Lokasi</h2>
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

      {/* Footer */}
      <div className="text-center text-xs text-gray-400 pb-6">
        © 2026 Astra Daihatsu Tasikmalaya
      </div>

      {/* Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full text-center">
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