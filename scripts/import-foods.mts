/**
 * Upserts data/foods-import.json into the Supabase `foods` table.
 *
 *   npx tsx --env-file=.env.local scripts/import-foods.mts
 *
 * image_src is deliberately omitted from every row, so existing photo paths in
 * the table are never overwritten. Rows are matched on `id`.
 *
 * Needs the `category` column: run supabase/schema.sql first if the table
 * predates it.
 */
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { isFoodCategory } from "../lib/types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey = process.env.SUPABASE_SECRET_KEY;

if (!url || !secretKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY in .env.local");
  process.exit(1);
}

type ImportRow = {
  id: string;
  name: string;
  meals: string[];
  category: string;
  serving_size: string;
  dietary_labels: string[];
  ingredients: string[];
  allergens: string[];
  nutrition: Record<string, number>;
};

const rows: ImportRow[] = JSON.parse(
  readFileSync(new URL("../data/foods-import.json", import.meta.url), "utf8"),
);

// A duplicate id in one upsert batch makes Postgres reject the whole request.
const seen = new Set<string>();
for (const row of rows) {
  if (seen.has(row.id)) {
    console.error(`Duplicate id in import file: ${row.id}`);
    process.exit(1);
  }
  seen.add(row.id);
  if (!isFoodCategory(row.category)) {
    console.error(`Unknown category "${row.category}" on ${row.id} (see FOOD_CATEGORIES in lib/types.ts)`);
    process.exit(1);
  }
}

const supabase = createClient(url, secretKey, {
  auth: { persistSession: false },
});

const CHUNK = 50;
for (let i = 0; i < rows.length; i += CHUNK) {
  const batch = rows.slice(i, i + CHUNK);
  const { error } = await supabase.from("foods").upsert(batch, { onConflict: "id" });
  if (error) {
    console.error(`Import failed at rows ${i}-${i + batch.length - 1}:`, error.message);
    process.exit(1);
  }
  console.log(`Upserted ${i + batch.length} / ${rows.length}`);
}

console.log(`Done. Imported ${rows.length} foods.`);
