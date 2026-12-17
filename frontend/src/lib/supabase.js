import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const supabaseConfigured = Boolean(url && key && !url.startsWith('your_'));
// Publishable/anon key only. Never put a service-role key in the frontend.
export const supabase = createClient(supabaseConfigured ? url : 'http://localhost', supabaseConfigured ? key : 'missing');
