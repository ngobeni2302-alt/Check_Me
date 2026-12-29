import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, Platform } from 'react-native';
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '../config/app';

export const supabaseConfig = { enabled: Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY), url: SUPABASE_URL, publishableKey: SUPABASE_PUBLISHABLE_KEY };

export const supabase = supabaseConfig.enabled ? createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    ...(Platform.OS !== 'web' ? { storage: AsyncStorage } : {}),
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
}) : null;

if (supabase && Platform.OS !== 'web') {
  AppState.addEventListener('change', state => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}

export async function getSupabaseUserId() {
  if (!supabase) throw new Error('Supabase is not configured. Add the project URL and publishable key.');
  const { data: { session } } = await supabase.auth.getSession();
  if (session?.user) return session.user.id;
  const { data, error } = await supabase.auth.signInAnonymously();
  if (error) throw new Error(`Could not start a private Supabase session: ${error.message}`);
  if (!data.user) throw new Error('Supabase did not return a user session.');
  return data.user.id;
}
