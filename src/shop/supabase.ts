import { createClient } from "@supabase/supabase-js";

/*
 * AYRA's Supabase project (Mumbai). The publishable key is meant for browsers: it only allows what the
 * database's row security rules allow (anyone may read prices and settings; only admins change things).
 */
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? "https://iiabibryiiomjjclkjtx.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_LHkxmrkEsZSyTmWXVJEmTA__xpkf_Zg";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true },
});
