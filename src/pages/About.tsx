import { Link } from "react-router-dom";
import { PageShell } from "../components/PageShell";
import { XLogo } from "../components/Logo";
import { X_DISPLAY, X_URL } from "../config/social";

const LOOP = [
  "Promote products you genuinely like.",
  "Earn credits.",
  "Use them later when your own project needs distribution.",
];

export function AboutPage() {
  return (
    <PageShell>
      <div className="space-y-10">
        {/* Problem */}
        <section>
          <p className="text-[12px] font-medium uppercase tracking-[0.22em] text-[var(--ink)]/50">
            The problem
          </p>
          <p className="mt-4 text-[19px] font-medium leading-relaxed tracking-[-0.01em] text-[var(--ink)]">
            Founders on X constantly build, launch, ship updates, open waitlists, and announce
            important changes, but most of them have limited distribution.
          </p>
          <p className="mt-3 text-[15.5px] leading-relaxed text-[var(--ink)]/70">
            At the same time, thousands of other founders are trying to solve the exact same
            problem. Bromote turns that fragmented founder reach into a shared distribution
            network.
          </p>
        </section>

        {/* Core loop */}
        <section className="overflow-hidden rounded-2xl border border-[var(--accent)]/20 bg-[var(--surface)]">
          <div className="border-b border-[var(--accent)]/20 px-5 py-4 sm:px-6">
            <p className="text-[12px] font-medium uppercase tracking-[0.22em] text-[var(--ink)]/50">
              The loop
            </p>
          </div>
          <ol>
            {LOOP.map((line, i) => (
              <li
                key={line}
                className={`flex items-baseline gap-4 px-5 py-4 sm:px-6 ${
                  i !== LOOP.length - 1 ? "border-b border-[var(--accent)]/15" : ""
                }`}
              >
                <span
                  aria-hidden="true"
                  className="text-[12.5px] font-semibold tabular-nums text-[var(--ink)]/40"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-[15.5px] font-semibold leading-snug text-[var(--ink)]">
                  {line}
                </span>
              </li>
            ))}
          </ol>
          <p className="border-t border-[var(--accent)]/20 bg-[var(--bg)]/40 px-5 py-4 text-[14.5px] leading-relaxed text-[var(--ink)]/70 sm:px-6">
            At your own pace. No need to flood your timeline. Bromote once a day, once a
            week, once a month, whatever fits how you use X and when you’ll need
            distribution yourself.
          </p>
        </section>

        {/* Follow */}
        <section className="rounded-2xl border border-[var(--accent)]/20 bg-[var(--surface)] px-5 py-5 text-center sm:px-6">
          <p className="text-[12px] font-medium uppercase tracking-[0.22em] text-[var(--ink)]/50">
            Follow along
          </p>
          <p className="mt-2 inline-flex flex-wrap items-center justify-center gap-1.5 text-[15.5px] font-semibold text-[var(--ink)]">
            <XLogo className="h-4 w-4" />
            Follow us on X —{" "}
            <a
              href={X_URL}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-4 hover:opacity-80"
            >
              {X_DISPLAY}
            </a>
          </p>
          <p className="mx-auto mt-1 max-w-[480px] text-[14px] leading-relaxed text-[var(--ink)]/70">
            Launch updates, Genesis Pool news, and founder distribution notes.
          </p>
        </section>

        {/* Next steps */}
        <nav
          aria-label="Related pages"
          className="grid gap-2 border-t border-[var(--accent)]/20 pt-6 sm:grid-cols-2"
        >
          <Link
            to="/how-it-works"
            className="group rounded-xl border border-[var(--accent)]/20 bg-[var(--surface)] px-4 py-3.5 text-[14.5px] text-[var(--ink)]/80 transition-colors hover:text-[var(--ink)]"
          >
            <span className="block text-[12px] uppercase tracking-[0.18em] text-[var(--ink)]/40">
              Next
            </span>
            <span className="mt-0.5 block font-semibold">
              How it works <span aria-hidden="true">→</span>
            </span>
          </Link>
          <Link
            to="/rules"
            className="group rounded-xl border border-[var(--accent)]/20 bg-[var(--surface)] px-4 py-3.5 text-[14.5px] text-[var(--ink)]/80 transition-colors hover:text-[var(--ink)]"
          >
            <span className="block text-[12px] uppercase tracking-[0.18em] text-[var(--ink)]/40">
              Keep reading
            </span>
            <span className="mt-0.5 block font-semibold">
              Rules <span aria-hidden="true">→</span>
            </span>
          </Link>
        </nav>
      </div>
    </PageShell>
  );
}
