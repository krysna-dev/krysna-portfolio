import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#0B0F10] px-6 text-center text-[#F3F4F1]">
      <p className="font-mono text-sm uppercase tracking-[0.3em] text-[#10B981]">404 · Not found</p>
      <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-6xl">
        This page isn’t in the portfolio.
      </h1>
      <p className="mt-5 max-w-lg text-base leading-relaxed text-[#F3F4F1]/70">
        The address may be outdated or the page may have moved. Head back to the portfolio to
        explore Krishna’s work.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center border border-[#10B981] bg-[#10B981] px-6 py-3 font-semibold text-[#0B0F10] transition-colors hover:bg-[#34D399]"
      >
        Back to home
      </Link>
    </main>
  );
}
