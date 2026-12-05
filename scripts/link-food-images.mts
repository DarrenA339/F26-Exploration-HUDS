/**
 * Points each food's `image_src` at its photo in public/images/foods.
 *
 *   npm run link-images
 *
 * A photo belongs to a food when its file name is the food's id
 * (e.g. `caesar-salad.webp` → id `caesar-salad`). Only rows whose image_src is
 * still empty are updated, so photos already linked are never overwritten.
 *
 * Downloaded photos are Creative Commons licensed: record their attribution in
 * data/food-image-credits.json when adding new ones.
 */
import { readdirSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey = process.env.SUPABASE_SECRET_KEY;

if (!url || !secretKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY in .env.local");
  process.exit(1);
}

const IMAGE_DIR = new URL("../public/images/foods/", import.meta.url);
const IMAGE_EXT = /\.(webp|jpe?g|png|avif)$/i;

// id -> public path, e.g. "caesar-salad" -> "/images/foods/caesar-salad.webp"
const photos = new Map(
  readdirSync(IMAGE_DIR)
    .filter((file) => IMAGE_EXT.test(file))
    .map((file) => [file.replace(IMAGE_EXT, ""), `/images/foods/${file}`]),
);

const supabase = createClient(url, secretKey, {
  auth: { persistSession: false },
});

const { data: foods, error } = await supabase
  .from("foods")
  .select("id")
  .is("image_src", null)
  .returns<{ id: string }[]>();

if (error) {
  console.error("Couldn't read foods:", error.message);
  process.exit(1);
}

let linked = 0;
for (const { id } of foods) {
  const path = photos.get(id);
  if (!path) continue;

  const { error: updateError } = await supabase
    .from("foods")
    .update({ image_src: path })
    .eq("id", id)
    .is("image_src", null);
  if (updateError) {
    console.error(`Failed to link ${id}:`, updateError.message);
    process.exit(1);
  }
  linked++;
}

console.log(`Linked ${linked} photos. ${foods.length - linked} foods still use the placeholder.`);
