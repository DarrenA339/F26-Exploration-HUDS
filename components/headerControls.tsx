"use client";

import { use, useState, type ReactNode } from "react";
import { browser } from "react-dom";
import { useRouter, useSearchParams } from "next/navigation";
import { houses } from "@/data/houses";

/** "2026-12-01" for the given date, in the viewer's local time zone. */
function toDateKey(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Today plus the next 6 days, labeled like "Today · Sun, Nov 8". */
function upcomingDays() {
  const fmt = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" });
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const label = fmt.format(d);
    return {
      key: toDateKey(d),
      label: i === 0 ? `Today · ${label}` : i === 1 ? `Tomorrow · ${label}` : label,
    };
  });
}

/**
 * Dining hall + date dropdowns. The selection lives in the URL
 * (/main-menu?house=Adams&date=2026-12-01), so it survives a refresh and the
 * menu page can read it with useSearchParams().
 */
export default function HeaderControls() {
  // "Today" depends on the viewer's clock, so skip it during prerendering;
  // the Suspense fallback in header.tsx shows until this runs in the browser.
  use(browser("Today's date comes from the viewer's clock."));

  const router = useRouter();
  const searchParams = useSearchParams();
  const days = upcomingDays();

  const selectedHouse = searchParams.get("house");
  const selectedDate = searchParams.get("date") ?? days[0].key;
  const dateLabel = days.find((d) => d.key === selectedDate)?.label ?? selectedDate;

  // Both dropdowns take you to the menu page, keeping the other selection.
  function goToMenu(changes: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(changes)) params.set(k, v);
    router.push(`/main-menu?${params.toString()}`);
  }

  return (
    <>
      <Dropdown
        icon={<PinIcon />}
        label={selectedHouse ?? "Choose Dining Hall"}
        options={houses.map((h) => ({ key: h.name, label: h.name }))}
        selectedKey={selectedHouse}
        onSelect={(house) => goToMenu({ house })}
      />
      <Dropdown
        icon={<CalendarIcon />}
        label={dateLabel}
        options={days}
        selectedKey={selectedDate}
        onSelect={(date) => goToMenu({ date })}
      />
    </>
  );
}

/** Same look as the real controls, shown while they load. */
export function HeaderControlsFallback() {
  return (
    <>
      <div className={buttonClass}><PinIcon /> Choose Dining Hall <Chevron /></div>
      <div className={buttonClass}><CalendarIcon /> Today <Chevron /></div>
    </>
  );
}

const buttonClass =
  "flex items-center gap-3 rounded-xl border border-white/40 bg-white/10 px-4 py-3 font-bold text-white hover:bg-white/20 cursor-pointer";

type DropdownProps = {
  icon: ReactNode;
  label: string;
  options: { key: string; label: string }[];
  selectedKey: string | null;
  onSelect: (key: string) => void;
};

function Dropdown({ icon, label, options, selectedKey, onSelect }: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className={`${buttonClass} min-w-56 justify-between`}
      >
        <span className="flex items-center gap-3">{icon}{label}</span>
        <Chevron />
      </button>

      {isOpen && (
        <>
          {/* Invisible full-screen layer: clicking anywhere else closes the menu */}
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <ul className="absolute right-0 z-50 mt-2 max-h-80 w-full min-w-56 overflow-y-auto rounded-xl bg-white py-2 shadow-lg">
            {options.map((opt) => (
              <li key={opt.key}>
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    onSelect(opt.key);
                  }}
                  className={`w-full px-4 py-2 text-left hover:bg-gray-100 cursor-pointer ${
                    opt.key === selectedKey ? "font-bold text-[#9B2335]" : "text-gray-900"
                  }`}
                >
                  {opt.label}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </svg>
  );
}

function Chevron() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}
