# EntryCracker Server Documentation

## Oracle Cloud Server

- **IP:** YOUR_SERVER_IP  (check OCI Console > Compute > Instances)
- **OS:** Ubuntu 22.04 (aarch64)
- **SSH:** `ssh -i ~/.ssh/your-oracle-key.pem ubuntu@YOUR_SERVER_IP`

## Stack on Server

| Component    | Details                                                        |
|-------------|----------------------------------------------------------------|
| **Node.js** | v20.x                                                          |
| **PostgreSQL** | v16, listening on `127.0.0.1:5432`, database: `entrycracker` |
| **PM2**     | Process manager, app name: `entrycracker`                      |
| **Caddy**   | Reverse proxy on `:80`/`:443` -> `localhost:3000`, gzip + security headers |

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
| Uploads backup    | `/home/ubuntu/backups/uploads/`                           |

## Environment Variables (Production)

See `.env.example` in the repo root for the full list of required variables.
Do NOT store actual values here or in any committed file.

## Deployment Workflow

1. **Local:** Make changes, commit, push to GitHub
   ```bash
   git add . && git commit -m "..." && git push
   ```

2. **Server:** SSH in and run deploy script
   ```bash
   ssh -i ~/.ssh/your-oracle-key.pem ubuntu@YOUR_SERVER_IP
   cd ~/entrycracker/Entry-Cracker
   ./infra/deploy.sh
   ```

3. **Database migrations:**
   ```bash
   # Create migration locally after editing schema.prisma:
   npx prisma migrate dev --name describe_your_change
   # Commit the migration file, then deploy — script runs migrate deploy automatically

   # SSH tunnel to prod DB for local Prisma commands:
   ssh -L 5432:localhost:5432 -i ~/.ssh/your-oracle-key.pem ubuntu@YOUR_SERVER_IP
   ```

## Local Development with Oracle DB

PostgreSQL on Oracle only listens on `127.0.0.1:5432`. Use SSH tunnel:

```bash
# Start tunnel (runs in background)
ssh -i ~/.ssh/your-oracle-key.pem -f -N -L 5432:localhost:5432 ubuntu@YOUR_SERVER_IP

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
