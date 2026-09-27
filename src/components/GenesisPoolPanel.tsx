import { useEffect, useState } from "react";
import { GENESIS_POOL_REMAINING, GENESIS_POOL_TOTAL } from "../config/genesisPool";
import { api } from "../lib/api";

/**
 * Early-phase deadline: 11:59 PM on October 3 (visitor's local time).
 * Month is 0-indexed, so 9 = October.
 */
const DEADLINE_MONTH = 9;
const DEADLINE_DAY = 3;

function getDeadlineThisYear(now: Date): number {
  return new Date(now.getFullYear(), DEADLINE_MONTH, DEADLINE_DAY, 23, 59, 0, 0).getTime();
}

function getTimeLeft() {
  const diff = Math.max(0, getDeadlineThisYear(new Date()) - Date.now());
  const totalSeconds = Math.floor(diff / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

function useCountdown() {
  const [left, setLeft] = useState(getTimeLeft);
  useEffect(() => {
    const id = setInterval(() => setLeft(getTimeLeft()), 1000);
    return () => clearInterval(id);
  }, []);
  return left;
}

function format(n: number) {
  return n.toLocaleString("en-US");
}

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Genesis Pool module: pool size on the left, live countdown plus
 * credits-remaining bar on the right. Flat surfaces only, fully static
 * except the one-second countdown tick. Compact two-column layout is
 * kept on mobile so the hero fits one viewport height.
 *
 * Pool numbers come from the server (/api/genesis/status) when available
 * and fall back to the static config so the landing page never looks broken.
 */
export function GenesisPoolPanel() {
  const { days, hours, minutes, seconds } = useCountdown();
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

  const units = [
    { value: pad(days), label: "Days" },
    { value: pad(hours), label: "Hours" },
    { value: pad(minutes), label: "Minutes" },
    { value: pad(seconds), label: "Seconds" },
  ];

  return (
    <section
      aria-label="Genesis Pool status"
      className="surface-card w-full max-w-[640px] rounded-2xl border border-[var(--accent)]/30 bg-[var(--surface)]"
    >
      <div className="grid grid-cols-2 gap-3 p-3 sm:gap-0 sm:p-5">
        {/* left: pool size */}
        <div className="pr-3 sm:pr-6">
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--ink)]/60 sm:text-[11px] sm:tracking-[0.24em]">
            Genesis Pool
          </p>
          <p className="mt-1.5 text-[30px] font-extrabold leading-none tracking-[-0.03em] text-[var(--ink)] tabular-nums sm:mt-2 sm:text-[40px]">
            {format(total)}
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
        <div className="flex flex-col justify-center border-l border-[var(--accent)]/25 pl-3 sm:pl-6">
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--ink)]/60 sm:text-[11px] sm:tracking-[0.24em]">
            Early phase ends in
          </p>
          <div
            className="mt-2 grid grid-cols-4 gap-1 sm:mt-2.5 sm:gap-1.5"
            role="timer"
            aria-label="Time remaining in the early phase"
          >
            {units.map((u) => (
              <div key={u.label} className="text-center">
                <div className="rounded-md bg-[var(--accent)]/15 py-1 text-[13px] font-bold text-[var(--ink)] tabular-nums sm:rounded-lg sm:py-1.5 sm:text-[17px]">
                  {u.value}
                </div>
                <div className="mt-1 text-[8px] font-medium uppercase tracking-[0.1em] text-[var(--ink)]/50 sm:text-[9px] sm:tracking-[0.14em]">
                  {u.label}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-2 flex flex-col gap-0.5 sm:mt-3 sm:flex-row sm:items-baseline sm:justify-between">
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--ink)]/60 sm:text-[11px] sm:tracking-[0.2em]">
              Credits remaining
            </p>
            <p className="text-[12px] tabular-nums sm:text-[12.5px]">
              <span className="font-semibold text-[var(--ink)]">{format(remaining)}</span>{" "}
              <span className="text-[var(--ink)]">/ {format(total)}</span>
            </p>
          </div>
          <div
            className="mt-1.5 h-2 overflow-hidden rounded-md bg-[var(--bg)] sm:mt-2"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={remaining}
            aria-label={`${format(remaining)} of ${format(total)} credits remaining`}
          >
            <div className="h-full rounded-md bg-[var(--accent)]" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>
    </section>
  );
}
