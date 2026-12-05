"use client";

import { useState } from "react";
import HouseDropdown from "@/components/houseDropdown";
import { houses } from "@/data/houses";

export default function HouseGrid() {
  // The name of the open house, or null when none are open.
  const [openHouse, setOpenHouse] = useState<string | null>(null);

  return (
    <div className="grid grid-cols-3 grid-flow-row-dense gap-x-8 gap-y-12 mt-12">
      {houses.map((house) => (
        <HouseDropdown
          key={house.name}
          house={house}
          isOpen={openHouse === house.name}
          onToggle={() => setOpenHouse(openHouse === house.name ? null : house.name)}
        />
      ))}
    </div>
  );
}