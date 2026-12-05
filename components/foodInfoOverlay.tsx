"use client";

import {useState} from "react";
import {useCalorieTracker} from "@/components/calorieTrackerProvider";
import NutritionLabel from "@/components/nutritionLabel";
import DietaryTag from "@/components/dietaryTag";
import {ALLERGEN_TAG_COLORS, dietaryTagColors} from "@/lib/dietaryColors";
import type {Allergen, DietaryLabel, Meal, NutritionFacts} from "@/lib/types";


type FoodInfoOverlayProps = {
  /** Used to match entries in the calorie tracker. */
  foodId: string;
  name: string;
  /** Display text for the header (may list several meals). */
  meal: string;
  /** The single meal this dish is logged under in the calorie tracker. */
  trackerMeal: Meal;
  servingSize: string;
  imageSrc: string;
  dietaryLabels: DietaryLabel[];
  ingredients: string[];
  allergens: Allergen[];
  /** Per-serving numbers. The panel on the right is rendered from these. */
  nutrition: NutritionFacts;

  onClose?: () => void;
};

export default function FoodInfoOverlay({
  foodId,
  name,
  meal,
  trackerMeal,
  servingSize,
  imageSrc,
  dietaryLabels,
  ingredients,
  allergens,
  nutrition,
  onClose,
}: FoodInfoOverlayProps) {
    const [servings, setServings] = useState(1);
  const {addEntry, openTracker, entries} = useCalorieTracker();
  const [justAdded, setJustAdded] = useState(false);
  const alreadyLogged = entries.find((e) => e.foodId === foodId && e.meal === trackerMeal);

  const handleAdd = () => {
    addEntry({foodId, name, meal: trackerMeal, servingSize, nutrition}, servings);
    setServings(1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };
  return (
    <div className="m-5 bg-white border rounded-lg p-8">
      {/* Dark background overlay */}

      {/* Main modal container */}
      <div className="">
        {/* Header: Food name, meal, serving size, close button */}
        <div className="flex justify-between">
            {/* Contains food name and close button */}
            <h1 className="font-bold text-3xl">{name}</h1>
            <button onClick={onClose} aria-label="Close" className="flex justify-center items-center size-10 rounded-full bg-gray-200 hover:bg-gray-300 active:opacity-70 cursor-pointer transition duration-150 ease-in-out">
                <svg viewBox="0 0 24 24" className="size-5 stroke-current" fill="none" strokeWidth={2} strokeLinecap="round">
                    <path d="M6 6l12 12M18 6L6 18" />
                </svg>
            </button>
        </div>
        <div>
            {/* Contains the meal and serving size (beneath food name) */}
            <h4 className="text-gray-800 text-xl">{meal} &middot; {servingSize}</h4>
        </div>

        {/* Dietary labels */}
        <div className="flex flex-wrap my-2">
          {dietaryLabels.map((label) => (
            <DietaryTag key={label} label={label} {...dietaryTagColors(label)} />
          ))}
        </div>

        {/* Two-column content layout */}
        <div className="flex justify-between">
          {/* LEFT COLUMN */}
          <div className="mr-5">
            {/* Food image */}
            <img className="rounded-lg max-w-150 max-h-100 object-contain mb-4" src={imageSrc}></img>

            {/* Ingredients section */}
            <h3 className="font-bold text-xl">Ingredients</h3>
            <p className="mb-4">{ingredients.join(", ")}</p>

            {/* Contains / Allergens section */}
            
            <h3 className="font-bold text-xl mb-1">Contains</h3>
            <div className="flex flex-wrap">
              {allergens.map((allergen) => (
                <DietaryTag key={allergen} label={allergen} {...ALLERGEN_TAG_COLORS} />
              ))}
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div>
            {/* Nutrition Facts panel, which is rendered from data and scaled by the serving stepper below. */}
            <NutritionLabel
              nutrition={nutrition}
              servingSize={servingSize}
              servings={servings}
            />
          </div>
        </div>

        {/* Footer */}
        <hr className="border-gray-300 my-5"></hr>
        <div className="flex justify-between">
          {/* Serving quantity selector */}
          <div className="flex items-center font-bold border-2 border-gray-300 rounded-full px-2 py-1 gap-4">
            <button onClick={() => setServings((servings) => servings <= 1 ? servings : servings - 1)} className="size-8 rounded-full bg-gray-200 hover:bg-gray-400 cursor-pointer transition duration-150 ease-in-out">-</button>
            <p>{servings}</p>
            <button onClick={() => setServings((servings) => servings + 1)} className="size-8 rounded-full bg-gray-200 hover:bg-gray-400 cursor-pointer transition duration-150 ease-in-out">+</button>
            <p>{servings === 1 ? "serving" : "servings"}</p>
          </div>

          <div className="flex gap-4">
            {/* View Calorie Tracker button */}
            <button onClick={openTracker} className="px-5 border-2 border-[#a51c30] rounded-full font-bold text-[#a51c30] bg-white hover:cursor-pointer hover:bg-[#a51c30] hover:text-white active:opacity-60 transition duration-150 ease-in-out">View Calorie Tracker</button>

            {/* Add to Calorie Tracker button */}
            <button onClick={handleAdd} className="px-5 rounded-full bg-[#a51c30] text-white font-bold hover:opacity-75 cursor-pointer active:opacity-60 transition duration-150 ease-in-out">
              {justAdded ? "Added ✓" : alreadyLogged ? `Add more (${alreadyLogged.servings} logged)` : "Add to Calorie Tracker"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}