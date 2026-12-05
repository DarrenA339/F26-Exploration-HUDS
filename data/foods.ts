import { supabase } from "@/lib/supabase";
import { FOODS as SAMPLE_FOODS } from "@/data/sampleFoods";
import {
  isFoodCategory,
  type Allergen,
  type FoodCategory,
  type DietaryLabel,
  type FoodItem,
  type Meal,
  type NutritionFacts,
} from "@/lib/types";

/**
 * Menu data accessors, backed by the Supabase `foods` table
 * (schema: `supabase/schema.sql`, seed: `npm run seed`).
 *
 * Components import these helpers rather than querying Supabase themselves, so
 * the data source can change again without touching the UI.
 */

/** Stand-in art for items that have no photo yet. */
export const PLACEHOLDER_IMAGE = "/images/foods/placeholder.svg";

/** One row of the `foods` table exactly as Postgres returns it (snake_case). */
type FoodRow = {
  id: string;
  name: string;
  meals: Meal[];
  /** Null until the row has been categorized (see supabase/schema.sql). */
  category: string | null;
  serving_size: string;
  image_src: string | null;
  dietary_labels: DietaryLabel[];
  ingredients: string[];
  allergens: Allergen[];
  nutrition: NutritionFacts;
};

function toFoodItem(row: FoodRow): FoodItem {
  return {
    id: row.id,
    name: row.name,
    meals: row.meals,
    category: isFoodCategory(row.category) ? row.category : "Other",
    servingSize: row.serving_size,
    imageSrc: row.image_src || PLACEHOLDER_IMAGE,
    dietaryLabels: row.dietary_labels,
    ingredients: row.ingredients,
    allergens: row.allergens,
    nutrition: row.nutrition,
  };
}

/**
 * Without Supabase keys in .env.local, use the sample menu instead of crashing.
 * Warns once so it's obvious the data isn't coming from the database.
 */
let warned = false;
function sampleFoods(): FoodItem[] {
  if (!warned) {
    console.warn(
      "No NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local — showing sample menu data instead."
    );
    warned = true;
  }
  return [...SAMPLE_FOODS].sort((a, b) => a.name.localeCompare(b.name));
}

/** Every item on the menu, alphabetically. */
export async function getAllFoods(): Promise<FoodItem[]> {
  if (!supabase) return sampleFoods();
  const { data, error } = await supabase
    .from("foods")
    .select("*")
    .order("name")
    .returns<FoodRow[]>();
  if (error) throw new Error(error.message);
  return data.map(toFoodItem);
}

/** Items served at a given meal, alphabetically. */
export async function getFoodsByMeal(meal: Meal): Promise<FoodItem[]> {
  if (!supabase) return sampleFoods().filter((f) => f.meals.includes(meal));
  const { data, error } = await supabase
    .from("foods")
    .select("*")
    .contains("meals", [meal])
    .order("name")
    .returns<FoodRow[]>();
  if (error) throw new Error(error.message);
  return data.map(toFoodItem);
}

/**
 * Which `menu_entries` rows feed each tab. Breakfast/Lunch/Dinner are HUDS
 * meals; the other two tabs collect sections from the whole day, matching how
 * scripts/scrape-huds-menus.mts fills `foods.meals`.
 */
const DAY_WIDE_TABS: Partial<Record<Meal, FoodCategory[]>> = {
  "Salad Bar": ["Salad Bar"],
  "Desserts & Daily Offerings": ["Desserts", "Fresh Fruit"],
};

type MenuEntryRow = { category: string; foods: FoodRow | null };

/**
 * What HUDS is serving on `date` ("2026-12-05") at `meal`, alphabetically.
 * Each item is filed under that day's HUDS section, which can differ from
 * `foods.category` (e.g. pancakes are "Breakfast Entrees" at weekend brunch).
 * An empty list means HUDS hasn't posted that day yet (or it isn't scraped).
 */
export async function getMenu(date: string, meal: Meal): Promise<FoodItem[]> {
  if (!supabase) return sampleFoods().filter((f) => f.meals.includes(meal));

  let query = supabase
    .from("menu_entries")
    .select("category, foods(*)")
    .eq("date", date);
  const dayWideCategories = DAY_WIDE_TABS[meal];
  query = dayWideCategories
    ? query.in("category", dayWideCategories)
    : query.eq("meal", meal);

  const { data, error } = await query.returns<MenuEntryRow[]>();
  if (error) throw new Error(error.message);

  // A day-wide tab can list the same dish at lunch and dinner: keep it once.
  const byId = new Map<string, FoodItem>();
  for (const entry of data) {
    if (!entry.foods || byId.has(entry.foods.id)) continue;
    byId.set(entry.foods.id, {
      ...toFoodItem(entry.foods),
      category: isFoodCategory(entry.category) ? entry.category : "Other",
    });
  }
  return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/** One item by its slug, or `undefined` if there is no match. */
export async function getFoodById(id: string): Promise<FoodItem | undefined> {
  if (!supabase) return sampleFoods().find((f) => f.id === id);
  const { data, error } = await supabase
    .from("foods")
    .select("*")
    .eq("id", id)
    .maybeSingle<FoodRow>();
  if (error) throw new Error(error.message);
  return data ? toFoodItem(data) : undefined;
}
