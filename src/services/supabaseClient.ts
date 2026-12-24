import { FEATURES, SUPABASE_ANON_KEY, SUPABASE_URL } from '../config/app';
// Cloud sync is disabled until credentials and an SDK-compatible adapter are configured.
export const supabaseConfig = { enabled: FEATURES.cloudSync, url: SUPABASE_URL, anonKey: SUPABASE_ANON_KEY };
