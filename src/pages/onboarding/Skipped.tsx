import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Card, OnboardingShell } from "../../components/OnboardingShell";
import { useAuth } from "../../lib/auth";
import { api } from "../../lib/api";

/** Landed here after skipping Genesis: connected, but no credits claimed. */
export function SkippedPage() {
  const { loading, data } = useAuth();
  const nav = useNavigate();
  const [reward, setReward] = useState<number | null>(null);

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
    return () => {
      alive = false;
    };
  }, []);

  if (loading || !data?.user) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[var(--bg)]">
        <p className="text-[14px] text-[var(--ink)]/70">Loading…</p>
      </div>
    );
  }

  return (
    <OnboardingShell
      step="Connected — no credits claimed"
      title="You're connected."
      lede="You skipped the Genesis post, so no credits were claimed. Your spot is saved — claim whenever you're ready."
    >
      <Card>
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--ink)]/60">
          Waiting for you
        </p>
        <p className="mt-1 text-[26px] font-extrabold tracking-[-0.02em] text-[var(--ink)] tabular-nums">
          +{(reward ?? 250).toLocaleString("en-US")} <span className="text-[15px]">Bromote credits</span>
        </p>
        <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--ink)]/70">
          Connected as @{data.user.xUsername}. Post about joining Bromote any time to unlock your Genesis reward.
        </p>
        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={() => nav("/onboarding/genesis")}
            className="btn-primary flex h-12 flex-1 items-center justify-center gap-2 rounded-xl px-6 text-[15px] font-semibold text-[var(--on-accent)]"
          >
            Claim my credits
            <ArrowRight className="h-5 w-5 text-[var(--on-accent)]/70" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => nav("/")}
            className="flex h-12 flex-1 items-center justify-center rounded-xl border border-[var(--accent)]/40 px-6 text-[14.5px] font-semibold text-[var(--ink)]/80 transition-colors hover:bg-[var(--accent)]/15"
          >
            Back to home
          </button>
        </div>
      </Card>
    </OnboardingShell>
  );
}
