import { supabase } from '../lib/supabase';

const fail = (error) => { if (error) throw new Error(error.message); };

export async function signIn(email, password) { fail((await supabase.auth.signInWithPassword({ email, password })).error); }
export async function signUp(email, password, fullName) {
  const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: fullName } } });
  fail(error);
  return data;
}
export async function sendPasswordReset(email) {
  fail((await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/login` })).error);
}
export const signOut = () => supabase.auth.signOut();
