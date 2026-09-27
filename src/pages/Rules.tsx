import { Link } from "react-router-dom";
import { BadgeCheck, Coins, Flag, Heart, Megaphone, Scale, ShieldCheck, UserCheck } from "lucide-react";
import { PageShell } from "../components/PageShell";
import { useLegalMeta } from "./legal/legal";

const GROUPS: { heading: string; items: string[]; icon: typeof ShieldCheck }[] = [
  {
    heading: "Promote selectively",
    icon: Heart,
    items: [
      "Share products you genuinely like.",
      "Bromote is not designed to turn your X timeline into an advertising feed.",
      "Bromote at your own pace — once a day, once a week, once a month, or only when something genuinely fits your audience.",
    ],
  },
  {
    heading: "Real accounts",
    icon: ShieldCheck,
    items: [
      "Real, active X accounts only.",
      "Accounts are analyzed and verified.",
      "No fake accounts, bot farms, or purchased engagement.",
      "No impersonation of another person, company, or X account.",
      "Accounts attempting to farm credits can be restricted or removed.",
    ],
  },
  {
    heading: "No engagement farming",
    icon: UserCheck,
    items: [
      "No credits for likes.",
      "No credits for reposts.",
      "No credits for replies.",
      "No credits for follows.",
      "No artificial views.",
      "No like-for-like behavior.",
      "No repost-for-repost behavior.",
    ],
  },
  {
    heading: "Independent posts",
    icon: Megaphone,
    items: [
      "Promotional posts should feel like genuine independent recommendations.",
      "Suggested copy may be edited — use your own voice.",
      "No identical mass copy across promotions.",
      "Bromote promotions should be selective and genuine.",
    ],
  },
  {
    heading: "Genuine campaigns",
    icon: BadgeCheck,
    items: [
      "No spam campaigns.",
      "No fraud, scams, illegal products, or malicious content.",
      "No misleading claims or abusive activity.",
      "Bromote may review or reject campaigns.",
    ],
  },
  {
    heading: "No manipulation",
    icon: Scale,
    items: [
      "No attempts to game account tiers, views, or credit calculations.",
      "No attempts to bypass campaign verification or redemption systems.",
      "No duplicate rewards — one eligible action cannot be redeemed repeatedly.",
    ],
  },
  {
    heading: "Respect X",
    icon: Flag,
    items: [
      "Users remain responsible for complying with X rules.",
      "You remain responsible for what you publish.",
      "Bromote is independent and not affiliated with X Corp.",
    ],
  },
  {
    heading: "Credits",
    icon: Coins,
    items: [
      "Credits cannot be purchased.",
      "Credits are earned through valid distribution only.",
      "Credits have no cash value and cannot be withdrawn, sold, or transferred outside Bromote.",
    ],
  },
];

export function RulesPage() {
  useLegalMeta(
    "Rules",
    "The Bromote rules: selective promotion, real accounts, no engagement farming, and how credits stay honest."
  );
  return (
    <PageShell
      title="Bromote Rules"
      lede="Bromote rewards genuine distribution. Everything below keeps the network honest."
    >
      <div className="space-y-3">
        {GROUPS.map((group, gi) => {
          const Icon = group.icon;
          const isChips = group.heading === "No engagement farming";
          return (
            <section
              key={group.heading}
              className="rounded-2xl border border-[var(--accent)]/20 bg-[var(--surface)] p-5 sm:p-6"
            >
              <div className="flex items-center gap-3.5">
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--accent)]/25 bg-[var(--accent)]/10 text-[var(--ink)]/80"
                >
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <div className="flex flex-1 items-baseline justify-between gap-3">
                  <h2 className="text-[15.5px] font-semibold text-[var(--ink)]">
                    {group.heading}
                  </h2>
                  <span
                    aria-hidden="true"
                    className="text-[12.5px] font-semibold tabular-nums text-[var(--ink)]/35"
                  >
                    {String(gi + 1).padStart(2, "0")}
                  </span>
                </div>
              </div>

              {isChips ? (
                <ul className="mt-4 flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="rounded-full border border-[var(--accent)]/25 bg-[var(--bg)]/50 px-3.5 py-1.5 text-[13.5px] leading-relaxed text-[var(--ink)]/75"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <ul className="mt-4 space-y-2 border-t border-[var(--accent)]/15 pt-4">
                  {group.items.map((item) => (
                    <li key={item} className="flex gap-3 text-[14.5px] text-[var(--ink)]/70">
                      <span
                        aria-hidden="true"
                        className="mt-[9px] h-1 w-1 shrink-0 rounded-full"
                        style={{ background: "var(--accent)" }}
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>

      <p className="mt-10 rounded-2xl border border-[var(--accent)]/20 bg-[var(--surface)]/60 px-5 py-4 text-[14px] leading-relaxed text-[var(--ink)]/75 sm:px-6">
        Bromote may suspend accounts or reverse credits when activity clearly violates these
        rules. How credits work is explained in the{" "}
        <Link to="/credits" className="font-semibold text-[var(--ink)] underline underline-offset-4">
          Credits Policy
        </Link>
        .
      </p>

      <nav
        aria-label="Related pages"
        className="grid gap-2 border-t border-[var(--accent)]/20 pt-6 sm:grid-cols-2 mt-10"
      >
        <Link
          to="/how-it-works"
          className="rounded-xl border border-[var(--accent)]/20 bg-[var(--surface)] px-4 py-3.5 text-[14.5px] text-[var(--ink)]/80 transition-colors hover:text-[var(--ink)]"
        >
          <span className="block text-[12px] uppercase tracking-[0.18em] text-[var(--ink)]/40">
            See also
          </span>
          <span className="mt-0.5 block font-semibold">
            How it works <span aria-hidden="true">→</span>
          </span>
        </Link>
        <Link
          to="/about"
          className="rounded-xl border border-[var(--accent)]/20 bg-[var(--surface)] px-4 py-3.5 text-[14.5px] text-[var(--ink)]/80 transition-colors hover:text-[var(--ink)]"
        >
          <span className="block text-[12px] uppercase tracking-[0.18em] text-[var(--ink)]/40">
            See also
          </span>
          <span className="mt-0.5 block font-semibold">
            About <span aria-hidden="true">→</span>
          </span>
        </Link>
      </nav>
    </PageShell>
  );
}
