import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CreditToken } from "../components/CreditToken";
import {
  CAMPAIGNS,
  MOCK_USER,
  TOP_BROMOTERS,
  earningsForViews,
  fmtCompact,
  fmtInt,
  maxRewardedViews,
} from "./data";

/* shared bits */
function PageHead({ kicker, title, lede }: { kicker: string; title: string; lede: React.ReactNode }) {
  return (
    <div className="max-w-[720px]">
      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#22396F]/45">{kicker}</p>
      <h1 className="mt-2 text-[clamp(1.6rem,3vw,2.2rem)] font-extrabold tracking-[-0.025em] text-[#22396F]">{title}</h1>
      <p className="mt-2 text-[14.5px] leading-relaxed text-[#22396F]/65">{lede}</p>
    </div>
  );
}
function wrap(children: React.ReactNode) {
  return <div className="mx-auto w-full max-w-[1240px] px-4 pb-16 pt-8 sm:px-6 sm:pt-10">{children}</div>;
}

/* ---------------- CREATE ---------------- */
export function CreatePage() {
  const [product, setProduct] = useState("Loopsend");
  const [handle, setHandle] = useState("@loopsendhq");
  const [category, setCategory] = useState("Marketing");
  const [content, setContent] = useState("We turned 400+ X replies into 31 demos last week. Here's the exact loop ↓");
  const [blurb, setBlurb] = useState("Turn X engagement into your next customers.");
  const [allocated, setAllocated] = useState(5000);
  const [rate, setRate] = useState(30);
  const [step, setStep] = useState<"form" | "confirm" | "live">("form");

  const maxViews = maxRewardedViews(allocated, rate);
  const remaining = MOCK_USER.available - allocated;
  const field =
    "w-full rounded-xl border border-[#22396F]/15 bg-white px-3.5 py-2.5 text-[14px] text-[#22396F] placeholder:text-[#22396F]/35 focus:border-[#00C6C1] focus:outline-none";

  if (step === "live") {
    return wrap(
      <div className="mx-auto max-w-[560px] rounded-3xl border border-[#22396F]/10 bg-white p-8 text-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#009E8F]">Promotion live</p>
        <h1 className="mt-2 text-[26px] font-extrabold tracking-tight text-[#22396F]">Your promotion is now live.</h1>
        <p className="mt-2 text-[14px] text-[#22396F]/65">
          <strong className="text-[#22396F]">{fmtInt(allocated)} credits</strong> are available for Bromoters to
          earn at <strong className="text-[#22396F]">{rate} / 1K views</strong>.
        </p>
        <div className="mt-5 flex justify-center gap-2.5">
          <Link to="/app/mine" className="rounded-xl bg-[#00C6C1] px-5 py-2.5 text-[14px] font-bold text-[#22396F]">
            View Promotion
          </Link>
          <button
            onClick={() => setStep("form")}
            className="rounded-xl border border-[#22396F]/15 px-5 py-2.5 text-[14px] font-bold text-[#22396F]/70"
          >
            Create another
          </button>
        </div>
      </div>
    );
  }

  if (step === "confirm") {
    return wrap(
      <div className="mx-auto max-w-[560px] rounded-3xl border border-[#22396F]/10 bg-white p-8 text-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#22396F]/45">Confirm launch</p>
        <p className="mt-3 text-[16px] text-[#22396F]/75">
          You're about to allocate <strong className="inline-flex items-center gap-2 text-[22px] font-extrabold text-[#22396F]"><CreditToken size={20} /> {fmtInt(allocated)}</strong>
          <br />
          to <strong className="text-[#22396F]">{product || "your promotion"}</strong>.
        </p>
        <p className="mx-auto mt-2 max-w-[420px] text-[13.5px] leading-relaxed text-[#22396F]/60">
          These credits will be locked and used to reward Bromoters based on verified performance at{" "}
          <strong>{rate} credits / 1K views</strong> (max ≈ {fmtCompact(maxViews)} rewarded views).
        </p>
        <div className="mt-6 flex justify-center gap-2.5">
          <button
            onClick={() => setStep("live")}
            className="rounded-xl bg-[#00C6C1] px-6 py-3 text-[14.5px] font-extrabold text-[#22396F]"
          >
            Launch Promotion
          </button>
          <button
            onClick={() => setStep("form")}
            className="rounded-xl border border-[#22396F]/15 px-5 py-3 text-[14px] font-bold text-[#22396F]/70"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return wrap(
    <>
      <PageHead kicker="Create a promotion" title="Put credits behind your product." lede="Your credits become the campaign reward pool. Bromoters earn from it based on verified views — until it's exhausted." />
      <div className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex flex-col gap-5">
          <section className="rounded-2xl border border-[#22396F]/10 bg-white p-5 sm:p-6" aria-label="Your product">
            <h2 className="text-[13px] font-extrabold uppercase tracking-[0.12em] text-[#22396F]">1 · Your product</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="text-[12.5px] font-semibold text-[#22396F]/70">Product name<input value={product} onChange={(e) => setProduct(e.target.value)} className={field} /></label>
              <label className="text-[12.5px] font-semibold text-[#22396F]/70">X handle<input value={handle} onChange={(e) => setHandle(e.target.value)} className={field} /></label>
              <label className="text-[12.5px] font-semibold text-[#22396F]/70">Product URL<input placeholder="https://" className={field} /></label>
              <label className="text-[12.5px] font-semibold text-[#22396F]/70">Category
                <select value={category} onChange={(e) => setCategory(e.target.value)} className={field}>
                  {["SaaS", "AI", "Developer Tools", "Marketing", "Design", "Productivity", "Finance", "Growth"].map((c) => <option key={c}>{c}</option>)}
                </select>
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-[#22396F]/10 bg-white p-5 sm:p-6" aria-label="Campaign content">
            <h2 className="text-[13px] font-extrabold uppercase tracking-[0.12em] text-[#22396F]">2 · What are you promoting?</h2>
            <label className="mt-4 block text-[12.5px] font-semibold text-[#22396F]/70">X post content
              <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={3} className={`${field} mt-1.5 resize-y`} />
            </label>
            <label className="mt-3 block text-[12.5px] font-semibold text-[#22396F]/70">Marketplace description
              <input value={blurb} onChange={(e) => setBlurb(e.target.value)} className={`${field} mt-1.5`} />
            </label>
          </section>

          <section className="rounded-2xl border border-[#22396F]/10 bg-white p-5 sm:p-6" aria-label="Credit budget">
            <h2 className="text-[13px] font-extrabold uppercase tracking-[0.12em] text-[#22396F]">3 · Credit budget</h2>
            <p className="mt-1.5 text-[13px] text-[#22396F]/60">Available: <strong className="inline-flex items-center gap-1 text-[#22396F]"><CreditToken size={14} /> {fmtInt(MOCK_USER.available)}</strong> · min 100</p>
            <input
              type="range" min={100} max={MOCK_USER.available} step={50} value={allocated}
              onChange={(e) => setAllocated(Number(e.target.value))}
              aria-label="Credits to allocate"
              className="app-slider mt-4 w-full"
              style={{ ["--fill" as string]: `${((allocated - 100) / (MOCK_USER.available - 100)) * 100}%` } as React.CSSProperties}
            />
            <div className="mt-2 flex items-center justify-between rounded-xl border border-[#22396F]/10 bg-white px-4 py-3 text-[14px] font-bold tabular-nums text-[#22396F]">
              <span className="flex items-center gap-1.5">Allocated: <span className="flex items-center gap-1"><CreditToken size={14} /> {fmtInt(allocated)}</span></span>
              <span className="font-medium text-[#22396F]/60">Remaining: {fmtInt(remaining)}</span>
            </div>

            <h2 className="mt-6 text-[13px] font-extrabold uppercase tracking-[0.12em] text-[#22396F]">4 · Reward rate</h2>
            <div className="mt-3 flex items-center gap-2">
              <input type="number" min={1} max={200} value={rate} onChange={(e) => setRate(Math.max(1, Number(e.target.value) || 1))} aria-label="Credits per 1,000 views" className="w-24 rounded-xl border border-[#22396F]/15 px-3 py-2 text-center text-[15px] font-extrabold tabular-nums text-[#22396F] focus:border-[#00C6C1] focus:outline-none" />
              <span className="text-[13.5px] font-semibold text-[#22396F]/70">credits per 1,000 verified views</span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              {[
                { v: 10000, e: earningsForViews(10000, rate) },
                { v: 100000, e: earningsForViews(100000, rate) },
                { v: maxViews, e: allocated, max: true },
              ].map((r) => (
                <div key={r.v} className="rounded-xl border border-[#22396F]/10 bg-white px-2 py-2.5">
                  <p className="text-[12px] font-extrabold tabular-nums text-[#22396F]">{r.max ? "≈" : ""}{fmtCompact(r.v)}{r.max ? " max" : ""}</p>
                  <p className="flex items-center justify-center gap-1 text-[11.5px] font-bold tabular-nums text-[#22396F]"><CreditToken size={12} /> {fmtInt(r.e)}</p>
                </div>
              ))}
            </div>
            <p className="mt-2.5 text-[12.5px] text-[#22396F]/60">
              {fmtInt(allocated)} budget at {rate}/1K supports up to ≈<strong className="text-[#22396F]"> {fmtCompact(maxViews)} rewarded views</strong>.
            </p>
          </section>
        </div>

        {/* live preview */}
        <aside className="h-fit lg:sticky lg:top-32" aria-label="Promotion preview">
          <div className="rounded-2xl border border-[#22396F]/10 bg-white p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#22396F]/45">Your promotion</p>
            <div className="mt-3 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#22396F] text-[20px] font-black text-white">B</span>
              <div>
                <p className="text-[15px] font-extrabold text-[#22396F]">{product || "Your product"}</p>
                <p className="text-[12px] text-[#22396F]/55">{handle} · {category}</p>
              </div>
            </div>
            <p className="mt-2 truncate text-[13px] text-[#22396F]/65">{blurb}</p>
            <div className="mt-3 grid grid-cols-2 gap-2 text-center">
              <div className="rounded-xl border border-[#22396F]/10 bg-white py-2.5"><p className="flex items-center justify-center gap-1.5 text-[15px] font-extrabold tabular-nums text-[#22396F]"><CreditToken size={14} /> {rate}</p><p className="text-[11px] text-[#22396F]/55">/ 1K views</p></div>
              <div className="rounded-xl border border-[#22396F]/10 bg-white py-2.5"><p className="text-[15px] font-extrabold tabular-nums text-[#22396F]">{fmtCompact(allocated)}</p><p className="text-[11px] text-[#22396F]/55">credits pooled</p></div>
            </div>
            <div className="mt-3 rounded-xl border border-[#22396F]/10 p-3">
              <p className="text-[12.5px] leading-relaxed text-[#0f1419]">{content || "Your X post preview appears here."}</p>
            </div>
            <dl className="mt-3 space-y-1.5 border-t border-[#22396F]/8 pt-3 text-[12.5px] font-semibold tabular-nums text-[#22396F]/70">
              <div className="flex justify-between"><dt>Allocated</dt><dd className="flex items-center gap-1 text-[#22396F]"><CreditToken size={13} /> {fmtInt(allocated)}</dd></div>
              <div className="flex justify-between"><dt>Reward rate</dt><dd className="text-[#22396F]">{rate} / 1K</dd></div>
              <div className="flex justify-between"><dt>Max rewarded views</dt><dd className="text-[#22396F]">{fmtCompact(maxViews)}</dd></div>
            </dl>
            <button onClick={() => setStep("confirm")} className="mt-4 w-full rounded-xl bg-[#00C6C1] py-3 text-[14.5px] font-extrabold text-[#22396F] transition hover:brightness-[1.07]">
              Launch Promotion
            </button>
          </div>
        </aside>
      </div>
    </>
  );
}

/* ---------------- CREDITS ---------------- */
const TX = [
  { amt: 300, reason: "Promoted Loopsend", sub: "Verified performance", date: "Today", up: true },
  { amt: 180, reason: "Promoted NoteNest", sub: "Verified performance", date: "Yesterday", up: true },
  { amt: -5000, reason: "Created Loopsend promotion", sub: "Credits locked", date: "Sep 28", up: false },
  { amt: 50, reason: "Performance bonus", sub: "Top-10 weekly earner", date: "Sep 27", up: true },
  { amt: 240, reason: "Promoted Flowpilot", sub: "Verified performance", date: "Sep 25", up: true },
];
export function CreditsPage() {
  return wrap(
    <>
      <PageHead kicker="Credits" title="Your credit balance." lede="Earn from verified performance. Lock credits into your own campaigns. Locked credits aren't lost — they're committed to reward pools." />
      <div className="mt-6 grid gap-3 sm:grid-cols-4">
        {[
          { l: "Available credits", v: (<span className="inline-flex items-center gap-1.5"><CreditToken size={18} /> {fmtInt(MOCK_USER.available)}</span>), hot: true },
          { l: "Earned this month", v: `+${fmtInt(MOCK_USER.earnedMonth)}` },
          { l: "Locked in promotions", v: fmtInt(MOCK_USER.locked) },
          { l: "Total earned", v: fmtInt(MOCK_USER.earnedTotal) },
        ].map((s) => (
          <div key={s.l} className={`rounded-2xl border bg-white p-4 ${s.hot ? "border-[#00C6C1]/60" : "border-[#22396F]/10"}`}>
            <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#22396F]/45">{s.l}</p>
            <p className="mt-1 text-[22px] font-extrabold tabular-nums text-[#22396F]">{s.v}</p>
          </div>
        ))}
      </div>
      <h2 className="mt-7 text-[14px] font-extrabold text-[#22396F]">Activity</h2>
      <ol className="mt-3 overflow-hidden rounded-2xl border border-[#22396F]/10 bg-white">
        {TX.map((t, i) => (
          <li key={i} className="flex items-center gap-3 border-t border-[#22396F]/6 px-4 py-3 first:border-0">
            <span className={`w-[72px] shrink-0 text-[14px] font-extrabold tabular-nums ${t.up ? "text-[#009E8F]" : "text-[#22396F]"}`}>
              {t.up ? "+" : "−"}{fmtInt(Math.abs(t.amt))}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13.5px] font-bold text-[#22396F]">{t.reason}</span>
              <span className="block text-[12px] text-[#22396F]/55">{t.sub}</span>
            </span>
            <span className="shrink-0 text-[12px] font-medium text-[#22396F]/50">{t.date}</span>
          </li>
        ))}
      </ol>
      <div className="mt-4 rounded-2xl border border-[#22396F]/10 bg-white p-4">
        <p className="text-[13px] font-bold text-[#22396F]">Earnings transparency — Loopsend · 30 / 1K</p>
        <p className="mt-1 text-[13px] text-[#22396F]/65">18,400 verified views → <strong className="inline-flex items-center gap-1 text-[#22396F]"><CreditToken size={13} /> 552 earned</strong>. Every credit traces to verified attention.</p>
      </div>
    </>
  );
}

/* ---------------- MY PROMOTIONS ---------------- */
export function MinePage() {
  const mine = CAMPAIGNS.slice(0, 3);
  return wrap(
    <>
      <PageHead kicker="My promotions" title="Campaigns you created." lede="Track locked pools, distribution, and the Bromoters earning from your credits." />
      <div className="mt-6 flex flex-col gap-3">
        {mine.map((c) => {
          const dist = c.allocated - c.remaining;
          return (
            <Link key={c.id} to="/app/mine" className="app-row grid gap-2 rounded-2xl border border-[#22396F]/10 bg-white px-5 py-4 sm:grid-cols-[minmax(0,1.2fr)_auto_auto_auto_auto] sm:items-center sm:gap-6">
              <span>
                <span className="block text-[15px] font-extrabold text-[#22396F]">{c.product}</span>
                <span className={`mt-1 inline-block rounded-full border px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.1em] ${c.status === "LIVE" ? "border-[#007B78]/30 bg-white text-[#007B78]" : "border-[#22396F]/15 bg-white text-[#22396F]/60"}`}>{c.status}</span>
              </span>
              <span className="text-[13px] tabular-nums text-[#22396F]/70"><strong className="text-[#22396F]">{fmtInt(c.remaining)}</strong> / {fmtInt(c.allocated)} left</span>
              <span className="text-[13px] tabular-nums text-[#22396F]/70"><strong className="text-[#22396F]">{fmtCompact(c.views)}</strong> views</span>
              <span className="text-[13px] tabular-nums text-[#22396F]/70"><strong className="text-[#22396F]">{c.bromoters}</strong> Bromoters</span>
              <span className="flex items-center gap-1.5 text-[13px] font-bold tabular-nums text-[#009E8F]"><CreditToken size={13} /> {fmtInt(dist)} distributed →</span>
            </Link>
          );
        })}
      </div>
      <div className="mt-6 rounded-2xl border border-[#22396F]/10 bg-white p-5">
        <h2 className="text-[14px] font-extrabold text-[#22396F]">Campaign performance — Loopsend</h2>
        <p className="mt-1 text-[13px] text-[#22396F]/60">142,340 verified views · <span className="font-bold text-[#009E8F]">+18,420 today</span> · 68 Bromoters · 720 distributed · 4,280 remaining</p>
        <ol className="mt-4">
          {[
            { h: "@buildwithsam", v: 48200, e: 1446 },
            { h: "@mariacodes", v: 31800, e: 954 },
            { h: "@foundermax", v: 18200, e: 546 },
          ].map((r, i) => (
            <li key={r.h} className="flex items-center gap-3 border-t border-[#22396F]/6 py-2.5 first:border-0">
              <span className="w-5 text-[12px] font-bold text-[#22396F]/35">{i + 1}</span>
              <span className="flex-1 text-[13.5px] font-bold text-[#22396F]">{r.h}</span>
              <span className="text-[12.5px] tabular-nums text-[#22396F]/60">{fmtInt(r.v)} views</span>
              <span className="flex w-24 items-center justify-end gap-1 text-[13px] font-extrabold tabular-nums text-[#22396F]"><CreditToken size={13} /> {fmtInt(r.e)}</span>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}

/* ---------------- EARNINGS ---------------- */
const EARNINGS = [
  { p: "Loopsend", v: 48200, r: 30, e: 1446, s: "LIVE", note: "Verified" },
  { p: "NoteNest", v: 31800, r: 25, e: 795, s: "LIVE", note: "Verified" },
  { p: "Flowpilot", v: 12400, r: 28, e: 347, s: "LIVE", note: "Processing 2,100" },
];
export function EarningsPage() {
  const total = useMemo(() => EARNINGS.reduce((a, e) => a + e.e, 0), []);
  return wrap(
    <>
      <PageHead kicker="Earnings" title="Performance you generated." lede={<><span className="inline-flex items-center gap-1 font-bold text-[#22396F]"><CreditToken size={14} /> {fmtInt(total)}</span> earned across {EARNINGS.length} campaigns. Views verify before credits unlock — processing views aren't final yet.</>} />
      <div className="mt-6 flex flex-col gap-3">
        {EARNINGS.map((e) => (
          <div key={e.p} className="grid gap-1.5 rounded-2xl border border-[#22396F]/10 bg-white px-5 py-4 sm:grid-cols-[minmax(0,1fr)_auto_auto_auto] sm:items-center sm:gap-6">
            <span>
              <span className="block text-[15px] font-extrabold text-[#22396F]">{e.p}</span>
              <span className="text-[12px] font-medium text-[#22396F]/55">{e.note} · {e.s}</span>
            </span>
            <span className="text-[13.5px] tabular-nums text-[#22396F]/70"><strong className="text-[#22396F]">{fmtInt(e.v)}</strong> views</span>
            <span className="text-[13.5px] tabular-nums text-[#22396F]/70">{e.r} / 1K</span>
            <span className="flex items-center gap-1.5 text-[15px] font-extrabold tabular-nums text-[#009E8F]"><CreditToken size={14} /> {fmtInt(e.e)}</span>
          </div>
        ))}
      </div>
    </>
  );
}

/* ---------------- LEADERBOARD ---------------- */
import { BadgeCheck, Crown, Eye, TrendingUp } from "lucide-react";

type LbRow = { h: string; v: number; e: number; hue: number; you?: boolean; note?: string; delta?: string };

const LB_TOP: LbRow[] = [
  { h: "@buildwithsam", v: 1200000, e: 18420, hue: 210, note: "Highest earning promoter" },
  { h: "@mariacodes", v: 980000, e: 15240, hue: 330, note: "Strong conversion streak" },
  { h: "@foundermax", v: 740000, e: 11820, hue: 160, note: "Consistent top performer" },
];

const LB_REST: LbRow[] = [
  { h: "@pixelnina", v: 410000, e: 6720, hue: 20, delta: "+2" },
  { h: "@kledi", v: 412800, e: 2588, hue: 222, you: true, delta: "+5" },
  { h: "@shipwithleo", v: 298000, e: 2410, hue: 250, delta: "+1" },
  { h: "@growthana", v: 264500, e: 2195, hue: 190, delta: "-1" },
  { h: "@devdan", v: 231000, e: 1870, hue: 0, delta: "+3" },
  { h: "@launchliz", v: 198400, e: 1540, hue: 290, delta: "-2" },
];

function LbAvatar({ row, size = 72 }: { row: LbRow; size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="lb-avatar flex shrink-0 items-center justify-center rounded-full font-extrabold text-white"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.36,
        background: `linear-gradient(135deg, hsl(${row.hue} 55% 52%), hsl(${(row.hue + 40) % 360} 58% 38%))`,
      }}
    >
      {row.h.replace("@", "").slice(0, 1).toUpperCase()}
    </span>
  );
}

const RANK_ACCENT: Record<number, { halo: string; badge: string; badgeText: string; step: string; glow: string }> = {
  1: {
    halo: "0 0 0 3px #fff, 0 0 0 5.5px #F5B940, 0 10px 24px -6px rgba(245,185,64,0.55)",
    badge: "#F5B940",
    badgeText: "#172B60",
    step: "#FFF9EC",
    glow: "0 8px 28px rgba(23,43,96,0.06), 0 0 0 1px rgba(245,185,64,0.18), 0 18px 44px -18px rgba(245,185,64,0.45)",
  },
  2: {
    halo: "0 0 0 3px #fff, 0 0 0 5.5px #B8C2D9",
    badge: "#B8C2D9",
    badgeText: "#172B60",
    step: "#F4F6FA",
    glow: "0 8px 28px rgba(23,43,96,0.06)",
  },
  3: {
    halo: "0 0 0 3px #fff, 0 0 0 5.5px #C78557",
    badge: "#C78557",
    badgeText: "#FFFFFF",
    step: "#FBF5EE",
    glow: "0 8px 28px rgba(23,43,96,0.06)",
  },
};

function PodiumCard({ row, rank }: { row: LbRow; rank: 1 | 2 | 3 }) {
  const accent = RANK_ACCENT[rank];
  const isFirst = rank === 1;
  return (
    <div
      className={`lb-podium-card relative flex w-full flex-col items-center px-6 text-center ${isFirst ? "pb-7 pt-8" : "px-5 pb-6 pt-7"}`}
      style={{ background: "#FFFFFF", border: "1px solid #E8EDF5", borderRadius: 20, boxShadow: accent.glow }}
    >
      {/* rank badge */}
      <span
        className="absolute left-1/2 top-0 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full font-extrabold tabular-nums"
        style={{
          width: isFirst ? 40 : 34,
          height: isFirst ? 40 : 34,
          fontSize: isFirst ? 16 : 14,
          background: accent.badge,
          color: accent.badgeText,
          border: "3px solid #fff",
          boxShadow: "0 4px 14px rgba(23,43,96,0.16)",
        }}
        aria-label={`Rank ${rank}`}
      >
        {rank}
      </span>
      {isFirst && (
        <span
          className="absolute -top-[15px] right-6 flex h-8 w-8 items-center justify-center rounded-full sm:right-8"
          style={{ background: "#172B60", border: "2px solid #F5B940", boxShadow: "0 6px 16px rgba(23,43,96,0.25)" }}
          title="Top distributor"
        >
          <Crown size={15} color="#F5B940" strokeWidth={2.4} aria-hidden="true" />
        </span>
      )}
      <span className="relative mt-2" style={{ filter: isFirst ? "drop-shadow(0 8px 18px rgba(245,185,64,0.35))" : undefined }}>
        <span className="lb-avatar-ring inline-block rounded-full" style={{ padding: 3 }}>
          <span style={{ display: "inline-block", borderRadius: 9999, boxShadow: accent.halo }}>
            <LbAvatar row={row} size={isFirst ? 84 : 68} />
          </span>
        </span>
        {isFirst && (
          <span aria-hidden="true" className="lb-spark lb-spark-a">✦</span>
        )}
        {isFirst && (
          <span aria-hidden="true" className="lb-spark lb-spark-b">✦</span>
        )}
      </span>
      <p className="mt-3.5 flex items-center justify-center gap-1.5 text-[16.5px] font-extrabold tracking-[-0.01em] text-[#172B60]">
        <span className="truncate">{row.h}</span>
        <BadgeCheck size={16} className="shrink-0 text-[#3E63F4]" aria-label="Verified Bromoter" />
      </p>
      {row.you && (
        <span className="mt-1.5 rounded-full border border-[#11C5BE]/50 bg-[#11C5BE]/10 px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#0B8B86]">
          You
        </span>
      )}
      <div className={`mt-3 flex w-full items-stretch justify-center gap-2.5 ${isFirst ? "" : ""}`}>
        <div className="min-w-0 flex-1 rounded-xl border border-[#E7ECF3] bg-[#F8FAFD] px-2 py-2">
          <p className="flex items-center justify-center gap-1 text-[15px] font-extrabold tabular-nums text-[#172B60]">
            <CreditToken size={14} /> {fmtInt(row.e)}
          </p>
          <p className="mt-0.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#7E8CA8]">credits</p>
        </div>
        <div className="min-w-0 flex-1 rounded-xl border border-[#E7ECF3] bg-white px-2 py-2">
          <p className="text-[15px] font-extrabold tabular-nums text-[#30456F]">{fmtCompact(row.v)}</p>
          <p className="mt-0.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#7E8CA8]">views</p>
        </div>
      </div>
      {row.note && (
        <p className={`mt-3 text-[12.5px] font-semibold leading-snug ${isFirst ? "text-[#9A6A1A]" : "text-[#7E8CA8]"}`}>
          {row.note}
        </p>
      )}
      {isFirst && <span aria-hidden="true" className="lb-gold-line" />}
    </div>
  );
}

export function LeaderboardPage() {
  const [first, second, third] = LB_TOP;
  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 pb-16 pt-8 sm:px-6 sm:pt-10" style={{ background: "#F6F8FC" }}>
      {/* ---------- premium hero ---------- */}
      <section className="bromote-hero lb-hero" aria-label="Leaderboard introduction">
        <div className="bromote-hero-bg" aria-hidden="true">
          <span className="bromote-bubble bromote-bubble-a" />
          <span className="bromote-bubble bromote-bubble-b" />
          <span className="bromote-bubble bromote-bubble-c" />
        </div>
        <div className="bromote-hero-content">
          <p className="lb-eyebrow">Leaderboard</p>
          <h1 className="lb-title">Top Bromoters.</h1>
          <p className="lb-lede">
            Ranked by verified views and credits earned. Performance compounds when great distribution meets consistency.
          </p>
          <dl className="lb-stats" aria-label="Leaderboard summary">
            <div className="lb-stat">
              <dt className="sr-only">Bromoters</dt>
              <dd><strong>1,240</strong> Bromoters</dd>
            </div>
            <div className="lb-stat">
              <dt className="sr-only">Verified views</dt>
              <dd><strong>12.4M</strong> verified views</dd>
            </div>
            <div className="lb-stat">
              <dt className="sr-only">Credits paid</dt>
              <dd className="flex items-center gap-1.5"><strong className="flex items-center gap-1"><CreditToken size={14} /> 84,320</strong> credits paid</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* ---------- top 3 podium ---------- */}
      <section aria-label="Top 3 Bromoters" className="lb-podium-wrap mt-8">
        <div className="lb-podium-grid">
          {/* 2nd — left */}
          <div className="lb-col lb-col-2">
            <PodiumCard row={second} rank={2} />
            <div className="lb-step" style={{ background: RANK_ACCENT[2].step, minHeight: 108 }} aria-hidden="true">
              <span className="lb-step-num">2</span>
              <span className="lb-step-label">Second place</span>
            </div>
          </div>
          {/* 1st — center, tallest */}
          <div className="lb-col lb-col-1">
            <PodiumCard row={first} rank={1} />
            <div className="lb-step lb-step-1" style={{ background: RANK_ACCENT[1].step, minHeight: 148 }} aria-hidden="true">
              <span className="lb-step-num">1</span>
              <span className="lb-step-label">Winner</span>
            </div>
          </div>
          {/* 3rd — right */}
          <div className="lb-col lb-col-3">
            <PodiumCard row={third} rank={3} />
            <div className="lb-step" style={{ background: RANK_ACCENT[3].step, minHeight: 84 }} aria-hidden="true">
              <span className="lb-step-num">3</span>
              <span className="lb-step-label">Third place</span>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- remaining rankings ---------- */}
      <section aria-label="Full rankings" className="mt-8">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-[17px] font-extrabold tracking-[-0.01em] text-[#172B60]">Full rankings</h2>
            <p className="mt-0.5 text-[13px] text-[#7E8CA8]">Everyone else in the competition — updated as views verify.</p>
          </div>
          <div className="hidden gap-6 pr-5 text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#93A1BD] sm:flex" aria-hidden="true">
            <span className="w-[130px] text-right">Views</span>
            <span className="w-[110px] text-right">Credits</span>
          </div>
        </div>
        <ol className="lb-list mt-3 overflow-hidden bg-white">
          {LB_REST.map((r, i) => {
            const rank = i + 4;
            return (
              <li
                key={r.h}
                className={`lb-row grid grid-cols-[30px_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:grid-cols-[36px_minmax(0,1fr)_130px_110px_64px] sm:gap-4 sm:px-5 ${r.you ? "lb-row-you" : ""}`}
              >
                <span className="text-[13px] font-extrabold tabular-nums text-[#93A1BD]">{rank}</span>
                <span className="flex min-w-0 items-center gap-3">
                  <LbAvatar row={r} size={40} />
                  <span className="min-w-0">
                    <span className="flex items-center gap-1.5">
                      <span className="truncate text-[14px] font-bold text-[#172B60]">{r.h}</span>
                      {r.you && (
                        <span className="shrink-0 rounded-full bg-[#172B60] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-white">
                          You
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 flex items-center gap-1 text-[12px] tabular-nums text-[#7E8CA8] sm:hidden">
                      <Eye size={12} aria-hidden="true" /> {fmtCompact(r.v)} · <CreditToken size={12} /> {fmtInt(r.e)}
                    </span>
                  </span>
                </span>
                <span className="hidden items-center justify-end gap-1.5 text-[13px] font-semibold tabular-nums text-[#30456F] sm:flex">
                  <Eye size={14} className="text-[#93A1BD]" aria-hidden="true" /> {fmtCompact(r.v)}
                </span>
                <span className="hidden items-center justify-end gap-1.5 text-[13.5px] font-extrabold tabular-nums text-[#172B60] sm:flex">
                  <CreditToken size={13} /> {fmtInt(r.e)}
                </span>
                <span className="hidden items-center justify-end gap-1 text-[11.5px] font-bold tabular-nums text-[#0B8B86] sm:flex">
                  {r.delta && (
                    <span className={`flex items-center gap-0.5 rounded-full px-1.5 py-0.5 ${r.delta.startsWith("-") ? "bg-[#F1F4F9] text-[#7E8CA8]" : "bg-[#ECFAF7] text-[#0B8B86]"}`}>
                      <TrendingUp size={11} aria-hidden="true" className={r.delta.startsWith("-") ? "rotate-180" : ""} />
                      {r.delta}
                    </span>
                  )}
                </span>
                {/* mobile credits */}
                <span className="flex items-center justify-end gap-1 text-[13.5px] font-extrabold tabular-nums text-[#172B60] sm:hidden">
                  <CreditToken size={13} /> {fmtInt(r.e)}
                </span>
              </li>
            );
          })}
        </ol>
        <div className="lb-yourank mt-3 flex items-center justify-between rounded-2xl border border-[#11C5BE]/30 bg-white px-4 py-3 sm:px-5">
          <p className="text-[13px] font-semibold text-[#30456F]">
            Your rank <strong className="font-extrabold text-[#172B60]">#5</strong>
            <span className="ml-2 hidden text-[#7E8CA8] sm:inline">412.8K verified views · 2,588 credits earned</span>
          </p>
          <span className="rounded-full bg-[#ECFAF7] px-2.5 py-1 text-[11.5px] font-bold tabular-nums text-[#0B8B86]">▲ 5 this week</span>
        </div>
      </section>
    </div>
  );
}

/* ---------------- PROFILE ---------------- */
export function ProfilePage() {
  return wrap(
    <>
      <PageHead kicker="Profile" title={`${MOCK_USER.displayName} · ${MOCK_USER.handle}`} lede={`Connected to X · member since ${MOCK_USER.memberSince}.`} />
      <div className="mt-6 grid gap-3 sm:grid-cols-4">
        {[
          { l: "Credits", v: fmtInt(MOCK_USER.available) },
          { l: "Total earned", v: fmtInt(MOCK_USER.earnedTotal) },
          { l: "Views generated", v: fmtCompact(MOCK_USER.viewsGenerated) },
          { l: "Promoted / Created", v: `${MOCK_USER.campaignsPromoted} / ${MOCK_USER.campaignsCreated}` },
        ].map((s) => (
          <div key={s.l} className="rounded-2xl border border-[#22396F]/10 bg-white p-4">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#22396F]/45">{s.l}</p>
            <p className="mt-1 text-[20px] font-extrabold tabular-nums text-[#22396F]">{s.v}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2.5">
        <Link to="/app/mine" className="rounded-xl bg-[#22396F] px-5 py-2.5 text-[13.5px] font-bold text-white">My promotions</Link>
        <Link to="/app/earnings" className="rounded-xl border border-[#22396F]/15 bg-white px-5 py-2.5 text-[13.5px] font-bold text-[#22396F]">My earnings</Link>
        <Link to="/app/credits" className="rounded-xl border border-[#22396F]/15 bg-white px-5 py-2.5 text-[13.5px] font-bold text-[#22396F]">Activity</Link>
      </div>
    </>
  );
}

export function TopBromotersCard() {
  return (
    <aside className="rounded-2xl border border-[#22396F]/10 bg-white p-5" aria-label="Top Bromoters">
      <h2 className="text-[14px] font-extrabold text-[#22396F]">Top Bromoters</h2>
      <ol className="mt-2">
        {TOP_BROMOTERS.map((b, i) => (
          <li key={b.handle} className="flex items-center gap-2.5 border-t border-[#22396F]/6 py-2.5 first:border-0">
            <span className="w-4 text-[12px] font-bold text-[#22396F]/35">{i + 1}</span>
            <span className="flex-1 truncate text-[13px] font-semibold text-[#22396F]/80">{b.handle}</span>
            <span className="flex items-center gap-1.5 text-[13px] font-extrabold tabular-nums text-[#22396F]"><CreditToken size={13} /> {fmtCompact(b.earned)}</span>
          </li>
        ))}
      </ol>
    </aside>
  );
}
