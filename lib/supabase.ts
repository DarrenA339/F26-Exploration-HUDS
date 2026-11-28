import { createClient } from "@supabase/supabase-js";

/**
 * Browser-safe Supabase client.
 *
 * Uses the *publishable* key, which is fine to ship to the browser — row level
 * security on each table decides what it may read. Never put the secret key
 * here (or anywhere with a NEXT_PUBLIC_ prefix).
 *
 * The env vars must be referenced literally (not via a variable) so Next.js can
 * inline them into the client bundle at build time.
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !publishableKey) {
  throw new Error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local (restart `npm run dev` after adding them)."
  );
}

export const supabase = createClient(url, publishableKey);
