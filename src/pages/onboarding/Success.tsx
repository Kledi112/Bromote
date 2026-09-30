import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, PartyPopper } from "lucide-react";
import { Card, OnboardingShell } from "../../components/OnboardingShell";
import { XLogo } from "../../components/Logo";
import { useAuth } from "../../lib/auth";
import { api } from "../../lib/api";
import { X_DISPLAY, X_URL } from "../../config/social";

export function SuccessPage() {
  const { loading, data, refresh } = useAuth();
  const nav = useNavigate();
  const [pool, setPool] = useState<null | { total: number; remaining: number; status: string }>(null);

  useEffect(() => {
    refresh();
    api
      .genesisStatus()
      .then((s) => setPool(s.pool))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!loading && (!data || !data.authenticated || !data.user)) nav("/", { replace: true });
  }, [loading, data, nav]);

  if (loading || !data?.user) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[var(--bg)]">
        <p className="text-[14px] text-[var(--ink)]/70">Loading…</p>
      </div>
    );
  }

  const u = data.user;
  const reward = u.redemption?.reward ?? u.genesisCredits ?? 0;

  return (
    <OnboardingShell
      step="Genesis redemption complete"
      title="You're officially in."
      lede="Your Genesis reward has been added to your Bromote account."
    >
      <Card>
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent)]/25">
            <PartyPopper className="h-5 w-5 text-[var(--ink)]" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[26px] font-extrabold leading-none tracking-[-0.02em] text-[var(--ink)] tabular-nums">
              +{Number(reward).toLocaleString("en-US")} <span className="text-[15px]">Bromote credits</span>
            </p>
            <p className="mt-1 text-[13px] text-[var(--ink)]/70">@{u.xUsername} · Genesis redemption complete</p>
          </div>
        </div>

        {pool && (
          <div className="mt-5 rounded-xl border border-[var(--accent)]/25 bg-[var(--bg)]/60 p-4">
            <div className="flex items-baseline justify-between">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--ink)]/60">
                Genesis Pool
              </p>
              <p className="text-[13px] tabular-nums text-[var(--ink)]">
                <span className="font-semibold">{pool.remaining.toLocaleString("en-US")}</span>{" "}
                / {pool.total.toLocaleString("en-US")} credits remaining
              </p>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-md bg-[var(--bg)]">
              <div
                className="h-full rounded-md bg-[var(--accent)]"
                style={{ width: `${pool.total > 0 ? (pool.remaining / pool.total) * 100 : 0}%` }}
              />
            </div>
          </div>
        )}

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

        <button
          type="button"
          onClick={() => nav("/onboarding/contact")}
          className="btn-primary mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl px-6 text-[15px] font-semibold text-[var(--on-accent)]"
        >
          Continue - last step
          <ArrowRight className="h-5 w-5 text-[var(--on-accent)]/70" aria-hidden="true" />
        </button>
      </Card>
    </OnboardingShell>
  );
}
