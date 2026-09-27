import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Loader2 } from "lucide-react";
import { api } from "../lib/api";
import { XLogo } from "./Logo";
import { useAuth } from "../lib/auth";
import { XPermissionsNote } from "./XPermissions";

/**
 * Primary CTA. Before auth: starts real X OAuth 2.0 (PKCE) via the server.
 * After auth: shows the connected handle and routes into onboarding.
 * Visual design unchanged.
 */
export function ConnectXButton() {
  const { loading, data } = useAuth();
  const nav = useNavigate();
  const [status, setStatus] = useState<"idle" | "connecting">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    if (status !== "idle") return;
    // Already connected → continue onboarding.
    if (data?.authenticated && data.user) {
      if (data.user.redeemed) nav("/onboarding/success");
      else nav("/onboarding/account");
      return;
    }
    setStatus("connecting");
    setError(null);
    try {
      const { url } = await api.startOAuth();
      // Server generated state + PKCE; browser goes to X.
      window.location.href = url;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start X sign-in.");
      setStatus("idle");
    }
  }

  // Keep the auth state fresh when landing back from OAuth (no page reload in SPA).
  // The callback redirects to /onboarding/account, so this is mostly for the home CTA label.
  if (!loading && data?.authenticated && data.user) {
    return (
      <div className="flex w-[340px] max-w-full flex-col items-center gap-2">
        <button
          type="button"
          onClick={handleClick}
          className="btn-primary flex h-12 w-full items-center justify-center gap-3 rounded-xl px-6 text-[15px] font-semibold text-[var(--on-accent)] sm:h-[52px]"
        >
          <XLogo className="h-[19px] w-[19px]" />
          <span className="truncate">@{data.user.xUsername}</span>
          <ArrowRight className="h-5 w-5 shrink-0 text-[var(--on-accent)]/70" aria-hidden="true" />
        </button>
        <span className="text-[12px] text-[var(--ink)]/60">Connected - continue →</span>
      </div>
    );
  }

  return (
    <div className="flex w-[340px] max-w-full flex-col items-center gap-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={status !== "idle" || loading}
        aria-live="polite"
        className="btn-primary flex h-12 w-full items-center justify-center gap-3 rounded-xl px-6 text-[15px] font-semibold text-[var(--on-accent)] sm:h-[52px]"
      >
        {status === "connecting" ? (
          <span className="inline-flex items-center gap-2.5">
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            <span>Connecting…</span>
          </span>
        ) : (
          <>
            <XLogo className="h-[19px] w-[19px]" />
            <span>Connect X Account</span>
            <ArrowRight className="h-5 w-5 text-[var(--on-accent)]/70" aria-hidden="true" />
          </>
        )}
      </button>
      {error && (
        <span role="alert" className="text-center text-[12.5px] text-[var(--ink)]/80">
          {error}
        </span>
      )}
      <XPermissionsNote />
    </div>
  );
}
