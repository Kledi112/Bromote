import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { api, type MeResponse } from "./api";

type AuthState = {
  loading: boolean;
  data: MeResponse | null;
  refresh: () => Promise<void>;
};

const Ctx = createContext<AuthState>({ loading: true, data: null, refresh: async () => {} });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<MeResponse | null>(null);

  const refresh = useCallback(async () => {
    try {
      const me = await api.me();
      setData(me);
    } catch {
      setData({ authenticated: false, user: null });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo(() => ({ loading, data, refresh }), [loading, data, refresh]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  return useContext(Ctx);
}
