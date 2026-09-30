import { useCountUp } from "../../hooks/useCountUp";
import { useEffect, useRef, useState } from "react";

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function easeOut(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

/**
 * CreditsBar — GPU-friendly fill using transform: scaleX() with
 * transform-origin left (never width). Leading glow edge reuses the fill's
 * own color at reduced opacity; shimmer sweep reuses the fill color too.
 * `started` begins the 0 -> pct run (1000ms ease-out, 400ms sequence delay).
 * Live pct changes animate over 600ms ease-in-out.
 */
export function CreditsBar({
  pct,
  started,
  delayMs = 400,
  total,
  remaining,
  format,
}: {
  pct: number;
  started: boolean;
  delayMs?: number;
  total: number;
  remaining: number;
  format: (n: number) => string;
}) {
  const [fill, setFill] = useState(0);
  const [animating, setAnimating] = useState(false);
  const fillRef = useRef(0);
  const rafRef = useRef(0);
  const startedRef = useRef(false);
  const targetRef = useRef(pct);
  useEffect(() => {
    targetRef.current = pct;
  }, [pct]);

  // First view: 0 -> real pct.
  useEffect(() => {
    if (!started || startedRef.current) return;
    startedRef.current = true;
    if (prefersReducedMotion()) {
      fillRef.current = targetRef.current;
      setFill(targetRef.current);
      return;
    }
    setAnimating(true);
    let startTs = -1;
    const dur = 1000;
    const tick = (ts: number) => {
      if (startTs < 0) startTs = ts;
      const elapsed = ts - startTs - delayMs;
      if (elapsed < 0) {
        rafRef.current = requestAnimationFrame(tick);
        return;
      }
      const t = Math.min(1, elapsed / dur);
      const v = easeOut(t) * targetRef.current;
      fillRef.current = v;
      setFill(v);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setAnimating(false);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafRef.current);
      setAnimating(false);
    };
  }, [started, delayMs]);

  // Live updates: displayed -> new pct over 600ms ease-in-out.
  const seenTarget = useRef(pct);
  useEffect(() => {
    if (!startedRef.current) return;
    if (pct === seenTarget.current) return;
    seenTarget.current = pct;
    if (prefersReducedMotion()) {
      fillRef.current = pct;
      setFill(pct);
      return;
    }
    const from = fillRef.current;
    if (from === pct) return;
    cancelAnimationFrame(rafRef.current);
    setAnimating(true);
    let startTs = -1;
    const dur = 600;
    const tick = (ts: number) => {
      if (startTs < 0) startTs = ts;
      const t = Math.min(1, (ts - startTs) / dur);
      const v = from + (pct - from) * easeInOut(t);
      fillRef.current = v;
      setFill(v);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setAnimating(false);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafRef.current);
      setAnimating(false);
    };
  }, [pct]);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const scale = Math.min(1, Math.max(0, fill / 100));

  // Remaining-number text uses the same count-up logic (150ms after bar starts).
  const remainingCount = useCountUp(remaining, started, 150);
  const remainingText = prefersReducedMotion()
    ? format(remaining)
    : remainingCount.text;

  return (
    <>
      <div
        className={"gen-bar-labelrow" + (started ? " gen-bar-labelrow-in" : "")}
      >
        <div className="mt-2 flex flex-col gap-0.5 sm:mt-3 sm:flex-row sm:items-baseline sm:justify-between">
          <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--ink)]/60 sm:text-[11px] sm:tracking-[0.2em]">
            Credits remaining
          </p>
          <p className="text-[12px] tabular-nums sm:text-[12.5px]">
            <span className="pool-remaining font-semibold text-[var(--action)]">
              {remainingText}
            </span>{" "}
            <span className="text-[var(--ink)]">/ {format(total)}</span>
          </p>
        </div>
      </div>
      <div
        className="gen-bar-track mt-1.5 h-2 overflow-hidden rounded-md bg-[var(--bg)] sm:mt-2"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={remaining}
        aria-label={`${format(remaining)} of ${format(total)} credits remaining`}
      >
        <div
          className="gen-bar-fill h-full rounded-md bg-[var(--action)]"
          style={{
            transform: `scaleX(${scale})`,
            willChange: animating ? "transform" : undefined,
          }}
        >
          <span className="gen-bar-shimmer" aria-hidden="true" />
          <span className="gen-bar-edge" aria-hidden="true" />
        </div>
      </div>
    </>
  );
}
