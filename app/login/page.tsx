import Link from "next/link";
import Header from "@/components/header";

// Placeholder until the team picks a sign-in method (e.g. HarvardKey).
export default function LoginPage() {
  return (
    <>
      <Header />
      <main className="font-serif flex flex-col items-center text-center px-4 py-16 gap-4">
        <h1 className="text-3xl">Log In</h1>
        <p className="text-gray-600">Sign-in isn&apos;t set up yet. Check back soon!</p>
        <Link href="/" className="underline">Back to dining halls</Link>
      </main>
    </>
  );
}
