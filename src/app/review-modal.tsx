import { useEffect, useState } from "react";
import { earningsForViews, fmtCompact, fmtInt, type Campaign } from "./data";
import { CreditToken } from "../components/CreditToken";

type Phase = "review" | "tracking";

export function ReviewModal({ campaign: c, onClose }: { campaign: Campaign; onClose: () => void }) {
  const [phase, setPhase] = useState<Phase>("review");

  useEffect(() => {
    setPhase("review");
  }, [c.id]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const examples = [1000, 10000, 100000].map((v) => ({ views: v, earn: earningsForViews(v, c.rewardPer1k) }));
  const poolPct = Math.max(0, Math.min(100, (c.remaining / c.allocated) * 100));

  return (
    <div
      className="app-modal fixed inset-0 z-50 flex items-end justify-center bg-[#101B3D]/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Review ${c.product} promotion`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="app-modal-card max-h-[94dvh] w-full max-w-[560px] overflow-y-auto rounded-t-2xl bg-white p-6 shadow-[0_24px_64px_rgba(16,27,61,0.18)] sm:rounded-2xl sm:p-7">
        {/* header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex h-12 w-12 items-center justify-center rounded-[10px] text-[22px] font-black text-white"
              style={{ background: `linear-gradient(135deg, hsl(${c.logoHue} 60% 55%), hsl(${c.logoHue} 65% 40%))` }}
            >
              {c.logoGlyph}
            </span>
            <div>
              <p className="text-[17px] font-extrabold tracking-tight text-[#22396F]">{c.product}</p>
              <p className="text-[12.5px] text-[#22396F]/55">
                {c.handle} · <span className="font-bold uppercase tracking-[0.12em]">{c.category}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#22396F]/15 bg-white text-[16px] text-[#22396F]/70 transition hover:border-[#22396F]/30"
          >
            ✕
          </button>
        </div>
        <p className="mt-3 text-[14.5px] font-medium leading-relaxed text-[#22396F]/80">“{c.tagline}”</p>

        {phase === "review" ? (
          <>
            {/* mechanics */}
            <div className="mt-5 grid grid-cols-3 gap-2.5">
              <div className="rounded-[10px] border border-[#E4E8EF] bg-white px-3 py-3 text-center">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#22396F]/45">Reward</p>
                <p className="mt-1 flex items-center justify-center gap-1.5 text-[19px] font-extrabold tabular-nums text-[#22396F]">
                  <CreditToken size={17} /> {c.rewardPer1k}
                </p>
                <p className="text-[11px] font-medium text-[#22396F]/55">per 1K verified views</p>
              </div>
              <div className="rounded-[10px] border border-[#E4E8EF] bg-white px-3 py-3 text-center">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#22396F]/45">Pool left</p>
                <p className="mt-1 text-[19px] font-extrabold tabular-nums text-[#22396F]">{fmtCompact(c.remaining)}</p>
                <p className="text-[11px] font-medium text-[#22396F]/55">of {fmtCompact(c.allocated)} credits</p>
              </div>
              <div className="rounded-[10px] border border-[#E4E8EF] bg-white px-3 py-3 text-center">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#22396F]/45">Traction</p>
                <p className="mt-1 text-[19px] font-extrabold tabular-nums text-[#22396F]">{fmtCompact(c.views)}</p>
                <p className="text-[11px] font-medium text-[#22396F]/55">{c.bromoters} Bromoters</p>
              </div>
            </div>

            <div className="mt-3">
              <div
                className="h-1 w-full overflow-hidden rounded-full bg-[#E8EBF1]"
                role="progressbar"
                aria-valuenow={Math.round(poolPct)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Reward pool remaining"
              >
                <div className="app-bar h-full rounded-full bg-[#00C6C1]" style={{ width: `${poolPct}%` }} />
              </div>
              <p className="mt-1.5 text-[12px] font-medium text-[#22396F]/60">
                {fmtInt(c.allocated - c.remaining)} distributed · {fmtInt(c.remaining)} remaining — pays until the
                pool is exhausted, never more.
              </p>
            </div>

            {/* top earner */}
            <div className="mt-4 flex items-center gap-3 rounded-[10px] border border-[#E4E8EF] px-4 py-3">
              <span
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-full text-[13px] font-bold text-white"
                style={{
                  background: `linear-gradient(135deg, hsl(${c.topEarners[0].avatarHue} 55% 50%), hsl(${c.topEarners[0].avatarHue} 55% 38%))`,
                }}
              >
                {c.topEarners[0].handle.replace("@", "").slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#22396F]/45">Top earner</p>
                <p className="truncate text-[13.5px] font-bold text-[#22396F]">{c.topEarners[0].handle}</p>
              </div>
              <p className="text-[14px] font-extrabold tabular-nums text-[#22396F]">
                🔥 {fmtCompact(c.topEarnerBest)} <span className="font-medium text-[#22396F]/50">earned</span>
              </p>
            </div>

            {/* X content preview (mock) */}
            <p className="mt-5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#22396F]/45">
              Content to distribute
            </p>
            <div className="mt-2 rounded-[10px] border border-[#E4E8EF] bg-white p-4">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[13px] font-black text-white"
                  style={{ background: `linear-gradient(135deg, hsl(${c.logoHue} 60% 55%), hsl(${c.logoHue} 65% 40%))` }}
                >
                  {c.logoGlyph}
                </span>
                <div className="flex-1">
                  <p className="text-[13px] font-bold text-[#0f1419]">
                    {c.xPreview.author} <span className="font-normal text-[#536471]">{c.handle} · {c.xPreview.time}</span>
                  </p>
                </div>
                <span aria-hidden="true" className="text-[15px] font-black text-[#0f1419]">𝕏</span>
              </div>
              <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#0f1419]">{c.xPreview.body}</p>
              <div className="mt-3 flex items-center gap-6 text-[12px] font-medium text-[#536471]">
                <span>💬 Reply</span>
                <span>🔁 {c.xPreview.reposts}</span>
                <span>♡ {c.xPreview.likes}</span>
                <span>📊 Views count toward rewards</span>
              </div>
            </div>

            {/* earnings math */}
            <div className="mt-4 rounded-[10px] border border-[#E4E8EF] bg-white p-4">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#22396F]/50">
                Earn based on verified views
              </p>
              <div className="mt-2.5 flex flex-col gap-1.5">
                {examples.map((e) => (
                  <p key={e.views} className="flex items-center justify-between text-[13.5px] font-semibold tabular-nums">
                    <span className="text-[#22396F]/75">{fmtInt(e.views)} views</span>
                    <span aria-hidden="true" className="text-[#22396F]/30">→</span>
                    <span className="flex items-center gap-1.5 font-extrabold text-[#22396F]"><CreditToken size={14} /> {fmtInt(e.earn)} credits</span>
                  </p>
                ))}
              </div>
              <p className="mt-2.5 border-t border-[#22396F]/10 pt-2.5 text-[12px] leading-relaxed text-[#22396F]/60">
                Bromote verifies performance before credits unlock. No instant payout for posting —
                earnings follow real attention.
              </p>
            </div>

            <div className="mt-5 flex gap-2.5">
              <button
                onClick={onClose}
                className="rounded-lg border border-[#E2E6ED] px-5 py-2.5 text-[13.5px] font-semibold text-[#5A6B8C] transition-colors duration-150 hover:border-[#C2CAD7] hover:text-[#22396F]"
              >
                Cancel
              </button>
              <button
                onClick={() => setPhase("tracking")}
                className="app-cta flex-1 rounded-lg bg-[#00C6C1] px-5 py-2.5 text-[14px] font-bold text-[#22396F] transition-colors duration-150 hover:bg-[#06B3AE] active:bg-[#049E99]"
              >
                Promote on X →
              </button>
            </div>
          </>
        ) : (
          /* post-click: tracking state — explicitly NOT a payout */
          <div className="mt-5">
            <div className="rounded-[10px] border border-[#C9E9E7] bg-white p-5 text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#009E8F]">Promotion started</p>
              <p className="mx-auto mt-2 max-w-[380px] text-[14.5px] font-bold leading-snug text-[#22396F]">
                Your promotion is being tracked. Credits unlock as verified views come in.
              </p>
              <div className="mx-auto mt-4 flex max-w-[360px] items-center justify-between text-[12.5px] font-semibold tabular-nums text-[#22396F]/70">
                <span>Views: <strong className="text-[#22396F]">0</strong> <em className="font-medium not-italic text-[#B08A2E]">· processing</em></span>
                <span className="flex items-center gap-1.5">Earned: <strong className="flex items-center gap-1 text-[#22396F]"><CreditToken size={14} /> 0</strong></span>
              </div>
              <div className="mx-auto mt-2 h-1 w-full max-w-[360px] overflow-hidden rounded-full bg-[#E8EBF1]">
                <div className="app-bar h-full w-1/4 rounded-full bg-[#00C6C1]" />
              </div>
              <p className="mx-auto mt-3 max-w-[380px] text-[12.5px] leading-relaxed text-[#22396F]/60">
                At {c.rewardPer1k} credits / 1K views, your first 1,000 verified views earn <strong className="inline-flex items-center gap-1"><CreditToken size={13} /> {c.rewardPer1k}</strong>.
                Watch it grow in <strong>Earnings</strong>.
              </p>
            </div>
            <div className="mt-4 flex gap-2.5">
              <button
                onClick={onClose}
                className="flex-1 rounded-lg border border-[#E2E6ED] px-5 py-2.5 text-[13.5px] font-semibold text-[#5A6B8C] transition-colors duration-150 hover:border-[#C2CAD7] hover:text-[#22396F]"
              >
                Back to Discover
              </button>
              <a
                href={`https://x.com/intent/post?text=${encodeURIComponent(`${c.product} ${c.tagline} ${c.handle}`)}`}
                target="_blank"
                rel="noreferrer"
                className="app-cta flex-1 rounded-lg bg-[#22396F] px-5 py-2.5 text-center text-[13.5px] font-bold text-white transition-colors duration-150 hover:bg-[#1B2E5C]"
              >
                Open X ↗
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
