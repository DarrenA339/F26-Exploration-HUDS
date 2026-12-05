"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { DIETARY_TAG_COLORS } from "@/lib/dietaryColors";
import {
  ALLERGEN_FILTERS,
  DIETARY_FILTERS,
  applyFilters,
  clearFilters,
  countActiveFilters,
  type FilterMode,
  type MenuFilters,
} from "@/lib/menuFilters";
import type { FoodItem } from "@/lib/types";

type FiltersOverlayProps = {
  /** The filters currently applied to the menu; the overlay edits a copy. */
  filters: MenuFilters;
  /** The current meal's dishes, before filtering, for the live "Show N" count. */
  foods: FoodItem[];
  onApply: (filters: MenuFilters) => void;
  /** Close without applying. */
  onClose: () => void;
};

const CRIMSON = "#9B2335";

/** Adds or removes `item` from `list`. */
function toggle<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

export default function FiltersOverlay({
  filters,
  foods,
  onApply,
  onClose,
}: FiltersOverlayProps) {
  const [draft, setDraft] = useState(filters);
  const [ingredientTerm, setIngredientTerm] = useState("");
  const titleId = useId();

  const update = (changes: Partial<MenuFilters>) => setDraft((d) => ({ ...d, ...changes }));
  const matchCount = applyFilters(foods, draft).length;
  const activeCount = countActiveFilters(draft);

  // Close with Escape.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function addIngredient() {
    const term = ingredientTerm.trim();
    if (!term) return;
    const isDuplicate = draft.ingredients.some((t) => t.toLowerCase() === term.toLowerCase());
    if (!isDuplicate) update({ ingredients: [...draft.ingredients, term] });
    setIngredientTerm("");
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 sm:p-10"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl rounded-3xl bg-white p-6 shadow-xl sm:p-10"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id={titleId} className="text-3xl font-bold">Filters</h2>
            <p className="mt-2 text-gray-500">
              Narrow the menu by allergens, dietary labels, and ingredients.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-600 cursor-pointer hover:bg-gray-200"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {/* Allergens */}
          <Panel
            title="Allergens"
            subtitle={
              draft.allergenMode === "exclude"
                ? "Hide dishes that contain…"
                : "Show only dishes that contain…"
            }
          >
            <ModeToggle
              label="Allergen filter mode"
              includeLabel="Contains"
              excludeLabel="Does not contain"
              value={draft.allergenMode}
              onChange={(allergenMode) => update({ allergenMode })}
            />
            {/* Column-first, like the Figma: Milk…Peanuts, then Wheat…Alcohol */}
            <div className="mt-5 grid grid-flow-col grid-cols-2 grid-rows-6 gap-x-4 gap-y-3">
              {ALLERGEN_FILTERS.map(({ key, label }) => (
                <label key={key} className="flex items-center gap-3 cursor-pointer">
                  <Checkbox
                    checked={draft.allergens.includes(key)}
                    onChange={() => update({ allergens: toggle(draft.allergens, key) })}
                  />
                  {label}
                </label>
              ))}
            </div>
          </Panel>

          {/* Dietary labels */}
          <Panel
            title="Dietary labels"
            subtitle={
              draft.dietaryMode === "include"
                ? "Show only dishes marked…"
                : "Hide dishes marked…"
            }
          >
            <ModeToggle
              label="Dietary label filter mode"
              includeLabel="Include"
              excludeLabel="Exclude"
              value={draft.dietaryMode}
              onChange={(dietaryMode) => update({ dietaryMode })}
            />
            <div className="mt-5 flex flex-col gap-3">
              {DIETARY_FILTERS.map((label) => (
                <label
                  key={label}
                  className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 py-3 cursor-pointer hover:bg-gray-50"
                >
                  <Checkbox
                    checked={draft.dietaryLabels.includes(label)}
                    onChange={() => update({ dietaryLabels: toggle(draft.dietaryLabels, label) })}
                  />
                  <span
                    className="rounded-full px-3 py-0.5 text-sm font-bold"
                    style={DIETARY_TAG_COLORS[label]}
                  >
                    {label}
                  </span>
                </label>
              ))}
            </div>
          </Panel>

          {/* Ingredients */}
          <Panel title="Ingredients" subtitle="Match specific ingredients">
            <ModeToggle
              label="Ingredient filter mode"
              includeLabel="Contains"
              excludeLabel="Does not contain"
              value={draft.ingredientMode}
              onChange={(ingredientMode) => update({ ingredientMode })}
            />
            <div className="mt-5 flex items-center gap-2 rounded-xl border border-gray-300 px-4 py-3 focus-within:border-[#9B2335]">
              <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-gray-400" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
                <circle cx="11" cy="11" r="6" />
                <path d="M20 20l-4.5-4.5" />
              </svg>
              <input
                type="text"
                value={ingredientTerm}
                onChange={(e) => setIngredientTerm(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addIngredient();
                  }
                }}
                placeholder="Search ingredients…"
                aria-label="Ingredient to match"
                className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-gray-400"
              />
            </div>

            {draft.ingredients.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2">
                {draft.ingredients.map((term) => (
                  <li
                    key={term}
                    className="flex items-center gap-1 rounded-full bg-[#F9E5E7] py-1 pl-3 pr-1 text-sm font-bold text-[#9B2335]"
                  >
                    {term}
                    <button
                      type="button"
                      onClick={() => update({ ingredients: draft.ingredients.filter((t) => t !== term) })}
                      aria-label={`Remove ${term}`}
                      className="flex h-6 w-6 items-center justify-center rounded-full cursor-pointer hover:bg-white/70"
                    >
                      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" aria-hidden>
                        <path d="M6 6l12 12M18 6L6 18" />
                      </svg>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <button
              type="button"
              onClick={addIngredient}
              disabled={!ingredientTerm.trim()}
              className="mt-6 font-bold text-[#9B2335] cursor-pointer disabled:cursor-default disabled:opacity-50"
            >
              + Add ingredient
            </button>
          </Panel>
        </div>

        {/* Footer */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-gray-200 pt-6">
          <p className="flex items-center gap-2 text-gray-600">
            <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#9B2335] px-2 text-sm font-bold text-white">
              {activeCount}
            </span>
            {activeCount === 1 ? "filter" : "filters"} applied
          </p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setDraft(clearFilters(draft))}
              className="font-bold text-[#9B2335] cursor-pointer"
            >
              Clear all
            </button>
            <button
              type="button"
              onClick={() => onApply(draft)}
              className="rounded-full bg-[#9B2335] px-8 py-4 text-lg font-bold text-white cursor-pointer hover:bg-[#821D2C]"
            >
              Show {matchCount} {matchCount === 1 ? "dish" : "dishes"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Panel({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-gray-200 p-6">
      <h3 className="text-xl font-bold">{title}</h3>
      <p className="mb-4 text-sm text-gray-500">{subtitle}</p>
      {children}
    </section>
  );
}

type ModeToggleProps = {
  label: string;
  includeLabel: string;
  excludeLabel: string;
  value: FilterMode;
  onChange: (mode: FilterMode) => void;
};

/** Two-option segmented control (Contains / Does not contain, Include / Exclude). */
function ModeToggle({ label, includeLabel, excludeLabel, value, onChange }: ModeToggleProps) {
  const options: { mode: FilterMode; text: string }[] = [
    { mode: "include", text: includeLabel },
    { mode: "exclude", text: excludeLabel },
  ];
  return (
    <div role="group" aria-label={label} className="flex rounded-2xl bg-gray-100 p-1">
      {options.map(({ mode, text }) => (
        <button
          key={mode}
          type="button"
          onClick={() => onChange(mode)}
          aria-pressed={value === mode}
          className={`flex-1 rounded-xl px-2 py-2 whitespace-nowrap cursor-pointer transition ${
            value === mode ? "bg-white font-bold text-[#9B2335] shadow-sm" : "text-gray-600 hover:text-gray-900"
          }`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

function Checkbox({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <input
      type="checkbox"
      checked={checked}
      onChange={onChange}
      className="h-5 w-5 shrink-0 rounded cursor-pointer"
      style={{ accentColor: CRIMSON }}
    />
  );
}
