import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import type { User } from '@supabase/supabase-js';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  const login = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
  };

  const logout = async () => {
    await supabase.auth.signOut();
  };

  if (loading) return <p style={{ padding: 20 }}>Loading...</p>;

  return (
    <div style={{ padding: 20, fontFamily: 'sans-serif' }}>
      <h1>🚗 Daihatsu Games — Test Login</h1>
      {user ? (
        <>
          <p>✅ Login berhasil sebagai:</p>
          <p>
            <strong>{user.email}</strong>
          </p>
          <p>Nama: {user.user_metadata?.full_name ?? '-'}</p>
          <button onClick={logout}>Logout</button>
        </>
      ) : (
        <button onClick={login} style={{ padding: '10px 20px', fontSize: 16 }}>
          Login dengan Google
        </button>
      )}
    </div>
  );
}
