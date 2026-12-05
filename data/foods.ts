import { supabase } from "@/lib/supabase";
import {
  isFoodCategory,
  type Allergen,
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

/** Every item on the menu, alphabetically. */
export async function getAllFoods(): Promise<FoodItem[]> {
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
  const { data, error } = await supabase
    .from("foods")
    .select("*")
    .contains("meals", [meal])
    .order("name")
    .returns<FoodRow[]>();
  if (error) throw new Error(error.message);
  return data.map(toFoodItem);
}

/** One item by its slug, or `undefined` if there is no match. */
export async function getFoodById(id: string): Promise<FoodItem | undefined> {
  const { data, error } = await supabase
    .from("foods")
    .select("*")
    .eq("id", id)
    .maybeSingle<FoodRow>();
  if (error) throw new Error(error.message);
  return data ? toFoodItem(data) : undefined;
}
