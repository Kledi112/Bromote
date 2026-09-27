/**
 * X account connection abstraction (contract preserved).
 *
 * V1 real implementation: the server owns OAuth state + PKCE + token
 * exchange. The browser only initiates the flow and redirects to X.
 *
 * Contract:
 *   connectXAccount(): Promise<void>  (legacy mock-compatible helper)
 *   api.startOAuth(): Promise<{ url }> (real flow used by the CTA)
 */
import { api as bromoteApi } from "./api";

export const api = bromoteApi;

export async function connectXAccount(): Promise<void> {
  const { url } = await bromoteApi.startOAuth();
  window.location.href = url;
}
