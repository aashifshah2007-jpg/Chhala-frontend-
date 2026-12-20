/**
 * CHHALA browser-side Supabase client.
 * Only the publishable/anon key belongs here. Never put a service-role key
 * in this repository or in browser code.
 */
import { config } from './config.js';

export function createAdminSupabaseClient() {
  const factory = window.supabase?.createClient;
  if (typeof factory !== 'function') {
    throw new Error('Supabase browser SDK did not load. Check the CDN script in admin.html.');
  }
  const { supabaseUrl, supabaseAnonKey } = config.supabase;
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing public Supabase configuration in clientsetup/config.js.');
  }
  return factory(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
}
