import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { NavLink } from "react-router-dom";
import { BromoteMark } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { X_URL } from "../config/social";

const LINKS = [
  { to: "/about", label: "About" },
  { to: "/how-it-works", label: "How it works" },
  { to: "/rules", label: "Rules" },
  { to: "/terms", label: "Terms" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = prev;
    };
  }, [open ]);

  return (
    <header className="relative z-20 w-full">
      <nav
        aria-label="Primary"
        className="mx-auto flex w-full max-w-[1240px] items-center px-6 pt-4 sm:px-10 sm:pt-5"
      >
        <div className="flex flex-1 justify-start">
          <NavLink to="/" aria-label="Bromote home" className="flex items-center">
            <BromoteMark className="h-7 w-7" color="var(--ink)" />
          </NavLink>
        </div>
        <div className="hidden flex-none items-center justify-center gap-6 lg:flex">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `shrink-0 whitespace-nowrap text-[13.5px] font-medium transition-colors duration-200 hover:text-[var(--ink)] ${
                  isActive ? "text-[var(--ink)]" : "text-[var(--ink)]/70"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <a
            href={X_URL}
            target="_blank"
            rel="noreferrer"
            className="shrink-0 whitespace-nowrap text-[13.5px] font-medium text-[var(--ink)]/70 transition-colors duration-200 hover:text-[var(--ink)]"
          >
            Follow us on X
          </a>
        </div>
        <div className="flex flex-none items-center justify-end gap-2 sm:flex-1 sm:gap-3">
          <p className="hidden whitespace-nowrap text-right font-serif text-[13px] italic text-[var(--ink)]/80 lg:block">
            Built by founders, for founders.
          </p>
          <ThemeToggle />
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[var(--ink)] lg:hidden"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      <p className="mt-3 hidden px-6 text-center font-serif text-[12px] italic text-[var(--ink)]/80">
        Built by founders, for founders.
      </p>

      {open && (
        <div className="fixed inset-0 z-50 flex flex-col bg-[var(--bg)] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="flex items-center justify-between px-6 pt-5">
            <NavLink to="/" aria-label="Bromote home" onClick={() => setOpen(false)}>
              <BromoteMark className="h-7 w-7" color="var(--ink)" />
            </NavLink>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <button
                type="button"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-[var(--ink)]"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
                autoFocus
              >
                <X className="h-6 w-6" aria-hidden="true" />
              </button>
            </div>
          </div>

          <nav aria-label="Mobile" className="flex flex-1 flex-col justify-center px-8">
            <p className="pb-2 text-[12px] font-medium uppercase tracking-[0.24em] text-[var(--ink)]/50">
              Menu
            </p>
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className="border-b border-[var(--accent)]/25 py-5 text-[32px] font-bold tracking-[-0.02em] text-[var(--ink)]"
              >
                {link.label}
              </NavLink>
            ))}
            <a
              href={X_URL}
              target="_blank"
              rel="noreferrer"
              className="border-b border-[var(--accent)]/25 py-5 text-[32px] font-bold tracking-[-0.02em] text-[var(--ink)]"
            >
              Follow us on X
            </a>
          </nav>

          <p className="px-8 pb-10 text-center font-serif text-[14px] italic text-[var(--ink)]/70">
            Built by founders, for founders.
          </p>
        </div>
      )}
    </header>
  );
}
