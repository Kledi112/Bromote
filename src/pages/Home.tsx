import { Hero } from "../components/Hero";
import { Navbar } from "../components/Navbar";
import { GenesisPoolPanel } from "../components/GenesisPoolPanel";
import { HowBromoteWorks } from "../components/HowBromoteWorks";
import { ProductDemo } from "../components/ProductDemo";
import { Footer } from "../components/Footer";
import MapDemo from "../components/ui/map-demo";

/**
 * Final stragglers of the hero star field, dissolving into the atmosphere.
 * Static by design: no animation, no scroll tracking.
 */
const VEIL_STARS = [
  { left: 8, top: 4, size: 2, opacity: 0.32 },
  { left: 18, top: 9, size: 1, opacity: 0.22 },
  { left: 29, top: 3, size: 1.5, opacity: 0.28 },
  { left: 41, top: 11, size: 1, opacity: 0.16 },
  { left: 52, top: 5, size: 2, opacity: 0.3 },
  { left: 63, top: 12, size: 1, opacity: 0.14 },
  { left: 72, top: 4, size: 1.5, opacity: 0.26 },
  { left: 83, top: 8, size: 1, opacity: 0.2 },
  { left: 91, top: 13, size: 2, opacity: 0.18 },
  { left: 12, top: 14, size: 1, opacity: 0.12 },
  { left: 58, top: 16, size: 1, opacity: 0.1 },
  { left: 78, top: 17, size: 1, opacity: 0.1 },
];

/**
 * Homepage: cinematic hero as the opening viewport, an atmospheric veil
 * dissolving the sky into the product surface, then the existing sections
 * on clean white. Hero and Genesis Pool components are unchanged; only
 * this visual bridge is new.
 */
export function HomePage() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-[var(--bg)]">
      <div className="hero-scope">
        <Navbar />
      </div>
      <Hero />
      <section aria-label="Genesis Pool" className="relative z-10">
        <div className="genesis-veil" aria-hidden="true">
          <div className="veil-stars">
            {VEIL_STARS.map((s, i) => (
              <span
                key={i}
                style={{
                  left: `${s.left}%`,
                  top: `${s.top}%`,
                  width: s.size,
                  height: s.size,
                  opacity: s.opacity,
                }}
              />
            ))}
          </div>
        </div>
        <div className="genesis-white">
          <div className="mx-auto flex w-full max-w-[1240px] flex-col items-center px-6 pb-20 pt-8 sm:px-10 sm:pb-28 sm:pt-10">
            <div className="flex w-full max-w-[1120px] flex-col items-center gap-10 text-center lg:flex-row lg:items-center lg:justify-between lg:gap-12 lg:text-left">
              <div className="flex w-full max-w-[400px] shrink-0 flex-col items-center lg:items-start">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#00C6C1] sm:text-[12px]">
                  Genesis Pool
                </p>
                <h2 className="mt-3 text-balance text-[clamp(1.75rem,4.5vw,2.5rem)] font-extrabold leading-[1.12] tracking-[-0.02em] text-[#22396F] sm:mt-4 sm:leading-[1.08]">
                  Be here before
                  <br className="hidden sm:block" /> everyone else.
                </h2>
              </div>
              <div className="flex w-full justify-center lg:w-auto lg:flex-1 lg:justify-end">
                <GenesisPoolPanel />
              </div>
            </div>
          </div>
          <HowBromoteWorks />
          <MapDemo />
        </div>
      </section>
      <ProductDemo />
      <Footer />
    </div>
  );
}
