"use client";

import Image from "next/image";
import type { HouseInfo, InfoRow } from "@/data/houses";
import Link from "next/link";

type HouseDropdownProps = {
  house: HouseInfo;
  isOpen: boolean; // the parent tells if it's open
  onToggle: () => void; // i tell parent when i'm clicked
};

export default function HouseDropdown({
  house,
  isOpen,
  onToggle
}: HouseDropdownProps) {
  // Annenberg, Fly-By and Hillel aren't houses, so they don't get "House" in the title.
  const title = ["Annenberg", "Fly-By", "Hillel"].includes(house.name)
    ? house.name
    : `${house.name} House`;
  // Fly-By has two locations, each labeled by building name.
  const locationHeading = house.location.length > 1 &&
    !house.location.some((row) => row.label === "Location")
    ? "Locations"
    : "Location";

  return (
    // `contents` lets the crest and the info panel act as separate grid items,
    // so the panel can stretch across the full row on the welcome page.
    <div className="contents">
    <div className="flex flex-col items-center gap-2">
      {/* TOP: House crest */}
      <Link href={{ pathname: "/main-menu", query: { house: house.name } }}>        {/* Clicking the crest goes to the menu */}
        <Image
          src={house.imageSrc}
          alt={`${house.name} crest`}
          width={150}
          height={150}
          className="h-40 w-auto object-contain"
        />
      </Link>

      {/* BOTTOM: House name and dropdown arrow */}
      <button
        onClick={onToggle}
        className="flex items-center gap-2 cursor-pointer"
      >
        <p className="text-2xl underline">{house.name}</p>
        <span className="text-xl">{isOpen ? "▲" : "▼"}</span>
      </button>
    </div>
      {isOpen && (
        <div className="col-span-full bg-gray-200 rounded-md p-4 text-center">
          <Link href={{ pathname: "/main-menu", query: { house: house.name } }}>            <h3 className="font-bold underline text-lg">{title} Menu Offerings</h3>
          </Link>
          <Section heading="Hours of Operation" rows={house.hours} />
          <Section heading={locationHeading} rows={house.location} />
          <Section heading="Interhouse Restrictions" rows={house.restrictions} bullets />
          <Section heading="Location Highlights" rows={house.highlights} bullets />
          <Section heading="Good to Know" rows={house.goodToKnow} bullets />
          {(house.email || house.phone) && (
            <>
              <h4 className="font-bold text-lg mt-4">Contact Us:</h4>
              {house.email && <p><span className="font-bold">Email:</span> {house.email}</p>}
              {house.phone && <p><span className="font-bold">Call:</span> {house.phone}</p>}
            </>
          )}
        </div>
      )}

    </div>
  );
}

type SectionProps = {
  heading: string;
  rows?: InfoRow[];
  bullets?: boolean; // show "•" before rows that have no label
};

/** One titled block of the info panel. Renders nothing if there are no rows. */
function Section({ heading, rows, bullets = false }: SectionProps) {
  if (!rows || rows.length === 0) return null;
  return (
    <>
      <h4 className="font-bold text-lg mt-4">{heading}:</h4>
      {rows.map((row) => (
        <p key={row.label ?? row.text}>
          {row.label ? (
            <>
              <span className="font-bold">{row.label}:</span> {row.text}
            </>
          ) : (
            <>{bullets && "• "}{row.text}</>
          )}
        </p>
      ))}
    </>
  );
}
