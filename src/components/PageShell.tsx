import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Navbar } from "./Navbar";
import { XLogo } from "./Logo";
import { X_DISPLAY, X_URL } from "../config/social";

const LEGAL_LINKS = [
  { to: "/terms", label: "Terms" },
  { to: "/privacy", label: "Privacy" },
  { to: "/rules", label: "Rules" },
  { to: "/credits", label: "Credits" },
  { to: "/contact", label: "Contact" },
  { to: "/delete-account", label: "Delete Account" },
];

/** Shared shell for subpages: same background language, header, quiet footer. */
export function PageShell({ title, lede, children }: { title?: string; lede?: string; children: ReactNode }) {
  const hasHeader = Boolean(title ?? lede);
  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-[var(--bg)]">
      <Navbar />
      <div aria-hidden="true" className="h-[72px] shrink-0 sm:h-20" />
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
        <nav
          aria-label="Legal"
          className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px] font-medium text-[var(--ink)]/60"
        >
          {LEGAL_LINKS.map((link) => (
            <Link key={link.to} to={link.to} className="transition-colors hover:text-[var(--ink)]">
              {link.label}
            </Link>
          ))}
        </nav>
        <p className="mt-4 flex flex-wrap items-center justify-center gap-1.5 text-[13.5px] text-[var(--ink)]/70">
          <XLogo className="h-[15px] w-[15px] text-[var(--ink)]" />
          <span>
            Follow us on X —{" "}
            <a
              href={X_URL}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[var(--ink)] underline underline-offset-4 hover:opacity-80"
            >
              {X_DISPLAY}
            </a>
          </span>
        </p>
        <p className="mt-2 font-serif text-[13px] italic text-[var(--ink)]/60">Built by founders, for founders.</p>
      </footer>
    </div>
  );
}
