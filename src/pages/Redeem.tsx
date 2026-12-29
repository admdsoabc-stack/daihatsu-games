import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function Redeem() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const code = searchParams.get('code')?.toUpperCase() ?? ''

  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const [points, setPoints] = useState(0)

  useEffect(() => {
    if (!code) {
      setStatus('error')
      setMessage('Kode voucher tidak ditemukan di URL.')
      return
    }

    const redeem = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        // Belum login — simpan kode, arahkan ke login
        localStorage.setItem('pending_voucher_code', code)
        navigate('/login')
        return
      }

      setStatus('loading')
      const { data, error } = await supabase.rpc('redeem_voucher', {
        p_code: code
      })

      if (error) {
        setStatus('error')
        setMessage('Terjadi kesalahan: ' + error.message)
        return
      }
      if (data?.success) {
        setStatus('success')
        setPoints(data.points)
        setMessage(`+${data.points} poin berhasil ditambahkan!`)
      } else {
        setStatus('error')
        setMessage('Kode tidak valid atau sudah kedaluwarsa.')
      }
    }
    redeem()
  }, [code, navigate])

  return (
    <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-lg p-8 max-w-sm w-full text-center">
        <h1 className="text-xl font-bold mb-4">Klaim Voucher</h1>
        <p className="text-sm text-gray-500 mb-4">
          Kode: <span className="font-mono font-bold text-gray-800">{code || '-'}</span>
        </p>

        {status === 'loading' && <p className="text-blue-600">Memproses...</p>}

        {status === 'success' && (
          <>
            <div className="text-5xl mb-3">🎉</div>
            <p className="text-green-700 font-bold text-lg mb-2">{message}</p>
            <p className="text-3xl font-bold text-red-600 mb-4">+{points}</p>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="text-5xl mb-3">❌</div>
            <p className="text-red-600 text-sm mb-4">{message}</p>
          </>
        )}

        <button
          onClick={() => navigate('/home')}
          className="w-full mt-4 bg-red-600 hover:bg-red-700 text-white font-semibold py-2 rounded-lg"
        >
          Ke Halaman Utama
        </button>
      </div>
    </div>
  )
}