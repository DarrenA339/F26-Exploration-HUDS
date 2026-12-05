import DietaryTag from "@/components/dietaryTag";
import { dietaryTagColors } from "@/lib/dietaryColors";

type FoodCardProps = {
  name: string;
  imageSrc: string;
  calories: number;
  servings: number;
  tags: string[];
  onClick?: () => void;
};

export default function FoodCard({ name, imageSrc, calories, servings, tags, onClick }: FoodCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full max-w-[400px] gap-4 rounded-2xl border border-gray-200 bg-white p-4 text-left shadow-sm cursor-pointer transition duration-150 ease-in-out hover:shadow-md active:opacity-80"
    >
      {/* Image */}
      <img
        src={imageSrc}
        alt={name}
        className="h-[100px] w-[100px] shrink-0 rounded-xl bg-[#F3E9EA] object-cover"
      />

      {/* Info */}
      <div className="flex min-w-0 flex-1 flex-col">
        <h3 className="text-lg font-bold leading-tight break-words">{name}</h3>
        <p className="mt-1 text-sm text-gray-500">
          {calories} cal &middot; {servings} serving
        </p>
        <div className="mt-auto -mx-1 flex flex-wrap pt-2">
          {tags.map((tag) => (
            <DietaryTag key={tag} label={tag} {...dietaryTagColors(tag)} />
          ))}
        </div>
      </div>
    </button>
  );
}
