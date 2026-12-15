export const supabaseUrl = () => process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = () => process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const supabaseServiceKey = () => process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
/** Real data and real sign-in need all three Supabase settings. */
export const supabaseReady = () => !!(supabaseUrl() && supabaseAnonKey() && supabaseServiceKey());
