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

/**
 * The Supabase client, or `null` when the keys aren't set. Without keys the app
 * falls back to the sample menu in `data/sampleFoods.ts` (see `data/foods.ts`)
 * instead of crashing, so you can still work on the UI.
 */
export const supabase =
  url && publishableKey ? createClient(url, publishableKey) : null;
