# Bromote - Pre-Launch Landing Page + Genesis Onboarding

Landing page plus Genesis credit onboarding, built with
React + TypeScript + Vite + Tailwind CSS v4 + React Router (frontend)
and Express + SQLite (`better-sqlite3`) on the backend.

## Pages

- `/` - homepage hero (locked to exactly one viewport on desktop)
- `/how-it-works` - the credit loop, 8 steps
- `/rules` - network rules, credits only
- `/about` - why Bromote exists
- `/onboarding` - authenticated onboarding router
- `/onboarding/account` - confirm your connected X account
- `/onboarding/genesis` - Genesis post instructions (+250 credits)
- `/onboarding/verify` - auto-find your post or paste the X post URL, verify
- `/onboarding/skipped` - connected without claiming credits (claim later)
- `/onboarding/contact` - thank-you + name/email with marketing opt-in (last step)
- `/onboarding/success` - redemption confirmation + live pool

Header links use client-side routing (no anchor scrolling).
Note: static hosts need an SPA fallback (serve `index.html` for
unknown paths) so deep links resolve on direct visits.
`npm run dev` and `vite preview` handle this already. In production
the Express server serves `dist/` with the same fallback (API routes
under `/api/*` are never shadowed).

## Stack

- React + TypeScript + Vite
- Tailwind CSS v4 (`@tailwindcss/vite`)
- Lucide icons
- Pure CSS/SVG visuals (no 3D engine)
- Backend: Express + better-sqlite3 (WAL mode), AES-256-GCM token encryption
- X OAuth 2.0 Authorization Code Flow with PKCE (server-side only)

## Run locally

```bash
npm install
cp .env.example .env   # then fill in X_CLIENT_ID etc. (see below)
```

Terminal 1 — backend (real OAuth, sessions, credits live here):

```bash
npm run server         # http://localhost:3000
```

Terminal 2 — frontend:

```bash
npm run dev            # http://localhost:5173 (proxies /api → :3000)
```

Then open the printed Vite URL. Expected local loop:

```text
localhost
↓ Connect X → X authorization → callback
↓ account confirmation → Genesis post → Post on X (manual)
↓ paste post URL → Verify → credits awarded
```

Without X credentials configured, the landing page still renders
(pool panel falls back to static display numbers) and clicking
**Connect X Account** shows the server's "not configured" message.

## Production build

```bash
npm run build          # tsc + vite build → dist/
NODE_ENV=production npm run server   # serves dist/ + /api on one origin
```

## Tests

```bash
npm test               # node:test — validation, atomic awards, API, OAuth edge cases
```

Covers: invalid state rejected / valid state accepted / callback errors
handled, X user-ID uniqueness, first redemption succeeds, second fails,
same post can't be redeemed twice, wrong author rejected, pool depletion
blocks redemption, concurrent redemptions can't overdraw, ledger + pool
move exactly once, `/api/auth/me` never leaks tokens.

## Genesis Pool

Display defaults in `src/config/genesisPool.ts`:

```ts
export const GENESIS_POOL_TOTAL = 5000;
```

The live source of truth is the `genesis_pool` DB row (seeded from
`GENESIS_POOL_TOTAL` / `GENESIS_ENDS_AT`). The hero panel fetches
`GET /api/genesis/status` and falls back to the static config when the
API is unreachable. Rewards are tiered by average views and server-decided:
`GENESIS_REWARD_TIERS` (default `500:50,1000:100,2000:200,*:250`) with
`GENESIS_REWARD_CREDITS` as fallback — the frontend never chooses amounts.

## X connect

The CTA calls the real flow: `GET /api/auth/x/start` (server creates
`state` + PKCE verifier, stores them in SQLite, returns the X authorize
URL) → browser redirects to X → `GET /api/auth/x/callback` validates
state, exchanges the code server-side, fetches the X user, upserts by
stable `x_user_id`, stores encrypted tokens, sets an HTTP-only session
cookie, and redirects into `/onboarding/account`. The legacy
`connectXAccount()` helper (`src/lib/xconnect.ts`) now performs the same
redirect; its contract is unchanged.

## Product language

Credits are earned, never bought or gifted. The page deliberately avoids investment
framing and any language about buying reach or engagement farming.

---

# X OAuth Setup

Follow these steps once in the X Developer Console, then wire the values
into `.env`. The [X Developer Platform docs](https://docs.x.com/) are the
source of truth for current console labels — names below describe what to
look for, not verbatim button text.

### 1. Create / open the X Developer project

- Sign in at [developer.x.com](https://developer.x.com) with the account
  that owns the Bromote presence.
- Open your existing project, or create a new project for Bromote.

### 2. Create the application

- Inside the project, add a new **App** (this represents "Bromote").
- Note the **Client ID**. If the console offers application types, any
  web-application type works — what matters is step 3.

### 3. Configure OAuth 2.0

- In the app settings, enable **OAuth 2.0**.
- Choose the application type:
  - **Confidential Client** if you want a client secret (server stores it
    in `X_CLIENT_SECRET`), or
  - **Public / Native App** if you prefer pure PKCE with no secret.
  - Bromote supports both: when `X_CLIENT_SECRET` is set the token
    exchange uses HTTP Basic auth (`client_id:client_secret`); when empty
    it uses PKCE-only exchange with `client_id` in the body.

### 4. Configure the callback / redirect URI

- Register **exactly** this URI (dev):

```text
http://localhost:3000/api/auth/x/callback
```

- The value must match `X_REDIRECT_URI` in `.env` character-for-character
  (scheme, host, port, path — no trailing slash).
- For production, add a second URI with your real HTTPS domain, e.g.:

```text
https://bromote.example.com/api/auth/x/callback
```

  and set `X_REDIRECT_URI` to it on the server. `localhost` callback
  testing requires no production change.

### 5. Configure the required scopes

Enable/request exactly these OAuth 2.0 scopes for the app:

```text
users.read   — read the authenticated user's identity
tweet.read   — read the Genesis post for verification
offline.access — receive a refresh token so verification keeps working
```

Do **not** enable `tweet.write` for V1: users publish the Genesis post
manually via the X composer, so Bromote never needs write permission.

### 6. Obtain the client ID (and secret, if any)

- Copy the **Client ID** into `.env` as `X_CLIENT_ID`.
- If you chose a Confidential Client, generate/copy the **Client Secret**
  into `X_CLIENT_SECRET`. Otherwise leave it empty.

### 7. Configure environment variables

```bash
cp .env.example .env
```

Minimum for local OAuth:

```env
X_CLIENT_ID=<from step 6>
X_REDIRECT_URI=http://localhost:3000/api/auth/x/callback
SESSION_SECRET=<long random string, >= 32 chars>
```

Full list (see `.env.example`): `X_CLIENT_SECRET`, `X_SCOPES`,
`DATABASE_URL`, `BROMOTE_X_USERNAME`, `GENESIS_REWARD_CREDITS`,
`GENESIS_POOL_TOTAL`, `GENESIS_ENDS_AT`, `GENESIS_POST_TEMPLATE`,
`PORT`, `NODE_ENV`, `FRONTEND_URL`.

Generate a session secret with e.g.:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 8. Start the application

```bash
npm run server   # backend :3000
npm run dev      # frontend :5173
```

### 9. Test OAuth locally

1. Open `http://localhost:5173`.
2. Click **Connect X Account** — you should land on `x.com/i/oauth2/authorize`.
3. Authorize → redirected to `/onboarding/account` showing your real
   profile image, display name, and `@username`.
4. Continue → Genesis post → **Post on X** (composer opens, you publish).
5. Paste the post URL at `/onboarding/verify` → **Verify Post** →
   `/onboarding/success` with **+250 credits** and live pool numbers.
6. Refresh — you stay signed in. Verifying again is rejected.

### 10. Configure production later

- Set `NODE_ENV=production`, `X_REDIRECT_URI` to the HTTPS callback,
  `FRONTEND_URL` to the public origin, and a fresh `SESSION_SECRET`.
- Deploy `npm run build` + `npm run server` (single origin serves UI + API).
- Back up the SQLite file (`DATABASE_URL`) — it holds users, pool,
  redemptions, and the credit ledger.

## API overview (server decides everything)

```text
GET  /api/auth/x/start        OAuth state + PKCE → X authorize URL
GET  /api/auth/x/callback     validate state → exchange → session → redirect
GET  /api/auth/me             safe session user (never tokens)
POST /api/auth/x/disconnect   end session (records preserved)
GET  /api/genesis/status      public pool + reward + post template
POST /api/genesis/start       stamp genesis_started_at
POST /api/genesis/verify      validate post → atomic award (rate-limited)
POST /api/genesis/verify-auto find matching post in recent timeline → award tier
POST /api/genesis/score        one timeline read → store reach tier (cached after)
POST /api/genesis/skip        continue without posting (no credits, can claim later)
GET  /api/genesis/redemption  redemption + credit ledger
GET  /api/profile/contact     saved contact details + opt-in state
POST /api/profile/contact     save name/email + explicit marketing consent
GET  /api/health              liveness
```

## Current X API access / tier limitations

- Verification reads the submitted post with the **user's own access
  token** (`tweet.read`). If the X app/project lacks tweet-read access or
  the post is protected/deleted, verification returns "couldn't find that
  post" and no credits are awarded.
- User lookup uses `GET /users/me` (`users.read`); token refresh uses the
  standard refresh grant (`offline.access`). If refresh fails, the stored
  access token is retried once, then the user is asked to reconnect.
- Free-tier rate limits apply per X's current policy — the verify endpoint
  is additionally rate-limited server-side (10 attempts / 10 min) so X
  quota can't be burned by spam.
