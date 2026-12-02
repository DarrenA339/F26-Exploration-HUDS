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
          src="/images/houses/annenberg.jpg"
          alt="Harvard"
          width={72}
          height={72}
          className="h-[72px] w-[72px] rounded-full bg-white object-contain p-1"
          priority
        />
      </Link>

      {/* RIGHT: Navigation controls */}
      <div className="flex flex-wrap items-center justify-end gap-3">
        <Link
          href="/login"
          className="rounded-xl border border-white/40 bg-white/10 px-4 py-3 font-bold text-white hover:bg-white/20"
        >
          Login
        </Link>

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
