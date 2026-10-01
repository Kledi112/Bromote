import { Starfield } from "./HeroSky";
import { useInViewOnce } from "../hooks/useInViewOnce";

/**
 * PRODUCT DEMO LOOP — final landing section.
 * Closes the visual journey: the exact Hero sky (.hero-sky) returns,
 * rotated 180deg so it feels like the opening environment has wrapped
 * around. No planet, no moon, no glow — only deep navy atmosphere +
 * the same deterministic star field, plus a single cinematic 16:9
 * video placeholder as the centerpiece.
 */
export function ProductDemo() {
  const { ref, inView } = useInViewOnce<HTMLElement>(0.25);

  return (
    <section
      ref={ref}
      aria-label="Product demo"
      className="hero-scope relative overflow-hidden bg-[#22396F]"
    >
      {/* Continuous Hero environment behind the entire section, so there
          is no seam between the handoff and the sky. */}
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="demo-sky-flip absolute inset-0">
          <div className="hero-sky absolute inset-0" />
          <Starfield />
        </div>
      </div>

      {/* Cinematic handoff: white melts into the sky via transparent fade,
          never a solid color stop that can cut off. */}
      <div className="demo-veil relative" aria-hidden="true" />

      <div className="relative">

        <div
          className={`demo-fade relative z-10 mx-auto flex w-full max-w-[1120px] flex-col items-center px-6 pb-24 pt-14 text-center sm:px-10 sm:pb-32 sm:pt-20 ${
            inView ? "is-in" : ""
          }`}
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#00C6C1] sm:text-[12px]">
            Product demo
          </p>
          <h2 className="mt-3 text-balance text-[clamp(1.65rem,4.2vw,2.4rem)] font-extrabold leading-[1.1] tracking-[-0.02em] text-white">
            Bromote, end to end.
          </h2>
          <p className="mt-4 max-w-[520px] text-[15px] leading-[1.7] text-[#A8AABC] sm:text-[16px]">
            Full product walkthrough coming soon (earlier than you expect ;).
          </p>

          {/* Single visual centerpiece: future demo video placeholder. */}
          <div className="mx-auto mt-10 w-full max-w-[960px] sm:mt-12">
            <div
              role="img"
              aria-label="Bromote product demo video coming soon"
              className="demo-video relative aspect-video w-full overflow-hidden rounded-[20px] border border-white/[0.12] bg-white/[0.04] shadow-[0_24px_80px_rgba(0,0,0,0.45)] backdrop-blur-md sm:rounded-[24px]"
            >
              {/* Faint top light for glass depth, no glow objects. */}
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/[0.07] to-transparent"
                aria-hidden="true"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-5">
                <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] sm:h-20 sm:w-20">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M8 5.5v13l11-6.5-11-6.5Z"
                      fill="#FFFFFF"
                      fillOpacity="0.9"
                    />
                  </svg>
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#A8AABC]">
                  Bromote in action
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
