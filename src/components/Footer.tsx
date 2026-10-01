import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Loader2 } from "lucide-react";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { BromoteMark, XLogo } from "./Logo";
import { X_DISPLAY, X_URL } from "../config/social";
import { useInViewOnce } from "../hooks/useInViewOnce";

/**
 * FINAL FOOTER — the deliberate, premium ending to the landing experience.
 * The Hero sky returns (same .hero-sky environment, no planet, no glow
 * objects): deep navy, restrained cyan breath, sparse elegant stars.
 * Hierarchy: statement → supporting line → final CTA → brand + minimal
 * nav → quiet bottom bar. Calm by design.
 */

/** Sparse, elegant stars. Center stays clean so typography is the focus. */
const FOOTER_STARS = [
  { left: 6, top: 12, size: 1.5, o0: 0.28, o1: 0.5, anim: "a", dur: 7.5, delay: -2 },
  { left: 12, top: 38, size: 1, o0: 0.18, o1: 0.34, anim: "b", dur: 8.5, delay: -4 },
  { left: 17, top: 66, size: 1.5, o0: 0.22, o1: 0.4, anim: "a", dur: 9, delay: -1 },
  { left: 9, top: 82, size: 1, o0: 0.14, o1: 0.28, anim: null, dur: 0, delay: 0 },
  { left: 24, top: 22, size: 1, o0: 0.16, o1: 0.3, anim: "b", dur: 7, delay: -5 },
  { left: 30, top: 80, size: 1, o0: 0.12, o1: 0.26, anim: null, dur: 0, delay: 0 },
  { left: 38, top: 10, size: 1, o0: 0.2, o1: 0.36, anim: "a", dur: 8, delay: -3 },
  { left: 45, top: 74, size: 1, o0: 0.1, o1: 0.22, anim: null, dur: 0, delay: 0 },
  { left: 55, top: 8, size: 1.5, o0: 0.24, o1: 0.42, anim: "b", dur: 9.5, delay: -6 },
  { left: 63, top: 30, size: 1, o0: 0.14, o1: 0.28, anim: null, dur: 0, delay: 0 },
  { left: 70, top: 62, size: 1.5, o0: 0.2, o1: 0.38, anim: "a", dur: 8, delay: -2.5 },
  { left: 78, top: 16, size: 1, o0: 0.22, o1: 0.4, anim: "b", dur: 7.5, delay: -1.5 },
  { left: 85, top: 44, size: 1.5, o0: 0.26, o1: 0.46, anim: "a", dur: 9, delay: -4.5 },
  { left: 91, top: 72, size: 1, o0: 0.16, o1: 0.3, anim: "b", dur: 8, delay: -3.5 },
  { left: 94, top: 26, size: 1, o0: 0.12, o1: 0.24, anim: null, dur: 0, delay: 0 },
  { left: 5, top: 55, size: 1, o0: 0.1, o1: 0.2, anim: null, dur: 0, delay: 0 },
  { left: 50, top: 88, size: 1, o0: 0.1, o1: 0.2, anim: null, dur: 0, delay: 0 },
  { left: 68, top: 86, size: 1, o0: 0.12, o1: 0.24, anim: "b", dur: 9, delay: -5.5 },
] as const;

/**
 * Final CTA. Same signup/onboarding flow as every other CTA on the page
 * (X OAuth via the server when signed out, straight into onboarding when
 * already connected). Only the label is the closing one.
 * Glass styling comes from the shared .hero-cta-zone .btn-primary rules.
 */
function FooterCTA() {
  const { loading, data } = useAuth();
  const nav = useNavigate();
  const [status, setStatus] = useState<"idle" | "connecting">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    if (status !== "idle") return;
    if (data?.authenticated && data.user) {
      if (data.user.redeemed) nav("/onboarding/success");
      else nav("/onboarding/account");
      return;
    }
    setStatus("connecting");
    setError(null);
    try {
      const { url } = await api.startOAuth();
      window.location.href = url;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start X sign-in.");
      setStatus("idle");
    }
  }

  return (
    <div className="flex w-full flex-col items-center gap-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={status !== "idle" || loading}
        className="btn-primary inline-flex h-12 min-h-[48px] items-center justify-center gap-2.5 rounded-xl px-8 text-[15px] font-semibold text-white sm:h-[52px] sm:px-10"
      >
        {status === "connecting" ? (
          <span className="inline-flex items-center gap-2.5">
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            <span>Connecting…</span>
          </span>
        ) : (
          <>
            <span>Join the Genesis Pool</span>
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </>
        )}
      </button>
      {error && (
        <span role="alert" className="text-center text-[12.5px] text-[#A8AABC]">
          {error}
        </span>
      )}
    </div>
  );
}

export function Footer() {
  const { ref, inView } = useInViewOnce<HTMLElement>(0.18);
  const navigate = useNavigate();

  function goToNetwork() {
    const el = document.querySelector('section[aria-label="Global Network"]');
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    // Not on the landing page (defensive): go home, then settle on the section.
    navigate("/");
    window.setTimeout(() => {
      document
        .querySelector('section[aria-label="Global Network"]')
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 350);
  }

  return (
    <footer
      ref={ref}
      aria-label="Footer"
      className="hero-scope relative overflow-hidden bg-[#22396F]"
    >
      {/* The sky returns: exact Hero environment, no planet, no glow objects. */}
      <div className="absolute inset-0" aria-hidden="true">
        <div className="hero-sky absolute inset-0" />
        {/* Extremely restrained cyan atmospheric breath. */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(58% 30% at 50% 18%, rgba(0, 198, 193, 0.07), rgba(0, 198, 193, 0) 70%)",
          }}
        />
        <div className="hero-stars" aria-hidden="true">
          {FOOTER_STARS.map((s, i) => (
            <span
              key={i}
              className={
                s.anim === "a" ? "star-tw-a" : s.anim === "b" ? "star-tw-b" : "star-static"
              }
              style={{
                left: `${s.left}%`,
                top: `${s.top}%`,
                width: s.size,
                height: s.size,
                background: "#FFFFFF",
                ["--o0" as string]: s.o0,
                ["--o1" as string]: s.o1,
                ["--dur" as string]: `${s.dur}s`,
                ["--del" as string]: `${s.delay}s`,
              }}
            />
          ))}
        </div>
      </div>

      <div
        className={`footer-fade relative z-10 mx-auto flex w-full max-w-[1120px] flex-col items-center px-6 pb-8 pt-24 text-center sm:px-10 sm:pt-32 ${
          inView ? "is-in" : ""
        }`}
      >
        {/* LAYER 1 — final brand statement */}
        <h2 className="mx-auto max-w-[900px] text-balance text-[clamp(2rem,6vw,3.75rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-white">
          BE HERE BEFORE EVERYONE ELSE.
        </h2>
        <p className="mt-5 text-[15px] leading-relaxed text-[#A8AABC] sm:text-[16px]">
          The founder-to-founder distribution layer on X.
        </p>

        {/* Final CTA — same glass language + same flow as the Hero CTA. */}
        <div className="hero-cta-zone mt-9 flex w-full max-w-[340px] justify-center sm:mt-10">
          <FooterCTA />
        </div>

        {/* Generous breathing room before the supporting infrastructure. */}
        <div className="mt-24 w-full sm:mt-32">
          <div className="flex flex-col items-center gap-12 text-center md:flex-row md:items-start md:justify-between md:text-left">
            {/* Brand */}
            <div className="flex flex-col items-center md:items-start">
              <span className="flex items-center gap-2.5" aria-label="Bromote home">
                <BromoteMark className="h-7 w-7" color="#FFFFFF" />
                <span className="text-[26px] font-bold tracking-tight text-white">
                  Bromote
                </span>
              </span>
              <p className="mt-3 text-[13px] leading-relaxed text-[#A8AABC]/70">
                Founder-to-founder distribution.
              </p>
            </div>

            {/* Minimal navigation */}
            <nav
              aria-label="Footer"
              className="flex flex-col items-center gap-10 text-center sm:flex-row sm:items-start sm:gap-16 sm:text-left"
            >
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/50">
                  Explore
                </p>
                <ul className="mt-4 space-y-3 text-[13.5px] font-medium">
                  <li>
                    <Link to="/how-it-works" className="footer-nav-link">
                      How it works
                    </Link>
                  </li>
                  <li>
                    <button type="button" onClick={goToNetwork} className="footer-nav-link">
                      Global Network
                    </button>
                  </li>
                </ul>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/50">
                  Connect
                </p>
                <ul className="mt-4 space-y-3 text-[13.5px] font-medium">
                  <li>
                    <a
                      href={X_URL}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Bromote on X (${X_DISPLAY})`}
                      className="footer-nav-link footer-x inline-flex items-center gap-2"
                    >
                      <XLogo className="h-4 w-4" />
                      <span>X / Twitter</span>
                    </a>
                  </li>
                </ul>
              </div>
            </nav>
          </div>
        </div>

        {/* Bottom bar — quiet, almost disappearing. */}
        <div className="mt-16 w-full border-t border-white/10 pt-6">
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-[12px] leading-relaxed text-[#A8AABC]/60">
              © 2026 Bromote. All rights reserved.
            </p>
            <nav aria-label="Legal" className="flex items-center gap-5 text-[12px] font-medium">
              <Link to="/privacy" className="footer-nav-link">
                Privacy
              </Link>
              <Link to="/terms" className="footer-nav-link">
                Terms
              </Link>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
}
