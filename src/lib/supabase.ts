import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Public (anon / publishable) key only. It can read tables and call give_coin(); RLS blocks direct writes.
// Values come from .env.local (local) or Vercel → Settings → Environment Variables. Never commit them.
let client: SupabaseClient | null = null;

export function supabase(): SupabaseClient {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY. Copy .env.example to .env.local and fill it in."
    );
  }
  client = createClient(url, anonKey, { auth: { persistSession: false } });
  return client;
}
