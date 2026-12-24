export const APP_NAME = 'MySchedule';
export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
export const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';
export const FEATURES = { cloudSync: Boolean(SUPABASE_URL && SUPABASE_ANON_KEY), aiDrafts: false, localNotifications: false };
