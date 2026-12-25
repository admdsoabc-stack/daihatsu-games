import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { supabase } from './lib/supabase'
import Login from './pages/Login'
import CompleteProfile from './pages/CompleteProfile'
import Home from './pages/Home'
import Cashier from './pages/Cashier'
import Rewards from './pages/Rewards'
import ProtectedRoute from './components/ProtectedRoute'
import Redeem from './pages/Redeem'
import Leaderboard from './pages/Leaderboard'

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
        <Route path="/login" element={<Login />} />
        <Route
          path="/complete-profile"
          element={
            <ProtectedRoute requireProfile={false}>
              <CompleteProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cashier"
          element={
            <ProtectedRoute>
              <Cashier />
            </ProtectedRoute>
          }
        />
        <Route
          path="/rewards"
          element={
            <ProtectedRoute>
              <Rewards />
            </ProtectedRoute>
          }
        />
        <Route
          path="/redeem"
          element={
          <ProtectedRoute>
            <Redeem />
          </ProtectedRoute>
          }
        />
        <Route
          path="/leaderboard"
          element={
          <ProtectedRoute>
            <Leaderboard />
          </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
