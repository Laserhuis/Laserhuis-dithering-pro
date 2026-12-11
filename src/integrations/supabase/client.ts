import { createClient } from "@supabase/supabase-js";

// Supabase project used by the live site (accounts, customers, licenses).
// Values come from the environment (Vercel → Project Settings → Environment Variables).
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  // Fail loudly in the console instead of silently breaking login.
  console.error("[SUPABASE] VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is not set.");
}

export const supabase = createClient(
  SUPABASE_URL || "https://lkvuucykcjfamztcevfa.supabase.co",
  SUPABASE_ANON_KEY || "missing-anon-key",
);
