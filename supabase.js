import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(url && anonKey && !url.includes('YOUR_PROJECT') && !anonKey.includes('YOUR_'))

export const supabase = isSupabaseConfigured ? createClient(url, anonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    flowType: 'pkce',
    storageKey: 'spl-leadx-auth'
  },
  realtime: { params: { eventsPerSecond: 8 } },
  global: { headers: { 'x-application-name': 'spl-leadx-web' } }
}) : null

export function requireSupabase() {
  if (!supabase) throw new Error('Supabase is not configured. Add the public project URL and anon key to .env.local.')
  return supabase
}
