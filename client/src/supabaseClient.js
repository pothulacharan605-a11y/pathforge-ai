import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL_KEY = 'pathforge_supabase_url';
export const SUPABASE_ANON_KEY = 'pathforge_supabase_key';

export function getSavedSupabaseConfig() {
  const url =
    localStorage.getItem(SUPABASE_URL_KEY) ||
    import.meta.env.VITE_SUPABASE_URL ||
    '';
  const key =
    localStorage.getItem(SUPABASE_ANON_KEY) ||
    import.meta.env.VITE_SUPABASE_ANON_KEY ||
    '';
  return { url: url.trim(), key: key.trim() };
}

export function setSavedSupabaseConfig(url, key) {
  if (url && url.trim()) {
    localStorage.setItem(SUPABASE_URL_KEY, url.trim());
  } else {
    localStorage.removeItem(SUPABASE_URL_KEY);
  }
  if (key && key.trim()) {
    localStorage.setItem(SUPABASE_ANON_KEY, key.trim());
  } else {
    localStorage.removeItem(SUPABASE_ANON_KEY);
  }
}

export function getBrowserSupabaseClient() {
  const { url, key } = getSavedSupabaseConfig();
  if (!url.startsWith('http') || key.length < 20) return null;
  return createClient(url, key);
}

export async function signInWithSupabaseGoogle() {
  const client = getBrowserSupabaseClient();
  if (!client) return { ok: false, reason: 'Supabase not configured in browser' };
  const { error } = await client.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin }
  });
  if (error) return { ok: false, reason: error.message };
  return { ok: true };
}
