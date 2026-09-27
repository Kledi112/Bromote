#!/usr/bin/env bash
# Bromote production deploy - safe order: install → migrate → build → restart.
# Fails BEFORE restarting the running service if any step breaks.
set -euo pipefail

APP_DIR="${APP_DIR:-/opt/bromote}"
SERVICE="${SERVICE:-bromote}"

echo "[deploy] Working directory: $APP_DIR"
cd "$APP_DIR"

# Load production env for migrate/build steps that need it.
if [ -f /etc/bromote/bromote.env ]; then
  set -a
  # shellcheck disable=SC1091
  source /etc/bromote/bromote.env
  set +a
fi

echo "[deploy] Pulling latest code…"
git pull --ff-only

echo "[deploy] Installing dependencies…"
npm ci

echo "[deploy] Running database migrations…"
npm run db:migrate

echo "[deploy] Building frontend…"
npm run build

echo "[deploy] Running tests…"
npm test

echo "[deploy] Restarting service…"
sudo systemctl restart "$SERVICE"

echo "[deploy] Health check…"
sleep 2
curl -fsS http://127.0.0.1:3000/api/health

echo "[deploy] Done. Service status:"
systemctl status "$SERVICE" --no-pager | head -20
