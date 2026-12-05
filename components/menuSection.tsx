import type { ReactNode } from "react";

type MenuSectionProps = {
  /** Section heading, e.g. "Entrees". Rendered in caps per the Figma. */
  title: string;
  /** The <FoodCard />s in this section. */
  children: ReactNode;
};

/** One category heading plus its grid of food cards. */
export default function MenuSection({ title, children }: MenuSectionProps) {
  const headingId = `menu-section-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  return (
    <section aria-labelledby={headingId} className="mb-12">
      <h2
        id={headingId}
        className="mb-6 font-serif text-2xl font-bold uppercase tracking-wide text-gray-800"
      >
        {title}
      </h2>
      <div className="grid grid-cols-1 justify-items-center gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {children}
      </div>
    </section>
  );
}
