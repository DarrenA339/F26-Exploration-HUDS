import Header from "@/components/header";
import Preamble from "@/components/preamble";
import HouseDropdown from "@/components/houseDropdown";
import { houses } from "@/data/houses";

export default function Home() {
  return (
    <>
      <Header />
      <main className="font-serif max-w-5xl mx-auto px-4 py-10">
        <Preamble
          title="Undergraduate Dining Menu"
          overview="2026-2027 Menu for On-Campus Residents"
          paragraph="Find out what's planned for this week's menu including vegetarian and vegan options, as well as full ingredient listings and allergens. Select your personal menu and generate a nutritive analysis so that you may plan ahead. Get started by selecting your menu offering below."
        />

        {/* 3-column grid of house crests.
            grid-flow-row-dense lets an open info panel (col-span-full) drop to
            the next row while the other houses in its row stay in place. */}
        <div className="grid grid-cols-3 grid-flow-row-dense gap-x-8 gap-y-12 mt-12">
          {houses.map((house) => (
            <HouseDropdown key={house.name} house={house} />
          ))}
        </div>
      </main>
    </>
  );
}
