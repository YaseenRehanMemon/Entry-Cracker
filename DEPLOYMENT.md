# EntryCracker — Deployment Guide

Production stack: **Oracle Cloud (free)** + **PostgreSQL** + **Caddy** + **Cloudflare CDN**

---

## Prerequisites

- Oracle Cloud instance running Ubuntu (SSH access working)
- Git repository with the app code pushed
- (Optional) A domain name

---

## Step 1: Install Terraform + OCI CLI (your local machine)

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

You need 4 OCIDs. Here's where to find each:

| ID | Where to find it |
|---|---|
| `tenancy_ocid` | Profile → Tenancy → copy OCID |
| `compartment_ocid` | Identity → Compartments → your compartment (or use tenancy OCID for root) |
| `vcn_ocid` | Networking → Virtual Cloud Networks → click your VCN → copy OCID |
| `subnet_ocid` | Inside your VCN → Subnets → click the public subnet → copy OCID |
| `instance_ocid` | Compute → Instances → click your instance → copy OCID |

---

## Step 2: Run Terraform (your local machine)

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

## Step 3: Set Up the Server (SSH into Oracle instance)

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

**IMPORTANT:** The setup script will print your PostgreSQL password. Save it!

The script automatically creates the `.env` file at `~/entrycracker/.env` with:
- Database connection string
- A generated NEXTAUTH_SECRET
- A placeholder NEXTAUTH_URL

**IMPORTANT:** After setup, edit `~/entrycracker/.env` and set:
- `NEXTAUTH_URL` to your HTTPS domain (e.g. `https://yourdomain.com`)
- Do NOT leave it as `https://REPLACE_WITH_YOUR_DOMAIN`

---

## Step 4: Deploy the App (SSH, still on Oracle)

```bash
cd ~/entrycracker

# Deploy (install deps, build, run migrations, start PM2)
./infra/deploy.sh
```

Your app should now be running at `http://YOUR_INSTANCE_IP`

### Seed the database (first time only)

```bash
cd ~/entrycracker
npm run seed
```

---

## Step 5: Set Up Cloudflare CDN (optional but recommended)

### 5.1 Add Your Domain to Cloudflare

1. Sign up at [cloudflare.com](https://cloudflare.com) (free plan)
2. Add your domain → follow the nameserver setup instructions
3. Add DNS records:
   - **A record:** `@` → `YOUR_ORACLE_IP` → Proxied (orange cloud)
   - **A record:** `www` → `YOUR_ORACLE_IP` → Proxied (orange cloud)

### 5.2 Configure Cloudflare Settings

- **SSL/TLS** → Full (strict)
- **Speed** → Auto Minify → enable JS, CSS, HTML
- **Caching** → Browser Cache TTL → 1 month
- **Page Rules** (optional):
  - `yourdomain.com/_next/static/*` → Cache Level: Cache Everything, Edge TTL: 1 month

### 5.3 Update Caddy for Your Domain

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

```bash
sudo systemctl restart caddy
```

### 5.4 Update NEXTAUTH_URL

```bash
nano ~/entrycracker/.env
# Change NEXTAUTH_URL to https://yourdomain.com

# Redeploy
cd ~/entrycracker && ./infra/deploy.sh
```

---

## Day-to-Day Operations

### Deploy new code

```bash
ssh ubuntu@YOUR_IP
cd ~/entrycracker
./infra/deploy.sh
```

### View logs

```bash
pm2 logs entrycracker        # App logs
pm2 monit                    # Real-time monitoring
sudo journalctl -u caddy     # Caddy logs
sudo journalctl -u postgresql # DB logs
```

### Restart services

```bash
pm2 restart entrycracker     # Restart app
sudo systemctl restart caddy  # Restart Caddy
sudo systemctl restart postgresql  # Restart DB
```

### Database access

```bash
psql -U entrycracker -d entrycracker    # Connect to DB
pg_dump -U entrycracker entrycracker > backup.sql  # Manual backup
```

### Check backups

```bash
ls -la ~/backups/              # DB backup files (.sql.gz)
ls -la ~/backups/uploads/      # Uploads mirror (rsync'd daily)
```

---

## Important Security Notes

1. **Upgrade Oracle to Pay-As-You-Go** (still free within limits) to prevent idle instance reclamation
2. **Keep your SSH key secure** — it's the only way to access the server
3. **The `.env` file contains secrets** — never commit it to git
4. **Restrict SSH access** — update `allowed_ssh_cidrs` in terraform.tfvars to your IP only
5. **fail2ban is active** — it will ban IPs after 5 failed SSH attempts

---

## Troubleshooting

| Problem | Solution |
|---|---|
| App not loading | `pm2 logs entrycracker` — check for errors |
| Port not accessible | Check OCI Security List AND `sudo ufw status` |
| Database connection failed | `sudo systemctl status postgresql` |
| Build fails (OOM) | Swap should handle this; check `free -h` |
| Caddy not serving | `sudo systemctl status caddy` and `sudo journalctl -u caddy` |
| PM2 not starting on boot | Run `pm2 save` then `pm2 startup` |
