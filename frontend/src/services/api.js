import axios from 'axios';
import { supabase } from '../lib/supabase';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api', timeout: 20000 });

api.interceptors.request.use(async (config) => {
  const { data } = await supabase.auth.getSession();
  if (data.session?.access_token) config.headers.Authorization = `Bearer ${data.session.access_token}`;
  return config;
});

let signingOut = false;
api.interceptors.response.use(
  (res) => res,
  async (err) => {
    err.userMessage = describeError(err);
    // Expired session: sign out once; route guards then send the user to /login.
    if (err.response?.status === 401 && !signingOut) {
      signingOut = true;
      await supabase.auth.signOut();
      signingOut = false;
    }
    return Promise.reject(err);
  }
);

export function describeError(err) {
  if (!err.response) return 'Cannot reach the server. Check that the backend is running and VITE_API_URL is correct.';
  const { status, data } = err.response;
  const serverMsg = data?.message || data?.error || (Array.isArray(data?.errors) && data.errors.map((e) => e.message || e).join(', '));
  if (status === 401) return 'Your session has expired. Please sign in again.';
  if (status === 403) return serverMsg || 'You do not have permission to do that.';
  if (status === 404) return serverMsg || 'That item could not be found.';
  return serverMsg || `Something went wrong (error ${status}).`;
}

// The response wrapper shape is not confirmed, so accept the common variants.
export const pickList = (body) => (Array.isArray(body) ? body : body?.data ?? body?.complaints ?? []);
export const pickItem = (body, key = 'complaint') => body?.[key] ?? body?.data ?? body;

export default api;
