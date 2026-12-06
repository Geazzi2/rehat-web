import { createClient } from '@supabase/supabase-js';

function readEnv(key) {
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
    return String(import.meta.env[key]).trim();
  }
  return '';
}

const supabaseUrl = readEnv('VITE_SUPABASE_URL');
const supabaseKey =
  readEnv('VITE_SUPABASE_PUBLISHABLE_KEY') || readEnv('VITE_SUPABASE_ANON_KEY');

const hasValidConfig = Boolean(
  supabaseUrl &&
    /^https?:\/\//i.test(supabaseUrl) &&
    supabaseKey,
);

export const supabase = hasValidConfig
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null;

export function isSupabaseConfigured() {
  return Boolean(supabase);
}
