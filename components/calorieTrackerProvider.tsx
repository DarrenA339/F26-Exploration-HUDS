"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import CalorieTracker from "@/components/calTrackerOverlay";
import { scaleNutrition } from "@/lib/nutrition";
import type { Meal, NutritionFacts } from "@/lib/types";

/** One logged dish. Nutrition is per single serving; multiply by `servings`. */
export type TrackerEntry = {
  foodId: string;
  name: string;
  meal: Meal;
  servingSize: string;
  servings: number;
  nutrition: NutritionFacts;
};

type NewEntry = Omit<TrackerEntry, "servings">;

type CalorieTrackerContextValue = {
  entries: TrackerEntry[];
  /** Log `servings` of a dish; adds to the existing entry for the same food + meal. */
  addEntry: (entry: NewEntry, servings: number) => void;
  /** Change an entry's servings by `delta`; it's removed if it drops below 1. */
  changeServings: (foodId: string, meal: Meal, delta: number) => void;
  removeEntry: (foodId: string, meal: Meal) => void;
  clearDay: () => void;
  /** Sum of every logged entry (servings already applied). */
  totals: NutritionFacts;
  isOpen: boolean;
  openTracker: () => void;
  closeTracker: () => void;
};

const CalorieTrackerContext = createContext<CalorieTrackerContextValue | null>(null);

const STORAGE_KEY = "huds-calorie-tracker";

/** Local-date key, so the log starts fresh each day. */
function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

const EMPTY_TOTALS: NutritionFacts = {
  calories: 0,
  totalFat: 0,
  saturatedFat: 0,
  transFat: 0,
  cholesterol: 0,
  sodium: 0,
  totalCarbohydrate: 0,
  dietaryFiber: 0,
  totalSugars: 0,
  addedSugars: 0,
  protein: 0,
  vitaminD: 0,
  calcium: 0,
  iron: 0,
  potassium: 0,
};

const sameDish = (e: TrackerEntry, foodId: string, meal: Meal) =>
  e.foodId === foodId && e.meal === meal;

export function CalorieTrackerProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<TrackerEntry[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  // Load today's log after mount (localStorage doesn't exist during SSR).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as { day: string; entries: TrackerEntry[] };
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (saved.day === todayKey()) setEntries(saved.entries);
      }
    } catch {
      // Corrupt or unavailable storage: start with an empty log.
    }
    setLoaded(true);
  }, []);

  // Persist on change, but not before the initial load (would wipe the log).
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ day: todayKey(), entries }));
    } catch {
      // Storage full or blocked: the log still works for this session.
    }
  }, [entries, loaded]);

  const addEntry = useCallback((entry: NewEntry, servings: number) => {
    setEntries((prev) =>
      prev.some((e) => sameDish(e, entry.foodId, entry.meal))
        ? prev.map((e) =>
            sameDish(e, entry.foodId, entry.meal)
              ? { ...e, servings: e.servings + servings }
              : e
          )
        : [...prev, { ...entry, servings }]
    );
  }, []);

  const changeServings = useCallback((foodId: string, meal: Meal, delta: number) => {
    setEntries((prev) =>
      prev
        .map((e) => (sameDish(e, foodId, meal) ? { ...e, servings: e.servings + delta } : e))
        .filter((e) => e.servings >= 1)
    );
  }, []);

  const removeEntry = useCallback((foodId: string, meal: Meal) => {
    setEntries((prev) => prev.filter((e) => !sameDish(e, foodId, meal)));
  }, []);

  const clearDay = useCallback(() => setEntries([]), []);
  const openTracker = useCallback(() => setIsOpen(true), []);
  const closeTracker = useCallback(() => setIsOpen(false), []);

  const totals = useMemo(() => {
    const sum = { ...EMPTY_TOTALS };
    for (const e of entries) {
      const scaled = scaleNutrition(e.nutrition, e.servings);
      for (const key of Object.keys(sum) as (keyof NutritionFacts)[]) {
        sum[key] += scaled[key];
      }
    }
    return sum;
  }, [entries]);

  // Close with Escape while open.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  const value = useMemo(
    () => ({
      entries,
      addEntry,
      changeServings,
      removeEntry,
      clearDay,
      totals,
      isOpen,
      openTracker,
      closeTracker,
    }),
    [entries, addEntry, changeServings, removeEntry, clearDay, totals, isOpen, openTracker, closeTracker]
  );

  return (
    <CalorieTrackerContext.Provider value={value}>
      {children}

      {/* z-[60] so it stacks above the food info overlay (z-50) when opened from it. */}
      {isOpen && (
        <div
          onClick={closeTracker}
          className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/60 p-10"
        >
          {/* stopPropagation so clicks inside the tracker don't close it */}
          <div onClick={(e) => e.stopPropagation()}>
            <CalorieTracker onClose={closeTracker} />
          </div>
        </div>
      )}
    </CalorieTrackerContext.Provider>
  );
}

export function useCalorieTracker() {
  const ctx = useContext(CalorieTrackerContext);
  if (!ctx) throw new Error("useCalorieTracker must be used inside <CalorieTrackerProvider>");
  return ctx;
}
