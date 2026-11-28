type MealButtonProps = {
  label: string;
  isActive: boolean;
  onClick?: () => void;
};

export default function MealButton({
  label,
  isActive,
  onClick,
}: MealButtonProps) {
  return (
    <div className='inline-block m-2'>
      <button
        type="button"
        onClick={onClick}
        aria-pressed={isActive}
        className = {`${isActive ? 'border border-[#9B2335] bg-[#9B2335] text-white' : 'border border-gray-300 bg-white text-black' } rounded-full px-8 py-3 min-w-52 font-serif text-lg whitespace-nowrap cursor-pointer`}
      >
        {label}
      </button>
    </div>
  );
}
