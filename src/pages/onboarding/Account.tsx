import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeftRight, ArrowRight, Check, Info } from "lucide-react";
import { Card, ErrorNote, OnboardingShell } from "../../components/OnboardingShell";
import { useAuth } from "../../lib/auth";
import { api } from "../../lib/api";

export function AccountPage() {
  const { loading, data, refresh } = useAuth();
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && (!data || !data.authenticated || !data.user)) {
      nav("/", { replace: true });
    } else if (!loading && data?.user?.redeemed) {
      nav("/onboarding/success", { replace: true });
    }
  }, [loading, data, nav]);

  if (loading || !data?.user) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[var(--bg)]">
        <p className="text-[14px] text-[var(--ink)]/70">Checking your X connection…</p>
      </div>
    );
  }

  const u = data.user;

  async function disconnect() {
    setBusy(true);
    setError(null);
    try {
      await api.disconnect();
      await refresh();
      nav("/", { replace: true });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Disconnect failed.");
      setBusy(false);
    }
  }

  return (
    <OnboardingShell
      step="Step 1 of 3 · Confirm your account"
      title="You're connected."
      lede="This is the X account you'll use to earn your Genesis credits. Make sure it's the one you want."
    >
      <Card>
        <div className="flex items-center gap-5">
          {u.profileImageUrl ? (
            <img
              src={u.profileImageUrl}
              alt=""
              className="h-[76px] w-[76px] shrink-0 rounded-full border border-[var(--accent)]/40 object-cover"
            />
          ) : (
            <div className="flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-full bg-[var(--accent)]/25 text-[32px] font-bold text-[var(--ink)]">
              {(u.displayName || u.xUsername || "?").slice(0, 1).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-[20px] font-bold leading-tight text-[var(--ink)]">{u.displayName}</p>
            <p className="mt-0.5 truncate text-[15px] text-[var(--ink)]/60">@{u.xUsername}</p>
            <p className="mt-2 flex items-center gap-2 text-[13.5px] text-[var(--ink)]/70">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--action)]">
                <Check className="h-4 w-4 text-[var(--accent)]" strokeWidth={3} aria-hidden="true" />
              </span>
              X account connected successfully.
            </p>
          </div>
        </div>

        <div className="my-5 border-t border-[var(--accent)]/25" aria-hidden="true" />

        <ErrorNote message={error} />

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
            onClick={disconnect}
            disabled={busy}
            className="flex h-[55px] w-full items-center justify-center gap-2.5 rounded-2xl border border-[var(--ink)]/25 px-6 text-[16px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--accent)]/15 disabled:opacity-60 sm:w-auto sm:flex-1"
          >
            <ArrowLeftRight className="h-5 w-5 text-[var(--ink)]/70" aria-hidden="true" />
            {busy ? "Disconnecting…" : "Use another account"}
          </button>
          <button
            type="button"
            onClick={() => nav("/onboarding/genesis")}
            className="btn-primary flex h-[55px] w-full items-center justify-center gap-2.5 rounded-2xl px-6 text-[17px] font-semibold text-[var(--on-accent)] sm:w-auto sm:flex-1"
          >
            Continue
            <ArrowRight className="h-5 w-5 text-[var(--on-accent)]/80" aria-hidden="true" />
          </button>
        </div>
      </Card>
    </OnboardingShell>
  );
}
