#!/bin/bash
# ═══════════════════════════════════════════════════════════
# MCQ360 — App Deployment Script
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
echo "  Deploying MCQ360"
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
# 3. Generate Prisma client
# ──────────────────────────────────────────────
log "Generating Prisma client..."
npx prisma generate

# ──────────────────────────────────────────────
# 4. Build Next.js (standalone mode)
# ──────────────────────────────────────────────
log "Building Next.js..."
npm run build

# ──────────────────────────────────────────────
# 5. Apply migrations (after build to avoid schema/code mismatch)
# ──────────────────────────────────────────────
if [ -d "prisma/migrations" ]; then
  log "Running database migrations..."
  npx prisma migrate deploy
else
  warn "No prisma/migrations directory found — skipping migrate deploy"
fi

# ──────────────────────────────────────────────
# 6. Verify standalone build exists
# ──────────────────────────────────────────────
if [ ! -f ".next/standalone/server.js" ]; then
  err "Standalone build failed - .next/standalone/server.js not found!\n      Check build logs above for errors."
fi

log "Standalone build verified"

# ──────────────────────────────────────────────
# 7. Copy static files to standalone build
# ──────────────────────────────────────────────
log "Copying static assets to standalone..."
cp -r .next/static .next/standalone/.next/static 2>/dev/null || true
cp -r public .next/standalone/public 2>/dev/null || true

# ──────────────────────────────────────────────
# 8. Copy .env to standalone
# ──────────────────────────────────────────────
cp .env .next/standalone/.env 2>/dev/null || true

# ──────────────────────────────────────────────
# 9. Restart with PM2
# ──────────────────────────────────────────────
log "Restarting app with PM2..."

if pm2 describe entrycracker > /dev/null 2>&1; then
  pm2 delete entrycracker
fi
pm2 start .next/standalone/server.js \
  --name entrycracker \
  --max-memory-restart 1G \
  --exp-backoff-restart-delay=100 \
  --env production

pm2 save

# ──────────────────────────────────────────────
# 9. Verify
# ──────────────────────────────────────────────
sleep 3
if curl -sf http://localhost:3000/api/health > /dev/null 2>&1; then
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
