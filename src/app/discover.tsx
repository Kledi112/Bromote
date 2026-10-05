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
import { Coins, Megaphone, Users } from "lucide-react";
import { ReviewModal } from "./review-modal";
import { CreditToken } from "../components/CreditToken";

const KPI_META = [
  {
    Icon: Megaphone,
    iconBg: "#F0F4FF",
    iconColor: "#3262E9",
    title: "Live Promotions",
    subtitle: "Active products to promote",
  },
  {
    Icon: Coins,
    iconBg: "#ECFAF7",
    iconColor: "#00B8AA",
    title: "Credits Available",
    subtitle: "Ready to earn",
  },
  {
    Icon: Users,
    iconBg: "#EEF2FF",
    iconColor: "#3867F2",
    title: "Bromoters",
    subtitle: "Creators earning daily",
  },
];

function Logo({ c }: { c: Campaign }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] text-[16px] font-black text-white"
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
          className="-ml-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-white text-[9px] font-bold text-white first:ml-0"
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
      className="app-row group grid grid-cols-[auto_1fr] gap-x-3 gap-y-2 rounded-[10px] border border-[#E4E8EF] bg-white px-3.5 py-3 transition sm:grid-cols-[28px_minmax(0,1.35fr)_minmax(0,0.8fr)_minmax(0,0.75fr)_minmax(0,0.7fr)_auto] sm:items-center sm:gap-x-4 sm:px-4 sm:py-3"
    >
      <span className="pt-0.5 text-[11.5px] font-semibold tabular-nums text-[#8B94A7] sm:pt-0 sm:text-[12px]">
        {String(rank).padStart(2, "0")}
      </span>

      {/* product */}
      <div className="flex min-w-0 items-center gap-2.5">
        <Logo c={c} />
        <div className="min-w-0">
          <p className="truncate text-[14px] font-bold tracking-[-0.01em] text-[#22396F]">
            {c.product} <span className="ml-1 text-[12px] font-medium text-[#8B94A7]">{c.handle}</span>
          </p>
          <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8B94A7]">
            {c.category}
          </p>
          <p className="mt-0.5 truncate text-[12.5px] leading-snug text-[#5A6B8C]">{c.tagline}</p>
          {c.endsIn && !depleted && (
            <p className="mt-1 inline-flex items-center gap-1 rounded-full border border-[#9A6A1A]/30 bg-white px-2 py-px text-[10.5px] font-bold text-[#9A6A1A]">
              Ending soon · {c.endsIn} left
            </p>
          )}
          {depleted && (
            <p className="mt-1 inline-flex items-center gap-1 rounded-full border border-[#22396F]/15 bg-white px-2 py-px text-[10.5px] font-bold text-[#22396F]/55">
              Reward pool depleted
            </p>
          )}
        </div>
      </div>

      {/* reward — most important */}
      <div className="col-span-2 pl-[52px] sm:col-span-1 sm:pl-0">
        <p className="flex items-center gap-1.5 text-[16px] font-extrabold tabular-nums tracking-[-0.01em] text-[#22396F]">
          <CreditToken size={14} />
          {c.rewardPer1k}
        </p>
        <p className="mt-0.5 text-[11px] font-medium leading-tight text-[#5A6B8C]">credits / 1K views</p>
      </div>

      <div className="pl-[52px] sm:pl-0">
        <p className="text-[14px] font-bold tabular-nums tracking-[-0.01em] text-[#22396F]">{fmtInt(c.remaining)}</p>
        <p className="mt-0.5 text-[11px] font-medium leading-tight text-[#5A6B8C]">credits available</p>
        <div
          className="mt-1.5 h-[3px] w-full max-w-[110px] overflow-hidden rounded-full bg-[#E8EBF1]"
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

      <div className="pl-[52px] sm:pl-0">
        <p className="text-[14px] font-bold tabular-nums tracking-[-0.01em] text-[#22396F]">
          {fmtCompact(c.views)}
          <span className="ml-1.5 text-[11px] font-semibold text-[#0B8B86]">+{fmtCompact(c.viewsToday)} today</span>
        </p>
        <p className="mt-0.5 text-[11px] font-medium text-[#5A6B8C]">{c.bromoters} Bromoters</p>
        <div className="mt-1.5 flex items-center gap-2">
          <Earners c={c} />
          <span className="text-[11px] font-medium tabular-nums text-[#8B94A7]">
            🔥 {fmtCompact(c.topEarnerBest)} top
          </span>
        </div>
      </div>

      <div className="col-span-2 pl-[52px] sm:col-span-1 sm:pl-0">
        <button
          type="button"
          disabled={depleted}
          onClick={() => onPromote(c)}
          className="app-cta w-full rounded-lg bg-[#00C6C1] px-4 py-1.5 text-[13px] font-bold text-[#22396F] transition-colors duration-150 hover:bg-[#06B3AE] active:bg-[#049E99] disabled:cursor-not-allowed disabled:bg-[#E6E9EF] disabled:text-[#8B94A7] sm:w-auto"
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
    <div className="discover-page mx-auto w-full max-w-[1240px] px-4 pb-10 pt-5 sm:px-6 sm:pt-6">
      {/* ---------- compact product hero + premium pastel backdrop (decorative only) ---------- */}
      <div className="bromote-hero">
        <div className="bromote-hero-bg" aria-hidden="true">
          <span className="bromote-bubble bromote-bubble-a" />
          <span className="bromote-bubble bromote-bubble-b" />
          <span className="bromote-bubble bromote-bubble-c" />
        </div>
        <div className="bromote-hero-content">
      <p className="text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#22396F]/40">
        Products live on Bromote
      </p>
      <div className="bromote-hero-row">
        <div className="bromote-hero-copy">
          <h1 className="bromote-hero-headline">
            Discover what is worth<br />
            <span className="bromote-gradient-word">promoting.</span>
          </h1>
          <p className="bromote-hero-sub">
            Find products from founders who have put credits behind their distribution. Promote what
            you believe in and earn based on the attention you generate.
          </p>
        </div>
        <dl className="bromote-kpis" aria-label="Marketplace statistics">
          {DISCOVER_STATS.map((s, i) => {
            const meta = KPI_META[i] ?? KPI_META[0];
            const MetaIcon = meta.Icon;
            return (
            <div key={s.label} className="bromote-kpi-card">
              <span
                className="bromote-kpi-icon"
                aria-hidden="true"
                style={{ backgroundColor: meta.iconBg, color: meta.iconColor }}
              >
                <MetaIcon size={21} strokeWidth={2} />
              </span>
              <dd className="bromote-kpi-value">{s.value.toLocaleString()}</dd>
              <dt className="bromote-kpi-title">{meta.title}</dt>
              <p className="bromote-kpi-sub">{meta.subtitle}</p>
            </div>
            );
          })}
        </dl>
      </div>
        </div>
      </div>

      {/* ---------- filter bar ---------- */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div
          className="app-hscroll -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
          role="tablist"
          aria-label="Filter by category"
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              role="tab"
              aria-selected={category === cat}
              onClick={() => setCategory(cat)}
              className={`whitespace-nowrap rounded-[10px] border px-3 py-[6px] text-[12px] transition-colors duration-150 ${
                category === cat
                  ? "border-[#22396F] bg-[#22396F] font-semibold text-white"
                  : "border-[#E2E6ED] bg-white font-medium text-[#5A6B8C] hover:border-[#C2CAD7] hover:text-[#22396F]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-[12.5px] font-medium text-[#5A6B8C]">
          Sort by
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            aria-label="Sort promotions"
            className="rounded-lg border border-[#E2E6ED] bg-white px-2.5 py-[7px] text-[12.5px] font-semibold text-[#22396F] focus:border-[#00C6C1] focus:outline-none"
          >
            {SORTS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>

      {/* ---------- marketplace: rows + side panel ---------- */}
      <div className="mt-4 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="flex min-w-0 flex-col gap-2" aria-live="polite">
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
          <p className="mt-2 text-center text-[12px] leading-relaxed text-[#8B94A7]">
            Rewards are performance-based: credits unlock as your promotion generates verified views —
            never instantly for clicking Promote.
          </p>
        </div>

        <aside className="w-full self-start rounded-[10px] border border-[#E4E8EF] bg-white px-4 py-3.5 lg:sticky lg:top-[70px]" aria-label="Top Bromoters">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[13px] font-bold tracking-[-0.01em] text-[#22396F]">Top Bromoters</h2>
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8B94A7]">Earned</span>
          </div>
          <ol className="mt-1.5 flex flex-col">
            {TOP_BROMOTERS.map((b, i) => (
              <li
                key={b.handle}
                className="flex items-center gap-2.5 border-t border-[#EDF0F4] py-[7px] first:border-0 first:pt-1"
              >
                <span className="w-5 text-[11px] font-semibold tabular-nums text-[#8B94A7]">{String(i + 1).padStart(2, "0")}</span>
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold text-white"
                  style={{ background: `linear-gradient(135deg, hsl(${b.hue} 55% 50%), hsl(${b.hue} 55% 38%))` }}
                >
                  {b.handle.replace("@", "").slice(0, 1).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-[#22396F]">{b.handle}</span>
                <span className="flex items-center gap-1 text-[13px] font-bold tabular-nums text-[#22396F]">
                  <CreditToken size={13} />
                  {fmtCompact(b.earned)}
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-2.5 rounded-lg border border-[#E4E8EF] bg-white px-3.5 py-2.5">
            <p className="text-[12px] leading-relaxed text-[#5A6B8C]">
              <strong className="font-semibold text-[#22396F]">Performance pays.</strong> 30 credits / 1K verified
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
