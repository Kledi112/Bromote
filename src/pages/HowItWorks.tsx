import { Link } from "react-router-dom";
import { PageShell } from "../components/PageShell";

const STEPS = [
  {
    title: "Connect your real X account",
    body: "Joining starts with a real, active X account connected with read-only access (users.read + tweet.read). Bromote can never post, DM, or follow as you — you publish everything yourself, and you can disconnect anytime.",
  },
  {
    title: "Bromote products you genuinely like",
    body: "Browse campaigns from other founders and promote only the products you would honestly recommend.",
  },
  {
    title: "Earn credits from valid promotions",
    body: "Each verified promotion earns credits. Only genuine, relevant distribution counts.",
  },
  {
    title: "Build your credit balance",
    body: "Credits remain stored in your account until you need them. There is no expiry pressure and no bidding.",
  },
  {
    title: "Publish anywhere you like",
    body: "Ship your own launch, product update, waitlist, or important announcement on Product Hunt, your own website, or any platform.",
  },
  {
    title: "Bring it to Bromote",
    body: "Submit your published page as a campaign so founders can find it and share it.",
  },
  {
    title: "Spend your earned credits",
    body: "Allocate credits to your campaign. Credits cannot be bought, only earned through valid distribution.",
  },
  {
    title: "Founders distribute it for you",
    body: "Bromote matches your campaign by relevance and distributes it to founders whose audiences fit.",
  },
];

const PHASES: { label: string; from: number; to: number }[] = [
  { label: "Join", from: 0, to: 0 },
  { label: "Earn", from: 1, to: 3 },
  { label: "Launch", from: 4, to: 7 },
];

const NOTES = [
  "You never need to promote everything. Promote selectively.",
  "Campaigns are matched by relevance, not by whoever shouts loudest.",
  "Credits live in your account until you spend them.",
];

export function HowItWorksPage() {
  return (
    <PageShell
      lede="A simple loop: promote products you genuinely like, earn credits, then spend them when your own project needs distribution."
    >
      <div className="space-y-8">
        {PHASES.map((phase, pi) => (
          <section key={phase.label} aria-label={phase.label}>
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="text-[12px] font-semibold tabular-nums tracking-[0.18em] text-[var(--ink)]/40"
              >
                {String(pi + 1).padStart(2, "0")}
              </span>
              <h2 className="text-[12px] font-medium uppercase tracking-[0.22em] text-[var(--ink)]/55">
                {phase.label}
              </h2>
              <span aria-hidden="true" className="h-px flex-1 bg-[var(--accent)]/20" />
            </div>

            <ol className="relative mt-4 space-y-2 before:absolute before:bottom-6 before:left-[33px] before:top-6 before:w-px before:bg-[var(--accent)]/25 sm:before:left-[37px]">
              {STEPS.slice(phase.from, phase.to + 1).map((step, si) => {
                const n = phase.from + si;
                return (
                  <li
                    key={step.title}
                    className="relative flex gap-4 rounded-2xl border border-[var(--accent)]/20 bg-[var(--surface)] p-5 sm:gap-5 sm:p-6"
                  >
                    <span
                      aria-hidden="true"
                      className="z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--accent)]/25 bg-[var(--bg)] text-[14px] font-semibold tabular-nums text-[var(--ink)]"
                    >
                      {n + 1}
                    </span>
                    <span>
                      <span className="block text-[15.5px] font-semibold text-[var(--ink)]">
                        {step.title}
                      </span>
                      <span className="mt-1 block text-[14.5px] leading-relaxed text-[var(--ink)]/70">
                        {step.body}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>

      <div className="mt-10 border-t border-[var(--accent)]/20 pt-8">
        <p className="text-[12px] font-medium uppercase tracking-[0.22em] text-[var(--ink)]/50">
          Keep in mind
        </p>
        <ul className="mt-4 grid gap-2 sm:grid-cols-3">
          {NOTES.map((note) => (
            <li
              key={note}
              className="rounded-2xl border border-[var(--accent)]/20 bg-[var(--surface)]/60 px-4 py-4 text-[14px] leading-relaxed text-[var(--ink)]/75"
            >
              {note}
            </li>
          ))}
        </ul>
      </div>

      <nav
        aria-label="Related pages"
        className="grid gap-2 border-t border-[var(--accent)]/20 pt-6 sm:grid-cols-2 mt-10"
      >
        <Link
          to="/rules"
          className="rounded-xl border border-[var(--accent)]/20 bg-[var(--surface)] px-4 py-3.5 text-[14.5px] text-[var(--ink)]/80 transition-colors hover:text-[var(--ink)]"
        >
          <span className="block text-[12px] uppercase tracking-[0.18em] text-[var(--ink)]/40">
            Next
          </span>
          <span className="mt-0.5 block font-semibold">
            Rules <span aria-hidden="true">→</span>
          </span>
        </Link>
        <Link
          to="/about"
          className="rounded-xl border border-[var(--accent)]/20 bg-[var(--surface)] px-4 py-3.5 text-[14.5px] text-[var(--ink)]/80 transition-colors hover:text-[var(--ink)]"
        >
          <span className="block text-[12px] uppercase tracking-[0.18em] text-[var(--ink)]/40">
            Keep reading
          </span>
          <span className="mt-0.5 block font-semibold">
            About <span aria-hidden="true">→</span>
          </span>
        </Link>
      </nav>
    </PageShell>
  );
}
