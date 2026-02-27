# EntryCracker Server Documentation

## Oracle Cloud Server

- **IP:** 161.118.178.19
- **OS:** Ubuntu 22.04 (aarch64) — Linux 6.8.0-1029-oracle
- **SSH:** `ssh -i ~/assets/'oracle cloud'/oracle.key ubuntu@161.118.178.19`

## Stack on Server

| Component    | Details                                                        |
|-------------|----------------------------------------------------------------|
| **Node.js** | v20.20.0                                                       |
| **PostgreSQL** | v16.13, listening on `127.0.0.1:5432`, database: `entrycracker` |
| **PM2**     | Process manager, app name: `entrycracker`                      |
| **Caddy**   | Reverse proxy on `:80` → `localhost:3000`, with gzip + security headers |

## File Paths on Server

| What              | Path                                                       |
|-------------------|-----------------------------------------------------------|
| Project root      | `/home/ubuntu/entrycracker/Entry-Cracker/`                |
| Server .env       | `/home/ubuntu/entrycracker/.env`                          |
| App .env          | `/home/ubuntu/entrycracker/Entry-Cracker/.env`            |
| Standalone build  | `/home/ubuntu/entrycracker/Entry-Cracker/.next/standalone/server.js` |
| PM2 logs (out)    | `~/.pm2/logs/entrycracker-out.log`                        |
| PM2 logs (error)  | `~/.pm2/logs/entrycracker-error.log`                      |
| Caddyfile         | `/etc/caddy/Caddyfile`                                    |
| Uploads dir       | `/home/ubuntu/entrycracker/Entry-Cracker/uploads/`        |

## Environment Variables (Production)

```
DATABASE_URL=postgresql://entrycracker:<password>@localhost:5432/entrycracker
NEXTAUTH_SECRET=<production-secret>
NEXTAUTH_URL=http://161.118.178.19
NODE_ENV=production
```

## Deployment Workflow

1. **Local:** Make changes, commit, push to GitHub
   ```bash
   git add . && git commit -m "..." && git push
   ```

2. **Server:** SSH in, pull, build, restart
   ```bash
   ssh -i ~/assets/'oracle cloud'/oracle.key ubuntu@161.118.178.19
   cd ~/entrycracker/Entry-Cracker
   git pull
   npm run build
   # Copy static files for standalone
   cp -r .next/static .next/standalone/.next/
   cp -r public .next/standalone/
   pm2 restart entrycracker
   ```

3. **Database migrations:**
   ```bash
   # On server:
   npx prisma db push
   # Or locally via SSH tunnel:
   ssh -L 5432:localhost:5432 -i ~/assets/'oracle cloud'/oracle.key ubuntu@161.118.178.19
   npx prisma db push
   ```

## Local Development with Oracle DB

PostgreSQL on Oracle only listens on `127.0.0.1:5432` (not externally accessible). Use SSH tunnel:

```bash
# Start tunnel (runs in background)
ssh -i ~/assets/'oracle cloud'/oracle.key -f -N -L 5432:localhost:5432 ubuntu@161.118.178.19

# Now local .env DATABASE_URL with localhost:5432 connects to Oracle DB
```

## Git Remote (on server)

- **Repo:** `github.com/YaseenRehanMemon/Entry-Cracker`
- **Branch:** `main`

## Useful Commands

```bash
# Check PM2 status
pm2 status
pm2 logs entrycracker --lines 50

# Restart app
pm2 restart entrycracker

# Check PostgreSQL
sudo -u postgres psql -d entrycracker

# Check Caddy
sudo systemctl status caddy
sudo cat /etc/caddy/Caddyfile
```
