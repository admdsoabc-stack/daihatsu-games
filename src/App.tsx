import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { supabase } from './lib/supabase'
import Login from './pages/Login'
import CompleteProfile from './pages/CompleteProfile'
import Home from './pages/Home'
import Landing from './pages/Landing'
import Cashier from './pages/Cashier'
import Rewards from './pages/Rewards'
import ProtectedRoute from './components/ProtectedRoute'
import Redeem from './pages/Redeem'
import Leaderboard from './pages/Leaderboard'
import History from './pages/History'
import AdminContent from './pages/AdminContent'
import GuestHome from './pages/GuestHome'

export default function App() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(() => setReady(true))
    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      setReady(true)
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  if (!ready) {
    return <div style={{ padding: 24 }}>Loading...</div>
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Public: Landing Page */}
        <Route path="/" element={<Landing />} />

        {/* Public: Login */}
        <Route path="/login" element={<Login />} />

        {/* Protected: Complete Profile */}
        <Route
          path="/complete-profile"
          element={
            <ProtectedRoute requireProfile={false}>
              <CompleteProfile />
            </ProtectedRoute>
          }
        />

        {/* Protected: Dashboard Customer */}
        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />

        {/* Protected: Panel Kasir */}
        <Route
          path="/cashier"
          element={
            <ProtectedRoute>
              <Cashier />
            </ProtectedRoute>
          }
        />

        {/* Protected: Rewards */}
        <Route
          path="/rewards"
          element={
            <ProtectedRoute>
              <Rewards />
            </ProtectedRoute>
          }
        />

        {/* Protected: Redeem Voucher */}
        <Route
          path="/redeem"
          element={
            <ProtectedRoute>
              <Redeem />
            </ProtectedRoute>
          }
        />

        {/* Protected: Leaderboard */}
        <Route
          path="/leaderboard"
          element={
            <ProtectedRoute>
              <Leaderboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/history"
          element={
            <ProtectedRoute>
              <History />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin-content"
          element={
            <ProtectedRoute>
              <AdminContent />
            </ProtectedRoute>
          }
        />
        <Route path="/guest" element={<GuestHome />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}