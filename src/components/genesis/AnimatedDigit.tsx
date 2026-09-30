import { useEffect, useRef, useState } from "react";

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * AnimatedDigit — a single 0-9 character with a 220ms slide/fade on change.
 * Old digit slides up 40% and fades out; new digit slides in from 40% below.
 * Clipped with overflow hidden. Renders the final digit instantly when
 * `instant` (tab-resume) or reduced motion is active.
 */
export function AnimatedDigit({
  digit,
  active,
  instant,
}: {
  digit: string;
  active: boolean;
  instant: boolean;
}) {
  const [prev, setPrev] = useState<string | null>(null);
  const [animating, setAnimating] = useState(false);
  const currentRef = useRef(digit);
  const timerRef = useRef(0);

  useEffect(() => {
    if (currentRef.current === digit) return;
    const old = currentRef.current;
    currentRef.current = digit;
    if (!active || instant || prefersReducedMotion()) {
      setPrev(null);
      setAnimating(false);
      return;
    }
    setPrev(old);
    setAnimating(true);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setPrev(null);
      setAnimating(false);
    }, 230);
    return () => window.clearTimeout(timerRef.current);
  }, [digit, active, instant]);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  return (
    <span className="gen-digit" aria-hidden="true">
      {animating && prev !== null ? (
        <span className="gen-digit-old">{prev}</span>
      ) : null}
      <span
        className={animating && prev !== null ? "gen-digit-new" : "gen-digit-static"}
      >
        {digit}
      </span>
    </span>
  );
}
