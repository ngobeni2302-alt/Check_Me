export const APP_NAME = 'Check Me';
export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
export const SUPABASE_PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';
export const API_ORIGIN = process.env.EXPO_PUBLIC_API_ORIGIN?.replace(/\/$/, '') ?? '';
export const FEATURES = { cloudSync: Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY), aiDrafts: true, localNotifications: false };
