# MCQ360 — Technical Architecture

This document describes the technical architecture of MCQ360, including system design, database schema, authentication flow, and key implementation details.

---

## System Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              Client (Browser)                            │
│                     Next.js App Router (React 19)                        │
└─────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                          Next.js Application                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐ │
│  │   Pages     │  │  API Routes │  │  Server     │  │   Components    │ │
│  │  (App Dir)  │  │  (/api/*)   │  │  Actions    │  │   (React)       │ │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘
                    │                       │
                    ▼                       ▼
┌───────────────────────────┐     ┌─────────────────────────┐
│    NextAuth.js (JWT)      │     │   Prisma ORM            │
│    - Google OAuth         │     │   - Query Builder       │
│    - Credentials          │     │   - Connection Pool     │
│    - Session Management   │     │   - Migrations          │
└───────────────────────────┘     └─────────────────────────┘
                                              │
                                              ▼
                                   ┌─────────────────────────┐
                                   │   PostgreSQL 16         │
                                   │   - Relational Data     │
                                   │   - Indexes             │
                                   │   - Full-text Search    │
                                   └─────────────────────────┘
```

---

## Technology Stack

### Frontend

| Technology | Purpose | Version |
|------------|---------|---------|
| Next.js | React framework with App Router | 16.1.6 |
| React | UI library | 19.2.3 |
| TypeScript | Type safety | 5.x |
| Tailwind CSS | Styling | 4.x |
| KaTeX | Math rendering | 0.16.32 |
| Lucide React | Icons | 0.511.0 |

### Backend

| Technology | Purpose | Version |
|------------|---------|---------|
| Next.js API Routes | REST API | 16.1.6 |
| Prisma | ORM | 7.4.1 |
| NextAuth.js | Authentication | 4.24.13 |
| Zod | Validation | 4.3.6 |
| bcryptjs | Password hashing | 3.0.3 |

### Database

| Technology | Purpose | Version |
|------------|---------|---------|
| PostgreSQL | Primary database | 16 |
| Prisma adapter-pg | Connection pooling | 7.4.1 |

---

## Database Schema

### Entity Relationship Diagram

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│    Exam     │────<│   Subject   │────<│    Book     │
└─────────────┘     └─────────────┘     └─────────────┘
                                              │
                                              │
                                        ┌─────┴─────┐
                                        │  Chapter  │
                                        └─────┬─────┘
                                              │
                    ┌─────────────────────────┼─────────────────────────┐
                    │                         │                         │
              ┌─────┴─────┐           ┌───────┴───────┐         ┌───────┴───────┐
              │ Question  │           │ PracticeSession│         │ TestSession   │
              └─────┬─────┘           └───────────────┘         └───────┬───────┘
                    │                                                   │
        ┌───────────┼───────────┐                               ┌───────┴───────┐
        │           │           │                               │  TestAnswer   │
   ┌────┴────┐ ┌────┴────┐ ┌────┴────┐                          └───────────────┘
   │ Option  │ │QuestionTag│ │ExamHistory│
   └─────────┘ └──────────┘ └──────────┘

┌─────────────┐     ┌───────────────┐     ┌─────────────────┐
│    User     │────<│ UserBookAccess│>────│      Book       │
└──────┬──────┘     └───────────────┘     └─────────────────┘
       │
       │     ┌───────────────┐     ┌─────────────────┐
       ├────<│ UserAttempt   │>────│    Question     │
       │     └───────────────┘     └─────────────────┘
       │
       │     ┌───────────────┐     ┌─────────────────┐
       ├────<│   Bookmark    │>────│    Question     │
       │     └───────────────┘     └─────────────────┘
       │
       │     ┌───────────────┐
       ├────<│   Purchase    │
       │     └───────────────┘
       │
       │     ┌───────────────┐
       └────<│  UserSession  │
             └───────────────┘
```

### Core Models

#### User

```prisma
model User {
  id                String            @id @default(cuid())
  name              String
  email             String            @unique
  emailVerified     DateTime?
  image             String?
  hashedPassword    String?
  role              String            @default("USER")  // USER, ADMIN
  isActive          Boolean           @default(true)
  createdAt         DateTime          @default(now())
  updatedAt         DateTime          @updatedAt
  academicGoals     String[]          @default([])
  dailyGoal         Int               @default(20)
  
  // Relations
  bookmarks         Bookmark[]
  practiceSessions  PracticeSession[]
  purchases         Purchase[]
  testSessions      TestSession[]
  attempts          UserAttempt[]
  bookAccess        UserBookAccess[]
  sessions          UserSession[]
  reports           QuestionReport[]
}
```

**Key Points:**
- `role` determines access level (USER/ADMIN)
- `isActive` can disable account without deletion
- `dailyGoal` for streak tracking
- Device limit enforced via `UserSession` model

#### Question

```prisma
model Question {
  id           String        @id @default(cuid())
  sourceId     String        @unique      // Original ID from source
  questionText String                      // Supports LaTeX
  explanation1 String?                     // Primary explanation
  explanation2 String?                     // Alternate explanation
  difficulty   String        @default("MEDIUM")  // EASY, MEDIUM, HARD
  chapterId    String
  
  options      Option[]
  tags         QuestionTag[]
  examHistory  ExamHistory[]
  attempts     UserAttempt[]
  bookmarks    Bookmark[]
}
```

**Key Points:**
- `sourceId` maintains traceability to original source
- Dual explanations for variety in practice
- LaTeX in `questionText` and `explanation` fields

#### TestSession

```prisma
model TestSession {
  id             String        @id @default(cuid())
  userId         String
  chapterId      String
  totalQuestions Int
  timeLimitMs    Int
  startedAt      DateTime      @default(now())
  submittedAt    DateTime?
  score          Int?
  status         String        @default("IN_PROGRESS")
  
  answers        TestAnswer[]
  attempts       UserAttempt[]
  
  @@index([userId, status])
}
```

---

## Authentication Flow

### Architecture

```
┌───────────────────────────────────────────────────────────────────────┐
│                         Authentication Flow                            │
└───────────────────────────────────────────────────────────────────────┘

1. Credentials Login
   ┌─────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────┐
   │  User   │────>│  /api/auth  │────>│  Validate   │────>│  JWT    │
   │         │     │  /signin    │     │  Password   │     │ Created │
   └─────────┘     └─────────────┘     └─────────────┘     └─────────┘
                                               │
                                               ▼
                                       ┌─────────────┐
                                       │ Check Device│
                                       │   Limit     │
                                       └─────────────┘

2. Google OAuth
   ┌─────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────┐
   │  User   │────>│   Google    │────>│  Callback   │────>│  JWT    │
   │         │     │   OAuth     │     │  Handler    │     │ Created │
   └─────────┘     └─────────────┘     └─────────────┘     └─────────┘
                              │                │
                              │                ▼
                              │        ┌──────────────┐
                              │        │ Upsert User  │
                              │        │ in Database  │
                              │        └──────────────┘
                              │                │
                              └────────────────▼
                                       ┌─────────────┐
                                       │ Check Device│
                                       │   Limit     │
                                       └─────────────┘
```

### Session Management

```typescript
// Session configuration
export const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;  // 30 days
export const MAX_ACTIVE_SESSIONS = 3;

// JWT Strategy
session: {
  strategy: "jwt",
  maxAge: SESSION_MAX_AGE_SECONDS,
  updateAge: 24 * 60 * 60,  // Refresh every 24 hours
}
```

### Device Limit Enforcement

```typescript
// lib/auth.ts
async function getActiveSessionCount(userId: string) {
  const cutoff = new Date(Date.now() - SESSION_STALE_MS);
  
  // Clean up stale sessions
  await prisma.userSession.deleteMany({
    where: { userId, lastActiveAt: { lt: cutoff } }
  });
  
  return prisma.userSession.count({
    where: { userId, lastActiveAt: { gte: cutoff } }
  });
}

// Enforce limit on login
if (activeSessions >= MAX_ACTIVE_SESSIONS) {
  throw new Error("You are already logged in on three devices.");
}
```

### Token Refresh & Validation

```typescript
// Periodic re-validation (every 5 minutes)
if (Date.now() - token.refreshedAt > SESSION_REFRESH_MS) {
  // 1. Verify user still exists and is active
  const dbUser = await prisma.user.findUnique({
    where: { id: token.id },
    select: { role: true, isActive: true }
  });
  
  // 2. Verify session still exists
  const dbSession = await prisma.userSession.findUnique({
    where: { sessionToken: token.sessionToken }
  });
  
  // 3. Invalidate if user/session invalid or stale
  if (!dbUser || !dbUser.isActive || !dbSession) {
    return null;  // Invalidates session
  }
}
```

---

## Access Control System

### Access Check Flow

```
┌───────────────────────────────────────────────────────────────────────┐
│                         Access Control Flow                            │
└───────────────────────────────────────────────────────────────────────┘

                         ┌─────────────────┐
                         │  User Request   │
                         └────────┬────────┘
                                  │
                                  ▼
                    ┌─────────────────────────┐
                    │   Is User Admin?        │
                    └────────────┬────────────┘
                           Yes   │   No
                         ┌───────┴───────┐
                         ▼               ▼
                  ┌────────────┐  ┌─────────────────┐
                  │ Full Access│  │ Check Chapter   │
                  └────────────┘  │ isFreeDemo?     │
                                  └────────┬────────┘
                                    Yes    │    No
                                  ┌────────┴────────┐
                                  ▼                 ▼
                           ┌────────────┐  ┌─────────────────┐
                           │ Free Access│  │ Check Book      │
                           └────────────┘  │ Access          │
                                           └────────┬────────┘
                                                    ▼
                                    ┌─────────────────────────────┐
                                    │ 1. UserBookAccess (manual)  │
                                    │ 2. Direct Purchase         │
                                    │ 3. Bundle Purchase         │
                                    └────────────┬────────────────┘
                                                 │
                                                 ▼
                                         ┌───────────────┐
                                         │ Return Result │
                                         └───────────────┘
```

### Implementation

```typescript
// lib/access.ts
export async function hasBookAccess(
  userId: string,
  role: string,
  bookId: string
): Promise<boolean> {
  // Admins have full access
  if (role === "ADMIN") return true;
  
  // Check manual access grant
  const manualAccess = await prisma.userBookAccess.findUnique({
    where: { userId_bookId: { userId, bookId } }
  });
  if (manualAccess) return true;
  
  const now = new Date();
  
  // Check direct book purchase
  const directPurchase = await prisma.purchase.findFirst({
    where: {
      userId, bookId,
      status: "APPROVED",
      OR: [{ endDate: null }, { endDate: { gt: now } }]
    }
  });
  if (directPurchase) return true;
  
  // Check bundle purchases
  const bundlePurchases = await prisma.purchase.findMany({
    where: {
      userId,
      bundleType: { not: null },
      status: "APPROVED",
      OR: [{ endDate: null }, { endDate: { gt: now } }]
    }
  });
  
  // Resolve bundle access
  for (const bp of bundlePurchases) {
    if (bp.bundleType === "FULL_ACCESS") return true;
    
    const bundleDef = BUNDLE_TYPES[bp.bundleType];
    if (bundleDef?.examSlug === book.subject.exam.slug) return true;
  }
  
  return false;
}
```

### Access Sources (Priority Order)

1. **Admin Role** — Full platform access
2. **Free Demo Chapters** — Accessible to all users
3. **Manual Grant** — `UserBookAccess` records (admin-assigned)
4. **Direct Purchase** — Single book purchase
5. **Bundle Purchase** — MDCAT Bundle or Full Access

---

## Caching Strategy

### Next.js Cache

```typescript
// lib/cached-queries.ts
export const getCachedBooks = unstable_cache(
  async () => {
    return prisma.book.findMany({
      include: {
        subject: { include: { exam: true } },
        chapters: { include: { _count: { select: { questions: true } } } }
      }
    });
  },
  ["books-structural"],
  { revalidate: 3600, tags: ["books"] }  // 1 hour, tag-based invalidation
);
```

### Cache Tags

| Tag | Invalidation Trigger |
|-----|---------------------|
| `books` | Book CRUD operations |
| `chapters` | Chapter CRUD operations |
| `settings` | Site settings changes |

### Settings Cache

```typescript
// lib/settings.ts
let settingsCache: SiteSettings | null = null;
let cacheTime = 0;
const CACHE_TTL = Number(process.env.SETTINGS_CACHE_TTL_MS) || 60000;

export async function getSiteSettings(): Promise<SiteSettings> {
  const now = Date.now();
  if (settingsCache && now - cacheTime < CACHE_TTL) {
    return settingsCache;
  }
  
  settingsCache = await loadSettingsFromDB();
  cacheTime = now;
  return settingsCache;
}
```

---

## Request Flow Examples

### Practice Mode Flow

```
1. User opens chapter
   GET /api/chapters/[chapterId]/questions?mode=practice&page=1

2. Display question, user selects answer
   POST /api/practice/submit
   { questionId, selectedOption, timeTakenMs }

3. Store attempt, return correctness + explanation
   → UserAttempt record created
   → Practice session updated

4. Navigate to next question (auto-save progress)
   POST /api/practice/session
   { chapterId, currentIndex, correctCount, ... }

5. Complete session
   POST /api/practice/session
   { chapterId, isComplete: true, ... }
```

### Test Mode Flow

```
1. User starts test
   POST /api/test/start
   { chapterId, questionCount: 20, timeLimitMs: 1800000 }

   → Creates TestSession
   → Creates TestAnswer records
   → Returns randomized questions (without correct answers)

2. User answers questions (client-side state)
   No API calls during test (answers stored locally)

3. User submits test
   POST /api/test/submit
   { sessionId }

   → Validates session ownership
   → Calculates score
   → Creates UserAttempt records
   → Updates TestSession status

4. View results
   GET /api/test/[sessionId]
   → Returns all answers with correct options
```

---

## Security Measures

### HTTP Headers

```typescript
// next.config.ts
async headers() {
  return [{
    source: "/(.*)",
    headers: [
      { key: "X-Frame-Options", value: "DENY" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      { key: "Content-Security-Policy", value: "..." }
    ]
  }];
}
```

### Input Validation

All inputs validated with Zod schemas:

```typescript
// lib/validations.ts
export const registerSchema = z.object({
  name: z.string().min(2),
  email: z.email(),
  password: z.string()
    .min(8)
    .regex(/[A-Z]/)
    .regex(/[a-z]/)
    .regex(/[0-9]/),
  confirmPassword: z.string()
}).refine(data => data.password === data.confirmPassword);
```

### SQL Injection Prevention

- Prisma ORM with parameterized queries
- No raw SQL for user inputs
- `$queryRaw` only for safe operations (RANDOM())

### File Upload Security

```typescript
const MAX_FILE_SIZE = 5 * 1024 * 1024;  // 5MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

// Validate file type and size before saving
if (!ALLOWED_TYPES.includes(screenshot.type)) {
  return error("Invalid file type");
}
if (screenshot.size > MAX_FILE_SIZE) {
  return error("File too large");
}
```

---

## Performance Considerations

### Database Indexes

```prisma
model UserAttempt {
  @@index([userId, questionId])
  @@index([userId, createdAt])
}

model TestSession {
  @@index([userId, status])
}

model Question {
  @@index([chapterId])
}
```

### Query Optimization

```typescript
// Use DB-level random sampling instead of fetch-all
const randomIds = await prisma.$queryRaw`
  SELECT id FROM "Question"
  WHERE "chapterId" = ${chapterId}
  ORDER BY RANDOM()
  LIMIT ${limit}
`;

// Batch operations
await prisma.userAttempt.createMany({ data: attemptData });
```

### Parallel Queries

```typescript
// Fetch independent data in parallel
const [books, accessibleIds] = await Promise.all([
  prisma.book.findMany({ ... }),
  getUserAccessibleBookIds(userId, role)
]);
```

---

## Scalability

### Current Architecture

- Single Next.js instance (standalone output)
- PostgreSQL with connection pooling (max 20 connections)
- Stateless JWT authentication

### Scaling Recommendations

1. **Horizontal Scaling**
   - Deploy multiple Next.js instances
   - Use load balancer (Nginx, Cloudflare)
   - Sticky sessions not required (JWT)

2. **Database Scaling**
   - Read replicas for heavy read workloads
   - Connection pooling with PgBouncer
   - Consider partitioning for large datasets

3. **Caching Layer**
   - Add Redis for session caching
   - Cache frequently accessed data
   - Implement query result caching

---

## Monitoring

### Health Check Endpoint

```typescript
// app/api/health/route.ts
export async function GET() {
  return NextResponse.json({
    status: "ok",
    timestamp: new Date().toISOString()
  });
}
```

### Recommended Monitoring

- **Application:** PM2 monitoring, log aggregation
- **Database:** PostgreSQL slow query log, connection metrics
- **Infrastructure:** Server CPU, memory, disk usage
- **User Analytics:** Error tracking, performance metrics