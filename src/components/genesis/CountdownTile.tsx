import { useEffect, useRef } from "react";
import { AnimatedDigit } from "./AnimatedDigit";

const pad = (n: number) => String(n).padStart(2, "0");

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * CountdownTile — one DAYS/HOURS/MINUTES/SECONDS tile.
 * Tile markup/styling is unchanged; only entrance (fade + 12px rise,
 * staggered) and per-digit slide animation are added.
 * Two-digit values animate per digit: unchanged digits stay static.
 * The seconds "pulse" (scale 1 -> 1.04 -> 1, 300ms) uses the Web
 * Animations API on the tile so digit state is never remounted.
 */
export function CountdownTile({
  amount,
  label,
  index,
  started,
  instant,
  done,
  pulse,
}: {
  amount: number;
  label: string;
  index: number;
  started: boolean;
  instant: boolean;
  done: boolean;
  pulse: boolean;
}) {
  const value = pad(amount);
  const digits = value.split("");
  const tileRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef(false);

  // Seconds tick pulse: scale 1 -> 1.04 -> 1 over 300ms, transform only.
  useEffect(() => {
    const el = tileRef.current;
    if (!el || !pulse || !started || instant || prefersReducedMotion()) return;
    if (typeof el.animate !== "function") return;
    el.animate(
      [{ transform: "scale(1)" }, { transform: "scale(1.04)", offset: 0.5 }, { transform: "scale(1)" }],
      { duration: 300, easing: "ease-out" }
    );
  }, [value, pulse, started, instant]);

  // Countdown reached 0: one 600ms pulse on the tile, no looping.
  useEffect(() => {
    const el = tileRef.current;
    if (!el || !done || doneRef.current) return;
    doneRef.current = true;
    if (prefersReducedMotion()) return;
    if (typeof el.animate !== "function") return;
    el.animate(
      [{ transform: "scale(1)" }, { transform: "scale(1.04)", offset: 0.5 }, { transform: "scale(1)" }],
      { duration: 600, easing: "ease-out" }
    );
  }, [done]);

  return (
    <div className="text-center">
      <div
        ref={tileRef}
        className={
          "gen-tile rounded-md bg-[var(--bg)]/60 py-1 text-[13px] font-bold text-[var(--ink)] tabular-nums sm:rounded-lg sm:py-1.5 sm:text-[17px]" +
          (started ? " gen-tile-in" : "")
        }
        style={{ ["--gen-i" as string]: index }}
      >
        <span className="gen-tile-digits">
          {digits.map((d, i) => (
            <AnimatedDigit key={i} digit={d} active={started} instant={instant} />
          ))}
        </span>
      </div>
      <div className="mt-1 text-[8px] font-medium uppercase tracking-[0.1em] text-[var(--ink)]/50 sm:text-[9px] sm:tracking-[0.14em]">
        {label}
      </div>
    </div>
  );
}
