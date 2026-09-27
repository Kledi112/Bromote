/**
 * GENESIS POOL - display defaults only.
 *
 * The database (`genesis_pool` table) is the source of truth for live
 * remaining credits once the server is running. The hero panel fetches
 * `/api/genesis/status` and falls back to these values when the API is
 * unreachable (e.g. static preview).
 *
 * Server-side reward: GENESIS_REWARD_CREDITS env (default 250).
 * Keep this display constant in sync for any static copy.
 */

export const GENESIS_POOL_TOTAL = 5000;

/** Fallback shown before the live pool loads. */
export const GENESIS_POOL_REMAINING = 5000;

/** Display fallback for the Genesis reward (server decides the real amount). */
export const GENESIS_REWARD_CREDITS = 250;
