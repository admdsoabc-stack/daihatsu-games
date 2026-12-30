import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { signOut } from '../lib/auth'

type NavItem = { to: string; label: string; icon: string }

const PROTECTED_NAV: NavItem[] = [
  { to: '/home', label: 'Home', icon: '🏠' },
  { to: '/rewards', label: 'Rewards', icon: '🎁' },
  { to: '/leaderboard', label: 'Leaderboard', icon: '🏆' },
]

export default function Navbar() {
  const location = useLocation()
  const navigate = useNavigate()
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [showMenu, setShowMenu] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setIsLoggedIn(!!data.user))
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(!!session?.user)
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  const handleLogout = async () => {
    if (!confirm('Yakin logout?')) return
    await signOut()
  }

  // Navbar di Landing (public)
  if (location.pathname === '/') {
    return (
      <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-md mx-auto px-4 py-3 flex justify-between items-center">
          <Link to="/" className="font-bold text-red-600 text-lg flex items-center gap-1">
            🚗 FunTasik
          </Link>
          {isLoggedIn ? (
            <button
              onClick={() => navigate('/home')}
              className="bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-3 py-1.5 rounded-lg transition"
            >
              Dashboard
            </button>
          ) : (
            <button
              onClick={() => navigate('/login')}
              className="bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-3 py-1.5 rounded-lg transition"
            >
              Login
            </button>
          )}
        </div>
      </nav>
    )
  }

  // Navbar di halaman guest (belum login)
  if (location.pathname === '/guest' && !isLoggedIn) {
    return (
      <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-md mx-auto px-4 py-3 flex justify-between items-center">
          <Link to="/" className="font-bold text-red-600 text-lg flex items-center gap-1">
            🚗 FunTasik
          </Link>
          <button
            onClick={() => navigate('/login')}
            className="bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-3 py-1.5 rounded-lg transition"
          >
            Login
          </button>
        </div>
      </nav>
    )
  }

  // Navbar protected (user login)
  return (
    <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-gray-200 shadow-sm">
      <div className="max-w-2xl mx-auto px-4 py-3 flex justify-between items-center">
        <Link to="/" className="font-bold text-red-600 flex items-center gap-1 hover:opacity-80 transition">
          🚗 FunTasik
        </Link>

        <div className="hidden md:flex gap-1">
          {PROTECTED_NAV.map(item => (
            <Link
              key={item.to}
              to={item.to}
              className={`text-sm px-3 py-1.5 rounded-lg font-medium transition ${
                location.pathname === item.to
                  ? 'bg-red-50 text-red-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {item.icon} {item.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowMenu(v => !v)}
            className="md:hidden text-gray-600 p-1.5 hover:bg-gray-100 rounded-lg"
            aria-label="Menu"
          >
            ☰
          </button>
          <button
            onClick={handleLogout}
            className="text-sm text-gray-500 hover:text-red-600 border border-gray-300 px-3 py-1.5 rounded-lg transition"
          >
            Logout
          </button>
        </div>
      </div>

      {showMenu && (
        <div className="md:hidden border-t border-gray-200 bg-white px-4 py-2">
          {PROTECTED_NAV.map(item => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setShowMenu(false)}
              className={`block px-3 py-2 rounded-lg my-1 ${
                location.pathname === item.to
                  ? 'bg-red-50 text-red-600 font-semibold'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              {item.icon} {item.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  )
}