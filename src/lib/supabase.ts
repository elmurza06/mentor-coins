import { createClient } from "@supabase/supabase-js";

// Public (anon) key only. It can read tables and call give_coin(); RLS blocks all direct writes.
// Values come from .env.local (local) or Vercel env settings — never commit them.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY. Copy .env.example to .env.local and fill it in."
  );
}

export const supabase = createClient(url, anonKey, {
  auth: { persistSession: false },
});
