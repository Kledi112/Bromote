import { useEffect, useState } from "react";
import { Menu, X as CloseIcon } from "lucide-react";
import { NavLink } from "react-router-dom";
import { BromoteMark, XLogo } from "./Logo";
import { X_URL } from "../config/social";

const LINKS = [
  { to: "/about", label: "About" },
  { to: "/how-it-works", label: "How it works" },
  { to: "/rules", label: "Rules" },
  { to: "/terms", label: "Terms" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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

  // Transparent over the hero at the top; white bar with navy ink once scrolled.
  // Full literal class names so Tailwind can generate them.
  const inkText = scrolled ? "text-[#22396F]" : "text-[var(--ink)]";
  const inkMuted = scrolled ? "text-[#22396F]/70" : "text-[var(--ink)]/70";
  const inkFaint = scrolled ? "text-[#22396F]/80" : "text-[var(--ink)]/80";
  const markColor = scrolled ? "#22396F" : "var(--ink)";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 w-full transition-colors duration-300 ${
        scrolled
          ? "border-b border-[#22396F]/10 bg-white/90 shadow-[0_8px_30px_rgba(34,57,111,0.12)] backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <nav
        aria-label="Primary"
        className="mx-auto flex h-[72px] w-full max-w-[1240px] items-center px-6 sm:h-20 sm:px-10"
      >
        <div className="flex flex-1 justify-start">
          <NavLink to="/" aria-label="Bromote home" className="flex items-center">
            <BromoteMark className="h-7 w-7" color={markColor} />
          </NavLink>
        </div>
        <div className="hidden flex-none items-center justify-center gap-6 lg:flex">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `shrink-0 whitespace-nowrap text-[13.5px] font-medium transition-colors duration-200 ${
                  scrolled ? "hover:text-[#22396F]" : "hover:text-[var(--ink)]"
                } ${
                  isActive
                    ? `${inkText} underline decoration-[var(--action)] decoration-2 underline-offset-8`
                    : inkMuted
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
            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[13.5px] font-medium transition-colors duration-200 ${scrolled ? "hover:text-[#22396F]" : "hover:text-[var(--ink)]"} ${inkMuted}`}
          >
            Follow us on <XLogo className="h-[15px] w-[15px]" />
          </a>
        </div>
        <div className="flex flex-none items-center justify-end gap-2 sm:flex-1 sm:gap-3">
          <p className={`hidden whitespace-nowrap text-right font-serif text-[13px] italic lg:block ${inkFaint}`}>
            Built by founders, for founders.
          </p>
          <button
            type="button"
            className={`flex h-10 w-10 items-center justify-center rounded-lg lg:hidden ${inkText}`}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? (
              <CloseIcon className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      <p className={`mt-3 hidden px-6 text-center font-serif text-[12px] italic ${inkFaint}`}>
        Built by founders, for founders.
      </p>

      {open && (
        <div className="fixed inset-0 z-50 flex flex-col bg-[var(--bg)] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="flex items-center justify-between px-6 pt-5">
            <NavLink to="/" aria-label="Bromote home" onClick={() => setOpen(false)}>
              <BromoteMark className="h-7 w-7" color="var(--ink)" />
            </NavLink>
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-[var(--ink)]"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              autoFocus
            >
              <CloseIcon className="h-6 w-6" aria-hidden="true" />
            </button>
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
              className="inline-flex items-center gap-3 border-b border-[var(--accent)]/25 py-5 text-[32px] font-bold tracking-[-0.02em] text-[var(--ink)]"
            >
              Follow us on <XLogo className="h-7 w-7" />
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
