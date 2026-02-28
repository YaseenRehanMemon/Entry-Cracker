#!/bin/bash
# ═══════════════════════════════════════════════════════════
# EntryCracker — Oracle Cloud Ubuntu Server Setup
# Run this ONCE on a fresh Ubuntu instance (ARM64 / x86_64)
# Usage: chmod +x setup.sh && sudo ./setup.sh
# ═══════════════════════════════════════════════════════════

set -euo pipefail

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log()  { echo -e "${GREEN}[✓]${NC} $1"; }
warn() { echo -e "${YELLOW}[!]${NC} $1"; }
err()  { echo -e "${RED}[✗]${NC} $1"; exit 1; }

# ──────────────────────────────────────────────
# Configuration — change these if needed
# ──────────────────────────────────────────────
APP_USER="ubuntu"                       # The non-root user to run the app
APP_DIR="/home/${APP_USER}/entrycracker"
DB_NAME="entrycracker"
DB_USER="entrycracker"
DB_PASS="$(openssl rand -base64 24)"    # Random secure password
SWAP_SIZE="2G"
NODE_VERSION="20"
BACKUP_DIR="/home/${APP_USER}/backups"

# ──────────────────────────────────────────────
# Pre-flight checks
# ──────────────────────────────────────────────
if [ "$EUID" -ne 0 ]; then
  err "Run this script as root: sudo ./setup.sh"
fi

echo ""
echo "═══════════════════════════════════════════════════"
echo "  EntryCracker Server Setup"
echo "  This will install: PostgreSQL 16, Node.js ${NODE_VERSION},"
echo "  Caddy, PM2, and configure the system."
echo "═══════════════════════════════════════════════════"
echo ""

# ──────────────────────────────────────────────
# 1. System Update
# ──────────────────────────────────────────────
log "Updating system packages..."
apt update -qq && apt upgrade -y -qq

log "Installing essential packages..."
apt install -y -qq \
  curl wget git unzip build-essential \
  ca-certificates gnupg lsb-release \
  ufw fail2ban htop

# ──────────────────────────────────────────────
# 2. Create Swap File (safety net for builds)
# ──────────────────────────────────────────────
if ! swapon --show | grep -q '/swapfile'; then
  log "Creating ${SWAP_SIZE} swap file..."
  fallocate -l ${SWAP_SIZE} /swapfile
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
  # Reduce swappiness for better performance
  sysctl vm.swappiness=10
  echo 'vm.swappiness=10' >> /etc/sysctl.conf
  log "Swap configured: ${SWAP_SIZE}"
else
  warn "Swap already exists, skipping"
fi

# ──────────────────────────────────────────────
# 3. Install PostgreSQL 16
# ──────────────────────────────────────────────
log "Installing PostgreSQL 16..."
sh -c 'echo "deb http://apt.postgresql.org/pub/repos/apt $(lsb_release -cs)-pgdg main" > /etc/apt/sources.list.d/pgdg.list'
curl -fsSL https://www.postgresql.org/media/keys/ACCC4CF8.asc | gpg --dearmor -o /etc/apt/trusted.gpg.d/postgresql.gpg
apt update -qq
apt install -y -qq postgresql-16 postgresql-contrib-16

log "Starting PostgreSQL..."
systemctl enable postgresql
systemctl start postgresql

# Create database and user
log "Creating database '${DB_NAME}' and user '${DB_USER}'..."
sudo -u postgres psql <<SQL
DO \$\$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = '${DB_USER}') THEN
    CREATE ROLE ${DB_USER} WITH LOGIN PASSWORD '${DB_PASS}';
  END IF;
END
\$\$;
CREATE DATABASE ${DB_NAME} OWNER ${DB_USER};
GRANT ALL PRIVILEGES ON DATABASE ${DB_NAME} TO ${DB_USER};
ALTER DATABASE ${DB_NAME} SET timezone TO 'Asia/Karachi';
SQL

# ──────────────────────────────────────────────
# 4. Tune PostgreSQL for 24GB RAM
# ──────────────────────────────────────────────
log "Tuning PostgreSQL for 24GB RAM..."
PG_CONF="/etc/postgresql/16/main/postgresql.conf"
PG_HBA="/etc/postgresql/16/main/pg_hba.conf"

# Backup originals
cp ${PG_CONF} ${PG_CONF}.backup
cp ${PG_HBA} ${PG_HBA}.backup

cat >> ${PG_CONF} <<'PGCONF'

# ── EntryCracker tuning for 24GB RAM ──
shared_buffers = 6GB
effective_cache_size = 18GB
maintenance_work_mem = 1536MB
work_mem = 32MB
wal_buffers = 64MB
max_connections = 100
checkpoint_completion_target = 0.9
random_page_cost = 1.1
effective_io_concurrency = 200
min_wal_size = 1GB
max_wal_size = 4GB
max_worker_processes = 8
max_parallel_workers_per_gather = 4
max_parallel_workers = 8
max_parallel_maintenance_workers = 4

# Logging
log_min_duration_statement = 1000
log_checkpoints = on
log_connections = on
log_disconnections = on
log_lock_waits = on
PGCONF

# Only listen on localhost (app is on same machine)
sed -i "s/#listen_addresses = 'localhost'/listen_addresses = 'localhost'/" ${PG_CONF}

systemctl restart postgresql
log "PostgreSQL tuned and restarted"

# ──────────────────────────────────────────────
# 5. Install Node.js 20
# ──────────────────────────────────────────────
log "Installing Node.js ${NODE_VERSION}..."
curl -fsSL https://deb.nodesource.com/setup_${NODE_VERSION}.x | bash -
apt install -y -qq nodejs

log "Node.js version: $(node --version)"
log "npm version: $(npm --version)"

# ──────────────────────────────────────────────
# 6. Install PM2
# ──────────────────────────────────────────────
log "Installing PM2..."
npm install -g pm2

# Configure PM2 log rotation
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 50M
pm2 set pm2-logrotate:retain 7
pm2 set pm2-logrotate:compress true
log "PM2 log rotation configured"

# Configure PM2 to start on boot as the app user
sudo -u ${APP_USER} pm2 startup systemd -u ${APP_USER} --hp /home/${APP_USER} 2>/dev/null || true
env PATH=$PATH:/usr/bin pm2 startup systemd -u ${APP_USER} --hp /home/${APP_USER} -- --service-name pm2-${APP_USER} 2>/dev/null || true

log "PM2 installed"

# ──────────────────────────────────────────────
# 7. Install Caddy
# ──────────────────────────────────────────────
log "Installing Caddy..."
apt install -y -qq debian-keyring debian-archive-keyring apt-transport-https
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | tee /etc/apt/sources.list.d/caddy-stable.list
apt update -qq
apt install -y -qq caddy

# Default Caddyfile — serves on IP only (no domain yet)
# We'll update this when you add a domain
cat > /etc/caddy/Caddyfile <<'CADDYFILE'
# ── EntryCracker Reverse Proxy ──
# When you have a domain, replace :80 with your domain:
#   yourdomain.com {
#       reverse_proxy localhost:3000
#       encode gzip
#   }

:80 {
    reverse_proxy localhost:3000
    encode gzip

    header {
        X-Content-Type-Options "nosniff"
        X-Frame-Options "DENY"
        X-XSS-Protection "1; mode=block"
        Referrer-Policy "strict-origin-when-cross-origin"
        -Server
    }

    # Cache static assets
    @static path /_next/static/* /favicon.ico /images/*
    header @static Cache-Control "public, max-age=31536000, immutable"
}
CADDYFILE

systemctl enable caddy
systemctl restart caddy
log "Caddy installed and configured"

# ──────────────────────────────────────────────
# 8. Configure UFW Firewall
# ──────────────────────────────────────────────
log "Configuring UFW firewall..."
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp comment 'SSH'
ufw allow 80/tcp comment 'HTTP'
ufw allow 443/tcp comment 'HTTPS'
ufw --force enable
log "UFW configured: SSH(22), HTTP(80), HTTPS(443)"

# ──────────────────────────────────────────────
# 9. Configure fail2ban (SSH brute force protection)
# ──────────────────────────────────────────────
log "Configuring fail2ban..."
cat > /etc/fail2ban/jail.local <<'F2B'
[sshd]
enabled = true
port = ssh
filter = sshd
logpath = /var/log/auth.log
maxretry = 5
bantime = 3600
findtime = 600
F2B

systemctl enable fail2ban
systemctl restart fail2ban
log "fail2ban configured"

# ──────────────────────────────────────────────
# 10. Create backup directory and cron
# ──────────────────────────────────────────────
log "Setting up daily database backups..."
mkdir -p ${BACKUP_DIR}
mkdir -p ${BACKUP_DIR}/uploads
chown -R ${APP_USER}:${APP_USER} ${BACKUP_DIR}

# Daily backup at 3 AM, keep 14 days
cat > /etc/cron.d/entrycracker-backup <<CRON
SHELL=/bin/bash
PATH=/usr/local/sbin:/usr/local/bin:/sbin:/bin:/usr/sbin:/usr/bin

# Daily DB backup at 3:00 AM (with verification)
0 3 * * * ${APP_USER} bash -c 'DEST=${BACKUP_DIR}/db-\$(date +\%Y\%m\%d-\%H\%M).sql.gz && pg_dump -U ${DB_USER} ${DB_NAME} | gzip > "\$\$DEST" && [ -s "\$\$DEST" ] && echo "Backup OK: \$\$DEST" || { echo "Backup FAILED" >&2; rm -f "\$\$DEST"; exit 1; }' >> /var/log/entrycracker-backup.log 2>&1

# Daily uploads backup at 3:10 AM
10 3 * * * ${APP_USER} rsync -a --delete /home/${APP_USER}/entrycracker/Entry-Cracker/uploads/ ${BACKUP_DIR}/uploads/

# Delete DB backups older than 14 days at 4:00 AM
0 4 * * * ${APP_USER} find ${BACKUP_DIR} -name "*.sql.gz" -mtime +14 -delete
CRON

chmod 644 /etc/cron.d/entrycracker-backup
log "Backup cron configured (daily at 3 AM, 14-day retention)"

# ──────────────────────────────────────────────
# 11. Create app directory
# ──────────────────────────────────────────────
mkdir -p ${APP_DIR}
chown ${APP_USER}:${APP_USER} ${APP_DIR}

# ──────────────────────────────────────────────
# 12. Create .env.production template
# ──────────────────────────────────────────────
cat > ${APP_DIR}/.env <<ENV
# ── Database ──
DATABASE_URL="postgresql://${DB_USER}:${DB_PASS}@localhost:5432/${DB_NAME}"

# ── NextAuth ──
NEXTAUTH_SECRET="$(openssl rand -base64 32)"
NEXTAUTH_URL="https://REPLACE_WITH_YOUR_DOMAIN"

# ── Node ──
NODE_ENV=production
ENV

chown ${APP_USER}:${APP_USER} ${APP_DIR}/.env
chmod 600 ${APP_DIR}/.env

# ──────────────────────────────────────────────
# 13. Add pg_dump to app user's path via .pgpass
# ──────────────────────────────────────────────
echo "localhost:5432:${DB_NAME}:${DB_USER}:${DB_PASS}" > /home/${APP_USER}/.pgpass
chown ${APP_USER}:${APP_USER} /home/${APP_USER}/.pgpass
chmod 600 /home/${APP_USER}/.pgpass

# ──────────────────────────────────────────────
# 14. Keep-alive cron (prevent Oracle idle reclamation)
# ──────────────────────────────────────────────
cat > /etc/cron.d/entrycracker-keepalive <<CRON
# Ping the app every 6 hours to maintain CPU activity
0 */6 * * * ${APP_USER} curl -sf http://localhost:3000 > /dev/null 2>&1 || true
CRON

chmod 644 /etc/cron.d/entrycracker-keepalive

# ──────────────────────────────────────────────
# Done
# ──────────────────────────────────────────────
echo ""
echo "═══════════════════════════════════════════════════════════"
echo "  ✅ Server setup complete!"
echo "═══════════════════════════════════════════════════════════"
echo ""
echo "  PostgreSQL:"
echo "    Database: ${DB_NAME}"
echo "    User:     ${DB_USER}"
echo "    Password: ${DB_PASS}"
echo ""
echo "  ⚠️  SAVE THE PASSWORD ABOVE — it won't be shown again!"
echo "  (It's also stored in ${APP_DIR}/.env)"
echo ""
echo "  Services running:"
echo "    PostgreSQL 16 ... $(systemctl is-active postgresql)"
echo "    Caddy .......... $(systemctl is-active caddy)"
echo "    UFW ............ $(ufw status | head -1)"
echo "    fail2ban ....... $(systemctl is-active fail2ban)"
echo ""
echo "  Next steps:"
echo "    1. Clone your app to ${APP_DIR}"
echo "    2. Run: cd ${APP_DIR} && ./infra/deploy.sh"
echo "    3. Add your domain to /etc/caddy/Caddyfile"
echo ""
echo "═══════════════════════════════════════════════════════════"
