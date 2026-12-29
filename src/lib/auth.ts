import { supabase } from './supabase'

export async function signInWithGoogle() {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/home`,
      queryParams: { access_type: 'offline', prompt: 'consent' }
    }
  })
  if (error) throw error
}

export async function signOut() {
  try {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  } catch (err) {
    console.error('Error saat logout:', err)
  } finally {
    localStorage.clear()
    sessionStorage.clear()
    window.location.href = '/'  // ← dari '/login' jadi '/'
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