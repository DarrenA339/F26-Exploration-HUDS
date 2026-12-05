"use client";

import { useCalorieTracker } from "@/components/calorieTrackerProvider";

export default function CalTrackerButton() {
  const { openTracker } = useCalorieTracker();

  return (
    <button
      onClick={openTracker}
      className="flex items-center gap-4 rounded-2xl bg-white px-9 py-6 font-serif text-2xl font-bold text-[#9B2335] cursor-pointer hover:bg-gray-50 active:opacity-70 transition duration-150 ease-in-out"
    >
      {/* Pulse / activity icon */}
      <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 12h4l3-8 6 16 3-8h4" />
      </svg>
      Enter Calorie Tracker Mode
    </button>
  );
}
