# MCQ360 - Application Report

### What Is MCQ360?

**MCQ360** is Pakistan's premier online MCQ (Multiple Choice Question) practice and preparation platform for students taking **MDCAT** (Medical & Dental College Admission Test) and **ECAT** (Engineering Colleges Admission Test) — Pakistan's two major entry exams for higher education admission.

It's essentially a digital question bank that lets students practice thousands of MCQs from well-known test prep books **without needing physical books**. Questions include LaTeX math rendering, explanations, and are organized chapter-wise.

---

### Target Audience

- **High school/FSc students** in Pakistan preparing for MDCAT or ECAT
- Students from **KIPS, STEP, Stars Academy, and Dogar Publishers** book users
- Age group: ~16-20 years old

---

### Core Features

1. **Chapter-wise MCQ Practice** — Practice questions by book chapter with instant answer feedback
2. **Test Mode (Timed)** — Timed mock tests per chapter with scoring
3. **Mock Tests (Full-length)** — Timed complete papers by book (FLP = Full Length Paper)
4. **Notes Section** — Study notes from teachers (Sir Zohaib, etc.), organized by chapter, rendered with LaTeX
5. **Bookmarks** — Save questions for later review
6. **Mistake Book (Wrong Questions)** — Dedicated view of incorrectly answered questions
7. **Analytics Dashboard** — Tracks accuracy, weak areas, chapters touched, streaks
8. **Daily Goal + Streaks** — Gamified daily MCQ targets
9. **Library Store** — Browse books by exam (MDCAT/ECAT), subject, and series
10. **Pricing & Bundles** — MDCAT Bundle, ECAT Bundle, Full Access, etc. — purchase via bank transfer with admin approval
11. **User Access Control** — Books unlocked after purchase approval
12. **Content Reporting** — Users can report wrong answers, typos, or math issues
13. **Question Reporting** — Admin panel for managing reports
14. **Guest Practice** — Users can try demo chapters without registering

---

### Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 16 (React 19, App Router), Tailwind CSS v4 |
| **Backend** | Next.js API Routes + Prisma ORM |
| **Database** | PostgreSQL (on Oracle Cloud) |
| **Auth** | NextAuth.js v4 |
| **Math Rendering** | KaTeX (`react-katex`) |
| **Deployment** | PM2 + Caddy (reverse proxy) on Oracle Cloud Ubuntu |
| **Validation** | Zod |
| **Icons** | Lucide React |
| **Payments** | Manual bank transfer → admin approval workflow |

---

### Data Models (Core Entities)

- **User** — accounts, goals, settings, streaks
- **Exam** — MDCAT, ECAT
- **Subject** — Biology, Chemistry, Physics, Mathematics, English
- **Book** — Named books (KIPS, STEP, Stars, Dogar), priced individually
- **Chapter** — Chapters within books, some marked free demo
- **Question** — MCQ text, difficulty, explanations (explanation1, explanation2)
- **Option** — A/B/C/D options per question with `isCorrect` flag
- **Tag / QuestionTag** — Question categorization
- **ExamHistory** — Past exam questions (which exam/year/session)
- **PracticeSession** — Tracks in-progress practice with progress
- **TestSession** — Timed chapter test
- **FlpSession** — Full-length paper mock test
- **UserAttempt** — Each MCQ attempt, stores correct/incorrect + time
- **Purchase** — Payment requests (pending → approved), bank transfer flow
- **Bookmark** — Saved questions
- **ChapterReport / QuestionReport** — Content quality reports
- **BookRequest** — Users request new books
- **GuestPracticeSession / GuestPracticeAttempt** — Anonymous practice

---

### Content Structure

Books are organized by:
- **Exam** → **Subject** → **Book** → **Chapter** → **Questions**

Example paths:
- `/subjects/biology` — subject-level landing
- `/ecat` — ECAT-specific library
- `/mdcat` — MDCAT (redirects to subjects)
- `/books/[bookId]/chapters/[chapterId]/practice` — practice page
- `/books/[bookId]/chapters/[chapterId]/test` — timed test page
- `/mock-tests/[bookId]` — full-length mock tests

---

### Pricing & Access Model

- **Free demo chapters** — Some chapters are freely accessible
- **Individual book purchase** — Via bank transfer, admin approves
- **Bundles** — MDCAT Bundle, ECAT Bundle, Full Access
- **Manual payment flow** — Screenshot upload → admin approval → access granted
- **No Stripe/payment gateway** — purely manual bank-based purchase

---

### Key User Flows

1. **Guest** → Browse landing page → Try demo chapter (guest mode, no account)
2. **Register** → Set academic goal (MDCAT/ECAT) → Browse library → Request purchase → Pay via bank → Admin approves → Access books
3. **Practice** → Select chapter → Answer MCQs → Instant feedback → Bookmarks/Review → Session tracked
4. **Test** → Start timed test → Answer all → Submit → See score + review
5. **Mock Test** → Select book → Full paper → Timed → Results
6. **Analytics** → View accuracy, weak chapters, streak progress

---

### Platform URLs / Slugs

- Landing: `mcq360.com` (public marketing page)
- Dashboard: `/dashboard`
- Library: `/library` (book store)
- My Library: `/my-library` (purchased books)
- Analytics: `/analytics`
- Pricing: `/pricing`
- Mock Tests: `/mock-tests`
- Saved: `/saved`
- Wrong Questions: `/library/wrong-questions`
- Admin: `/admin` (books, purchases, users, reports, content, settings)

---

### Summary

**MCQ360** is a vertically-integrated test prep platform purpose-built for Pakistan's MDCAT/ECAT market. It replaces physical test prep books with a modern web app featuring chapter-wise MCQ practice, LaTeX math rendering, timed tests, mock exams, notes, analytics, streaks, and a manual purchase system. It's monetized through bundled book packs and full access subscriptions.