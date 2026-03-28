# MCQ360 - Comprehensive Application Overview

MCQ360 is a specialized educational platform designed for Pakistani students preparing for medical (MDCAT) and engineering (ECAT) entry tests. It provides an interactive environment for practicing over 16,000 multiple-choice questions (MCQs) sourced from leading preparatory materials.

---

## 1. Core Technical Stack
- **Frontend**: Next.js 16.1.6 (App Router, Turbopack), React 19, TypeScript 5.
- **Styling**: Tailwind CSS 4.
- **Backend**: Next.js API Routes (Route Handlers).
- **ORM**: Prisma 7.4.1.
- **Database**: PostgreSQL 16.
- **Authentication**: NextAuth.js 4.24.13 (Google OAuth + Credentials).
- **Math Rendering**: KaTeX (via `react-katex` and custom `MathText` components for LaTeX support in chemistry/physics).
- **Validation**: Zod (standardizing input/output for all API routes).

---

## 2. Business Logic & Access Control
Access to premium content is managed via a multi-tiered system defined in `lib/access.ts`:
1.  **Admins**: Full platform access.
2.  **Free Demo**: Specific chapters designated as `isFreeDemo` are open to everyone.
3.  **Direct Purchase**: Users can buy single books.
4.  **Bundles**: Exam-specific bundles (MDCAT, ECAT, NET) or "Full Access" bundles.
5.  **Manual Grants**: Admins can manually link users to books via `UserBookAccess`.

**Purchase Workflow**:
- User uploads a payment screenshot (JazzCash/EasyPaisa).
- A `Purchase` record is created in `PENDING` state.
- Admins review and `APPROVE` or `REJECT` via the Admin Dashboard.

---

## 3. Key Data Models (Prisma)
- **User**: Stores profiles, roles, daily goals, and academic goals.
- **Exam / Subject / Book / Chapter**: The content hierarchy.
- **Question / Option**: The MCQs themselves. Supports dual explanations (`explanation1`, `explanation2`).
- **UserAttempt**: Granular record of every question answered (isCorrect, timeTakenMs, mode).
- **PracticeSession**: Tracks live progress within a chapter (currentIndex, results) for resuming later.
- **TestSession**: Timed exam instances with randomized questions.
- **UserSession**: Enforces a 3-device limit per user (non-admins).

---

## 4. Key Functional Modes
### Practice Mode (`hooks/usePracticeMode.ts`)
- **Sequential Practice**: Questions are served one by one.
- **Instant Feedback**: Reveals the correct answer and an explanation immediately after selection.
- **Persistence**: Sessions are synced to the DB and `localStorage` so users can "Save & Quit" and resume later.
- **Smart Logic**: Randomly picks between dual explanations to keep content fresh.

### Test Mode (`hooks/useTestMode.ts`)
- **Timed Simulation**: Simulates real exam pressure.
- **Randomization**: Pulls a subset of questions (`ORDER BY RANDOM()`) from a chapter.
- **Review System**: Users can flag questions for later review during the test.
- **Scoring**: Calculates a final score and creates `UserAttempt` records in bulk upon submission.

---

## 5. Admin Capabilities
- **Dashboard**: Real-time stats (total users, active sessions, purchase volume).
- **User Management**: Activate/deactivate accounts, change roles.
- **Purchase Approval**: Workflow for verifying payment screenshots and granting book access.
- **Content Management**: Update questions, fix math rendering, or resolve user-reported issues.
- **Reports**: View and resolve `QuestionReport` and `ChapterReport` entries from users.

---

## 6. API Architecture
Most API routes follow the `/api/[resource]` or `/api/admin/[resource]` pattern.
- **Security**: Middleware and `requireAuth` / `requireAdmin` helpers ensure session validation.
- **Performance**: Heavy use of `unstable_cache` for structural data (Books/Chapters) to reduce DB load.
- **Integrity**: `Prisma.transaction` used for critical operations like test submission to ensure atomicity.

---

## 7. Operational Metadata
- **Mobile First**: The UI is optimized for mobile browser practice.
- **Streak System**: Encourages daily engagement via `lib/streaks.ts`.
- **Search & Discovery**: Library grouping logic in `lib/catalog.ts` handles complex book categorization.
