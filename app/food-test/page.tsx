import FoodInfoOverlay from "@/components/foodInfoOverlay";
import { getAllFoods } from "@/data/foods";

/**
 * Scratch page for eyeballing the overlay against the sample menu.
 * Visit /food-test.
 */
export default async function FoodTest() {
  const foods = await getAllFoods();

  return (
    <main className="bg-gray-100">
      {foods.map((food) => (
        <FoodInfoOverlay
          key={food.id}
          foodId={food.id}
          name={food.name}
          trackerMeal={food.meals[0]}
          meal={food.meals.join(" · ")}
          servingSize={food.servingSize}
          imageSrc={food.imageSrc}
          dietaryLabels={food.dietaryLabels}
          ingredients={food.ingredients}
          allergens={food.allergens}
          nutrition={food.nutrition}
        />
      ))}
    </main>
  );
}
