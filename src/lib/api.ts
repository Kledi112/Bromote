/** Minimal Bromote API client. Frontend is untrusted: server decides everything. */

export type MeResponse = {
  authenticated: boolean;
  user: null | {
    xUsername: string;
    displayName: string;
    profileImageUrl: string | null;
    connectedAt: string;
    genesisStatus: string;
    genesisStartedAt: string | null;
    genesisCredits: number;
    redeemed: boolean;
    redemption: null | { postId: string; reward: number; verifiedAt: string };
  };
  pool?: { total: number; remaining: number; status: string; endsAt: string | null } | null;
};

export type XPermissions = {
  scopes: string[];
  readOnly: boolean;
  details: { scope: string; description: string }[];
  weAccess: string[];
  weNeverDo: string[];
  revocable: string;
};

export type GenesisStatus = {
  pool: { total: number; remaining: number; status: string; endsAt: string | null } | null;
  reward: number;
  avgViews: number | null;
  scored: boolean;
  bromoteUsername: string;
  postTemplate: string;
  composeUrl: string;
  user: null | {
    xUsername: string;
    displayName: string;
    profileImageUrl: string | null;
    genesisStatus: string;
    genesisStartedAt: string | null;
    genesisCredits: number;
  };
  redemption: unknown | null;
};

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, { credentials: "include", ...init });
  const text = await res.text();
  let body: unknown = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = { error: text || "Request failed." };
  }
  if (!res.ok) {
    const err = new Error(
      (body as { error?: string })?.error || `Request failed (${res.status}).`
    ) as Error & { code?: string; status?: number; body?: unknown };
    err.code = (body as { code?: string })?.code;
    err.status = res.status;
    err.body = body;
    throw err;
  }
  return body as T;
}

export const api = {
  me(): Promise<MeResponse> {
    return req<MeResponse>("/api/auth/me");
  },
  permissions(): Promise<XPermissions> {
    return req<XPermissions>("/api/auth/x/permissions");
  },
  startOAuth(): Promise<{ url: string }> {
    return req<{ url: string }>("/api/auth/x/start");
  },
  disconnect(): Promise<{ ok: boolean }> {
    return req<{ ok: boolean }>("/api/auth/x/disconnect", { method: "POST" });
  },
  genesisStatus(): Promise<GenesisStatus> {
    return req<GenesisStatus>("/api/genesis/status");
  },
  genesisStart(): Promise<{ ok: boolean; reward: number; postTemplate: string; composeUrl: string; genesisStartedAt: string }> {
    return req("/api/genesis/start", { method: "POST" });
  },
  genesisScore(refresh = false): Promise<{ ok: boolean; reward: number; avgViews: number; cached: boolean }> {
    return req("/api/genesis/score", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ refresh }),
    });
  },
  genesisVerify(postUrl: string): Promise<{ ok: boolean; reward: number; pool: GenesisStatus["pool"] }> {
    return req("/api/genesis/verify", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ postUrl }),
    });
  },
  genesisVerifyAuto(): Promise<{ ok: boolean; reward: number; pool: GenesisStatus["pool"] }> {
    return req("/api/genesis/verify-auto", { method: "POST" });
  },
  genesisSkip(): Promise<{ ok: boolean; skipped: boolean }> {
    return req("/api/genesis/skip", { method: "POST" });
  },
  contactGet(): Promise<{ firstName: string; lastName: string; email: string; consent: boolean; completed: boolean }> {
    return req("/api/profile/contact");
  },
  contactSave(input: { firstName: string; lastName: string; email: string; consent: boolean }): Promise<{ ok: boolean }> {
    return req("/api/profile/contact", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    });
  },
  redemption(): Promise<{ redemption: unknown; transactions: unknown[] }> {
    return req("/api/genesis/redemption");
  },
};

export function postUrlToId(url: string): string | null {
  const m = String(url || "").match(/\/status(?:es)?\/(\d{5,25})/);
  return m ? m[1] : null;
}
