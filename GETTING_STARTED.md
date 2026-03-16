# MCQ360 — Getting Started Guide

This guide walks you through setting up MCQ360 for local development. By the end, you'll have a fully functional development environment.

---

## Prerequisites

Before you begin, ensure you have the following installed:

| Requirement | Version | How to Check | Installation |
|-------------|---------|--------------|--------------|
| Node.js | 18+ (20+ recommended) | `node --version` | [nodejs.org](https://nodejs.org/) |
| npm | 9+ | `npm --version` | Comes with Node.js |
| PostgreSQL | 14+ (16 recommended) | `psql --version` | [postgresql.org](https://www.postgresql.org/download/) |
| Git | 2.x | `git --version` | [git-scm.com](https://git-scm.com/) |

### Optional but Recommended

- **VS Code** with the following extensions:
  - ESLint
  - Prettier
  - Prisma
  - Tailwind CSS IntelliSense

---

## Step 1: Clone the Repository

```bash
# Clone via HTTPS
git clone https://github.com/YaseenRehanMemon/Entry-Cracker.git

# Or clone via SSH
git clone git@github.com:YaseenRehanMemon/Entry-Cracker.git

# Navigate to the project directory
cd Entry-Cracker
```

---

## Step 2: Install Dependencies

```bash
npm install
```

This installs all required dependencies including:
- Next.js framework
- Prisma ORM
- NextAuth.js
- Tailwind CSS
- And all other packages listed in `package.json`

---

## Step 3: Set Up PostgreSQL

### Option A: Local PostgreSQL Installation

#### macOS (Homebrew)

```bash
brew install postgresql@16
brew services start postgresql@16
createdb mcq360
```

#### Ubuntu/Debian

```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo -u postgres createdb mcq360
```

#### Windows

1. Download the installer from [postgresql.org](https://www.postgresql.org/download/windows/)
2. Run the installer and follow the setup wizard
3. Use pgAdmin or psql to create a database:

```sql
CREATE DATABASE mcq360;
```

### Option B: Docker

```bash
# Run PostgreSQL in a container
docker run --name mcq360-db \
  -e POSTGRES_USER=mcq360 \
  -e POSTGRES_PASSWORD=mcq360 \
  -e POSTGRES_DB=mcq360 \
  -p 5432:5432 \
  -d postgres:16

# Connection string for .env
# DATABASE_URL="postgresql://mcq360:mcq360@localhost:5432/mcq360"
```

### Option C: Cloud Database

You can use any cloud PostgreSQL provider:
- [Supabase](https://supabase.com/) (free tier available)
- [Neon](https://neon.tech/) (free tier available)
- [Railway](https://railway.app/) (free tier available)
- [PlanetScale](https://planetscale.com/)

Copy the connection string provided by your cloud provider.

---

## Step 4: Configure Environment Variables

Create a `.env` file from the example:

```bash
cp .env.example .env
```

### Required Variables

Edit `.env` with your values:

```env
# Database connection
DATABASE_URL="postgresql://username:password@localhost:5432/mcq360"

# NextAuth configuration
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-a-random-string-here"

# Google OAuth (required for Google sign-in)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

### Generating NEXTAUTH_SECRET

```bash
# Using OpenSSL
openssl rand -base64 32

# Or using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### Setting Up Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Navigate to **APIs & Services** → **Credentials**
4. Click **Create Credentials** → **OAuth client ID**
5. Select **Web application**
6. Add authorized JavaScript origins:
   - `http://localhost:3000`
7. Add authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
8. Copy the **Client ID** and **Client Secret** to your `.env` file

---

## Step 5: Initialize the Database

### Run Migrations

```bash
npx prisma migrate dev
```

This command:
1. Creates the database schema from `prisma/schema.prisma`
2. Generates Prisma Client
3. Creates a `_prisma_migrations` table to track migrations

### (Optional) Seed the Database

If you have seed data available:

```bash
npm run seed
```

> **Note:** The seed script requires a `SEED_DATA_DIR` environment variable pointing to your MCQ data directory. If you don't have seed data, you can skip this step and add content through the admin panel.

---

## Step 6: Create an Admin User

### Option A: Using Prisma Studio

```bash
npx prisma studio
```

1. Open [http://localhost:5555](http://localhost:5555)
2. Navigate to the `User` table
3. Click "Add record"
4. Fill in the fields:
   - `name`: Your name
   - `email`: Your email
   - `role`: "ADMIN"
   - `isActive`: true
5. Save the record

### Option B: Using psql

```bash
psql -d mcq360

# Insert an admin user (password will be set via the app)
INSERT INTO "User" (id, name, email, "hashedPassword", role, "isActive")
VALUES (
  gen_random_uuid(),
  'Admin User',
  'admin@example.com',
  '$2a$10$dummyHashForNow',  -- Will be updated on first login
  'ADMIN',
  true
);
```

### Option C: Register and Update

1. Start the app: `npm run dev`
2. Go to [http://localhost:3000/register](http://localhost:3000/register)
3. Create an account
4. Update the role in the database:

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'your-email@example.com';
```

---

## Step 7: Start the Development Server

```bash
npm run dev
```

The application will be available at [http://localhost:3000](http://localhost:3000).

### What Happens on Startup

1. Next.js compiles the application using Turbopack
2. Prisma Client connects to the database
3. The development server starts on port 3000

---

## First Run Checklist

After starting the app, verify everything works:

- [ ] Landing page loads at `http://localhost:3000`
- [ ] Registration works at `/register`
- [ ] Login works at `/login`
- [ ] Dashboard loads after login at `/dashboard`
- [ ] Library page shows books at `/library`
- [ ] Admin panel accessible at `/admin` (for admin users)

---

## Development Workflow

### Running the App

```bash
# Development with Turbopack (fast refresh)
npm run dev

# Production build
npm run build

# Start production server
npm run start
```

### Database Management

```bash
# Open Prisma Studio (GUI for database)
npx prisma studio

# Create a new migration after schema changes
npx prisma migrate dev --name describe_your_change

# Reset database (WARNING: deletes all data)
npx prisma migrate reset

# Generate Prisma Client
npx prisma generate
```

### Linting

```bash
# Run ESLint
npm run lint

# Fix auto-fixable issues
npm run lint -- --fix
```

---

## Troubleshooting

### Database Connection Errors

**Error:** `Can't reach database server`

**Solutions:**
1. Verify PostgreSQL is running: `pg_isready`
2. Check your `DATABASE_URL` in `.env`
3. Ensure the database exists: `psql -l | grep mcq360`
4. Check firewall settings

### Prisma Errors

**Error:** `Prisma Client could not be generated`

**Solutions:**
```bash
# Regenerate Prisma Client
npx prisma generate

# If that fails, try:
rm -rf node_modules/.prisma
npx prisma generate
```

### Authentication Errors

**Error:** `NEXTAUTH_SECRET is required`

**Solution:** Generate and add a secret to your `.env`:
```bash
openssl rand -base64 32
```

**Error:** `Google OAuth error`

**Solutions:**
1. Verify your Google OAuth credentials
2. Check that redirect URIs match exactly
3. Ensure Google+ API is enabled in Google Cloud Console

### Build Errors

**Error:** `Build failed with errors`

**Solutions:**
1. Clear Next.js cache: `rm -rf .next`
2. Reinstall dependencies: `rm -rf node_modules && npm install`
3. Check for TypeScript errors: `npx tsc --noEmit`

### Port Already in Use

**Error:** `Port 3000 is already in use`

**Solutions:**
```bash
# Find and kill the process using port 3000
lsof -i :3000
kill -9 <PID>

# Or use a different port
PORT=3001 npm run dev
```

---

## Next Steps

Now that you have MCQ360 running locally:

1. **Explore the codebase** — Start with `app/(main)/page.tsx` for the dashboard
2. **Read the API documentation** — See [API.md](./API.md)
3. **Understand the architecture** — See [ARCHITECTURE.md](./ARCHITECTURE.md)
4. **Deploy to production** — See [DEPLOYMENT.md](./DEPLOYMENT.md)

---

## Getting Help

- **Documentation:** Check the other docs in this repository
- **Issues:** [GitHub Issues](https://github.com/YaseenRehanMemon/Entry-Cracker/issues)
- **Email:** support@mcq360.com