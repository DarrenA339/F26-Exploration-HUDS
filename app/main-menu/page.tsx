"use client";

import { useEffect, useState } from "react";
import MealButton from "@/components/mealButton";
import FoodCard from "@/components/foodCard";
import Header from "@/components/header";
import Preamble from "@/components/preamble";
import CalTrackerButton from "@/components/calTrackerButton";
import { getFoodsByMeal } from "@/data/foods";
import { MEALS, type FoodItem, type Meal } from "@/lib/types";

/** The last finished fetch, tagged with the meal it was for. */
type MenuResult = { meal: Meal; foods: FoodItem[]; error: string | null };

export default function MainMenu() {
  const [meal, setMeal] = useState<Meal>("Breakfast");
  const [result, setResult] = useState<MenuResult | null>(null);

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

        <div className="flex justify-center my-8">
          <CalTrackerButton />
        </div>

        <div className="flex flex-wrap justify-center gap-4 mt-6 mb-10">
          {loading && <p>Loading menu…</p>}
          {error && (
            <p className="text-red-600">Couldn&apos;t load the menu: {error}</p>
          )}
          {!loading && !error && foods.length === 0 && (
            <p>Nothing on the {meal} menu yet.</p>
          )}
          {!loading &&
            !error &&
            foods.map((food) => (
              <FoodCard
                key={food.id}
                name={food.name}
                imageSrc={food.imageSrc}
                calories={food.nutrition.calories}
                servings={1}
                tags={food.dietaryLabels}
              />
            ))}
        </div>
      </main>
    </>
  );
}
