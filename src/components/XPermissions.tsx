import { Lock } from "lucide-react";

/**
 * Permission reassurance shown directly under the Connect X CTA.
 * Static copy matching the server scopes (users.read + tweet.read + offline.access).
 */
export function XPermissionsNote() {
  return (
    <div className="w-full text-center">
      <p className="flex items-center justify-center gap-1.5 whitespace-nowrap text-[9.5px] sm:text-[10px] font-medium text-[var(--ink)]/65">
        <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
        Read-only access · Can’t post or DM as you · Revocable anytime
      </p>
    </div>
  );
}
