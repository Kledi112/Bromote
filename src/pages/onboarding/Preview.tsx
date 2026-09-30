import { Link } from "react-router-dom";
import { ArrowLeftRight, ArrowRight, BadgeCheck, Check, Copy, Info, PartyPopper, Radar } from "lucide-react";
import { Card, OnboardingShell } from "../../components/OnboardingShell";
import { XLogo } from "../../components/Logo";
import { X_DISPLAY, X_URL } from "../../config/social";

const MOCK_USER = {
  displayName: "Preview Founder",
  xUsername: "previewfounder",
  profileImageUrl: null as string | null,
};

const MOCK_GENESIS = {
  reward: 250,
  avgViews: 1234,
  postTemplate:
    "I just joined Bromote - founders boosting founders. Genesis pool is open, claiming my credits. https://bromote.app/",
  composeUrl: "https://x.com/intent/post?text=preview",
};

function PreviewBanner() {
  return (
    <div className="absolute left-1/2 top-2 z-40 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-full bg-amber-300/95 px-4 py-1.5 text-center text-[12px] font-semibold text-black shadow-lg">
      Preview - mock data, zero X API calls.{" "}
      <Link to="/preview/onboarding" className="underline underline-offset-2">
        All steps
      </Link>
    </div>
  );
}

export function PreviewIndex() {
  const steps = [
    ["/preview/onboarding/account", "Step 1 · Confirm your account"],
    ["/preview/onboarding/genesis", "Step 2 · Earn your Genesis credits"],
    ["/preview/onboarding/verify", "Step 3 · Verify your post"],
    ["/preview/onboarding/success", "Success · You're officially in"],
    ["/preview/onboarding/skipped", "Skipped · Connected, no credits"],
    ["/preview/onboarding/contact", "Last step · Stay in the loop"],
  ] as const;
  return (
    <OnboardingShell step="Dev preview" title="Onboarding preview." lede="Mock data only - no auth, no X calls, no credits spent. Open this on your phone to check mobile layout.">
      <PreviewBanner />
      <Card>
        <ul className="flex flex-col gap-2.5">
          {steps.map(([to, label]) => (
            <li key={to}>
              <Link
                to={to}
                className="flex h-12 items-center justify-between rounded-xl border border-[var(--accent)]/40 px-4 text-[14.5px] font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--accent)]/15"
              >
                {label}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[12.5px] leading-relaxed text-[var(--ink)]/60">
          Tip: on mobile Chrome → ⋮ → “Add to Home screen”, or just resize desktop DevTools to 390×844 to emulate.
        </p>
      </Card>
    </OnboardingShell>
  );
}

export function PreviewAccount() {
  return (
    <OnboardingShell
      step="Step 1 of 3 · Confirm your account"
      title="You're connected."
      lede="This is the X account you'll use to earn your Genesis credits. Make sure it's the one you want."
    >
      <PreviewBanner />
      <Card>
        <div className="flex items-center gap-5">
          <div className="flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-full bg-[var(--accent)]/25 text-[32px] font-bold text-[var(--ink)]">
            P
          </div>
          <div className="min-w-0">
            <p className="truncate text-[20px] font-bold leading-tight text-[var(--ink)]">{MOCK_USER.displayName}</p>
            <p className="mt-0.5 truncate text-[15px] text-[var(--ink)]/60">@{MOCK_USER.xUsername}</p>
            <p className="mt-2 flex items-center gap-2 text-[13.5px] text-[var(--ink)]/70">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--action)]">
                <Check className="h-4 w-4 text-[var(--accent)]" strokeWidth={3} aria-hidden="true" />
              </span>
              X account connected successfully.
            </p>
          </div>
        </div>

        <div className="my-5 border-t border-[var(--accent)]/25" aria-hidden="true" />

        <div className="flex items-start gap-3.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--ink)]/25">
            <Info className="h-[18px] w-[18px] text-[var(--ink)]/60" aria-hidden="true" />
          </span>
          <p className="text-[14px] leading-relaxed text-[var(--ink)]/60">
            One X account maps to one Bromote account. Credits and redemption history are preserved server-side.
          </p>
        </div>

        <div className="mt-5 flex flex-col-reverse items-center gap-3 sm:flex-row sm:items-stretch">
          <button
            type="button"
            className="flex h-[55px] w-full items-center justify-center gap-2.5 rounded-2xl border border-[var(--ink)]/25 px-6 text-[16px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--accent)]/15 sm:w-auto sm:flex-1"
          >
            <ArrowLeftRight className="h-5 w-5 text-[var(--ink)]/70" aria-hidden="true" />
            Use another account
          </button>
          <Link
            to="/preview/onboarding/genesis"
            className="btn-primary flex h-[55px] w-full items-center justify-center gap-2.5 rounded-2xl px-6 text-[17px] font-semibold text-[var(--on-accent)] sm:w-auto sm:flex-1"
          >
            Continue
            <ArrowRight className="h-5 w-5 text-[var(--on-accent)]/80" aria-hidden="true" />
          </Link>
        </div>
      </Card>
    </OnboardingShell>
  );
}

export function PreviewGenesis() {
  return (
    <OnboardingShell
      step="Step 2 of 3 · Earn your Genesis credits"
      title="You're in the Genesis Pool."
      lede="Make one post with your bromote.app link to unlock your initial credits."
    >
      <PreviewBanner />
      <Card>
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--ink)]/60">Genesis reward</p>
        <p className="mt-1 text-[34px] font-extrabold tracking-[-0.03em] text-[var(--ink)] tabular-nums">
          +{MOCK_GENESIS.reward.toLocaleString("en-US")} <span className="text-[18px] font-bold">Bromote credits</span>
        </p>
        <p className="mt-1 text-[12.5px] text-[var(--ink)]/60">
          Based on ~{MOCK_GENESIS.avgViews.toLocaleString("en-US")} average views on your recent posts.
        </p>
        <div className="mt-4 rounded-xl border border-[var(--accent)]/25 bg-[var(--bg)]/60 p-4">
          <p className="whitespace-nowrap text-[10.5px] font-medium uppercase tracking-[0.06em] text-[var(--ink)]/50">
            Suggested post - edit it in your own voice
          </p>
          <p className="mt-2 text-[14.5px] leading-relaxed text-[var(--ink)]">{MOCK_GENESIS.postTemplate}</p>
        </div>
        <div className="mt-4 flex flex-col items-center gap-2.5 sm:flex-row sm:items-stretch">
          <button
            type="button"
            className="flex h-[54px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--action)]/60 px-6 text-[14.5px] font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--action)]/10 sm:w-auto sm:flex-1"
          >
            <Copy className="h-4 w-4" aria-hidden="true" />
            Copy post
          </button>
          <span className="btn-primary flex h-[54px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-6 text-[15px] font-semibold text-[var(--on-accent)] sm:w-auto sm:flex-1">
            <XLogo className="h-[18px] w-[18px]" />
            Post on X to claim credits!
            <ArrowRight className="h-5 w-5 text-[var(--on-accent)]/70" aria-hidden="true" />
          </span>
        </div>
        <Link
          to="/preview/onboarding/verify"
          className="mt-3 block w-full text-center text-[13.5px] font-medium text-[var(--ink)]/70 underline-offset-4 hover:text-[var(--ink)] hover:underline"
        >
          I&apos;ve published it - verify my post →
        </Link>
        <p className="mt-2 text-center text-[12px] text-[var(--ink)]/50">
          Opening the composer doesn&apos;t count - you must publish the post on X first.
        </p>
        <div className="mt-4 border-t border-[var(--accent)]/25 pt-4 text-center">
          <Link
            to="/preview/onboarding/skipped"
            className="text-[13px] font-medium text-[var(--ink)]/50 underline-offset-4 hover:text-[var(--ink)]/80 hover:underline"
          >
            Skip for now - continue without claiming credits
          </Link>
        </div>
      </Card>
    </OnboardingShell>
  );
}

export function PreviewVerify() {
  return (
    <OnboardingShell
      step="Step 3 of 3 · Verify your post"
      title="Did you post it?"
      lede="We'll look for your Genesis post automatically - or paste the link manually."
    >
      <PreviewBanner />
      <Card>
        <button
          type="button"
          className="btn-primary flex h-12 w-full items-center justify-center gap-2 rounded-xl px-6 text-[15px] font-semibold text-[var(--on-accent)]"
        >
          <Radar className="h-5 w-5" aria-hidden="true" />
          Find my post automatically
        </button>
        <p className="mt-2 text-center text-[12px] text-[var(--ink)]/50">
          Scans your latest posts for one with your bromote.app link. New posts can take a minute to appear.
        </p>
        <div className="my-5 flex items-center gap-3" aria-hidden="true">
          <span className="h-px flex-1 bg-[var(--accent)]/30" />
          <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--ink)]/50">or paste the link</span>
          <span className="h-px flex-1 bg-[var(--accent)]/30" />
        </div>
        <form onSubmit={(e) => e.preventDefault()}>
          <label htmlFor="preview-post-url" className="text-[13px] font-semibold text-[var(--ink)]">
            Paste your X post URL
          </label>
          <input
            id="preview-post-url"
            type="url"
            placeholder="https://x.com/you/status/123456789"
            autoComplete="off"
            spellCheck={false}
            className="mt-2 h-12 w-full rounded-xl border border-[var(--accent)]/40 bg-[var(--bg)]/70 px-4 text-[14.5px] text-[var(--ink)] placeholder:text-[var(--ink)]/35 focus:border-[var(--accent)] focus:outline-none"
          />
          <p className="mt-2 text-[12px] text-[var(--ink)]/50">
            The post must be public, written by your connected account after you started Genesis, and include a link to bromote.app.
          </p>
          <span className="btn-primary mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl px-6 text-[15px] font-semibold text-[var(--on-accent)]">
            <BadgeCheck className="h-5 w-5" aria-hidden="true" />
            Verify Post
          </span>
        </form>
      </Card>
    </OnboardingShell>
  );
}

export function PreviewSuccess() {
  return (
    <OnboardingShell
      step="Genesis redemption complete"
      title="You're officially in."
      lede="Your Genesis reward has been added to your Bromote account."
    >
      <PreviewBanner />
      <Card>
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent)]/25">
            <PartyPopper className="h-5 w-5 text-[var(--ink)]" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[26px] font-extrabold leading-none tracking-[-0.02em] text-[var(--ink)] tabular-nums">
              +250 <span className="text-[15px]">Bromote credits</span>
            </p>
            <p className="mt-1 text-[13px] text-[var(--ink)]/70">@{MOCK_USER.xUsername} · Genesis redemption complete</p>
          </div>
        </div>
        <div className="mt-5 rounded-xl border border-[var(--accent)]/25 p-4 text-center">
          <p className="text-[14.5px] font-semibold text-[var(--ink)]">Your credits are ready.</p>
          <p className="mt-1 text-[13.5px] text-[var(--ink)]/70">Bromote is opening soon.</p>
          <p className="mt-2 flex flex-wrap items-center justify-center gap-1.5 text-[13.5px] text-[var(--ink)]/70">
            <XLogo className="h-[15px] w-[15px] text-[var(--ink)]" />
            <span>
              Follow us on X for launch updates —{" "}
              <a
                href={X_URL}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[var(--ink)] underline underline-offset-4 hover:opacity-80"
              >
                {X_DISPLAY}
              </a>
            </span>
          </p>
        </div>
        <Link
          to="/preview/onboarding/contact"
          className="btn-primary mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl px-6 text-[15px] font-semibold text-[var(--on-accent)]"
        >
          Continue - last step
          <ArrowRight className="h-5 w-5 text-[var(--on-accent)]/70" aria-hidden="true" />
        </Link>
      </Card>
    </OnboardingShell>
  );
}

export function PreviewSkipped() {
  return (
    <OnboardingShell
      step="Connected - no credits claimed"
      title="You're connected."
      lede="You skipped the Genesis post, so no credits were claimed. Your spot is saved - claim whenever you're ready."
    >
      <PreviewBanner />
      <Card>
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--ink)]/60">Waiting for you</p>
        <p className="mt-1 text-[26px] font-extrabold tracking-[-0.02em] text-[var(--ink)] tabular-nums">
          +250 <span className="text-[15px]">Bromote credits</span>
        </p>
        <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--ink)]/70">
          Connected as @{MOCK_USER.xUsername}. Post with your bromote.app link any time to unlock your Genesis reward.
        </p>

        <div className="my-6 border-t border-[var(--accent)]/25" aria-hidden="true" />

        <p className="text-[15px] font-bold text-[var(--ink)]">Stay in the loop - no credits needed.</p>
        <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink)]/60">
          Leave your email and we&apos;ll notify you at launch. You can still claim your Genesis credits anytime.
        </p>
        <form onSubmit={(e) => e.preventDefault()} className="mt-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="preview-skipped-first-name" className="text-[13px] font-semibold text-[var(--ink)]">First name</label>
              <input id="preview-skipped-first-name" type="text" placeholder="Ada" autoComplete="given-name"
                className="mt-1.5 h-12 w-full rounded-xl border border-[var(--accent)]/40 bg-[var(--bg)]/70 px-4 text-[14.5px] text-[var(--ink)] placeholder:text-[var(--ink)]/35 focus:border-[var(--accent)] focus:outline-none" />
            </div>
            <div>
              <label htmlFor="preview-skipped-last-name" className="text-[13px] font-semibold text-[var(--ink)]">Last name</label>
              <input id="preview-skipped-last-name" type="text" placeholder="Lovelace" autoComplete="family-name"
                className="mt-1.5 h-12 w-full rounded-xl border border-[var(--accent)]/40 bg-[var(--bg)]/70 px-4 text-[14.5px] text-[var(--ink)] placeholder:text-[var(--ink)]/35 focus:border-[var(--accent)] focus:outline-none" />
            </div>
          </div>
          <div className="mt-4">
            <label htmlFor="preview-skipped-email" className="text-[13px] font-semibold text-[var(--ink)]">Email</label>
            <input id="preview-skipped-email" type="email" placeholder="you@example.com" autoComplete="email"
              className="mt-1.5 h-12 w-full rounded-xl border border-[var(--accent)]/40 bg-[var(--bg)]/70 px-4 text-[14.5px] text-[var(--ink)] placeholder:text-[var(--ink)]/35 focus:border-[var(--accent)] focus:outline-none" />
          </div>
          <label htmlFor="preview-skipped-consent" className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--accent)]/25 bg-[var(--bg)]/60 p-4">
            <input id="preview-skipped-consent" type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[var(--accent)]" />
            <span className="text-[13px] leading-relaxed text-[var(--ink)]/80">
              I accept receiving emails from Bromote about the launch and product updates.
            </span>
          </label>
          <button type="submit" className="btn-primary mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl px-6 text-[15px] font-semibold text-[var(--on-accent)]">
            Notify me at launch
          </button>
          <Link
            to="/preview/onboarding/genesis"
            className="mt-2.5 flex h-[53px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--accent)]/40 px-6 text-[14.5px] font-semibold text-[var(--ink)]/80 transition-colors hover:bg-[var(--accent)]/15"
          >
            Claim my credits
            <ArrowRight className="h-5 w-5 text-[var(--ink)]/50" aria-hidden="true" />
          </Link>
        </form>
      </Card>
    </OnboardingShell>
  );
}

export function PreviewContact() {
  return (
    <OnboardingShell
      step="Last step · Stay in the loop"
      title="Thank you for registering."
      lede="Leave your details and we'll email you when the platform launches - plus early marketing updates."
    >
      <PreviewBanner />
      <Card>
        <form onSubmit={(e) => e.preventDefault()}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="preview-first-name" className="text-[13px] font-semibold text-[var(--ink)]">First name</label>
              <input id="preview-first-name" type="text" placeholder="Ada" autoComplete="given-name"
                className="mt-1.5 h-12 w-full rounded-xl border border-[var(--accent)]/40 bg-[var(--bg)]/70 px-4 text-[14.5px] text-[var(--ink)] placeholder:text-[var(--ink)]/35 focus:border-[var(--accent)] focus:outline-none" />
            </div>
            <div>
              <label htmlFor="preview-last-name" className="text-[13px] font-semibold text-[var(--ink)]">Last name</label>
              <input id="preview-last-name" type="text" placeholder="Lovelace" autoComplete="family-name"
                className="mt-1.5 h-12 w-full rounded-xl border border-[var(--accent)]/40 bg-[var(--bg)]/70 px-4 text-[14.5px] text-[var(--ink)] placeholder:text-[var(--ink)]/35 focus:border-[var(--accent)] focus:outline-none" />
            </div>
          </div>
          <div className="mt-4">
            <label htmlFor="preview-email" className="text-[13px] font-semibold text-[var(--ink)]">Email</label>
            <input id="preview-email" type="email" placeholder="you@example.com" autoComplete="email"
              className="mt-1.5 h-12 w-full rounded-xl border border-[var(--accent)]/40 bg-[var(--bg)]/70 px-4 text-[14.5px] text-[var(--ink)] placeholder:text-[var(--ink)]/35 focus:border-[var(--accent)] focus:outline-none" />
          </div>
          <label htmlFor="preview-consent" className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--accent)]/25 bg-[var(--bg)]/60 p-4">
            <input id="preview-consent" type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[var(--accent)]" />
            <span className="text-[13px] leading-relaxed text-[var(--ink)]/80">
              I accept receiving emails from Bromote about the launch and product updates.
            </span>
          </label>
          <button type="submit" className="btn-primary mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl px-6 text-[15px] font-semibold text-[var(--on-accent)]">
            Notify me at launch
          </button>
        </form>
      </Card>
    </OnboardingShell>
  );
}

export function PreviewCheck() {
  return (
    <span className="hidden">
      <Check aria-hidden="true" />
    </span>
  );
}
