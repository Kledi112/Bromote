import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { Card, ErrorNote, OnboardingShell } from "../../components/OnboardingShell";
import { useAuth } from "../../lib/auth";
import { api } from "../../lib/api";

const inputCls =
  "mt-1.5 h-12 w-full rounded-xl border border-[var(--accent)]/40 bg-[var(--bg)]/70 px-4 text-[14.5px] text-[var(--ink)] placeholder:text-[var(--ink)]/35 focus:border-[var(--accent)] focus:outline-none";

/** Final step: thank-you + name/email with explicit marketing opt-in. */
export function ContactPage() {
  const { loading, data } = useAuth();
  const nav = useNavigate();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && (!data || !data.authenticated || !data.user)) nav("/", { replace: true });
    else if (!loading && data?.user && !data.user.redeemed) nav("/onboarding", { replace: true });
  }, [loading, data, nav]);

  useEffect(() => {
    let alive = true;
    api
      .contactGet()
      .then((c) => {
        if (!alive) return;
        setFirstName(c.firstName || "");
        setLastName(c.lastName || "");
        setEmail(c.email || "");
        if (c.completed) setDone(true);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await api.contactSave({ firstName: firstName.trim(), lastName: lastName.trim(), email: email.trim(), consent });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save. Try again.");
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[var(--bg)]">
        <p className="text-[14px] text-[var(--ink)]/70">Loading…</p>
      </div>
    );
  }

  if (done) {
    return (
      <OnboardingShell
        step="You're all set"
        title="Thank you for registering."
        lede="We'll email you the moment Bromote launches. Your Genesis credits are waiting."
      >
        <Card>
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent)]/25">
              <CheckCircle2 className="h-5 w-5 text-[var(--ink)]" aria-hidden="true" />
            </span>
            <p className="text-[14.5px] leading-relaxed text-[var(--ink)]/80">
              {email ? (
                <>We&apos;ll reach you at <span className="font-semibold text-[var(--ink)]">{email}</span>.</>
              ) : (
                <>You&apos;re on the list.</>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => nav("/")}
            className="btn-primary mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl px-6 text-[15px] font-semibold text-[var(--on-accent)]"
          >
            Back to home
            <ArrowRight className="h-5 w-5 text-[var(--on-accent)]/70" aria-hidden="true" />
          </button>
        </Card>
      </OnboardingShell>
    );
  }

  return (
    <OnboardingShell
      step="Last step · Stay in the loop"
      title="Thank you for registering."
      lede="Leave your details and we'll email you when the platform launches — plus early marketing updates."
    >
      <Card>
        <form onSubmit={submit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="first-name" className="text-[13px] font-semibold text-[var(--ink)]">
                First name
              </label>
              <input
                id="first-name"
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
              <label htmlFor="last-name" className="text-[13px] font-semibold text-[var(--ink)]">
                Last name
              </label>
              <input
                id="last-name"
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
            <label htmlFor="email" className="text-[13px] font-semibold text-[var(--ink)]">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              className={inputCls}
            />
          </div>

          <label htmlFor="consent" className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--accent)]/25 bg-[var(--bg)]/60 p-4">
            <input
              id="consent"
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-1 h-4 w-4 shrink-0 accent-[var(--accent)]"
            />
            <span className="text-[13px] leading-relaxed text-[var(--ink)]/80">
              I accept receiving emails from Bromote about the launch and product updates.
            </span>
          </label>

          <ErrorNote message={error} />
          <button
            type="submit"
            disabled={busy}
            className="btn-primary mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl px-6 text-[15px] font-semibold text-[var(--on-accent)] disabled:opacity-60"
          >
            {busy ? (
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
            onClick={() => nav("/")}
            className="mt-3 w-full text-center text-[13px] text-[var(--ink)]/50 underline-offset-4 hover:underline"
          >
            Skip for now
          </button>
        </form>
      </Card>
    </OnboardingShell>
  );
}
