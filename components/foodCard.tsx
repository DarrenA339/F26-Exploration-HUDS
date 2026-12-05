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
        <div className="flex items-start gap-2">
          <h3 className="min-w-0 flex-1 text-lg font-bold leading-tight break-words">{name}</h3>

          {/* Heart */}
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gray-200">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="#A4243B" strokeWidth={2.2}>
              <path d="M12 20.5s-7.5-4.6-9.3-9.2C1.5 8.2 3.4 4.5 7 4.5c2.1 0 3.6 1.2 5 3 1.4-1.8 2.9-3 5-3 3.6 0 5.5 3.7 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z" />
            </svg>
          </div>
        </div>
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
