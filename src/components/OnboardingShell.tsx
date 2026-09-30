import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Navbar } from "./Navbar";
import { BromoteMark } from "./Logo";

/** Onboarding shell: same dark-blue Bromote language as the landing page. */
export function OnboardingShell({
  step,
  title,
  lede,
  children,
}: {
  step: string;
  title: string;
  lede: string;
  children: ReactNode;
}) {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-[var(--bg)]">
      <Navbar />
      <div aria-hidden="true" className="h-[72px] shrink-0 sm:h-20" />
      <main className="relative z-10 mx-auto flex w-full max-w-[680px] flex-1 flex-col items-center px-6 pb-16 pt-10 sm:px-10 sm:pt-14">
        <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[var(--ink)]/60">
          {step}
        </p>
        <h1 className="mt-3 text-center text-[clamp(1.8rem,4vw,2.5rem)] font-extrabold leading-[1.1] tracking-[-0.03em] text-[var(--ink)]">
          {title}
        </h1>
        <p className="mt-3 max-w-[560px] text-center text-[14.5px] leading-relaxed text-[var(--ink)]/70">
          {lede}
        </p>
        <div className="mt-8 w-full">{children}</div>
        <p className="mt-8 flex items-center justify-center gap-2 text-[12.5px] text-[var(--ink)]/50">
          <BromoteMark className="h-4 w-4" color="var(--ink)" />
          <span>
            <Link to="/" className="underline-offset-4 hover:underline">
              Back to home
            </Link>{" "}
            · Built by founders, for founders.
          </span>
        </p>
      </main>
    </div>
  );
}

export function Card({ children }: { children: ReactNode }) {
  return (
    <section
      className="surface-card w-full rounded-2xl border border-[var(--muted)]/35 bg-[var(--surface)] p-5 sm:p-6"
    >
      {children}
    </section>
  );
}

export function ErrorNote({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-3 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-[13.5px] leading-relaxed text-[var(--ink)]">
      {message}
    </p>
  );
}
