import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ConnectXButton } from "./ConnectXButton";
import { XLogo } from "./Logo";
import { PlanetArc, Starfield } from "./HeroSky";

/**
 * Cinematic hero: deep-navy digital sky, twinkling star field, and a huge
 * distant teal planetary arc cradling dead-center Bromote messaging.
 * Copy and CTA behavior are unchanged; this is a visual scene only.
 * The Genesis Pool countdown lives in the section below this hero.
 */
export function Hero() {
  const [ctaHover, setCtaHover] = useState(false);
  const starsParallax = useRef<HTMLDivElement>(null);
  const planetParallax = useRef<HTMLDivElement>(null);

  // Extremely subtle scroll parallax: stars drift slightly, planet slower.
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        if (starsParallax.current)
          starsParallax.current.style.transform = `translate3d(0, ${y * 0.12}px, 0)`;
        if (planetParallax.current)
          planetParallax.current.style.transform = `translate3d(0, ${y * 0.06}px, 0)`;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      aria-label="Bromote introduction"
      className="hero-sky hero-scope relative flex min-h-[100svh] flex-col overflow-hidden"
    >
      <div ref={starsParallax} className="absolute inset-0" aria-hidden="true">
        <Starfield />
      </div>
      <div ref={planetParallax} className="absolute inset-0" aria-hidden="true">
        <PlanetArc active={ctaHover} />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-[880px] flex-1 flex-col items-center justify-center px-6 py-28 text-center sm:px-10">
        <p
          className="hero-reveal text-[12px] font-medium uppercase tracking-[0.24em] text-[#A8AABC]"
          style={{ ["--d" as string]: "0.45s" }}
        >
          Genesis Pool now open
        </p>

        <h1
          className="hero-headline hero-reveal mt-5 text-white"
          style={{ ["--d" as string]: "0.6s" }}
        >
          <span className="block sm:inline">The founder-to-founder</span>
          <br className="hidden sm:block" />{" "}
          <span className="block sm:inline">
            distribution layer on <XLogo className="inline h-[0.8em] w-[0.8em]" />.
          </span>
        </h1>

        <p
          className="hero-reveal mx-auto mt-5 max-w-[640px] text-[14px] leading-[1.7] text-[#A8AABC] sm:text-[15.5px]"
          style={{ ["--d" as string]: "0.8s" }}
        >
          Share products you genuinely like on your X. Earn credits. Use them whenever your own
          project needs distribution, for a new launch, an existing product, an update, or an
          important announcement.
        </p>

        <div
          className="hero-reveal hero-cta-zone mt-8 flex w-full justify-center"
          style={{ ["--d" as string]: "1s" }}
          onMouseEnter={() => setCtaHover(true)}
          onMouseLeave={() => setCtaHover(false)}
          onFocusCapture={() => setCtaHover(true)}
          onBlurCapture={() => setCtaHover(false)}
        >
          <ConnectXButton />
        </div>

        <p
          className="hero-reveal mt-4 text-[9.6px] leading-relaxed text-[#A8AABC]/70 sm:whitespace-nowrap"
          style={{ ["--d" as string]: "1.1s" }}
        >
          By continuing, you agree to the{" "}
          <Link to="/terms" className="underline underline-offset-4 hover:text-white">
            Terms of Service
          </Link>{" "}
          and acknowledge the{" "}
          <Link to="/privacy" className="underline underline-offset-4 hover:text-white">
            Privacy Policy
          </Link>
          .
        </p>
      </div>

      <div className="hero-scrollcue" aria-hidden="true">
        <span className="hero-scrollcue-dot" />
      </div>
      <div className="hero-bottomfade" aria-hidden="true" />
    </section>
  );
}
