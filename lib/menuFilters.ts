import type { DietaryLabel, FoodItem } from "./types";

/**
 * Menu filter state and matching, shared by the main menu and <FiltersOverlay />.
 *
 * Every section works the same way:
 *   - "include": a dish must match EVERY checked option
 *     (Vegan + Halal shows dishes that are both).
 *   - "exclude": a dish must match NONE of the checked options
 *     (Milk + Eggs hides anything with either).
 */
export type FilterMode = "include" | "exclude";

/**
 * The allergen checkboxes. The first nine are HUDS's own allergen data. The
 * last three aren't tracked by HUDS, so they're derived in `hasAllergen` below.
 */
export const ALLERGEN_FILTERS = [
  { key: "Milk", label: "Milk" },
  { key: "Eggs", label: "Eggs" },
  { key: "Fish", label: "Fish" },
  { key: "Shellfish", label: "Shellfish" },
  { key: "Tree Nuts", label: "Tree nuts" },
  { key: "Peanuts", label: "Peanuts" },
  { key: "Wheat", label: "Wheat" },
  { key: "Soy", label: "Soybeans" },
  { key: "Sesame", label: "Sesame" },
  { key: "Gluten", label: "Gluten" },
  { key: "Pork", label: "Pork" },
  { key: "Alcohol", label: "Alcohol" },
] as const;

export type AllergenFilter = (typeof ALLERGEN_FILTERS)[number]["key"];

/** The dietary label checkboxes, in the order the Figma shows them. */
export const DIETARY_FILTERS: DietaryLabel[] = ["Vegan", "Vegetarian", "Halal", "Gluten Free"];

export type MenuFilters = {
  allergenMode: FilterMode;
  allergens: AllergenFilter[];
  dietaryMode: FilterMode;
  dietaryLabels: DietaryLabel[];
  ingredientMode: FilterMode;
  /** Free-text terms, matched case-insensitively against name + ingredients. */
  ingredients: string[];
};

export const EMPTY_FILTERS: MenuFilters = {
  allergenMode: "exclude",
  allergens: [],
  dietaryMode: "include",
  dietaryLabels: [],
  ingredientMode: "include",
  ingredients: [],
};

/** Clears every selection but keeps the mode toggles where the user left them. */
export function clearFilters(filters: MenuFilters): MenuFilters {
  return {
    ...filters,
    allergens: [],
    dietaryLabels: [],
    ingredients: [],
  };
}

/** How many individual filters are on (the number in the footer badge). */
export function countActiveFilters(filters: MenuFilters): number {
  return filters.allergens.length + filters.dietaryLabels.length + filters.ingredients.length;
}

/** Name plus ingredient list, lowercased, for keyword matching. */
function searchableText(food: FoodItem): string {
  return [food.name, ...food.ingredients].join(" | ").toLowerCase();
}

// HUDS's data has no gluten, pork or alcohol flags, and only a handful of items
// list ingredients, so these lean on wheat and on keywords in names/ingredients.
// They will miss dishes whose name doesn't give it away (e.g. a sauce made with
// wine), so treat them as a best effort, not a guarantee.
const GLUTEN_GRAINS = /\b(barley|rye|malt|malted|seitan|spelt|farro|bulgur)\b/;
const PORK = /\b(pork|ham|prosciutto|pancetta|salami|pepperoni|chorizo|chourico|lard)\b|(?<!turkey )\bbacon\b/;
const ALCOHOL = /\b(wine|vodka|beer|ale|rum|bourbon|whiskey|brandy|sherry|marsala|mirin|sake|liqueur)\b/;

export function hasAllergen(food: FoodItem, allergen: AllergenFilter): boolean {
  switch (allergen) {
    case "Gluten":
      return (
        food.allergens.includes("Wheat") ||
        GLUTEN_GRAINS.test(searchableText(food))
      );
    case "Pork":
      return PORK.test(searchableText(food));
    case "Alcohol":
      return ALCOHOL.test(searchableText(food));
    default:
      return food.allergens.includes(allergen);
  }
}

function matchesIngredient(food: FoodItem, term: string): boolean {
  return searchableText(food).includes(term.trim().toLowerCase());
}

/** include -> every option must match; exclude -> none may match. */
function passes<T>(mode: FilterMode, options: T[], matches: (option: T) => boolean): boolean {
  if (options.length === 0) return true;
  return mode === "include" ? options.every(matches) : !options.some(matches);
}

export function applyFilters(foods: FoodItem[], filters: MenuFilters): FoodItem[] {
  return foods.filter(
    (food) =>
      passes(filters.allergenMode, filters.allergens, (a) => hasAllergen(food, a)) &&
      passes(filters.dietaryMode, filters.dietaryLabels, (l) => food.dietaryLabels.includes(l)) &&
      passes(filters.ingredientMode, filters.ingredients, (t) => matchesIngredient(food, t))
  );
}
