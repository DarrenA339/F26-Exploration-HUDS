import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import CalTrackerButton from "@/components/calTrackerButton";
import HeaderControls, { HeaderControlsFallback } from "@/components/headerControls";

export default function Header() {
  return (
    <header className="flex items-center justify-between gap-4 bg-[#9B2335] px-6 md:px-12 py-3 font-serif">
      {/* LEFT: Harvard logo, links back to the welcome page */}
      <Link href="/" aria-label="Home" className="shrink-0">
        <Image
          src="/images/harvard-logo.png"
          alt="Harvard"
          width={74}
          height={72}
          className="h-[72px] w-auto"
          priority
        />
      </Link>

      {/* RIGHT: Navigation controls */}
      <div className="flex flex-wrap items-center justify-end gap-3">
        {/* The dropdowns read the URL (?house=...&date=...), so Next.js needs
            them inside a Suspense boundary. The fallback looks the same. */}
        <Suspense fallback={<HeaderControlsFallback />}>
          <HeaderControls />
        </Suspense>

        <CalTrackerButton compact />
      </div>
    </header>
  );
}
