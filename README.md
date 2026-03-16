# MCQ360

> **Har Angle Se Tayyar** — Prepare from every angle

[![Next.js](https://img.shields.io/badge/Next.js-16.1.6-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue?style=flat-square&logo=postgresql)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-7.4-2D3748?style=flat-square&logo=prisma)](https://www.prisma.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

MCQ360 is an educational MCQ practice platform designed for Pakistani students preparing for MDCAT (Medical College Admission Test) and ECAT (Engineering College Admission Test). With 16,000+ carefully curated multiple-choice questions, students can practice, track progress, and simulate real exam conditions.

---

## Why This Exists

Pakistani students preparing for medical and engineering entry tests face significant challenges:

- **Heavy physical books** are cumbersome and expensive
- **No instant feedback** when practicing from books
- **No progress tracking** across months of preparation
- **Limited access** to past paper questions in an organized format

MCQ360 solves these problems by providing a digital, interactive platform with instant feedback, detailed explanations, and comprehensive progress analytics.

---

## Features

### For Students

- **16,000+ MCQs** from top entry test preparation books (KIPS, STEP, Stars, Dogar)
- **Practice Mode** — Sequential question practice with instant feedback and explanations
- **Test Mode** — Timed exam simulation with randomized questions
- **Progress Tracking** — Chapter-wise and book-wise progress with accuracy metrics
- **Streak System** — Daily goals and streak counters to maintain consistency
- **Bookmarks** — Save questions for later review with notes
- **Analytics Dashboard** — Visualize your strengths and weaknesses by subject
- **Math Rendering** — KaTeX-powered LaTeX rendering for chemistry equations and physics formulas
- **Dark/Light Theme** — Easy on the eyes during long study sessions
- **Mobile-First Design** — Practice anywhere on any device

### For Administrators

- **User Management** — View, activate/deactivate, and manage user roles
- **Purchase Management** — Review and approve book access purchases
- **Content Management** — Manage books, chapters, and questions
- **Analytics** — Platform-wide statistics and user engagement metrics
- **Access Control** — Grant/revoke book access, manage bundles

---

## Quick Start

```bash
# Clone the repository
git clone https://github.com/YaseenRehanMemon/Entry-Cracker.git
cd Entry-Cracker

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your database URL and auth secrets

# Run database migrations
npx prisma migrate dev

# (Optional) Seed the database
npm run seed

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Installation

### Prerequisites

- **Node.js** 18+ (recommended: 20+)
- **npm** 9+ or **yarn** 1.22+
- **PostgreSQL** 14+ (recommended: 16)
- **Git**

### Step-by-Step Setup

1. **Clone and install dependencies:**

   ```bash
   git clone https://github.com/YaseenRehanMemon/Entry-Cracker.git
   cd Entry-Cracker
   npm install
   ```

2. **Set up PostgreSQL database:**

   ```bash
   # Create database
   createdb mcq360

   # Or using psql
   psql -U postgres -c "CREATE DATABASE mcq360;"
   ```

3. **Configure environment variables:**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` with your configuration:

   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/mcq360"
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="your-random-secret-here"
   GOOGLE_CLIENT_ID="your-google-client-id"
   GOOGLE_CLIENT_SECRET="your-google-client-secret"
   ```

4. **Run database migrations:**

   ```bash
   npx prisma migrate dev
   ```

5. **(Optional) Seed the database:**

   ```bash
   npm run seed
   ```

6. **Start the development server:**

   ```bash
   npm run dev
   ```

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `NEXTAUTH_URL` | Yes | Application URL (must be HTTPS in production) |
| `NEXTAUTH_SECRET` | Yes | Random string for JWT signing (generate with `openssl rand -base64 32`) |
| `GOOGLE_CLIENT_ID` | Yes | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Yes | Google OAuth client secret |
| `NODE_ENV` | No | Environment (`development`/`production`) |
| `UPLOADS_DIR` | No | Directory for file uploads (default: `./uploads`) |
| `DB_POOL_MAX` | No | Database connection pool size (default: `20`) |
| `SETTINGS_CACHE_TTL_MS` | No | Settings cache TTL in ms (default: `60000`) |
| `GEMINI_API_KEYS` | No | JSON array of Gemini API keys for AI features |

---

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server with Turbopack |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run seed` | Seed database with initial data |
| `npm run export:books` | Export books data to JSON |
| `npm run import:books` | Import books data from JSON |
| `npm run update:latex` | Apply LaTeX fixes to questions |

---

## Tech Stack

| Category | Technology |
|----------|------------|
| **Framework** | Next.js 16.1.6 (App Router, Turbopack) |
| **Language** | TypeScript 5 |
| **Database** | PostgreSQL 16 |
| **ORM** | Prisma 7.4 |
| **Authentication** | NextAuth.js 4.24 (Google + Credentials) |
| **Styling** | Tailwind CSS 4 |
| **Math Rendering** | KaTeX |
| **Validation** | Zod 4 |
| **Icons** | Lucide React |
| **Date Handling** | date-fns |

---

## Project Structure

```
Entry-Cracker/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Authentication pages
│   │   ├── login/               # Login page
│   │   └── register/            # Registration page
│   ├── (main)/                   # Authenticated app pages
│   │   ├── analytics/           # Analytics dashboard
│   │   ├── library/             # Book/chapter library
│   │   ├── mock-tests/          # Mock test listing
│   │   ├── saved/               # Bookmarked questions
│   │   └── settings/            # User settings
│   ├── (public)/                 # Public pages
│   │   └── page.tsx             # Landing page
│   ├── admin/                    # Admin panel
│   ├── api/                      # API routes (35+ endpoints)
│   ├── practice/                 # Practice mode pages
│   ├── test/                     # Test mode pages
│   └── layout.tsx               # Root layout
├── components/                   # React components
│   ├── admin/                   # Admin-specific components
│   ├── book/                    # Book-related components
│   ├── landing/                 # Landing page components
│   ├── layout/                  # Layout components (nav, sidebar)
│   ├── onboarding/              # User onboarding
│   ├── providers/               # Context providers
│   ├── purchase/                # Purchase flow
│   └── ui/                      # Reusable UI components
├── lib/                          # Utility libraries
│   ├── access.ts                # Access control logic
│   ├── auth.ts                  # Authentication configuration
│   ├── cached-queries.ts        # Cached database queries
│   ├── constants.ts             # App constants
│   ├── db.ts                    # Prisma client
│   ├── onboarding.ts            # Onboarding utilities
│   ├── practiceSession.ts       # Practice session management
│   ├── settings.ts              # Site settings management
│   ├── streaks.ts               # Streak calculation
│   ├── utils.ts                 # Utility functions
│   └── validations.ts           # Zod schemas
├── prisma/                       # Database
│   ├── schema.prisma            # Database schema
│   └── seed.ts                  # Seed script
├── scripts/                      # Utility scripts
├── types/                        # TypeScript types
└── public/                       # Static assets
```

---

## Database Schema

### Core Models

- **User** — User accounts with role-based access (USER/ADMIN)
- **Exam** — Exam types (MDCAT, ECAT, NUST, NUMS)
- **Subject** — Subjects within exams (Biology, Chemistry, Physics, etc.)
- **Book** — MCQ books with chapters
- **Chapter** — Chapters within books
- **Question** — MCQs with options and explanations
- **Option** — Answer choices for questions

### Progress Models

- **UserAttempt** — Question attempt history
- **PracticeSession** — Practice session state
- **TestSession** — Timed test sessions
- **Bookmark** — Saved questions

### Access Models

- **Purchase** — Book/bundle purchase records
- **UserBookAccess** — Direct book access grants
- **UserSession** — Active session tracking (device limit)

---

## Authentication

MCQ360 supports two authentication methods:

### Google OAuth

Users can sign in with their Google account. New users are automatically created.

### Credentials (Email/Password)

Users can register with email and password. Passwords are hashed using bcrypt.

### Session Management

- JWT-based sessions with 30-day expiry
- Maximum 3 concurrent sessions per user (admins exempt)
- Session tracking with device info (user agent, IP)

---

## Contributing

We welcome contributions! Please follow these steps:

1. **Fork the repository**
2. **Create a feature branch:**

   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make your changes** following the existing code style
4. **Run linting:**

   ```bash
   npm run lint
   ```

5. **Test your changes thoroughly**
6. **Submit a pull request**

### Code Style

- Use TypeScript for all new code
- Follow the existing component patterns
- Use Tailwind CSS for styling
- Validate inputs with Zod schemas
- Write clear, self-documenting code

---

## Documentation

- [Getting Started Guide](./GETTING_STARTED.md) — Detailed setup instructions
- [API Reference](./API.md) — Complete API documentation
- [Architecture](./ARCHITECTURE.md) — Technical architecture overview
- [Deployment](./DEPLOYMENT.md) — Production deployment guide

---

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

## Support

- **Email:** support@mcq360.com
- **Issues:** [GitHub Issues](https://github.com/YaseenRehanMemon/Entry-Cracker/issues)

---

<p align="center">
  <strong>MCQ360</strong> — Har Angle Se Tayyar
</p>