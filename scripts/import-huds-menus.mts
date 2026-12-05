/**
 * Uploads data/huds-menus.json (made by `npm run scrape-menus`) to Supabase.
 *
 *   npm run import-menus
 *
 * Needs supabase/menu_entries.sql to have been run once.
 *
 * - foods: upserted on `id`. image_src is never sent, so photos the team has
 *   already linked are kept.
 * - menu_entries: for every date in the file, that date's old entries are
 *   deleted and replaced, so a re-scrape picks up HUDS menu changes. Dates not
 *   in the file are left alone, so history builds up over time.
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

type FoodRow = { id: string; category: string } & Record<string, unknown>;
type EntryRow = { date: string; meal: string; food_id: string; category: string };
const data: { days: string[]; foods: FoodRow[]; entries: EntryRow[] } = JSON.parse(
  readFileSync(new URL("../data/huds-menus.json", import.meta.url), "utf8"),
);

// Same checks as import-foods: a bad row would make Postgres reject a whole batch.
const ids = new Set<string>();
for (const f of data.foods) {
  if (ids.has(f.id)) throw new Error(`Duplicate food id: ${f.id}`);
  if (!isFoodCategory(f.category)) throw new Error(`Unknown category "${f.category}" on ${f.id}`);
  ids.add(f.id);
}
for (const e of data.entries) {
  if (!ids.has(e.food_id)) throw new Error(`Entry on ${e.date} points at missing food ${e.food_id}`);
}

const supabase = createClient(url, secretKey, { auth: { persistSession: false } });
const CHUNK = 200;

for (let i = 0; i < data.foods.length; i += CHUNK) {
  const { error } = await supabase.from("foods").upsert(data.foods.slice(i, i + CHUNK), { onConflict: "id" });
  if (error) throw new Error(`foods upsert failed at row ${i}: ${error.message}`);
}
console.log(`Upserted ${data.foods.length} foods.`);

for (const day of data.days) {
  const { error: delError } = await supabase.from("menu_entries").delete().eq("date", day);
  if (delError) throw new Error(`Clearing ${day} failed: ${delError.message}`);
  const rows = data.entries.filter((e) => e.date === day);
  for (let i = 0; i < rows.length; i += CHUNK) {
    const { error } = await supabase.from("menu_entries").insert(rows.slice(i, i + CHUNK));
    if (error) throw new Error(`Inserting ${day} failed: ${error.message}`);
  }
  console.log(`  ${day}: ${rows.length} entries`);
}
console.log(`Done. ${data.days.length} days of menus uploaded.`);
