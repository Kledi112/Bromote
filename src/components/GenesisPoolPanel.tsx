import { useEffect, useMemo, useRef, useState } from "react";
import { GENESIS_POOL_REMAINING, GENESIS_POOL_TOTAL } from "../config/genesisPool";
import { api } from "../lib/api";
import { useInViewOnce } from "../hooks/useInViewOnce";
import { useCountUp } from "../hooks/useCountUp";
import { useCountdown } from "../hooks/useCountdown";
import { CountdownTile } from "./genesis/CountdownTile";
import { CreditsBar } from "./genesis/CreditsBar";

function format(n: number) {
  return n.toLocaleString("en-US");
}

/**
 * Genesis Pool module: pool size on the left, live countdown plus
 * credits-remaining bar on the right. Flat surfaces only.
 * Compact two-column layout is kept on mobile.
 *
 * Pool numbers come from the server (/api/genesis/status) when available
 * and fall back to the static config so the landing page never looks broken.
 *
 * Motion (transform/opacity only, CLS ~0): card rises on first view, the
 * pool total counts up, tiles stagger in then tick per-digit, and the bar
 * fills with a glow edge + shimmer. See index.css "GENESIS CARD ANIMATIONS".
 */
export function GenesisPoolPanel() {
  const { days, hours, minutes, seconds, done, instant } = useCountdown();
  const [live, setLive] = useState<{ total: number; remaining: number; status: string } | null>(null);

  useEffect(() => {
    let alive = true;
    api
      .genesisStatus()
      .then((s) => {
        if (alive && s.pool) setLive(s.pool);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const total = live?.total ?? GENESIS_POOL_TOTAL;
  const rawRemaining = live?.remaining ?? GENESIS_POOL_REMAINING;
  const remaining = Math.min(Math.max(0, rawRemaining), total);
  const pct = total > 0 ? (remaining / total) * 100 : 0;
  const depleted = live?.status === "depleted" || remaining <= 0;

  // --- entrance sequencing (same IntersectionObserver trigger) ---
  const { ref, inView } = useInViewOnce<HTMLElement>(0.4);
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const mountTs = useRef(Date.now());

  useEffect(() => {
    if (!inView || started) return;
    // Above-the-fold on page load: wait for the hero load animation first.
    const age = Date.now() - mountTs.current;
    const wait = age < 1800 ? 1800 - age : 0;
    if (wait <= 0) {
      setStarted(true);
      return;
    }
    const t = window.setTimeout(() => setStarted(true), wait);
    return () => window.clearTimeout(t);
  }, [inView, started]);

  // Pause CSS-driven accents while the tab is hidden.
  useEffect(() => {
    const onVis = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // Count-up for the big pool total (sequence: card 0ms -> count-up 150ms).
  const totalCount = useCountUp(total, started, 150);
  const totalFinal = format(total);

  // Visually hidden timer sentence, updated at most once per minute.
  const minuteKey = `${days}d-${hours}h-${minutes}m`;
  const srText = useMemo(
    () =>
      `${days} ${days === 1 ? "day" : "days"}, ${hours} ${hours === 1 ? "hour" : "hours"}, ${minutes} ${minutes === 1 ? "minute" : "minutes"} left`,
    [days, hours, minutes]
  );

  const units = [
    { amount: days, label: "Days" },
    { amount: hours, label: "Hours" },
    { amount: minutes, label: "Minutes" },
    { amount: seconds, label: "Seconds" },
  ];

  return (
    <section
      ref={ref}
      aria-label="Genesis Pool status"
      className={
        "gen-card surface-card w-full max-w-[720px] rounded-2xl border border-[var(--muted)]/35 bg-[var(--surface)]" +
        (started ? " gen-card-in" : "") +
        (paused ? " gen-paused" : "")
      }
    >
      <div className="grid grid-cols-2 gap-3 p-3 sm:gap-0 sm:p-5">
        {/* left: pool size */}
        <div className="pr-3 sm:pr-6">
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--ink)]/60 sm:text-[11px] sm:tracking-[0.24em]">
            Genesis Pool
          </p>
          <p className="mt-1.5 text-[30px] font-extrabold leading-none tracking-[-0.03em] text-[var(--ink)] tabular-nums sm:mt-2 sm:text-[40px]">
            <span
              className="gen-count"
              style={{ minWidth: `${totalFinal.length}ch` }}
            >
              <span className="gen-count-sizer" aria-hidden="true">
                {totalFinal}
              </span>
              <span className="gen-count-live">{started ? totalCount.text : totalFinal}</span>
            </span>
          </p>
          <p className="mt-0.5 text-[16px] font-bold leading-tight text-[var(--ink)] sm:text-[20px]">
            credits
          </p>
          <p className="mt-2 max-w-[240px] text-[11px] leading-snug text-[var(--ink)]/70 sm:mt-3 sm:text-[13px] sm:leading-relaxed">
            {depleted ? (
              <>Genesis Pool depleted. Bromote is opening soon.</>
            ) : (
              <>
                During the Genesis phase, earn your first credits by sharing Bromote.
                <br />
                After launch, earn credits by promoting other founders’ products.
              </>
            )}
          </p>
        </div>

        {/* right: countdown + remaining */}
        <div className="flex flex-col justify-center border-l border-[var(--muted)]/30 pl-3 sm:pl-6">
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--ink)]/60 sm:text-[11px] sm:tracking-[0.24em]">
            Early phase ends in
          </p>
          <div
            className="mt-2 grid grid-cols-4 gap-1 sm:mt-2.5 sm:gap-1.5"
            role="timer"
            aria-live="off"
            aria-label="Time remaining in the early phase"
          >
            {units.map((u, i) => (
              <CountdownTile
                key={u.label}
                amount={u.amount}
                label={u.label}
                index={i}
                started={started}
                instant={instant}
                done={done}
                pulse={u.label === "Seconds" && !done}
              />
            ))}
          </div>
          <p className="sr-only" key={minuteKey}>
            {srText}
          </p>

          <CreditsBar
            pct={pct}
            started={started}
            delayMs={400}
            total={total}
            remaining={remaining}
            format={format}
          />
        </div>
      </div>
    </section>
  );
}
