#!/bin/bash
# ═══════════════════════════════════════════════════════════
# EntryCracker — App Deployment Script
# Run this each time you want to deploy a new version
# Usage: cd ~/entrycracker && ./infra/deploy.sh
# ═══════════════════════════════════════════════════════════

set -euo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log()  { echo -e "${GREEN}[✓]${NC} $1"; }
warn() { echo -e "${YELLOW}[!]${NC} $1"; }
err()  { echo -e "${RED}[✗]${NC} $1"; exit 1; }

APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "${APP_DIR}"

echo ""
echo "═══════════════════════════════════════════════"
echo "  Deploying EntryCracker"
echo "  Directory: ${APP_DIR}"
echo "═══════════════════════════════════════════════"
echo ""

# ──────────────────────────────────────────────
# 1. Pull latest code
# ──────────────────────────────────────────────
if [ -d .git ]; then
  log "Pulling latest code..."
  git pull origin main
else
  warn "Not a git repo — skipping pull"
fi

# ──────────────────────────────────────────────
# 2. Install dependencies
# ──────────────────────────────────────────────
log "Installing dependencies..."
npm ci --production=false

# ──────────────────────────────────────────────
# 3. Generate Prisma client + push schema
# ──────────────────────────────────────────────
log "Generating Prisma client..."
npx prisma generate

log "Pushing database schema..."
npx prisma db push --accept-data-loss 2>/dev/null || npx prisma db push

# ──────────────────────────────────────────────
# 4. Build Next.js (standalone mode)
# ──────────────────────────────────────────────
log "Building Next.js..."
npm run build

# ──────────────────────────────────────────────
# 5. Copy static files to standalone build
# ──────────────────────────────────────────────
log "Copying static assets to standalone..."
cp -r .next/static .next/standalone/.next/static 2>/dev/null || true
cp -r public .next/standalone/public 2>/dev/null || true

# ──────────────────────────────────────────────
# 6. Copy .env to standalone
# ──────────────────────────────────────────────
cp .env .next/standalone/.env 2>/dev/null || true

# ──────────────────────────────────────────────
# 7. Restart with PM2
# ──────────────────────────────────────────────
log "Restarting app with PM2..."

if pm2 describe entrycracker > /dev/null 2>&1; then
  pm2 restart entrycracker --update-env
else
  pm2 start .next/standalone/server.js \
    --name entrycracker \
    --max-memory-restart 1G \
    --exp-backoff-restart-delay=100 \
    --env production
fi

pm2 save

# ──────────────────────────────────────────────
# 8. Verify
# ──────────────────────────────────────────────
sleep 3
if curl -sf http://localhost:3000 > /dev/null 2>&1; then
  log "App is running on port 3000"
else
  warn "App may still be starting up... check: pm2 logs entrycracker"
fi

echo ""
echo "═══════════════════════════════════════════════"
echo "  ✅ Deployment complete!"
echo ""
echo "  pm2 status:  pm2 status"
echo "  pm2 logs:    pm2 logs entrycracker"
echo "  pm2 monitor: pm2 monit"
echo "═══════════════════════════════════════════════"
