import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Check, Copy, Loader2 } from "lucide-react";
import { Card, ErrorNote, OnboardingShell } from "../../components/OnboardingShell";
import { useAuth } from "../../lib/auth";
import { api } from "../../lib/api";

export function GenesisPage() {
  const { loading, data } = useAuth();
  const nav = useNavigate();
  const [status, setStatus] = useState<null | {
    reward: number;
    avgViews: number | null;
    postTemplate: string;
    composeUrl: string;
  }>(null);
  const [starting, setStarting] = useState(true);
  const [copied, setCopied] = useState(false);
  const [skipping, setSkipping] = useState(false);
  const [scoring, setScoring] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && (!data || !data.authenticated)) nav("/", { replace: true });
    else if (!loading && data?.user?.redeemed) nav("/onboarding/success", { replace: true });
  }, [loading, data, nav]);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const s = await api.genesisStart();
        if (!alive) return;
        // Score reach once (one $0.001 timeline read, cached server-side).
        try {
          const scored = await api.genesisScore();
          if (!alive) return;
          setStatus({ reward: scored.reward, avgViews: scored.avgViews, postTemplate: s.postTemplate, composeUrl: s.composeUrl });
        } catch (scoreErr) {
          if (!alive) return;
          // Show the page with the fallback reward; user can retry scoring.
          setStatus({ reward: s.reward, avgViews: null, postTemplate: s.postTemplate, composeUrl: s.composeUrl });
          setError(scoreErr instanceof Error ? scoreErr.message : "Could not check your reach.");
        }
      } catch (e) {
        if (alive) setError(e instanceof Error ? e.message : "Could not start Genesis step.");
      } finally {
        if (alive) setStarting(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  async function retryScore(refresh = false) {
    if (scoring) return;
    setScoring(true);
    setError(null);
    try {
      const scored = await api.genesisScore(refresh);
      setStatus((prev) =>
        prev ? { ...prev, reward: scored.reward, avgViews: scored.avgViews } : prev
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not check your reach.");
    } finally {
      setScoring(false);
    }
  }

  async function skip() {
    if (skipping) return;
    setSkipping(true);
    setError(null);
    try {
      await api.genesisSkip();
      nav("/onboarding/skipped");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not skip.");
      setSkipping(false);
    }
  }
  async function copy() {
    if (!status) return;
    try {
      await navigator.clipboard.writeText(status.postTemplate);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setError("Copy failed - select the text manually.");
    }
  }

  if (loading || starting || !status) {
    return (
      <OnboardingShell
        step="Step 2 of 3 · Earn your Genesis credits"
        title="You're in the Genesis Pool."
        lede="Make one post with your bromote.app link to unlock your initial credits."
      >
        <Card>
          <p className="text-[14px] text-[var(--ink)]/70">
            {error ? error : "Preparing your Genesis post…"}
          </p>
          {error && <ErrorNote message={error} />}
        </Card>
      </OnboardingShell>
    );
  }

  return (
    <OnboardingShell
      step="Step 2 of 3 · Earn your Genesis credits"
      title="You're in the Genesis Pool."
      lede="Make one post with your bromote.app link to unlock your initial credits."
    >
      <Card>
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--ink)]/60">
          Genesis reward
        </p>
        <p className="mt-1 text-[34px] font-extrabold tracking-[-0.03em] text-[var(--ink)] tabular-nums">
          +{status.reward.toLocaleString("en-US")}{" "}
          <span className="text-[18px] font-bold">Bromote credits</span>
        </p>
        {status.avgViews != null ? (
          <p className="mt-1 text-[12.5px] text-[var(--ink)]/60">
            Based on ~{Math.round(status.avgViews).toLocaleString("en-US")} average views on your recent posts.
          </p>
        ) : (
          <p className="mt-1 text-[12.5px] text-[var(--ink)]/60">
            Reach check pending -{" "}
            <button
              type="button"
              onClick={() => retryScore()}
              disabled={scoring}
              className="font-semibold underline underline-offset-4 hover:text-[var(--ink)] disabled:opacity-60"
            >
              {scoring ? "checking…" : "check my reach"}
            </button>{" "}
            to unlock your full tier.
          </p>
        )}

        <div className="mt-4 rounded-xl border border-[var(--accent)]/25 bg-[var(--bg)]/60 p-4">
          <p className="whitespace-nowrap text-[10.5px] font-medium uppercase tracking-[0.06em] text-[var(--ink)]/50">
            Suggested post - edit it in your own voice
          </p>
          <p className="mt-2 text-[14.5px] leading-relaxed text-[var(--ink)]">{status.postTemplate}</p>
        </div>

        <ErrorNote message={error} />

        <div className="mt-4 flex flex-col items-center gap-2.5 sm:flex-row sm:items-stretch">
          <button
            type="button"
            onClick={copy}
            className="flex h-[54px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--action)]/60 px-6 text-[14.5px] font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--action)]/10 sm:w-auto sm:flex-1"
          >
            {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            {copied ? "Copied" : "Copy post"}
          </button>
          <a
            href={status.composeUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-primary flex h-[54px] w-full items-center justify-center gap-2 rounded-xl px-6 text-[15px] font-semibold text-[var(--on-accent)] sm:w-auto sm:flex-1"
          >
            Post on X to claim credits!
            <ArrowRight className="h-5 w-5 text-[var(--on-accent)]/70" aria-hidden="true" />
          </a>
        </div>

        <button
          type="button"
          onClick={() => nav("/onboarding/verify")}
          className="mt-3 w-full text-center text-[13.5px] font-medium text-[var(--ink)]/70 underline-offset-4 hover:text-[var(--ink)] hover:underline"
        >
          I&apos;ve published it - verify my post →
        </button>
        <p className="mt-2 text-center text-[12px] text-[var(--ink)]/50">
          Opening the composer doesn&apos;t count - you must publish the post on X first.
        </p>
        <div className="mt-4 border-t border-[var(--accent)]/25 pt-4 text-center">
          <button
            type="button"
            onClick={skip}
            disabled={skipping}
            className="text-[13px] font-medium text-[var(--ink)]/50 underline-offset-4 hover:text-[var(--ink)]/80 hover:underline disabled:opacity-60"
          >
            {skipping ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Skipping…
              </span>
            ) : (
              "Skip for now - continue without claiming credits"
            )}
          </button>
        </div>
      </Card>
    </OnboardingShell>
  );
}
