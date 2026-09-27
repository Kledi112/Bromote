import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BadgeCheck, Loader2, Radar } from "lucide-react";
import { Card, ErrorNote, OnboardingShell } from "../../components/OnboardingShell";
import { useAuth } from "../../lib/auth";
import { api } from "../../lib/api";

export function VerifyPage() {
  const { loading, data, refresh } = useAuth();
  const nav = useNavigate();
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [autoBusy, setAutoBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && (!data || !data.authenticated)) nav("/", { replace: true });
    else if (!loading && data?.user?.redeemed) nav("/onboarding/success", { replace: true });
  }, [loading, data, nav]);

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await api.genesisVerify(url.trim());
      await refresh();
      nav("/onboarding/success", { replace: true });
    } catch (err) {
      const code = (err as { code?: string }).code;
      if (code === "ALREADY_REDEEMED") {
        await refresh();
        nav("/onboarding/success", { replace: true });
        return;
      }
      setError(err instanceof Error ? err.message : "Verification failed.");
      setBusy(false);
    }
  }

  async function autoCheck() {
    if (autoBusy || busy) return;
    setAutoBusy(true);
    setError(null);
    try {
      await api.genesisVerifyAuto();
      await refresh();
      nav("/onboarding/success", { replace: true });
    } catch (err) {
      const code = (err as { code?: string }).code;
      if (code === "ALREADY_REDEEMED") {
        await refresh();
        nav("/onboarding/success", { replace: true });
        return;
      }
      setError(err instanceof Error ? err.message : "Automatic check failed.");
      setAutoBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[var(--bg)]">
        <p className="text-[14px] text-[var(--ink)]/70">Loading…</p>
      </div>
    );
  }

  return (
    <OnboardingShell
      step="Step 3 of 3 · Verify your post"
      title="Did you post it?"
      lede="We'll look for your Genesis post automatically - or paste the link manually."
    >
      <Card>
        <button
          type="button"
          onClick={autoCheck}
          disabled={autoBusy || busy}
          className="btn-primary flex h-12 w-full items-center justify-center gap-2 rounded-xl px-6 text-[15px] font-semibold text-[var(--on-accent)] disabled:opacity-60"
        >
          {autoBusy ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              Checking your recent posts…
            </>
          ) : (
            <>
              <Radar className="h-5 w-5" aria-hidden="true" />
              Find my post automatically
            </>
          )}
        </button>
        <p className="mt-2 text-center text-[12px] text-[var(--ink)]/50">
          Scans your latest posts for one with your bromote.app link. New posts can take a minute to appear.
        </p>

        <div className="my-5 flex items-center gap-3" aria-hidden="true">
          <span className="h-px flex-1 bg-[var(--accent)]/30" />
          <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--ink)]/50">
            or paste the link
          </span>
          <span className="h-px flex-1 bg-[var(--accent)]/30" />
        </div>

        <form onSubmit={verify}>
          <label htmlFor="post-url" className="text-[13px] font-semibold text-[var(--ink)]">
            Paste your X post URL
          </label>
          <input
            id="post-url"
            type="url"
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://x.com/you/status/123456789"
            autoComplete="off"
            spellCheck={false}
            className="mt-2 h-12 w-full rounded-xl border border-[var(--accent)]/40 bg-[var(--bg)]/70 px-4 text-[14.5px] text-[var(--ink)] placeholder:text-[var(--ink)]/35 focus:border-[var(--accent)] focus:outline-none"
          />
          <p className="mt-2 text-[12px] text-[var(--ink)]/50">
            The post must be public, written by your connected account after you started Genesis, and include a link to bromote.app.
          </p>
          <ErrorNote message={error} />
          <button
            type="submit"
            disabled={busy || autoBusy || !url.trim()}
            className="btn-primary mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl px-6 text-[15px] font-semibold text-[var(--on-accent)] disabled:opacity-60"
          >
            {busy ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                Verifying with X…
              </>
            ) : (
              <>
                <BadgeCheck className="h-5 w-5" aria-hidden="true" />
                Verify Post
              </>
            )}
          </button>
        </form>
      </Card>
    </OnboardingShell>
  );
}
