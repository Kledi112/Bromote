import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, ArrowRight } from "lucide-react";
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
        <div className="flex items-center gap-4">
          {u.profileImageUrl ? (
            <img
              src={u.profileImageUrl}
              alt=""
              className="h-14 w-14 rounded-full border border-[var(--accent)]/40 object-cover"
            />
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--accent)]/30 text-[20px] font-bold text-[var(--ink)]">
              {(u.displayName || u.xUsername || "?").slice(0, 1).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-[17px] font-bold text-[var(--ink)]">{u.displayName}</p>
            <p className="truncate text-[14px] text-[var(--ink)]/70">@{u.xUsername}</p>
            <p className="mt-1 text-[12px] text-[var(--ink)]/50">X account connected successfully.</p>
          </div>
        </div>

        <ErrorNote message={error} />

        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={() => nav("/onboarding/genesis")}
            className="btn-primary flex h-12 flex-1 items-center justify-center gap-2 rounded-xl px-6 text-[15px] font-semibold text-[var(--on-accent)]"
          >
            Continue
            <ArrowRight className="h-5 w-5 text-[var(--on-accent)]/70" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={disconnect}
            disabled={busy}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--accent)]/40 px-6 text-[14.5px] font-semibold text-[var(--ink)]/80 transition-colors hover:bg-[var(--accent)]/15 disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {busy ? "Disconnecting…" : "Use another account"}
          </button>
        </div>
        <p className="mt-3 text-center text-[12px] leading-relaxed text-[var(--ink)]/50">
          One X account maps to one Bromote account. Credits and redemption history are preserved server-side.
        </p>
      </Card>
    </OnboardingShell>
  );
}
