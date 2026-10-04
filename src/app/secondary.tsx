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
export function LeaderboardPage() {
  const rows = [
    { h: "@buildwithsam", v: 1200000, e: 18420 },
    { h: "@mariacodes", v: 980000, e: 15240 },
    { h: "@foundermax", v: 740000, e: 11820 },
    { h: "@pixelnina", v: 410000, e: 6720 },
    { h: "@kledi", v: 412800, e: 2588 },
  ];
  return wrap(
    <>
      <PageHead kicker="Leaderboard" title="Top Bromoters." lede="Ranked by verified views and credits earned. Competitive, professional — distribution skill compounds." />
      <ol className="mt-6 overflow-hidden rounded-2xl border border-[#22396F]/10 bg-white">
        {rows.map((r, i) => (
          <li key={r.h} className={`grid grid-cols-[28px_minmax(0,1fr)_auto_auto] items-center gap-3 px-5 py-3.5 ${i > 0 ? "border-t border-[#22396F]/6" : ""} ${r.h === "@kledi" ? "shadow-[inset_3px_0_0_#00C6C1]" : ""}`}>
            <span className="text-[13px] font-extrabold tabular-nums text-[#22396F]/35">{i + 1}</span>
            <span className="truncate text-[14px] font-bold text-[#22396F]">{r.h}{r.h === "@kledi" && <span className="ml-2 rounded-full border border-[#00C6C1]/50 bg-white px-2 py-0.5 text-[10.5px] font-bold uppercase">You</span>}</span>
            <span className="text-[12.5px] tabular-nums text-[#22396F]/55">{fmtCompact(r.v)} views</span>
            <span className="flex items-center gap-1.5 text-[13.5px] font-extrabold tabular-nums text-[#22396F]"><CreditToken size={13} /> {fmtInt(r.e)}</span>
          </li>
        ))}
      </ol>
    </>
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
