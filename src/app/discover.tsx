import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  CAMPAIGNS,
  CATEGORIES,
  DISCOVER_STATS,
  SORTS,
  TOP_BROMOTERS,
  fmtCompact,
  fmtInt,
  sortCampaigns,
  type Campaign,
  type SortKey,
} from "./data";
import { ReviewModal } from "./review-modal";
import { CreditToken } from "../components/CreditToken";

function Logo({ c }: { c: Campaign }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[20px] font-black text-white"
      style={{ background: `linear-gradient(135deg, hsl(${c.logoHue} 60% 55%), hsl(${c.logoHue} 65% 40%))` }}
    >
      {c.logoGlyph}
    </span>
  );
}

function Earners({ c }: { c: Campaign }) {
  return (
    <span className="flex items-center" aria-label={`Top earners of ${c.product}`}>
      {c.topEarners.map((e, i) => (
        <span
          key={e.handle}
          title={`${e.handle} · ${fmtInt(e.earned)} earned`}
          aria-hidden={i > 0}
          className="-ml-1.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white text-[10px] font-bold text-white first:ml-0"
          style={{ background: `linear-gradient(135deg, hsl(${e.avatarHue} 55% 50%), hsl(${e.avatarHue} 55% 38%))` }}
        >
          {e.handle.replace("@", "").slice(0, 1).toUpperCase()}
        </span>
      ))}
    </span>
  );
}

export function PromotionRow({
  c,
  rank,
  onPromote,
}: {
  c: Campaign;
  rank: number;
  onPromote: (c: Campaign) => void;
}) {
  const depleted = c.remaining <= 0;
  return (
    <article
      aria-label={`${c.product} promotion`}
      className="app-row group grid grid-cols-[auto_1fr] gap-x-3 gap-y-3 rounded-2xl border border-[#22396F]/10 bg-white px-4 py-4 transition sm:grid-cols-[36px_minmax(0,1.35fr)_minmax(0,0.8fr)_minmax(0,0.75fr)_minmax(0,0.7fr)_auto] sm:items-center sm:gap-x-5 sm:px-5"
    >
      <span className="pt-1 text-[12px] font-bold tabular-nums text-[#22396F]/30 sm:pt-0 sm:text-[13px]">
        {String(rank).padStart(2, "0")}
      </span>

      {/* product */}
      <div className="flex min-w-0 items-start gap-3">
        <Logo c={c} />
        <div className="min-w-0">
          <p className="truncate text-[15.5px] font-extrabold tracking-tight text-[#22396F]">
            {c.product} <span className="ml-1 text-[12.5px] font-medium text-[#22396F]/45">{c.handle}</span>
          </p>
          <p className="mt-0.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#22396F]/40">
            {c.category}
          </p>
          <p className="mt-0.5 truncate text-[13px] text-[#22396F]/65">{c.tagline}</p>
          {c.endsIn && !depleted && (
            <p className="mt-1 inline-flex items-center gap-1 rounded-full border border-[#9A6A1A]/30 bg-white px-2 py-0.5 text-[11px] font-bold text-[#9A6A1A]">
              Ending soon · {c.endsIn} left
            </p>
          )}
          {depleted && (
            <p className="mt-1 inline-flex items-center gap-1 rounded-full border border-[#22396F]/15 bg-white px-2 py-0.5 text-[11px] font-bold text-[#22396F]/55">
              Reward pool depleted
            </p>
          )}
        </div>
      </div>

      {/* reward — most important */}
      <div className="col-span-2 pl-[56px] sm:col-span-1 sm:pl-0">
        <p className="text-[17px] font-extrabold tabular-nums text-[#22396F]">
          <span className="mr-1 inline-flex"><CreditToken size={15} /></span>
          {c.rewardPer1k}
        </p>
        <p className="text-[11.5px] font-medium leading-tight text-[#22396F]/55">credits / 1K views</p>
      </div>

      <div className="pl-[56px] sm:pl-0">
        <p className="text-[15px] font-extrabold tabular-nums text-[#22396F]">{fmtInt(c.remaining)}</p>
        <p className="text-[11.5px] font-medium leading-tight text-[#22396F]/55">credits available</p>
        <div
          className="mt-1.5 h-1 w-full max-w-[110px] overflow-hidden rounded-full bg-[#22396F]/10"
          role="progressbar"
          aria-valuenow={Math.round((c.remaining / c.allocated) * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${c.product} reward pool remaining`}
        >
          <div
            className="app-bar h-full rounded-full bg-[#00C6C1]"
            style={{ width: `${Math.max(0, Math.min(100, (c.remaining / c.allocated) * 100))}%` }}
          />
        </div>
      </div>

      <div className="pl-[56px] sm:pl-0">
        <p className="text-[15px] font-extrabold tabular-nums text-[#22396F]">
          {fmtCompact(c.views)}
          <span className="ml-1.5 text-[11px] font-bold text-[#009E8F]">+{fmtCompact(c.viewsToday)} today</span>
        </p>
        <p className="text-[11.5px] font-medium text-[#22396F]/55">{c.bromoters} Bromoters</p>
        <div className="mt-1.5 flex items-center gap-2">
          <Earners c={c} />
          <span className="text-[11px] font-bold tabular-nums text-[#22396F]/60">
            🔥 {fmtCompact(c.topEarnerBest)} top
          </span>
        </div>
      </div>

      <div className="col-span-2 pl-[56px] sm:col-span-1 sm:pl-0">
        <button
          type="button"
          disabled={depleted}
          onClick={() => onPromote(c)}
          className="app-cta w-full rounded-xl bg-[#00C6C1] px-5 py-2.5 text-[14px] font-bold text-[#22396F] transition hover:brightness-[1.07] active:brightness-95 disabled:cursor-not-allowed disabled:bg-[#E2E5EC] disabled:text-[#22396F]/45 sm:w-auto"
        >
          {depleted ? "Depleted" : "Promote →"}
        </button>
      </div>
    </article>
  );
}

export function DiscoverPage() {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [sort, setSort] = useState<SortKey>("Recommended");
  const [selected, setSelected] = useState<Campaign | null>(null);
  const [params, setParams] = useSearchParams();
  const focus = params.get("focus");

  const list = useMemo(() => {
    const filtered = category === "All" ? CAMPAIGNS : CAMPAIGNS.filter((c) => c.category === category);
    return sortCampaigns(filtered, sort);
  }, [category, sort]);

  const focused = focus ? CAMPAIGNS.find((c) => c.id === focus) ?? null : null;
  const active = selected ?? focused;

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
      {/* ---------- compact product hero ---------- */}
      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#22396F]/45">
        Products live on Bromote
      </p>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-[620px]">
          <h1 className="text-[clamp(1.7rem,3.4vw,2.5rem)] font-extrabold leading-[1.08] tracking-[-0.025em] text-[#22396F]">
            Discover what is worth promoting.
          </h1>
          <p className="mt-2.5 max-w-[560px] text-[14.5px] leading-relaxed text-[#22396F]/65">
            Find products from founders who have put credits behind their distribution. Promote what
            you believe in and earn based on the attention you generate.
          </p>
        </div>
        <dl className="flex items-stretch gap-6 sm:gap-8" aria-label="Marketplace statistics">
          {DISCOVER_STATS.map((s, i) => (
            <div key={s.label} className={`text-left ${i > 0 ? "border-l border-[#22396F]/10 pl-6 sm:pl-8" : ""}`}>
              <dt className="order-2 mt-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#22396F]/45">
                {s.label}
              </dt>
              <dd className="order-1 text-[24px] font-extrabold tabular-nums tracking-tight text-[#22396F] sm:text-[28px]">
                {s.value.toLocaleString()}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* ---------- filter bar ---------- */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
        <div
          className="app-hscroll -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
          role="tablist"
          aria-label="Filter by category"
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              role="tab"
              aria-selected={category === cat}
              onClick={() => setCategory(cat)}
              className={`whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[13px] font-semibold transition ${
                category === cat
                  ? "border-[#22396F] bg-white text-[#22396F]"
                  : "border-[#22396F]/15 bg-white text-[#22396F]/65 hover:border-[#22396F]/35 hover:text-[#22396F]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-[13px] font-medium text-[#22396F]/60">
          Sort by
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            aria-label="Sort promotions"
            className="rounded-lg border border-[#22396F]/15 bg-white px-2.5 py-1.5 text-[13px] font-semibold text-[#22396F] focus:border-[#00C6C1] focus:outline-none"
          >
            {SORTS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>

      {/* ---------- marketplace: rows + side panel ---------- */}
      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="flex min-w-0 flex-col gap-3" aria-live="polite">
          {list.length === 0 && (
            <div className="rounded-2xl border border-dashed border-[#22396F]/20 bg-white px-6 py-14 text-center">
              <p className="text-[15px] font-bold text-[#22396F]">Nothing matches your filters.</p>
              <p className="mt-1 text-[13px] text-[#22396F]/60">Try a different category or sort order.</p>
              <button
                onClick={() => {
                  setCategory("All");
                  setSort("Recommended");
                }}
                className="mt-4 rounded-xl border border-[#22396F]/20 px-4 py-2 text-[13px] font-bold text-[#22396F] hover:border-[#22396F]/50"
              >
                Clear filters
              </button>
            </div>
          )}
          {list.map((c, i) => (
            <PromotionRow key={c.id} c={c} rank={i + 1} onPromote={setSelected} />
          ))}
          <p className="mt-2 text-center text-[12px] text-[#22396F]/45">
            Rewards are performance-based: credits unlock as your promotion generates verified views —
            never instantly for clicking Promote.
          </p>
        </div>

        <aside className="h-fit rounded-2xl border border-[#22396F]/10 bg-white p-5 lg:sticky lg:top-32" aria-label="Top Bromoters">
          <div className="flex items-center justify-between">
            <h2 className="text-[14px] font-extrabold tracking-tight text-[#22396F]">Top Bromoters</h2>
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#22396F]/40">Earned</span>
          </div>
          <ol className="mt-3 flex flex-col">
            {TOP_BROMOTERS.map((b, i) => (
              <li
                key={b.handle}
                className="flex items-center gap-2.5 border-t border-[#22396F]/6 py-2.5 first:border-0 first:pt-1"
              >
                <span className="w-4 text-[12px] font-bold tabular-nums text-[#22396F]/35">{i + 1}</span>
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[12px] font-bold text-white"
                  style={{ background: `linear-gradient(135deg, hsl(${b.hue} 55% 50%), hsl(${b.hue} 55% 38%))` }}
                >
                  {b.handle.replace("@", "").slice(0, 1).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-[#22396F]/80">{b.handle}</span>
                <span className="flex items-center gap-1 text-[13px] font-extrabold tabular-nums text-[#22396F]">
                  <CreditToken size={13} />
                  {fmtCompact(b.earned)}
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-3 rounded-xl border border-[#22396F]/10 bg-white px-3.5 py-3">
            <p className="text-[12px] leading-relaxed text-[#22396F]/65">
              <strong className="text-[#22396F]">Performance pays.</strong> 30 credits / 1K verified
              views means 10K views → 300 credits.
            </p>
          </div>
        </aside>
      </div>

      {active && (
        <ReviewModal
          campaign={active}
          onClose={() => {
            setSelected(null);
            if (focus) setParams({}, { replace: true });
          }}
        />
      )}
    </div>
  );
}
