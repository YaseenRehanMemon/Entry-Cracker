# MCQ360

MCQ360 is a full-stack MCQ practice platform for Pakistani entry-test preparation. It is built around chapter-wise question practice, timed testing, mock-test flows, paid book and bundle access, and an admin panel for content and operations.

The app is aimed at exams such as:

- MDCAT
- ECAT
- NET

It supports:

- public landing/demo flows
- authenticated student practice and testing
- bundle and book purchases with admin approval
- guest-demo attempt tracking
- admin analytics, reports, access control, and settings

## Stack

- Next.js 16 App Router
- React 19
- TypeScript
- PostgreSQL
- Prisma with `@prisma/adapter-pg`
- NextAuth.js
- Tailwind CSS v4
- KaTeX / `react-katex`
- Zod

## What The App Does

### Student-facing

- Browse books by exam and subject
- Practice MCQs chapter-wise
- Run timed test sessions
- Run FLP/mock-test sessions
- Save bookmarks and review weak areas
- Track progress, attempts, and streaks
- Unlock books or bundles through purchase flow
- Use a free landing-page demo before signup

### Admin-facing

- Review and approve purchases
- Manage users and active sessions
- View platform and landing-demo stats
- Resolve chapter/question reports
- Configure site settings and active promo campaign
- Manage access and content-related operations

## High-Level Architecture

The repo is organized around a standard Next.js App Router structure:

### `app/`

- `app/(public)`:
  public landing page and guest-demo entry flow
- `app/(auth)`:
  login and registration
- `app/(main)`:
  authenticated student pages such as dashboard, library, books, pricing, saved items, settings, mock tests, analytics, and getting started
- `app/admin`:
  admin dashboard, stats, purchases, users, reports, content, book requests, and settings
- `app/api`:
  route handlers for auth-adjacent flows, books, chapters, practice, test, FLP, purchases, promo, uploads, sessions, settings, stats, and admin actions
- `app/ecat`, `app/mdcat`, `app/subjects/*`:
  public SEO pages

### `components/`

- `components/landing`:
  landing page sections and guest demo UI
- `components/book`:
  book/chapter purchase and launch UI
- `components/library`:
  library browsing and request UI
- `components/mock-tests`:
  FLP/mock-test attempt and result clients
- `components/purchase`:
  purchase CTA and modal flow
- `components/layout`:
  app shell, nav, sidebar, admin layout
- `components/admin`:
  admin-facing lists and management helpers
- `components/providers`:
  session, promo, and theme providers
- `components/ui`:
  reusable UI primitives

### `lib/`

Core business logic lives here:

- `lib/auth.ts`:
  NextAuth config, Google + credentials auth, and device/session limiting
- `lib/access.ts`:
  access checks for books/bundles
- `lib/catalog.ts`:
  exam/book catalog helpers
- `lib/settings.ts`:
  cached site settings
- `lib/promo.ts` and `lib/promo-server.ts`:
  promo parsing and bundle discount resolution
- `lib/guest-demo.ts`:
  guest landing demo session helpers
- `lib/practiceSession.ts`:
  practice flow helpers
- `lib/streaks.ts`:
  streak calculations
- `lib/db.ts`:
  Prisma client setup

### `prisma/`

- `prisma/schema.prisma`:
  full database schema
- `prisma/seed.ts`:
  main seed/import entrypoint
- `prisma/seed-new.ts`:
  alternate seed path

### `scripts/`

Utility scripts for:

- import/export of books
- rebuilding book data
- LaTeX cleanup
- Gemini-assisted review/explanation workflows
- admin bootstrap and maintenance
- FLP/mock-test content preparation

See [scripts/README.md](/home/yaseen/projects/Entry-Cracker/scripts/README.md) for the book import/export workflow details.

## Core Domain Models

From `prisma/schema.prisma`, the main entities are:

- `User`
- `UserSession`
- `Exam`
- `Subject`
- `Book`
- `Chapter`
- `Question`
- `Option`
- `UserAttempt`
- `PracticeSession`
- `TestSession`
- `FlpSession`
- `Purchase`
- `UserBookAccess`
- `Bookmark`
- `QuestionReport`
- `ChapterReport`
- `BookRequest`
- `GuestPracticeSession`
- `GuestPracticeAttempt`

In practice, the app is built around:

- an exam → subject → book → chapter → question hierarchy
- paid access to books and bundles
- tracked student attempts and sessions
- guest-demo attempts before signup

## Authentication

Authentication is implemented with NextAuth and supports:

- Google sign-in
- email/password credentials

The app also tracks active device sessions in the database and enforces a max active-session limit for non-admin users in `lib/auth.ts`.

## Purchases And Access

The purchase system supports:

- book purchases
- bundle purchases
- promo-based discounting for bundles
- screenshot upload for payment proof
- admin approval flow
- direct user access grants

Relevant code:

- `app/api/purchases/route.ts`
- `components/purchase/PurchaseModal.tsx`
- `components/purchase/BundlePurchaseButton.tsx`
- `lib/access.ts`
- `lib/promo*.ts`

## Guest Demo And Landing Tracking

The landing page includes a guest demo flow backed by:

- `app/api/guest-demo/[chapterId]/questions/route.ts`
- `app/api/guest-demo/submit/route.ts`
- `components/landing/DemoMcq.tsx`
- `lib/guest-demo.ts`

This flow uses a guest session cookie and stores anonymous landing-demo activity in:

- `GuestPracticeSession`
- `GuestPracticeAttempt`

Admin pages also surface landing-demo counts and recent rows through:

- `app/admin/page.tsx`
- `app/admin/stats/page.tsx`
- `app/api/admin/stats/route.ts`

## Promo System

The app includes an admin-configurable promo system for bundle discounts.

It supports:

- one active promo campaign in admin settings
- query-param capture from public links such as `?promo=...`
- client-side promo persistence
- bundle price adjustment in pricing and checkout
- server-side promo validation during purchase creation

Relevant files:

- `app/admin/settings/page.tsx`
- `app/api/promo/route.ts`
- `app/api/pricing/route.ts`
- `app/api/purchases/route.ts`
- `components/providers/PromoProvider.tsx`
- `components/promo/ActivePromoBanner.tsx`

## Local Development

### Requirements

- Node.js 20+
- npm
- PostgreSQL

### Install

```bash
npm install
```

### Environment Variables

At minimum, local development needs:

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DB_NAME
NEXTAUTH_SECRET=your-random-secret
NEXTAUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

Additional env vars used in the repo:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `DB_POOL_MAX` | Optional DB pool size override |
| `NEXTAUTH_SECRET` | NextAuth JWT/session secret |
| `NEXTAUTH_URL` | Base URL for auth callbacks |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `UPLOADS_DIR` | Base directory for payment screenshot uploads |
| `SETTINGS_CACHE_TTL_MS` | Cache TTL for site settings |
| `GEMINI_API_KEYS` | JSON array of Gemini API keys for AI/admin scripts and question solving |
| `GOOGLE_SITE_VERIFICATION` | Google site verification token |
| `BING_SITE_VERIFICATION` | Bing site verification token |
| `NEXT_PUBLIC_GA_ID` | Google Analytics measurement ID |
| `SEED_DATA_DIR` | Seed/import data directory override |
| `EXPORT_DIR` | Export/import directory override for scripts |

### Database Setup

Generate Prisma client and sync the database schema:

```bash
npx prisma generate
npx prisma db push
```

Seed data if needed:

```bash
npm run seed
```

### Run The App

```bash
npm run dev
```

Then open:

```text
http://localhost:3000
```

## Available npm Scripts

From `package.json`:

```bash
npm run dev
npm run build
npm run start
npm run lint
npm run seed
npm run export:books
npm run import:books
npm run update:latex
npm run replace:dogar-ecat
npm run import:dogar-ecat-fixed
```

### Script Notes

- `npm run seed`:
  loads data into the database using `prisma/seed.ts`
- `npm run export:books`:
  exports current DB book data into `mcq_exports/`
- `npm run import:books`:
  imports book data from `mcq_exports/`
- `npm run update:latex`:
  runs LaTeX cleanup/update workflow

There are also many direct `tsx`, `js`, and `py` scripts under `scripts/` for one-off maintenance and content processing.

## Suggested First-Time Local Setup

```bash
npm install
npx prisma generate
npx prisma db push
npm run seed
npm run dev
```

If you do not want to seed immediately, skip `npm run seed` and import data later through the scripts.

## Deployment Notes

For production you should ensure:

- PostgreSQL is reachable from the app environment
- `NEXTAUTH_URL` is set to the production origin
- `NEXTAUTH_SECRET` is set
- Google OAuth redirect URLs match the deployed domain
- `UPLOADS_DIR` points to persistent storage if local disk is not durable
- any required Prisma schema changes are applied before new code is rolled out

Typical production flow:

```bash
npm install
npx prisma generate
npx prisma db push
npm run build
npm run start
```

## Content Data

The repo contains a large MCQ export/import corpus under:

- `mcq_exports/`

This is used by import/export and rebuild workflows. The repository also includes many maintenance scripts for curated book pipelines and AI-assisted enrichment.

## Repo Notes

- The app uses App Router and server route handlers, not the legacy `pages/` API structure.
- The codebase mixes product code and data/content tooling in the same repository.
- Some scripts are environment-specific and assume access to local datasets or Gemini API keys.
- Public pages, student flows, and admin flows are all shipped from the same app.

## Verification

After local setup, basic checks are:

```bash
npm run build
```

And manual smoke tests:

- landing page loads
- login/register work
- library and books render
- practice/test flows load
- purchase modal opens
- admin pages load for admin users

## License

No explicit license file is currently documented in this repository. If this project is intended to be open source, add a `LICENSE` file and update this section accordingly.
