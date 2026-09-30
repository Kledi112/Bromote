import { useEffect, useMemo, useRef } from "react";

/* Deterministic PRNG so the star field is stable across renders. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Star = {
  left: number;
  top: number;
  size: number;
  tone: string;
  glow: boolean;
  anim: "a" | "b" | null;
  o0: number;
  o1: number;
  dur: number;
  delay: number;
};

/**
 * Subtle star field. Density is biased toward the outer viewport so the
 * central typography area stays clean. Most stars are tiny static points;
 * a subset twinkles very slowly on two desynchronized keyframe tracks.
 */
export function Starfield() {
  const stars = useMemo<Star[]>(() => {
    const rand = mulberry32(20260930);
    const isMobile =
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 640px)").matches;
    const count = isMobile ? 55 : 115;
    const out: Star[] = [];
    let guard = 0;
    while (out.length < count && guard < count * 12) {
      guard += 1;
      const left = rand() * 100;
      const top = rand() * 100;
      // Keep the central message area relatively clean.
      const inCenter =
        Math.abs(left - 50) < 30 && top > 24 && top < 72;
      if (inCenter && rand() < 0.82) continue;

      const roll = rand();
      const size =
        roll < 0.68 ? 1 : roll < 0.9 ? 1.5 + rand() * 0.8 : 2.2 + rand() * 0.9;
      const bright = roll >= 0.9;
      const special = roll >= 0.982;
      const tone = rand() < 0.82 ? "#FFFFFF" : "#A8AABC";
      const base = special ? 0.7 : bright ? 0.55 + rand() * 0.15 : 0.18 + rand() * 0.3;
      const animRoll = rand();
      out.push({
        left,
        top,
        size: special ? 3 : size,
        tone,
        glow: bright || special,
        anim: animRoll < 0.34 ? "a" : animRoll < 0.62 ? "b" : null,
        o0: base,
        o1: Math.min(0.85, base + 0.25 + rand() * 0.2),
        dur: 3 + rand() * 5,
        delay: rand() * -8,
      });
    }
    return out;
  }, []);

  return (
    <div className="hero-stars" aria-hidden="true">
      {stars.map((s, i) => (
        <span
          key={i}
          className={s.anim === "a" ? "star-tw-a" : s.anim === "b" ? "star-tw-b" : "star-static"}
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            background: s.tone,
            boxShadow: s.glow ? `0 0 6px rgba(255,255,255,0.45)` : undefined,
            ["--o0" as string]: s.o0,
            ["--o1" as string]: s.o1,
            ["--dur" as string]: `${s.dur}s`,
            ["--del" as string]: `${s.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

/**
 * Enormous distant planet: only the upper limb of a
 * Enormous distant planet: only the upper limb of a far-larger-than-screen
 * ellipse is visible, cresting in the gap between the description and the
 * CTA. The shallow arch stays inside that band across the content width,
 * then dives toward the bottom corners, implying a body continuing below
 * the fold into the Genesis Pool section.
 *
 * The edge is rendered as layered atmospheric bloom, not a flat line:
 * crisp core → soft luminous scattering → wide faint falloff, plus one
 * irregular wisp layer so the intensity breathes organically along the arc.
 */
export function PlanetArc({ active }: { active: boolean }) {
  const motionRef = useRef<SVGAnimateMotionElement>(null);
  const fadeRef = useRef<SVGAnimateElement>(null);

  // On CTA hover, a faint light travels a short stretch of the arc (~700ms).
  useEffect(() => {
    if (!active) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    motionRef.current?.beginElement();
    fadeRef.current?.beginElement();
  }, [active]);

  return (
    <div className={`hero-planet${active ? " is-active" : ""}`} aria-hidden="true">
      <svg
        className="hero-planet-svg"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMax slice"
        focusable="false"
      >
        <defs>
          <filter id="bromote-bloom-inner" x="-20%" y="-80%" width="140%" height="260%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
          <filter id="bromote-bloom-mid" x="-20%" y="-120%" width="140%" height="340%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
          <filter id="bromote-bloom-wide" x="-30%" y="-200%" width="160%" height="500%">
            <feGaussianBlur stdDeviation="30" />
          </filter>
          <filter id="bromote-dot-soft" x="-120%" y="-120%" width="340%" height="340%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
          <linearGradient id="bromote-arc-fade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#00C6C1" stopOpacity="0" />
            <stop offset="0.14" stopColor="#00C6C1" stopOpacity="0.85" />
            <stop offset="0.5" stopColor="#00C6C1" stopOpacity="1" />
            <stop offset="0.86" stopColor="#00C6C1" stopOpacity="0.85" />
            <stop offset="1" stopColor="#00C6C1" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Wide atmospheric falloff: no hard boundary, melts into the sky */}
        <ellipse
          cx="720"
          cy="2600"
          rx="1400"
          ry="2000"
          fill="none"
          stroke="url(#bromote-arc-fade)"
          strokeWidth="72"
          opacity="0.09"
          filter="url(#bromote-bloom-wide)"
          className="bloom-wide"
        />
        {/* Soft scattering layer hugging the edge */}
        <ellipse
          cx="720"
          cy="2600"
          rx="1400"
          ry="2000"
          fill="none"
          stroke="url(#bromote-arc-fade)"
          strokeWidth="26"
          opacity="0.18"
          filter="url(#bromote-bloom-mid)"
          className="bloom-mid"
        />
        {/* Irregular wisp: gentle organic intensity variation along the arc */}
        <ellipse
          cx="720"
          cy="2600"
          rx="1400"
          ry="2000"
          fill="none"
          stroke="url(#bromote-arc-fade)"
          strokeWidth="14"
          opacity="0.1"
          strokeDasharray="560 340 900 520 380 700"
          filter="url(#bromote-bloom-mid)"
          className="bloom-var"
        />
        {/* Luminous layer immediately around the core */}
        <ellipse
          cx="720"
          cy="2600"
          rx="1400"
          ry="2000"
          fill="none"
          stroke="url(#bromote-arc-fade)"
          strokeWidth="8"
          opacity="0.38"
          filter="url(#bromote-bloom-inner)"
          className="bloom-inner"
        />
        {/* Single secondary orbital fragment, clearly subordinate */}
        <ellipse
          cx="720"
          cy="2900"
          rx="1500"
          ry="2100"
          fill="none"
          stroke="#00C6C1"
          strokeWidth="1"
          opacity="0.14"
          strokeDasharray="500 1500"
          strokeDashoffset="-200"
        />
        {/* Primary planetary limb: thin, crisp core */}
        <path
          id="bromote-planet-arc"
          d="M 0 885 A 1400 2000 0 0 1 1440 885"
          fill="none"
          stroke="url(#bromote-arc-fade)"
          strokeWidth="2"
          strokeLinecap="round"
          className="planet-arc"
        />
        {/* CTA-hover light travelling a short stretch near the trough */}
        <circle r="4" fill="#00C6C1" opacity="0" filter="url(#bromote-dot-soft)">
          <animateMotion
            ref={motionRef}
            dur="0.75s"
            begin="indefinite"
            fill="freeze"
            calcMode="linear"
            keyPoints="0.46;0.58"
            keyTimes="0;1"
            path="M 0 885 A 1400 2000 0 0 1 1440 885"
          />
          <animate
            ref={fadeRef}
            attributeName="opacity"
            values="0;0.9;0.9;0"
            keyTimes="0;0.25;0.7;1"
            dur="0.75s"
            begin="indefinite"
            fill="freeze"
          />
        </circle>
      </svg>
    </div>
  );
}
