import { useEffect, useRef, useState } from "react";

/** cubic-bezier(0.16, 1, 0.3, 1) approximation for rAF-driven count-ups. */
function easeOutExpoLike(t: number): number {
  // Close match to the CSS curve over [0,1] without a full bezier solver.
  return 1 - Math.pow(1 - t, 4);
}

function isMobile(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(max-width: 767px)").matches
  );
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

const nf = new Intl.NumberFormat("en-US");

/**
 * useCountUp — animates a numeric display value with requestAnimationFrame.
 * - When `started` flips true, animates 0 -> target over `durationMs`
 *   (1200ms desktop / 1000ms mobile) plus `delayMs`.
 * - Later target changes animate from the currently displayed value to the
 *   new one over 600ms (never restarts from 0).
 * - Reduced motion: jumps straight to the final number.
 * Returns the display value (rounded) and the formatted string.
 */
export function useCountUp(
  target: number,
  started: boolean,
  delayMs = 150,
  durationMs?: number
): { value: number; text: string } {
  const [display, setDisplay] = useState(0);
  const displayRef = useRef(0);
  const rafRef = useRef(0);
  const startedRef = useRef(false);
  const targetRef = useRef(target);
  useEffect(() => {
    targetRef.current = target;
  }, [target]);

  const baseDuration =
    durationMs ?? (typeof window !== "undefined" && isMobile() ? 1000 : 1200);

  // Initial run: 0 -> target once `started`.
  useEffect(() => {
    if (!started || startedRef.current) return;
    startedRef.current = true;
    if (prefersReducedMotion()) {
      displayRef.current = targetRef.current;
      setDisplay(targetRef.current);
      return;
    }
    const dur = baseDuration;
    let startTs = -1;
    const tick = (ts: number) => {
      if (startTs < 0) startTs = ts;
      const elapsed = ts - startTs - delayMs;
      if (elapsed < 0) {
        rafRef.current = requestAnimationFrame(tick);
        return;
      }
      const t = Math.min(1, elapsed / dur);
      const eased = easeOutExpoLike(t);
      const v = Math.round(eased * targetRef.current);
      displayRef.current = v;
      setDisplay(v);
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started]);

  // Live updates: displayed -> new target over 600ms.
  const firstTarget = useRef(target);
  useEffect(() => {
    if (!startedRef.current) return;
    if (target === firstTarget.current && displayRef.current === target) return;
    firstTarget.current = target;
    if (prefersReducedMotion()) {
      displayRef.current = target;
      setDisplay(target);
      return;
    }
    const from = displayRef.current;
    if (from === target) return;
    cancelAnimationFrame(rafRef.current);
    const dur = 600;
    let startTs = -1;
    const tick = (ts: number) => {
      if (startTs < 0) startTs = ts;
      const t = Math.min(1, (ts - startTs) / dur);
      // ease-in-out for live nudges
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const v = Math.round(from + (target - from) * eased);
      displayRef.current = v;
      setDisplay(v);
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target]);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  return { value: display, text: nf.format(display) };
}
