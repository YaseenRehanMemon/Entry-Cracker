# MCQ360 — Deployment Guide

Production stack: **Oracle Cloud (Free Tier)** + **PostgreSQL 16** + **Caddy** + **Cloudflare CDN**

---

## Quick Reference

| Component | Technology | Purpose |
|-----------|------------|---------|
| **Compute** | Oracle Cloud A1 (4 OCPU, 24GB RAM) | Application server |
| **Database** | PostgreSQL 16 | Primary data store |
| **Process Manager** | PM2 | Node.js process management |
| **Reverse Proxy** | Caddy | HTTPS, compression, headers |
| **CDN** | Cloudflare | DDoS protection, caching, SSL |
| **OS** | Ubuntu 22.04 LTS | Server operating system |

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              Cloudflare CDN                              │
│                    (DDoS Protection, SSL, Caching)                       │
└─────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                              Caddy (:443)                                │
│                    (Reverse Proxy, Auto-HTTPS, Gzip)                    │
└─────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                           PM2 + Next.js (:3000)                          │
│                    (Standalone Build, Clustering)                        │
└─────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                           PostgreSQL 16 (:5432)                          │
│                    (Local Only, Connection Pool: 20)                     │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Prerequisites

- Oracle Cloud instance running Ubuntu 22.04 (SSH access working)
- Git repository with the app code pushed
- (Optional) A domain name

---

## Step 1: Install Terraform + OCI CLI (Local Machine)

### 1.1 Install Terraform

```bash
# Arch Linux
sudo pacman -S terraform

# Ubuntu/Debian
wget -O- https://apt.releases.hashicorp.com/gpg | sudo gpg --dearmor -o /usr/share/keyrings/hashicorp-archive-keyring.gpg
echo "deb [signed-by=/usr/share/keyrings/hashicorp-archive-keyring.gpg] https://apt.releases.hashicorp.com $(lsb_release -cs) main" | sudo tee /etc/apt/sources.list.d/hashicorp.list
sudo apt update && sudo apt install terraform

# macOS
brew install terraform

# Verify
terraform --version
```

### 1.2 Generate OCI API Key

1. Go to **OCI Console** → click your **Profile icon** (top right) → **My Profile**
2. Scroll to **API Keys** → **Add API Key**
3. Select **Generate API Key Pair**
4. Download the **private key** → save as `~/.oci/oci_api_key.pem`
5. Click **Add**
6. **Copy the Configuration File Preview** — it contains your tenancy_ocid, user_ocid, fingerprint, and region

```bash
mkdir -p ~/.oci
chmod 700 ~/.oci
# Move your downloaded key here
mv ~/Downloads/oracleidentitycloudservice_*.pem ~/.oci/oci_api_key.pem
chmod 600 ~/.oci/oci_api_key.pem
```

### 1.3 Find Your OCI Resource IDs

You need these OCIDs for Terraform configuration:

| ID | Where to Find It |
|---|---|
| `tenancy_ocid` | Profile → Tenancy → copy OCID |
| `compartment_ocid` | Identity → Compartments → your compartment (or use tenancy OCID for root) |
| `vcn_ocid` | Networking → Virtual Cloud Networks → click your VCN → copy OCID |
| `subnet_ocid` | Inside your VCN → Subnets → click the public subnet → copy OCID |
| `instance_ocid` | Compute → Instances → click your instance → copy OCID |

---

## Step 2: Configure Security with Terraform (Local Machine)

```bash
cd infra/terraform

# Create your config from the example
cp terraform.tfvars.example terraform.tfvars

# Edit terraform.tfvars with your actual OCIDs and SSH CIDR
# (use the values from Step 1.3)
# IMPORTANT: Set allowed_ssh_cidrs = ["YOUR_PUBLIC_IP/32"]
#   Find your IP at ifconfig.me. Do NOT use 0.0.0.0/0.
nano terraform.tfvars

# Initialize Terraform
terraform init

# Preview what will be created
terraform plan

# Apply — creates NSG + attaches to your instance
terraform apply
```

Terraform will output your instance's public IP and confirm the security rules.

---

## Step 3: Set Up the Server (SSH into Oracle Instance)

```bash
# SSH into your instance (use the IP from terraform output)
ssh ubuntu@YOUR_INSTANCE_IP

# Clone the repo
git clone https://github.com/YOUR_USERNAME/entrycracker.git ~/entrycracker

# Make scripts executable
chmod +x ~/entrycracker/infra/setup.sh
chmod +x ~/entrycracker/infra/deploy.sh

# Run the setup script (installs PostgreSQL, Node.js, Caddy, PM2, etc.)
sudo ~/entrycracker/infra/setup.sh
```

### What the Setup Script Installs

| Component | Version | Purpose |
|-----------|---------|---------|
| Node.js | 20.x | JavaScript runtime |
| PostgreSQL | 16 | Database server |
| PM2 | Latest | Process manager |
| Caddy | Latest | Reverse proxy with auto-HTTPS |
| fail2ban | Latest | Intrusion prevention |

**IMPORTANT:** The setup script will print your PostgreSQL password. Save it!

The script automatically creates the `.env` file at `~/entrycracker/.env` with:
- Database connection string
- A generated `NEXTAUTH_SECRET`
- A placeholder `NEXTAUTH_URL`

### Post-Setup Configuration

Edit `~/entrycracker/.env`:

```bash
nano ~/entrycracker/.env
```

Required changes:

```env
# Set to your HTTPS domain
NEXTAUTH_URL="https://yourdomain.com"

# Add Google OAuth credentials
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# Add Gemini API keys (optional, for AI features)
GEMINI_API_KEYS='["key1", "key2"]'
```

---

## Step 4: Deploy the App

```bash
cd ~/entrycracker

# Deploy (install deps, build, run migrations, start PM2)
./infra/deploy.sh
```

Your app should now be running at `http://YOUR_INSTANCE_IP`

### What the Deploy Script Does

1. **Pulls latest code** from Git
2. **Installs dependencies** with `npm ci`
3. **Generates Prisma Client** with `npx prisma generate`
4. **Runs database migrations** with `npx prisma migrate deploy`
5. **Builds the application** with `npm run build`
6. **Restarts PM2** process

### Seed the Database (First Time Only)

```bash
cd ~/entrycracker

# Ensure SEED_DATA_DIR is set in .env
npm run seed
```

---

## Step 5: Set Up Cloudflare CDN (Recommended)

### 5.1 Add Your Domain to Cloudflare

1. Sign up at [cloudflare.com](https://cloudflare.com) (free plan)
2. Add your domain → follow the nameserver setup instructions
3. Add DNS records:
   - **A record:** `@` → `YOUR_ORACLE_IP` → Proxied (orange cloud)
   - **A record:** `www` → `YOUR_ORACLE_IP` → Proxied (orange cloud)

### 5.2 Configure Cloudflare Settings

| Setting | Value | Location |
|---------|-------|----------|
| SSL/TLS | Full (strict) | SSL/TLS → Overview |
| Auto Minify | JS, CSS, HTML | Speed → Optimization |
| Browser Cache TTL | 1 month | Caching → Configuration |
| Always Use HTTPS | On | SSL/TLS → Edge Certificates |

### 5.3 Page Rules (Optional)

Create page rules for better caching:

| Pattern | Settings |
|---------|----------|
| `yourdomain.com/_next/static/*` | Cache Level: Cache Everything, Edge TTL: 1 month |
| `yourdomain.com/images/*` | Cache Level: Cache Everything |

### 5.4 Update Caddy for Your Domain

SSH into your instance:

```bash
sudo nano /etc/caddy/Caddyfile
```

Replace the `:80` block with:

```
yourdomain.com {
    reverse_proxy localhost:3000
    encode gzip

    header {
        X-Content-Type-Options "nosniff"
        X-Frame-Options "DENY"
        X-XSS-Protection "1; mode=block"
        Referrer-Policy "strict-origin-when-cross-origin"
        -Server
    }

    @static path /_next/static/* /favicon.ico /images/*
    header @static Cache-Control "public, max-age=31536000, immutable"
}
```

Apply changes:

```bash
sudo systemctl restart caddy
```

### 5.5 Update NEXTAUTH_URL

```bash
nano ~/entrycracker/.env
# Change NEXTAUTH_URL to https://yourdomain.com

# Redeploy
cd ~/entrycracker && ./infra/deploy.sh
```

---

## Environment Variables (Production)

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@localhost:5432/db` |
| `NEXTAUTH_URL` | Public URL of your app | `https://yourdomain.com` |
| `NEXTAUTH_SECRET` | JWT signing secret | (generated) |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | `xxx.apps.googleusercontent.com` |
| `GOOGLE_CLIENT_SECRET` | Google OAuth secret | `GOCSPX-xxx` |
| `NODE_ENV` | Environment | `production` |
| `UPLOADS_DIR` | Upload storage path | `/var/data/uploads` |
| `DB_POOL_MAX` | DB connection pool size | `20` |
| `GEMINI_API_KEYS` | Gemini API keys (JSON array) | `["key1", "key2"]` |

---

## Day-to-Day Operations

### Deploy New Code

```bash
ssh ubuntu@YOUR_IP
cd ~/entrycracker
./infra/deploy.sh
```

### View Logs

```bash
pm2 logs entrycracker           # App logs (real-time)
pm2 logs entrycracker --lines 100  # Last 100 lines
pm2 monit                       # Real-time monitoring
sudo journalctl -u caddy        # Caddy logs
sudo journalctl -u postgresql   # DB logs
```

### Restart Services

```bash
pm2 restart entrycracker        # Restart app
pm2 reload entrycracker         # Graceful reload (zero downtime)
sudo systemctl restart caddy    # Restart Caddy
sudo systemctl restart postgresql  # Restart DB
```

### Database Operations

```bash
# Connect to database
psql -U entrycracker -d entrycracker

# Manual backup
pg_dump -U entrycracker entrycracker > backup_$(date +%Y%m%d).sql

# Restore from backup
psql -U entrycracker entrycracker < backup.sql

# Check database size
psql -U entrycracker -d entrycracker -c "SELECT pg_size_pretty(pg_database_size('entrycracker'));"
```

### Check Backups

```bash
ls -la ~/backups/               # DB backup files (.sql.gz)
ls -la ~/backups/uploads/       # Uploads mirror (rsync'd daily)
```

---

## Monitoring & Alerts

### Health Check Endpoint

```bash
# Check app health
curl https://yourdomain.com/api/health
```

### Recommended Monitoring Setup

1. **Uptime Monitoring**
   - Use UptimeRobot, Pingdom, or similar
   - Monitor `https://yourdomain.com/api/health`
   - Set up alerts for downtime

2. **Log Monitoring**
   - Centralize logs with Logtail, Papertrail, or Loki
   - Alert on error spikes

3. **Performance Monitoring**
   - Use New Relic, Datadog, or OpenTelemetry
   - Monitor response times and error rates

4. **Database Monitoring**
   - Enable PostgreSQL slow query log
   - Monitor connection pool usage

---

## Backup Strategy

### Automated Backups

The setup script creates daily backups:

| What | Location | Retention |
|------|----------|-----------|
| Database | `~/backups/` | 7 days |
| Uploads | `~/backups/uploads/` | Mirrored daily |

### Manual Backup

```bash
# Full backup script
cd ~/entrycracker
./scripts/backup.sh  # If exists, or create:

# Manual database backup
pg_dump -U entrycracker entrycracker | gzip > ~/backups/manual_$(date +%Y%m%d_%H%M).sql.gz
```

### Restore Procedure

```bash
# Stop the app
pm2 stop entrycracker

# Restore database
gunzip -c ~/backups/backup_file.sql.gz | psql -U entrycracker entrycracker

# Restart the app
pm2 start entrycracker
```

---

## Security Checklist

### Server Security

- [ ] Upgrade Oracle to Pay-As-You-Go (prevents idle instance reclamation)
- [ ] SSH key stored securely (only access method)
- [ ] `.env` file never committed to git
- [ ] SSH access restricted to your IP in Terraform
- [ ] fail2ban active (bans after 5 failed attempts)
- [ ] UFW firewall configured

### Application Security

- [ ] `NEXTAUTH_URL` uses HTTPS
- [ ] Google OAuth redirect URIs match production URL
- [ ] Database only accessible locally (no external connections)
- [ ] File uploads restricted to allowed types/sizes
- [ ] All API routes have proper authentication checks

### SSL/TLS

- [ ] Cloudflare SSL set to "Full (strict)"
- [ ] Caddy auto-renews certificates
- [ ] HSTS enabled (Cloudflare)

---

## Troubleshooting

### Common Issues

| Problem | Solution |
|---------|----------|
| App not loading | `pm2 logs entrycracker` — check for errors |
| Port not accessible | Check OCI Security List AND `sudo ufw status` |
| Database connection failed | `sudo systemctl status postgresql` |
| Build fails (OOM) | Swap should handle this; check `free -h` |
| Caddy not serving | `sudo systemctl status caddy` and `sudo journalctl -u caddy` |
| PM2 not starting on boot | Run `pm2 save` then `pm2 startup` |
| SSL certificate issues | Check Cloudflare SSL mode (should be Full strict) |
| Google OAuth failing | Verify redirect URIs in Google Console |

### Debug Commands

```bash
# Check system resources
free -h
df -h
top

# Check running processes
pm2 status
sudo systemctl status caddy
sudo systemctl status postgresql

# Check network
sudo netstat -tlnp
sudo ufw status

# Check logs
pm2 logs entrycracker --lines 200
sudo journalctl -u caddy --since "1 hour ago"
sudo journalctl -u postgresql --since "1 hour ago"
```

### Recovery Procedures

**App Crashes Repeatedly:**
```bash
pm2 logs entrycracker --lines 100  # Find error
pm2 restart entrycracker            # Try restart
# If persists, check for DB issues or code problems
```

**Database Issues:**
```bash
sudo systemctl restart postgresql
psql -U entrycracker -d entrycracker -c "SELECT 1;"  # Test connection
```

**Full Server Recovery:**
```bash
# From your local machine
ssh ubuntu@YOUR_IP
cd ~/entrycracker
./infra/deploy.sh  # Rebuild and restart
```

---

## Scaling Considerations

### Current Limits

- Single server instance
- PostgreSQL connection pool: 20
- PM2 instances: 1 (can increase)

### Scaling Options

1. **Vertical Scaling**
   - Increase Oracle instance size
   - Increase connection pool size

2. **Horizontal Scaling**
   - Multiple Next.js instances behind load balancer
   - Session affinity not required (JWT)
   - Use external PostgreSQL or managed service

3. **Database Scaling**
   - Read replicas for heavy read workloads
   - Connection pooling with PgBouncer
   - Consider managed PostgreSQL (Supabase, Neon)

---

## Rollback Procedure

```bash
# SSH into server
ssh ubuntu@YOUR_IP
cd ~/entrycracker

# Roll back to previous Git commit
git log --oneline -5  # Find previous commit
git checkout <previous-commit-hash>

# Rebuild and restart
./infra/deploy.sh

# Or restore from database backup
gunzip -c ~/backups/previous_backup.sql.gz | psql -U entrycracker entrycracker
```

---

## Support

- **Documentation:** [README.md](./README.md), [API.md](./API.md), [ARCHITECTURE.md](./ARCHITECTURE.md)
- **Issues:** [GitHub Issues](https://github.com/YaseenRehanMemon/Entry-Cracker/issues)
- **Email:** support@mcq360.com