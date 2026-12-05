"use client";

import { useEffect, useState } from "react";
import MealButton from "@/components/mealButton";
import FoodCard from "@/components/foodCard";
import FiltersOverlay from "@/components/filtersOverlay";
import MenuSection from "@/components/menuSection";
import { useCalorieTracker } from "@/components/calorieTrackerProvider";
import FoodInfoOverlay from "@/components/foodInfoOverlay";
import Header from "@/components/header";
import Preamble from "@/components/preamble";
import { getFoodsByMeal } from "@/data/foods";
import {
  EMPTY_FILTERS,
  applyFilters,
  clearFilters,
  countActiveFilters,
  type MenuFilters,
} from "@/lib/menuFilters";
import {
  FOOD_CATEGORIES,
  MEALS,
  type FoodCategory,
  type FoodItem,
  type Meal,
} from "@/lib/types";

/** The last finished fetch, tagged with the meal it was for. */
type MenuResult = { meal: Meal; foods: FoodItem[]; error: string | null };

/**
 * Buckets foods by category, in FOOD_CATEGORIES order, dropping empty ones.
 * Foods keep their incoming (alphabetical) order within each section.
 */
function groupByCategory(
  foods: FoodItem[]
): { category: FoodCategory; foods: FoodItem[] }[] {
  const buckets = new Map<FoodCategory, FoodItem[]>();
  for (const food of foods) {
    const bucket = buckets.get(food.category);
    if (bucket) bucket.push(food);
    else buckets.set(food.category, [food]);
  }
  return FOOD_CATEGORIES.filter((c) => buckets.has(c)).map((category) => ({
    category,
    foods: buckets.get(category)!,
  }));
}

export default function MainMenu() {
  const [meal, setMeal] = useState<Meal>("Breakfast");
  const [result, setResult] = useState<MenuResult | null>(null);
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  // Filters stay applied when switching meals.
  const [filters, setFilters] = useState<MenuFilters>(EMPTY_FILTERS);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { isOpen: trackerOpen } = useCalorieTracker();

  // Close the food info overlay with Escape.
  useEffect(() => {
    // Leave Escape to the calorie tracker when it is stacked on top.
    if (!selectedFood || trackerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedFood(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedFood, trackerOpen]);

  // Re-fetch from Supabase whenever the selected meal changes.
  useEffect(() => {
    // If the user switches meals before the last request finishes, ignore the
    // stale response so it can't overwrite the newer one.
    let cancelled = false;

    getFoodsByMeal(meal)
      .then((foods) => {
        if (!cancelled) setResult({ meal, foods, error: null });
      })
      .catch((err: Error) => {
        if (!cancelled) setResult({ meal, foods: [], error: err.message });
      });

    return () => {
      cancelled = true;
    };
  }, [meal]);

  // Still loading until a result for the *currently selected* meal arrives.
  const loading = result?.meal !== meal;
  const foods = loading ? [] : result.foods;
  const error = loading ? null : result.error;
  const visibleFoods = applyFilters(foods, filters);
  const activeFilterCount = countActiveFilters(filters);

  return (
    <>
      <Header />
      <main>
        <div className="mt-8 mb-10">
          <Preamble
            title="Undergraduate Dining Menu"
            overview="2026-2027 Menu for On-Campus Residents"
            paragraph="Find out what's planned for this week's menu including vegetarian and vegan options, as well as full ingredient listings and allergens. Select what meal time you want to know more information about and see the daily offerings!"
          />
        </div>

        <div className="flex flex-wrap justify-center">
          {MEALS.map((m) => (
            <MealButton
              key={m}
              label={m}
              isActive={m === meal}
              onClick={() => setMeal(m)}
            />
          ))}
        </div>

        <div className="mx-auto mt-6 mb-10 max-w-6xl px-6">
          <div className="mb-6 flex justify-end">
            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              className={`flex min-w-44 items-center justify-between gap-6 rounded-full border px-8 py-3 text-lg cursor-pointer ${
                activeFilterCount > 0
                  ? "border-[#9B2335] text-[#9B2335]"
                  : "border-gray-300 bg-white hover:bg-gray-50"
              }`}
            >
              <span className="flex items-center gap-2">
                Filters
                {activeFilterCount > 0 && (
                  <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#9B2335] px-2 text-sm font-bold text-white">
                    {activeFilterCount}
                  </span>
                )}
              </span>
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" aria-hidden>
                <path d="M3 5h18l-7 8.5V19l-4 2v-7.5L3 5z" />
              </svg>
            </button>
          </div>

          {loading && <p className="text-center">Loading menu…</p>}
          {error && (
            <p className="text-center text-red-600">
              Couldn&apos;t load the menu: {error}
            </p>
          )}
          {!loading && !error && foods.length === 0 && (
            <p className="text-center">Nothing on the {meal} menu yet.</p>
          )}
          {!loading && !error && foods.length > 0 && visibleFoods.length === 0 && (
            <div className="py-10 text-center">
              <p>No {meal} dishes match your filters.</p>
              <button
                type="button"
                onClick={() => setFilters(clearFilters(filters))}
                className="mt-3 font-bold text-[#9B2335] cursor-pointer"
              >
                Clear filters
              </button>
            </div>
          )}
          {!loading &&
            !error &&
            groupByCategory(visibleFoods).map((section) => (
              <MenuSection key={section.category} title={section.category}>
                {section.foods.map((food) => (
                  <FoodCard
                    key={food.id}
                    name={food.name}
                    imageSrc={food.imageSrc}
                    calories={food.nutrition.calories}
                    servings={1}
                    tags={food.dietaryLabels}
                    onClick={() => setSelectedFood(food)}
                  />
                ))}
              </MenuSection>
            ))}
        </div>
      </main>

      {filtersOpen && (
        <FiltersOverlay
          filters={filters}
          foods={foods}
          onApply={(next) => {
            setFilters(next);
            setFiltersOpen(false);
          }}
          onClose={() => setFiltersOpen(false)}
        />
      )}

      {selectedFood && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50"
          onClick={() => setSelectedFood(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selectedFood.name}
            onClick={(e) => e.stopPropagation()}
          >
            <FoodInfoOverlay
              // key resets the serving stepper when a different food is opened
              key={selectedFood.id}
              foodId={selectedFood.id}
              name={selectedFood.name}
              meal={meal}
              trackerMeal={meal}
              servingSize={selectedFood.servingSize}
              imageSrc={selectedFood.imageSrc}
              dietaryLabels={selectedFood.dietaryLabels}
              ingredients={selectedFood.ingredients}
              allergens={selectedFood.allergens}
              nutrition={selectedFood.nutrition}
              onClose={() => setSelectedFood(null)}
            />
          </div>
        </div>
      )}
    </>
  );
}
