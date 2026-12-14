import { supabase } from './supabase'

export async function signInWithGoogle() {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin,
      queryParams: { access_type: 'offline', prompt: 'consent' }
    }
  })
  if (error) throw error
}

export async function signOut() {
    try {
      // 1. Minta Supabase untuk menghapus session
      const { error } = await supabase.auth.signOut()
      if (error) throw error
    } catch (err) {
      console.error('Error saat logout:', err)
    } finally {
      // 2. Bersihkan sisa-sisa token di browser (localStorage)
      localStorage.clear()
      sessionStorage.clear()
      
      // 3. Paksa browser pindah ke halaman login dan reload total
      window.location.href = '/login' 
    }
  }

export async function getProfile(userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()
  if (error) throw error
  return data
}