import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../lib/auth.js";

/** /onboarding - route users to the right step based on server state. */
export function OnboardingIndex() {
  const { loading, data } = useAuth();
  const nav = useNavigate();

  useEffect(() => {
    if (loading) return;
    if (!data || !data.authenticated || !data.user) {
      nav("/", { replace: true });
      return;
    }
    if (data.user.redeemed) {
      nav("/onboarding/success", { replace: true });
      return;
    }
    if (data.user.genesisStatus === "skipped") {
      nav("/onboarding/skipped", { replace: true });
      return;
    }
    nav("/onboarding/account", { replace: true });
  }, [loading, data, nav]);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[var(--bg)]">
      <p className="text-[14px] text-[var(--ink)]/70">Loading your Bromote onboarding…</p>
    </div>
  );
}
