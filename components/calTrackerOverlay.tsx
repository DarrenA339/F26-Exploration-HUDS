"use client";

import { useCalorieTracker } from "@/components/calorieTrackerProvider";
import { DAILY_VALUES, formatCalories, formatGrams } from "@/lib/nutrition";
import { MEALS } from "@/lib/types";

const CALORIE_GOAL = 2000;

/** Always shown, even when empty; the other meals only appear once something is logged. */
const ALWAYS_SHOWN = ["Breakfast", "Lunch", "Dinner"];

/** Bar width as a percent, capped so it never overflows its track. */
const pct = (amount: number, goal: number) => Math.min(100, Math.round((amount / goal) * 100));

export default function CalorieTracker({ onClose }: { onClose?: () => void }) {
  const { entries, totals, changeServings, removeEntry, clearDay } = useCalorieTracker();

  const macros = [
    { name: "Protein", amount: totals.protein, goal: DAILY_VALUES.protein },
    { name: "Carbs", amount: totals.totalCarbohydrate, goal: DAILY_VALUES.totalCarbohydrate },
    { name: "Fat", amount: totals.totalFat, goal: DAILY_VALUES.totalFat },
  ];

  const meals = MEALS.map((name) => ({
    name,
    items: entries.filter((e) => e.meal === name),
  })).filter((m) => m.items.length > 0 || ALWAYS_SHOWN.includes(m.name));

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="w-[800px] rounded-3xl bg-white px-12 py-10">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-3xl font-bold">Calorie Tracker</h2>
          <p className="mt-1 text-gray-500">Today&rsquo;s log, saved on this device</p>
        </div>
        <button onClick={onClose} className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-2xl text-gray-600 cursor-pointer hover:bg-gray-200">×</button>
      </div>

      {/* Date picker */}
      <div className="mt-8 rounded-full border border-gray-300 p-3 text-center">
        <p className="font-bold">Today &middot; {today}</p>
      </div>

      {/* Summary panel */}
      <div className="mt-8 rounded-2xl bg-[#F2EBEB] p-8">
        <p className="flex items-baseline gap-3">
          <span className="text-5xl font-bold text-[#9B2C35]">{formatCalories(totals.calories)}</span>
          <span className="text-xl text-gray-500">/ {CALORIE_GOAL.toLocaleString()} cal</span>
        </p>
        <div className="mt-6 h-4 rounded-full bg-white">
          <div className="h-4 rounded-full bg-[#9B2C35]" style={{ width: `${pct(totals.calories, CALORIE_GOAL)}%` }} />
        </div>
        <div className="mt-6 grid grid-cols-3 gap-5">
          {macros.map((m) => (
            <div key={m.name}>
              <div className="flex justify-between text-sm">
                <span className="font-bold">{m.name}</span>
                <span className="text-gray-500">{formatGrams(m.amount)}g</span>
              </div>
              <div className="mt-2 h-2 rounded-full bg-white">
                <div className="h-2 rounded-full bg-[#9B2C35]" style={{ width: `${pct(m.amount, m.goal)}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Meals */}
      {meals.map((meal) => (
        <div key={meal.name} className="mt-10">
          <div className="flex justify-between border-b border-gray-200 pb-3">
            <h3 className="text-xl font-bold">{meal.name}</h3>
            <span className="text-gray-500">
              {formatCalories(meal.items.reduce((sum, e) => sum + e.nutrition.calories * e.servings, 0))} cal
            </span>
          </div>

          {meal.items.length === 0 ? (
            <div className="mt-4 rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 px-5 py-4 text-gray-500">
              Nothing logged yet. Tap “Add to Calorie Tracker” on any dish.
            </div>
          ) : (
            meal.items.map((item) => (
              <div key={item.foodId} className="flex items-center border-b border-gray-200 py-4 last:border-b-0">
                <div className="flex-1">
                  <p className="font-bold">{item.name}</p>
                  <p className="text-sm text-gray-500">{item.servingSize}</p>
                </div>
                {/* Quantity stepper (going below 1 removes the item) */}
                <div className="flex items-center gap-4 rounded-full border border-gray-300 p-1.5">
                  <button
                    onClick={() => changeServings(item.foodId, item.meal, -1)}
                    aria-label={`Fewer servings of ${item.name}`}
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 cursor-pointer hover:bg-gray-200"
                  >
                    −
                  </button>
                  <span>{item.servings}</span>
                  <button
                    onClick={() => changeServings(item.foodId, item.meal, 1)}
                    aria-label={`More servings of ${item.name}`}
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 cursor-pointer hover:bg-gray-200"
                  >
                    +
                  </button>
                </div>
                <span className="ml-7 w-20 font-bold">{formatCalories(item.nutrition.calories * item.servings)} cal</span>
                <button
                  onClick={() => removeEntry(item.foodId, item.meal)}
                  aria-label={`Remove ${item.name}`}
                  className="ml-3 text-xl text-gray-400 cursor-pointer hover:text-gray-700"
                >
                  ×
                </button>
              </div>
            ))
          )}
        </div>
      ))}

      {/* Footer */}
      <div className="mt-10 flex items-center justify-between border-t border-gray-200 pt-8">
        <button onClick={clearDay} className="font-bold text-[#9B2C35] cursor-pointer hover:underline">Clear day</button>
        <button onClick={onClose} className="rounded-full bg-[#9B2C35] px-9 py-4 font-bold text-white cursor-pointer hover:opacity-80 active:opacity-60">Done</button>
      </div>
    </div>
  );
}