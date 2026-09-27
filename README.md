# Bromote - Pre-Launch Landing Page + Genesis Onboarding

Landing page plus Genesis credit onboarding, built with
React + TypeScript + Vite + Tailwind CSS v4 + React Router (frontend)
and Express + SQLite (`better-sqlite3`) in dev/test, **PostgreSQL (Neon) in
production** on the backend.

Production architecture (intentionally boring):

```text
                    INTERNET
                       |
                       v
                  bromote.app
                       |
                  Hostinger DNS  (@ → EC2 Elastic IP, www → bromote.app)
                       |
                       v
                 EC2 Elastic IP
                       |
                       v
                 Nginx (:80/:443, public)
                       |
                       v
              Node/Express (127.0.0.1:3000, systemd)
                       |
                       v
                Neon PostgreSQL (DATABASE_URL)
                       |
                       v
                     X API
```

The browser only ever talks to `https://bromote.app` (same origin serves the
React build + `/api/*`). Node is never exposed directly.

---

## 1. Prerequisites

Locally: Node.js 22 LTS (dev here used npm 11; any recent npm works),
`npm`, `git`. Production: an AWS account (EC2), a Neon account, Hostinger
DNS access for `bromote.app`, and an X Developer app.

> Local dev ran on Node v25; production uses **Node 22 LTS** (even, supported).
> `package-lock.json` is committed - always deploy with `npm ci`.

---

## 2. Run locally (unchanged)

```bash
npm install
cp .env.example .env   # then fill in X_CLIENT_ID etc. (see "X OAuth Setup")
```

Terminal 1 - backend:

```bash
npm run server         # http://localhost:3000 (SQLite ./data/bromote.db)
```

Terminal 2 - frontend:

```bash
npm run dev            # http://localhost:5173 (proxies /api → :3000)
```

Without X credentials the landing page still renders (pool panel falls back
to static display numbers) and **Connect X Account** shows the server's
"not configured" message.

### Production build (local sanity)

```bash
npm run build                            # tsc + vite build → dist/
NODE_ENV=production npm run server       # serves dist/ + /api on one origin
```

---

## 3. Tests

```bash
npm test               # node:test - validation, atomic awards, API, OAuth edge cases
```

Covers: invalid state rejected / valid state accepted / callback errors
handled, X user-ID uniqueness, first redemption succeeds, second fails,
same post can't be redeemed twice, wrong author rejected, pool depletion
blocks redemption, concurrent redemptions can't overdraw, ledger + pool
move exactly once, `/api/auth/me` never leaks tokens.

---

## 4. Neon setup (run in Neon console - manual)

1. Create a project at [neon.tech](https://neon.tech). **Region: EU**
   (e.g. `eu-central-1`) - closest to the team and the EC2 region below.
2. Create database `bromote` (default `neondb` is fine too).
3. Copy the **pooled** connection string, e.g.
   `postgresql://user:pass@ep-xxx.eu-central-1.aws.neon.tech/db?sslmode=require`.
4. No schema work in the console - migrations apply it (`npm run db:migrate`).
5. Enable Neon's point-in-time restore / branching (free tier includes basic
   recovery; see §20 Backups for the dump procedure).

Keep the connection string server-only. It never touches Git, the browser,
or any `VITE_*` variable.

---

## 5. EC2 setup (run on EC2 - Ubuntu 24.04 LTS)

```bash
# Node 22 LTS
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs git nginx certbot python3-certbot-nginx \
  curl unzip build-essential postgresql-client
node --version   # expect v22.x

# App user + directories (never run Node as root)
sudo useradd -r -m -s /usr/sbin/nologin bromote
sudo mkdir -p /opt/bromote /etc/bromote
sudo chown bromote:bromote /opt/bromote

# Code (as bromote user)
sudo -u bromote git clone <your-repo-url> /opt/bromote
cd /opt/bromote && sudo -u bromote npm ci
```

No local PostgreSQL server, no SQLite production dependency path - Neon is
the database. `better-sqlite3` stays in `dependencies` only for dev/test.

---

## 6. Elastic IP (AWS console - manual)

1. EC2 → Elastic IPs → **Allocate** → Associate with the production instance.
2. Note the address, e.g. `203.0.113.10` - DNS points here, and it survives
   instance stop/start.
3. Cost note: an Elastic IP is **free while attached to a running instance**;
   AWS charges a small hourly fee for unattached addresses. Release it if you
   permanently tear the server down.

Run EC2 and Neon in the same AWS region family (`eu-central-1`) for latency.

---

## 7. Security Group (AWS console - manual, minimum inbound)

| Name    | Port      | Source      | Why                  |
| ------- | --------- | ----------- | -------------------- |
| SSH     | 22        | `<admin-ip>/32` | admin only (never `0.0.0.0/0` if avoidable) |
| HTTP    | 80        | `0.0.0.0/0, ::/0` | Let's Encrypt + redirect |
| HTTPS   | 443       | `0.0.0.0/0, ::/0` | public app           |

Do **NOT** open 3000, 5173, or 5432. Node listens on `127.0.0.1:3000`;
PostgreSQL lives in Neon (outbound 443 from EC2).

Outbound: allow all (default) - needed for Neon, X API, npm, Let's Encrypt.

---

## 8. Hostinger DNS (Hostinger console - manual)

Zone `bromote.app` - change only these records (leave MX/mail records alone):

```text
Type  Name  Target              TTL
A     @     <EC2_ELASTIC_IP>    3600
CNAME www   bromote.app         3600
```

Verify: `dig +short bromote.app` → the Elastic IP. Wait for propagation
before §11 (Certbot needs it).

---

## 9. Environment variables (on EC2 - manual)

Production secrets live in `/etc/bromote/bromote.env`, root-readable only:

```bash
sudo tee /etc/bromote/bromote.env > /dev/null <<'EOF'
NODE_ENV=production
HOST=127.0.0.1
PORT=3000
APP_URL=https://bromote.app
FRONTEND_URL=https://bromote.app
DATABASE_URL=postgresql://<user>:<password>@<host>/<dbname>?sslmode=require
DATABASE_POOL_MAX=10
SESSION_SECRET=<64+-hex-chars from: node -e "console.log(require('crypto').randomBytes(48).toString('hex'))">
X_CLIENT_ID=<from X Developer Console>
X_CLIENT_SECRET=<empty for PKCE-only apps, else the secret>
X_REDIRECT_URI=https://bromote.app/api/auth/x/callback
X_SCOPES=users.read tweet.read offline.access
BROMOTE_X_USERNAME=Bromote
GENESIS_REWARD_CREDITS=250
GENESIS_REWARD_TIERS=500:50,1000:100,2000:200,*:250
GENESIS_POOL_TOTAL=5000
GENESIS_ENDS_AT=2026-10-03T23:59:59.000Z
GENESIS_POST_TEMPLATE=Just joined @{handle} - the founder-to-founder distribution layer on X. Building something? I'm getting in early. 🚀
EOF
sudo chmod 600 /etc/bromote/bromote.env
```

Full variable reference is in `.env.example`. Rules: server-only values
(`X_CLIENT_SECRET`, `SESSION_SECRET`, `DATABASE_URL`) never leave the
server; nothing secret is prefixed `VITE_*`.

---

## 10. Database migrations (run on EC2)

Migrations are versioned SQL in `migrations/`, tracked in
`schema_migrations`, applied in order, never destructive:

```bash
cd /opt/bromote
npm run db:status    # pending vs applied
npm run db:migrate   # apply pending (safe to re-run; skips applied)
```

The Genesis Pool row is inserted **exactly once** on first migrate/boot
(`total`/`remaining` from `GENESIS_POOL_TOTAL`, window from
`GENESIS_ENDS_AT`). Restarts never reset it - balances only move through
atomic redemptions.

Optional: inspect a legacy local SQLite DB before launch (tokens excluded):

```bash
npm run db:export-sqlite -- ./data/bromote.db
```

Never copy dev OAuth tokens into production. For a fresh launch there is
nothing to import.

---

## 11. Nginx + HTTPS (run on EC2)

```bash
sudo cp deploy/nginx/bromote.conf /etc/nginx/sites-available/bromote
sudo ln -s /etc/nginx/sites-available/bromote /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx

# After DNS resolves (§8):
sudo certbot --nginx -d bromote.app -d www.bromote.app
sudo certbot renew --dry-run   # verify auto-renewal
```

Nginx proxies `/` and `/api/` to `http://127.0.0.1:3000` with
`X-Forwarded-Proto` (Express `trust proxy` is set, so `Secure` cookies
work). HTTP → HTTPS redirect is enforced. API responses are `no-store`.

UFW (if enabled) must match the Security Group:

```bash
sudo ufw allow 22,80,443/tcp
# 3000 stays closed - confirm: sudo ufw status
```

---

## 12. systemd (run on EC2)

```bash
sudo cp deploy/systemd/bromote.service /etc/systemd/system/bromote.service
sudo systemctl daemon-reload
sudo systemctl enable --now bromote
systemctl status bromote
journalctl -u bromote -f   # logs
```

The unit runs as user `bromote`, restarts on failure, starts after networking
is online, and reads `/etc/bromote/bromote.env`. Graceful shutdown closes
the HTTP server and the pg pool on `SIGTERM`/`SIGINT`.

---

## 13. First deployment (run on EC2)

```bash
cd /opt/bromote
git pull --ff-only && npm ci && npm run db:migrate && npm run build && npm test
sudo systemctl restart bromote
curl -s http://127.0.0.1:3000/api/health   # {"ok":true,"database":"ok",...}
```

Or the guarded all-in-one (aborts before restart if anything fails):

```bash
APP_DIR=/opt/bromote bash scripts/deploy.sh
```

Rollback (app code only - schema rolls forward, never back):

```bash
cd /opt/bromote && git log --oneline -5
git checkout <previous-sha> && npm ci && npm run build
sudo systemctl restart bromote
```

---

## 14. X Developer Console (manual)

Production callback (exact, no trailing slash):

```text
https://bromote.app/api/auth/x/callback
```

Scopes stay minimal: `users.read tweet.read offline.access` - no
`tweet.write` (V1 posts manually). Keep the localhost callback registered
alongside for dev. Set `X_REDIRECT_URI` on the server to the HTTPS value
and restart. See "X OAuth Setup" below for the full console walkthrough.

---

## 15. Verify production

```bash
curl -I http://bromote.app        # 301 → https
curl -I https://bromote.app       # 200
curl https://bromote.app/api/health  # {"ok":true,"database":"ok",...}
```

End-to-end (real X account): open `https://bromote.app` → Connect X →
authorize → `/onboarding/account` shows real avatar/name/@handle →
Genesis post → publish on X → paste URL → Verify → +credits → Success.
Refresh: credits persist, re-verify is rejected (409), pool decreased.

Negative checklist: deny OAuth → safe error; replay/expired state →
rejected; wrong-author post / another user's post / duplicate post / second claim →
rejected; pool at zero → no negative balance; reboot EC2 → Nginx + Node
return automatically.

---

## 16. Logs, restart, backup

```bash
systemctl status bromote
journalctl -u bromote -n 100 --no-pager
sudo tail -f /var/log/nginx/bromote_access.log /var/log/nginx/bromote_error.log
sudo systemctl restart bromote
```

Logs never contain tokens, secrets, session IDs, codes, or verifiers -
only opaque `sha256` prefixes, user/X IDs, and failure categories.

Backup (manual logical dump; store outside the web root, never in Git):

```bash
pg_dump "$DATABASE_URL" -Fc -f /root/bromote-$(date +%F).dump
# Restore: pg_restore -d "$DATABASE_URL" /root/bromote-<date>.dump
```

---

## 17. Troubleshooting

| Symptom | Likely cause |
| ------- | ------------ |
| `OAuth expired/invalid` loop | `X_REDIRECT_URI` ≠ console callback (exact match) |
| Secure cookie not set | behind HTTP - finish §11; check `X-Forwarded-Proto` |
| `/api/health` → 503 `unavailable` | Neon unreachable / wrong `DATABASE_URL` (see journal) |
| Certbot fails | DNS not yet pointing at the Elastic IP (§8) |
| 502 from Nginx | Node down - `systemctl status bromote`, `journalctl -u bromote` |
| Pool shows 0 after restart | impossible via restart - check for real redemptions in `credit_transactions` |

---

## 18. Security audit (pre-launch gate)

No secrets in Git / bundle (`grep` dist for `DATABASE_URL|SESSION_SECRET|
X_CLIENT_SECRET` - empty); tokens AES-256-GCM encrypted server-side;
session cookie HTTP-only + Secure + SameSite=Lax; OAuth state random,
PKCE S256, single-use, 10-min expiry; rewards server-decided; awards
atomic (`FOR UPDATE` + `UNIQUE(user_id)` + `UNIQUE(x_post_id)` +
`CHECK(remaining >= 0)`); SSH restricted; 3000/5173/5432 closed;
HTTPS + HSTS-ready redirect; Node as `bromote` user; prod errors generic;
logs secret-free.

---

# X OAuth Setup

Follow these steps once in the X Developer Console, then wire the values
into `.env`. The [X Developer Platform docs](https://docs.x.com/) are the
source of truth for current console labels - names below describe what to
look for, not verbatim button text.

### 1. Create / open the X Developer project

- Sign in at [developer.x.com](https://developer.x.com) with the account
  that owns the Bromote presence.
- Open your existing project, or create a new project for Bromote.

### 2. Create the application

- Inside the project, add a new **App** (this represents "Bromote").
- Note the **Client ID**. If the console offers application types, any
  web-application type works - what matters is step 3.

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
  (scheme, host, port, path - no trailing slash).
- For production, add a second URI:

```text
https://bromote.app/api/auth/x/callback
```

  and set `X_REDIRECT_URI` to it on the server.

### 5. Configure the required scopes

Enable/request exactly these OAuth 2.0 scopes for the app:

```text
users.read   - read the authenticated user's identity
tweet.read   - read the Genesis post for verification
offline.access - receive a refresh token so verification keeps working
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
2. Click **Connect X Account** - you should land on `x.com/i/oauth2/authorize`.
3. Authorize → redirected to `/onboarding/account` showing your real
   profile image, display name, and `@username`.
4. Continue → Genesis post → **Post on X** (composer opens, you publish).
5. Paste the post URL at `/onboarding/verify` → **Verify Post** →
   `/onboarding/success` with credits and live pool numbers.
6. Refresh - you stay signed in. Verifying again is rejected.

---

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
The suggested post is also server-decided: a 12-variant pool (built in,
each ending with the `bromote.app` link, each validated to contain the link),
picked stably per account. Override with `GENESIS_POST_TEMPLATES`
(`||`-separated) or a single `GENESIS_POST_TEMPLATE`.

## X connect

The CTA calls the real flow: `GET /api/auth/x/start` (server creates
`state` + PKCE verifier, stores them, returns the X authorize URL) →
browser redirects to X → `GET /api/auth/x/callback` validates state,
exchanges the code server-side, fetches the X user, upserts by stable
`x_user_id`, stores encrypted tokens, sets an HTTP-only session cookie,
and redirects into `/onboarding/account`. The legacy
`connectXAccount()` helper (`src/lib/xconnect.ts`) performs the same
redirect; its contract is unchanged.

## Product language

Credits are earned, never bought or gifted. The page deliberately avoids investment
framing and any language about buying reach or engagement farming.

---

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
GET  /api/health              liveness + database check (safe payload)
```

## Current X API access / tier limitations

- Verification reads the submitted post with the **user's own access
  token** (`tweet.read`). If the X app/project lacks tweet-read access or
  the post is protected/deleted, verification returns "couldn't find that
  post" and no credits are awarded.
- User lookup uses `GET /users/me` (`users.read`); token refresh uses the
  standard refresh grant (`offline.access`). If refresh fails, the stored
  access token is retried once, then the user is asked to reconnect.
- Free-tier rate limits apply per X's current policy - the verify endpoint
  is additionally rate-limited server-side (10 attempts / 10 min) so X
  quota can't be burned by spam. The limiter is process-local (single EC2
  process for V1 - documented, not distributed).
