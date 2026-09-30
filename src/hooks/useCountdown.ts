import { useEffect, useMemo, useRef, useState } from "react";

/**
 * Early-phase deadline: 11:59 PM on October 3 (visitor's local time).
 * Month is 0-indexed, so 9 = October.
 * Same real data/source the panel has always used.
 */
const DEADLINE_MONTH = 9;
const DEADLINE_DAY = 3;

function getDeadlineThisYear(now: Date): number {
  return new Date(
    now.getFullYear(),
    DEADLINE_MONTH,
    DEADLINE_DAY,
    23,
    59,
    0,
    0
  ).getTime();
}

export type CountdownLeft = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
  done: boolean;
};

function computeLeft(target: number): CountdownLeft {
  const diff = Math.max(0, target - Date.now());
  const totalSeconds = Math.floor(diff / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    totalMs: diff,
    done: diff <= 0,
  };
}

/**
 * useCountdown — drift-free countdown bound to the real deadline timestamp.
 * - Computes remaining from Date.now() vs target every tick (never a
 *   decrementing counter).
 * - Each tick is scheduled aligned to the next whole second.
 * - When the tab is hidden, the timer pauses; on return it recomputes
 *   instantly and reports `instant=true` for one render so digits swap
 *   without a catch-up slide.
 */
export function useCountdown(): CountdownLeft & { instant: boolean } {
  const target = useMemo(() => getDeadlineThisYear(new Date()), []);
  const [left, setLeft] = useState<CountdownLeft>(() => computeLeft(target));
  const [instant, setInstant] = useState(false);
  const timerRef = useRef(0);

  useEffect(() => {
    let alive = true;

    const tick = (fromResume = false) => {
      if (!alive) return;
      setLeft(computeLeft(target));
      if (fromResume) {
        setInstant(true);
        // Clear the instant flag after this paint so animation resumes.
        window.setTimeout(() => {
          if (alive) setInstant(false);
        }, 60);
      }
      const remaining = target - Date.now();
      if (remaining <= 0) return; // hold at 00, no looping
      // Align the next tick to the next whole second (drift-free).
      const delay = Math.max(50, 1000 - (Date.now() % 1000));
      timerRef.current = window.setTimeout(() => tick(false), delay);
    };

    const onVisibility = () => {
      if (document.hidden) {
        window.clearTimeout(timerRef.current);
      } else {
        window.clearTimeout(timerRef.current);
        tick(true); // recompute instantly, no catch-up animation
      }
    };

    tick(false);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      alive = false;
      window.clearTimeout(timerRef.current);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [target]);

  return { ...left, instant };
}
