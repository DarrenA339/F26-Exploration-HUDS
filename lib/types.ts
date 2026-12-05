/**
 * Shared domain types for the HUDS prototype.
 *
 * These describe the shape of the data only. Menu items live in the Supabase
 * `foods` table (read through `data/foods.ts`; seeded from
 * `data/sampleFoods.ts`). Everything else keeps importing these types.
 */

/** The meal/menu sections, matching the labels on the <MealButton /> row. */
export type Meal =
  | "Breakfast"
  | "Lunch"
  | "Dinner"
  | "Salad Bar"
  | "Desserts & Daily Offerings";

export const MEALS: Meal[] = [
  "Breakfast",
  "Lunch",
  "Dinner",
  "Salad Bar",
  "Desserts & Daily Offerings",
];

/**
 * The station/section an item is served under, taken from the headings HUDS
 * uses on its FoodPro menus (foodpro.huds.harvard.edu). A few HUDS headings are
 * tidied for display: "Today's Soup" -> "Soups", "Veg,Vegan" -> "Vegetarian &
 * Vegan", "Sand/ Deli" -> "Sandwiches & Deli", "Bagel" -> "Bagels",
 * "Starch And Potatoes" -> "Starches & Potatoes", "Chili Bar/Stew" ->
 * "Chili & Stew Bar".
 *
 * The order of this array is the order sections appear on the menu page.
 * "Other" is the fallback for rows with no (or an unknown) category.
 */
export const FOOD_CATEGORIES = [
  "Breakfast Entrees",
  "Breakfast Meats",
  "Breakfast Bakery",
  "Bagels",
  "Build Your Own",
  "Featured Special Bar",
  "Soups",
  "Entrees",
  "Vegetarian & Vegan",
  "Plant Protein",
  "Halal",
  "From the Grill",
  "Sandwiches & Deli",
  "Chili & Stew Bar",
  "Starches & Potatoes",
  "Vegetables",
  "Sides",
  "Brown Rice Station",
  "Whole Grain Pasta Bar",
  "Gut Health Station",
  "Salad Bar",
  "Fresh Fruit",
  "Desserts",
  "Other",
] as const;

export type FoodCategory = (typeof FOOD_CATEGORIES)[number];

export function isFoodCategory(value: unknown): value is FoodCategory {
  return (FOOD_CATEGORIES as readonly unknown[]).includes(value);
}

/** Dietary callouts. Keep in sync with the color maps in the UI components. */
export type DietaryLabel =
  | "Vegan"
  | "Vegetarian"
  | "Gluten Free"
  | "Halal"
  | "Kosher";

/** The FDA "big 9" allergens, as HUDS lists them. */
export type Allergen =
  | "Milk"
  | "Eggs"
  | "Fish"
  | "Shellfish"
  | "Tree Nuts"
  | "Peanuts"
  | "Wheat"
  | "Soy"
  | "Sesame";

/**
 * One nutrition-facts panel's worth of numbers, **per single serving**.
 *
 * Units are fixed so the renderer never has to guess:
 *   - grams (g):      totalFat, saturatedFat, transFat, totalCarbohydrate,
 *                     dietaryFiber, totalSugars, addedSugars, protein
 *   - milligrams (mg): cholesterol, sodium, calcium, iron, potassium
 *   - micrograms (mcg): vitaminD
 */
export type NutritionFacts = {
  calories: number;
  totalFat: number;
  saturatedFat: number;
  transFat: number;
  cholesterol: number;
  sodium: number;
  totalCarbohydrate: number;
  dietaryFiber: number;
  totalSugars: number;
  addedSugars: number;
  protein: number;
  vitaminD: number;
  calcium: number;
  iron: number;
  potassium: number;
};

/** A single menu item. */
export type FoodItem = {
  /** slug */
  id: string;
  name: string;
  /** An item can appear at more than one meal (rice shows up at lunch AND dinner). */
  meals: Meal[];
  /** The HUDS menu section it's listed under, e.g. "Entrees" or "Soups". */
  category: FoodCategory;
  /** It's a string bc we want a Human-readable serving, e.g. "1/4 cup (45g)". Shown in the header and on the label. */
  servingSize: string;
  imageSrc: string;
  dietaryLabels: DietaryLabel[];
  ingredients: string[];
  allergens: Allergen[];
  nutrition: NutritionFacts;
};
