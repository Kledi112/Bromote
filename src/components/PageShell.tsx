import type { ReactNode } from "react";
import { Navbar } from "./Navbar";

/** Shared shell for subpages: same background language, header, quiet footer. */
export function PageShell({ title, lede, children }: { title?: string; lede?: string; children: ReactNode }) {
  const hasHeader = Boolean(title ?? lede);
  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-[var(--bg)]">
      <Navbar />
      <main className="relative z-10 mx-auto w-full max-w-[760px] flex-1 px-6 pb-20 pt-14 sm:px-10">
        {title ? (
          <h1 className="text-center text-[clamp(2rem,4vw,2.9rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-[var(--ink)]">
            {title}
          </h1>
        ) : null}
        {lede ? (
          <p
            className={`mx-auto max-w-[620px] text-center text-[16px] leading-relaxed text-[var(--ink)]/70 ${
              title ? "mt-4" : ""
            }`}
          >
            {lede}
          </p>
        ) : null}
        <div className={hasHeader ? "mt-12" : ""}>{children}</div>
      </main>
      <footer className="relative z-10 mx-auto w-full max-w-[1240px] px-6 pb-8 text-center">
        <p className="font-serif text-[13px] italic text-[var(--ink)]/60">Built by founders, for founders.</p>
      </footer>
    </div>
  );
}
