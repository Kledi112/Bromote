import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { Card, ErrorNote, OnboardingShell } from "../../components/OnboardingShell";
import { useAuth } from "../../lib/auth";
import { api } from "../../lib/api";

const inputCls =
  "mt-1.5 h-12 w-full rounded-xl border border-[var(--accent)]/40 bg-[var(--bg)]/70 px-4 text-[14.5px] text-[var(--ink)] placeholder:text-[var(--ink)]/35 focus:border-[var(--accent)] focus:outline-none";

/** Landed here after skipping Genesis: connected, but no credits claimed. */
export function SkippedPage() {
  const { loading, data } = useAuth();
  const nav = useNavigate();
  const [reward, setReward] = useState<number | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [contactDone, setContactDone] = useState(false);
  const [contactBusy, setContactBusy] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && (!data || !data.authenticated || !data.user)) nav("/", { replace: true });
    else if (!loading && data?.user?.redeemed) nav("/onboarding/success", { replace: true });
  }, [loading, data, nav]);

  useEffect(() => {
    let alive = true;
    api
      .genesisStatus()
      .then((s) => {
        if (alive) setReward(s.reward);
      })
      .catch(() => {});
    api
      .contactGet()
      .then((c) => {
        if (!alive) return;
        setFirstName(c.firstName || "");
        setLastName(c.lastName || "");
        setEmail(c.email || "");
        if (c.completed) setContactDone(true);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  async function submitContact(e: React.FormEvent) {
    e.preventDefault();
    if (contactBusy) return;
    setContactBusy(true);
    setContactError(null);
    try {
      await api.contactSave({ firstName: firstName.trim(), lastName: lastName.trim(), email: email.trim(), consent });
      setContactDone(true);
    } catch (err) {
      setContactError(err instanceof Error ? err.message : "Could not save. Try again.");
      setContactBusy(false);
    }
  }

  if (loading || !data?.user) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[var(--bg)]">
        <p className="text-[14px] text-[var(--ink)]/70">Loading…</p>
      </div>
    );
  }

  return (
    <OnboardingShell
      step="Connected - no credits claimed"
      title="You're connected."
      lede="You skipped the Genesis post, so no credits were claimed. Your spot is saved - claim whenever you're ready."
    >
      <Card>
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--ink)]/60">
          Waiting for you
        </p>
        <p className="mt-1 text-[26px] font-extrabold tracking-[-0.02em] text-[var(--ink)] tabular-nums">
          +{(reward ?? 250).toLocaleString("en-US")} <span className="text-[15px]">Bromote credits</span>
        </p>
        <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--ink)]/70">
          Connected as @{data.user.xUsername}. Post with your bromote.app link any time to unlock your Genesis reward.
        </p>

        <div className="my-6 border-t border-[var(--accent)]/25" aria-hidden="true" />

        {contactDone ? (
          <>
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/25">
                <CheckCircle2 className="h-5 w-5 text-[var(--ink)]" aria-hidden="true" />
              </span>
              <p className="text-[14px] leading-relaxed text-[var(--ink)]/80">
                {email ? (
                  <>You&apos;re on the list - we&apos;ll reach you at <span className="font-semibold text-[var(--ink)]">{email}</span>.</>
                ) : (
                  <>You&apos;re on the list - we&apos;ll email you at launch.</>
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => nav("/onboarding/genesis")}
              className="mt-5 flex h-[53px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--accent)]/40 px-6 text-[14.5px] font-semibold text-[var(--ink)]/80 transition-colors hover:bg-[var(--accent)]/15"
            >
              Claim my credits
              <ArrowRight className="h-5 w-5 text-[var(--ink)]/50" aria-hidden="true" />
            </button>
          </>
        ) : (
          <>
            <p className="text-[15px] font-bold text-[var(--ink)]">Stay in the loop - no credits needed.</p>
            <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink)]/60">
              Leave your email and we&apos;ll notify you at launch. You can still claim your Genesis credits anytime.
            </p>
            <form onSubmit={submitContact} className="mt-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="skipped-first-name" className="text-[13px] font-semibold text-[var(--ink)]">
                    First name
                  </label>
                  <input
                    id="skipped-first-name"
                    type="text"
                    required
                    maxLength={80}
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Ada"
                    autoComplete="given-name"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="skipped-last-name" className="text-[13px] font-semibold text-[var(--ink)]">
                    Last name
                  </label>
                  <input
                    id="skipped-last-name"
                    type="text"
                    required
                    maxLength={80}
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Lovelace"
                    autoComplete="family-name"
                    className={inputCls}
                  />
                </div>
              </div>
              <div className="mt-4">
                <label htmlFor="skipped-email" className="text-[13px] font-semibold text-[var(--ink)]">
                  Email
                </label>
                <input
                  id="skipped-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className={inputCls}
                />
              </div>
              <label htmlFor="skipped-consent" className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--accent)]/25 bg-[var(--bg)]/60 p-4">
                <input
                  id="skipped-consent"
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0 accent-[var(--accent)]"
                />
                <span className="text-[13px] leading-relaxed text-[var(--ink)]/80">
                  I accept receiving emails from Bromote about the launch and product updates.
                </span>
              </label>
              <ErrorNote message={contactError} />
              <button
                type="submit"
                disabled={contactBusy}
                className="btn-primary mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl px-6 text-[15px] font-semibold text-[var(--on-accent)] disabled:opacity-60"
              >
                {contactBusy ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    Saving…
                  </>
                ) : (
                  "Notify me at launch"
                )}
              </button>
              <button
                type="button"
                onClick={() => nav("/onboarding/genesis")}
                className="mt-2.5 flex h-[53px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--accent)]/40 px-6 text-[14.5px] font-semibold text-[var(--ink)]/80 transition-colors hover:bg-[var(--accent)]/15"
              >
                Claim my credits
                <ArrowRight className="h-5 w-5 text-[var(--ink)]/50" aria-hidden="true" />
              </button>
            </form>
          </>
        )}
      </Card>
    </OnboardingShell>
  );
}
