import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { signInWithGoogle } from '../lib/auth'

export default function Login() {
  const navigate = useNavigate()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) navigate('/home', { replace: true })
    })
  }, [navigate])

  const handleLogin = async () => {
    try {
      await signInWithGoogle()
    } catch (err) {
      alert('Gagal login: ' + (err as Error).message)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-6">
      <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
        <h1 className="text-3xl font-bold text-red-600 mb-2">🚗 Daihatsu FunTasik</h1>
        <p className="text-gray-600 mb-1 text-sm">Bengkel Astra Daihatsu Tasikmalaya</p>
        <p className="text-gray-500 text-sm mb-6">
          Main game, kumpulkan poin, tukar hadiah menarik!
        </p>
        <button
          onClick={handleLogin}
          className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-4 rounded-lg transition"
        >
          Login dengan Google
        </button>
        <p className="text-xs text-gray-400 mt-4">
          Dengan login, kamu setuju dengan syarat & ketentuan.
        </p>
        <button
          onClick={() => navigate('/')}
          className="mt-4 text-xs text-gray-400 hover:text-gray-600 underline"
        >
          ← Kembali ke halaman utama
        </button>
      </div>
    </div>
  )
}