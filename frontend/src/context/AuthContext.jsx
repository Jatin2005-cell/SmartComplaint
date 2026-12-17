import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [profileError, setProfileError] = useState('');
  const [loading, setLoading] = useState(true);

  // Role comes from the database profile, never from user input.
  const loadProfile = useCallback(async (user) => {
    if (!user) { setProfile(null); setProfileError(''); return; }
    const { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
    if (error || !data) { setProfile(null); setProfileError(error?.message || 'No profile found for this account.'); }
    else { setProfile(data); setProfileError(''); }
  }, []);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      setSession(data.session);
      await loadProfile(data.session?.user);
      if (active) setLoading(false);
    }).catch(() => active && setLoading(false));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      setTimeout(() => loadProfile(s?.user), 0); // avoid awaiting Supabase calls inside the callback
    });
    return () => { active = false; sub.subscription.unsubscribe(); };
  }, [loadProfile]);

  const role = profile?.role || null;
  const value = { session, user: session?.user ?? null, profile, profileError, role, isStaffSide: Boolean(role) && role !== 'STUDENT', loading };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
