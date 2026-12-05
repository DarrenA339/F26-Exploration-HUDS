/**
 * Upserts every item in data/sampleFoods.ts into the Supabase `foods` table.
 *
 *   npm run seed
 *
 * Reads NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY from .env.local. The
 * secret key bypasses row level security (needed to write), so it must stay
 * server-side: never give it a NEXT_PUBLIC_ prefix or import this file from app
 * code. Safe to re-run — rows are matched on `id` and overwritten.
 */
import { createClient } from "@supabase/supabase-js";
import { FOODS } from "../data/sampleFoods";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey = process.env.SUPABASE_SECRET_KEY;

if (!url || !secretKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(url, secretKey, {
  auth: { persistSession: false },
});

const rows = FOODS.map((food) => ({
  id: food.id,
  name: food.name,
  meals: food.meals,
  category: food.category,
  serving_size: food.servingSize,
  image_src: food.imageSrc,
  dietary_labels: food.dietaryLabels,
  ingredients: food.ingredients,
  allergens: food.allergens,
  nutrition: food.nutrition,
}));

const { error } = await supabase.from("foods").upsert(rows, { onConflict: "id" });

if (error) {
  console.error("Seed failed:", error.message);
  if (error.code === "PGRST205" || error.message.includes("foods")) {
    console.error("Has supabase/schema.sql been run in the SQL Editor yet?");
  }
  process.exit(1);
}

console.log(`Seeded ${rows.length} foods.`);
