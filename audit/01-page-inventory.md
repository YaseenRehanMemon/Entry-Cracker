# MCQ360 Product Structure Inventory

This document maps the current product strictly from implemented code. Where something is unclear or not directly supported by code, it is marked as `Not found in code`.

## 1. Every User-Facing Page

### Public marketing pages

#### 1. Landing page
- Page name: Landing
- Route: `/`
- Purpose: Main public homepage for MCQ360.
- Main content: Interactive demo MCQ, product value proposition, stats, marquee of books, CTA block, testimonials, FAQs.
- Main CTA(s): `Get Started Free` for logged-out users, `Go to Dashboard` for logged-in users.
- Secondary CTA(s): `Browse Library`.
- Visibility by user state: Visible to everyone.
- Dependencies: CTA changes based on session presence only.
- File paths:
  - `app/(public)/page.tsx`
  - `components/layout/LandingNav.tsx`
  - `components/landing/DemoMcq.tsx`
  - `components/landing/BookMarquee.tsx`
- Related components: `LandingNav`, `DemoMcq`, `BookMarquee`, `Logo`.
- Page type: Directly routed, public.

#### 2. MDCAT landing
- Page name: MDCAT Landing
- Route: `/mdcat`
- Purpose: Exam-specific marketing page for MDCAT preparation.
- Main content: Hero, MDCAT stats, subject links, how-it-works, FAQ content.
- Main CTA(s): `Start Free Practice`.
- Secondary CTA(s): `How It Works`, subject links to `/subjects/*`.
- Visibility by user state: Visible to everyone.
- Dependencies: None in UI flow; real book count is loaded from DB, but routing does not depend on auth.
- File paths:
  - `app/mdcat/page.tsx`
  - `components/layout/LandingNav.tsx`
- Related components: `LandingNav`, `Logo`.
- Page type: Directly routed, public.

#### 3. ECAT landing
- Page name: ECAT Landing
- Route: `/ecat`
- Purpose: Exam-specific marketing page for ECAT preparation.
- Main content: Hero, ECAT stats, subject links, how-it-works, FAQ content.
- Main CTA(s): `Start Free Practice`.
- Secondary CTA(s): `How It Works`, subject links to `/subjects/*`.
- Visibility by user state: Visible to everyone.
- Dependencies: None.
- File paths:
  - `app/ecat/page.tsx`
  - `components/layout/LandingNav.tsx`
- Related components: `LandingNav`, `Logo`.
- Page type: Directly routed, public.

#### 4. Biology subject landing
- Page name: Biology Subject Landing
- Route: `/subjects/biology`
- Purpose: Subject-specific marketing page.
- Main content: Biology-focused hero, topic cards, exam links, FAQ.
- Main CTA(s): `Start Free Practice`.
- Secondary CTA(s): `Explore Topics`, links to `/library`, `/mdcat`, `/ecat`.
- Visibility by user state: Visible to everyone.
- Dependencies: None.
- File paths:
  - `app/subjects/biology/page.tsx`
  - `components/layout/LandingNav.tsx`
- Related components: `LandingNav`, `Logo`.
- Page type: Directly routed, public.

#### 5. Chemistry subject landing
- Page name: Chemistry Subject Landing
- Route: `/subjects/chemistry`
- Purpose: Subject-specific marketing page.
- Main content: Chemistry branches, exam links, FAQ.
- Main CTA(s): `Start Free Practice`.
- Secondary CTA(s): `Explore Topics`, links to `/library`, `/mdcat`, `/ecat`.
- Visibility by user state: Visible to everyone.
- Dependencies: None.
- File paths:
  - `app/subjects/chemistry/page.tsx`
  - `components/layout/LandingNav.tsx`
- Related components: `LandingNav`, `Logo`.
- Page type: Directly routed, public.

#### 6. Physics subject landing
- Page name: Physics Subject Landing
- Route: `/subjects/physics`
- Purpose: Subject-specific marketing page.
- Main content: Physics topics, exam links, FAQ.
- Main CTA(s): `Start Free Practice`.
- Secondary CTA(s): `Explore Topics`, links to `/library`, `/mdcat`, `/ecat`.
- Visibility by user state: Visible to everyone.
- Dependencies: None.
- File paths:
  - `app/subjects/physics/page.tsx`
  - `components/layout/LandingNav.tsx`
- Related components: `LandingNav`, `Logo`.
- Page type: Directly routed, public.

#### 7. English subject landing
- Page name: English Subject Landing
- Route: `/subjects/english`
- Purpose: Subject-specific marketing page.
- Main content: English topics, exam links, FAQ.
- Main CTA(s): `Start Free Practice`.
- Secondary CTA(s): `Explore Topics`, links to `/library`, `/mdcat`, `/ecat`.
- Visibility by user state: Visible to everyone.
- Dependencies: None.
- File paths:
  - `app/subjects/english/page.tsx`
  - `components/layout/LandingNav.tsx`
- Related components: `LandingNav`, `Logo`.
- Page type: Directly routed, public.

#### 8. Mathematics subject landing
- Page name: Mathematics Subject Landing
- Route: `/subjects/mathematics`
- Purpose: Subject-specific marketing page for ECAT math.
- Main content: Math topics, exam links, FAQ.
- Main CTA(s): `Start Free Practice`.
- Secondary CTA(s): `Explore Topics`, links to `/library`, `/ecat`.
- Visibility by user state: Visible to everyone.
- Dependencies: None.
- File paths:
  - `app/subjects/mathematics/page.tsx`
  - `components/layout/LandingNav.tsx`
- Related components: `LandingNav`, `Logo`.
- Page type: Directly routed, public.

### Auth pages

#### 9. Login
- Page name: Login
- Route: `/login`
- Purpose: Sign in with credentials or Google.
- Main content: Email/password form, Google sign-in button, device-limit and deactivated-account error states.
- Main CTA(s): `Sign In`, `Sign in with Google`.
- Secondary CTA(s): `Need password help?`, `Create an account`, WhatsApp help.
- Visibility by user state: Logged-out only in normal flow. Logged-in users are redirected to `/dashboard` by `proxy.ts`.
- Dependencies: Reads `callbackUrl` from query params; shows specific error copy for deactivated and 3-device-limit states.
- File paths:
  - `app/(auth)/login/page.tsx`
  - `app/(auth)/layout.tsx`
  - `proxy.ts`
- Related components: `Input`, `Button`, `WhatsAppHelpLink`.
- Page type: Directly routed, public, guest-only via proxy redirect.

#### 10. Register
- Page name: Register
- Route: `/register`
- Purpose: Create a new account and auto-sign-in.
- Main content: Name/email/password form, Google sign-up button.
- Main CTA(s): `Create Account`, `Sign up with Google`.
- Secondary CTA(s): `Sign in`.
- Visibility by user state: Logged-out only in normal flow. Logged-in users are redirected to `/dashboard` by `proxy.ts`.
- Dependencies: Credentials registration posts to `/api/auth/register`; successful credentials signup redirects to `/getting-started`; successful Google signup uses `/getting-started` callback.
- File paths:
  - `app/(auth)/register/page.tsx`
  - `app/(auth)/layout.tsx`
  - `proxy.ts`
- Related components: `Input`, `Button`.
- Page type: Directly routed, public, guest-only via proxy redirect.

### Main app pages

#### 11. Dashboard
- Page name: Dashboard
- Route: `/dashboard`
- Purpose: Main returning-user home for progress, streak, resume, weak areas, and upsell.
- Main content: Greeting, streak, stat cards, continue/resume cards, recent learning, weak areas.
- Main CTA(s): `Mock Tests`, `Browse Library`, `See [Goal] Plans` or `Upgrade Now` when user has no paid access.
- Secondary CTA(s): WhatsApp study help link.
- Visibility by user state: Logged-in only. If user has zero attempts, route redirects to `/getting-started`.
- Dependencies:
  - Auth required.
  - Redirects to `/getting-started` when `totalAttempts === 0`.
  - Upgrade banner shown when accessible book set is empty.
  - Pricing link personalized by first `academicGoals` entry.
  - Continue/resume card shown only if unfinished `practiceSession` exists.
- File paths:
  - `app/(main)/dashboard/page.tsx`
  - `lib/streaks.ts`
  - `lib/access.ts`
- Related components: `StreakCounter`, `ProgressBar`, `Button`, `WhatsAppHelpLink`.
- Page type: Directly routed, protected by per-page auth redirect.

#### 12. Getting Started
- Page name: Getting Started
- Route: `/getting-started`
- Purpose: First-run page for logged-in users with no attempt history.
- Main content: Start-free explanation, free demo chapter recommendations, unlocked books section.
- Main CTA(s): `Start Free Practice`, `Browse Library`, `See Plans` or `See [Goal] Plans`.
- Secondary CTA(s): WhatsApp help link, `View Book` for demo books.
- Visibility by user state: Logged-in only.
- Dependencies:
  - Auth required.
  - Recommendations filtered by `academicGoals` if present.
  - Demo cards shown only for books with at least one `isFreeDemo` chapter and no existing access.
  - Unlocked books section shown only for already accessible books.
- File paths:
  - `app/(main)/getting-started/page.tsx`
  - `lib/catalog.ts`
  - `lib/access.ts`
- Related components: `Button`, `WhatsAppHelpLink`.
- Page type: Directly routed, protected by per-page auth redirect.

#### 13. Library
- Page name: Library
- Route: `/library`
- Purpose: Main storefront and catalog for books, bundles, and full access.
- Main content: Full Access card, exam-pack selector, book cards, continue-session banner, coming-soon books.
- Main CTA(s): `Purchase Full Access`, `Purchase Pack`, book card links to `/books/[bookId]`.
- Secondary CTA(s): `Request a Book`, `Wrong Questions`, WhatsApp help, continue banner.
- Visibility by user state: Visible to logged-out and logged-in users.
- Dependencies:
  - Logged-in state enables `Request a Book`, `Wrong Questions`, access/progress states, and resume banner.
  - Initial exam tab is set from first `academicGoals` entry.
  - Bundle/book purchase links send logged-out users to `/login?callbackUrl=...`.
  - Shows owned/unlocked/pending state using `/api/pricing` and `getUserAccessibleBookIds`.
  - Coming soon section depends on `book.isComingSoon`.
- File paths:
  - `app/(main)/library/page.tsx`
  - `components/library/LibraryGrid.tsx`
  - `components/library/LibraryClient.tsx`
  - `components/library/BookRequestModal.tsx`
- Related components: `LibraryGrid`, `LibraryClient`, `BookRequestModal`, `WhatsAppHelpLink`.
- Page type: Directly routed, public-ish storefront, not server-protected.

#### 14. Wrong Questions
- Page name: Wrong Questions
- Route: `/library/wrong-questions`
- Purpose: Review backlog of incorrect, not-yet-mastered questions.
- Main content: Stats, filter panel by subject/book, question cards, mark-mastered action, practice links.
- Main CTA(s): `Mark Mastered`, `Practice →`.
- Secondary CTA(s): Filter toggle, bookmark button.
- Visibility by user state: Logged-in only.
- Dependencies:
  - Auth required.
  - Empty state shown when no distinct wrong questions remain.
  - Only unmastered incorrect attempts are included.
  - Stats depend on `masteredAt`, `isCorrect`, and total attempts.
- File paths:
  - `app/(main)/library/wrong-questions/page.tsx`
  - `app/(main)/library/wrong-questions/WrongQuestionsClient.tsx`
- Related components: `EmptyState`, `BookmarkButton`, `Badge`, `Button`.
- Page type: Directly routed, nested under library, protected by per-page auth redirect.

#### 15. My Library
- Page name: My Library
- Route: `/my-library`
- Purpose: Purchased/unlocked book shelf.
- Main content: Owned books grid and optional continue-session banner.
- Main CTA(s): Book cards, `Explore More`.
- Secondary CTA(s): Continue banner.
- Visibility by user state: Logged-in only.
- Dependencies:
  - Auth required.
  - Only books in `getUserAccessibleBookIds` and not hidden from grouping are shown.
  - Empty state shown when no approved/manual/bundle access resolves to owned books.
- File paths:
  - `app/(main)/my-library/page.tsx`
  - `lib/access.ts`
  - `lib/catalog.ts`
- Related components: `Button`.
- Page type: Directly routed, protected by per-page auth redirect.

#### 16. Pricing
- Page name: Pricing
- Route: `/pricing`
- Purpose: Purchase page prioritizing Full Access, then exam bundles, then individual books.
- Main content: Full Access card, exam pack cards with expandable included-book details, selected-books cart, grouped book list, purchase modal.
- Main CTA(s): `Unlock Full Access`, `Buy [Bundle]`, `Add to cart`, `Checkout selected books`.
- Secondary CTA(s): `See what’s included`, WhatsApp help, modal-based payment proof submission.
- Visibility by user state: Visible to everyone.
- Dependencies:
  - Not server-protected.
  - Logged-out users are pushed to `/login?callbackUrl=...` when checkout begins.
  - Highlighting/focus depends on query params: `source`, `bookId`, `bookIds`, `bundleType`, `offer`.
  - Personalized ordering depends on `academicGoals`.
  - Purchase status shown as owned/pending/available from `/api/pricing`.
- File paths:
  - `app/(main)/pricing/page.tsx`
  - `components/purchase/PurchaseModal.tsx`
- Related components: `PurchaseModal`, `WhatsAppHelpLink`, `Button`, `Badge`.
- Page type: Directly routed, public-ish storefront, modal-based checkout flow.

#### 17. Saved
- Page name: Saved
- Route: `/saved`
- Purpose: Review bookmarked questions.
- Main content: Filterable list of bookmarked questions with option previews and practice links.
- Main CTA(s): `Practice this chapter →`.
- Secondary CTA(s): Filter toggle, `Go to Library` empty-state action, bookmark toggle.
- Visibility by user state: Logged-in only.
- Dependencies:
  - Auth required.
  - Empty state shown when user has zero bookmarks.
  - Filters derive from bookmarked question metadata only.
- File paths:
  - `app/(main)/saved/page.tsx`
  - `app/(main)/saved/SavedQuestionsClient.tsx`
- Related components: `EmptyState`, `BookmarkButton`, `Badge`, `Button`.
- Page type: Directly routed, protected by per-page auth redirect.

#### 18. Settings
- Page name: Settings
- Route: `/settings`
- Purpose: User profile, subscription, session/device management, notifications, help.
- Main content: Tabbed client page with `profile`, `subscription`, `security`, `notifications`, `help`.
- Main CTA(s):
  - Profile: save profile
  - Subscription: opens purchases/history context
  - Security: change password, sign out other devices
  - Notifications: save preferences
  - Help: support links
- Secondary CTA(s): sign out, reset onboarding, session management actions.
- Visibility by user state: Logged-in only.
- Dependencies:
  - Auth required.
  - Uses `/api/settings`, `/api/purchases`, `/api/sessions`.
  - `academicGoals` can be changed here.
  - Device/session state depends on active session records.
- File paths:
  - `app/(main)/settings/page.tsx`
  - `app/(main)/settings/SettingsClient.tsx`
  - `components/admin/UserSessionList.tsx`
- Related components: `Input`, `Button`, `UserSessionList`.
- Page type: Directly routed, protected by per-page auth redirect.

#### 19. Analytics
- Page name: Analytics
- Route: `/analytics`
- Purpose: Learner analytics dashboard.
- Main content: projected score, attempts, accuracy, avg time, subject performance, difficulty breakdown, weekly goal, weak chapters.
- Main CTA(s): `Go to Library` in empty state.
- Secondary CTA(s): None found in code.
- Visibility by user state: Logged-in only.
- Dependencies:
  - Auth required.
  - Empty state shown when `totalAttempts === 0`.
  - Derived entirely from attempt history.
- File paths:
  - `app/(main)/analytics/page.tsx`
- Related components: `ProgressBar`, `EmptyState`.
- Page type: Directly routed, protected by per-page auth redirect.

#### 20. Mock Tests index
- Page name: Mock Tests
- Route: `/mock-tests`
- Purpose: Browse full-length papers.
- Main content: FLP cards with NUST visual, tags, price, unlock state, fake filter bar UI, counts of papers/unlocked items.
- Main CTA(s): Card button: `Open`, `Unlock`, or `View`.
- Secondary CTA(s): None found in code.
- Visibility by user state: Visible to everyone.
- Dependencies:
  - Logged-in state is used to resolve unlocked count and change CTA text.
  - No actual filter logic is implemented behind the top filter controls.
- File paths:
  - `app/(main)/mock-tests/page.tsx`
  - `lib/cached-queries.ts`
- Related components: `Badge`, `Button`.
- Page type: Directly routed, public-ish storefront, not server-protected.

#### 21. Mock test detail
- Page name: Mock Test Detail
- Route: `/mock-tests/[bookId]`
- Purpose: Show a single FLP’s structure and let the user start/resume if unlocked.
- Main content: Breadcrumb, FLP stats, paper structure list, access panel, recent attempts.
- Main CTA(s): `Start` or resume through `StartFlpButton`; `Unlock This FLP` when locked.
- Secondary CTA(s): recent results links.
- Visibility by user state: Logged-in only.
- Dependencies:
  - Auth required.
  - `notFound()` if the book is not FLP-like.
  - `hasBookAccess` controls unlocked vs locked UI.
  - Recent attempts and active session shown only for that user.
- File paths:
  - `app/(main)/mock-tests/[bookId]/page.tsx`
  - `components/mock-tests/StartFlpButton.tsx`
  - `lib/flps.ts`
- Related components: `StartFlpButton`, `Badge`, `Button`, `Card`.
- Page type: Directly routed, nested, protected by per-page auth redirect.

#### 22. Mock test attempt
- Page name: Mock Test Attempt
- Route: `/mock-tests/[bookId]/attempt/[sessionId]`
- Purpose: Full-screen timed FLP attempt experience.
- Main content: timed header, palette, answer flow, submit modal, section grouping, question navigation.
- Main CTA(s): `Submit`, `Next`, `Previous`, `Palette`, `Exit`.
- Secondary CTA(s): bookmark/flag actions.
- Visibility by user state: Logged-in only.
- Dependencies:
  - Auth required.
  - Session ownership must match user and `bookId`.
  - `hasBookAccess` required or route redirects back to mock-test detail.
  - Results redirect after completion.
- File paths:
  - `app/(main)/mock-tests/[bookId]/attempt/[sessionId]/page.tsx`
  - `components/mock-tests/FlpAttemptClient.tsx`
- Related components: `QuestionPalette`, `MCQOption`, `ProgressBar`, `Badge`, `Button`.
- Page type: Directly routed, nested, protected.

#### 23. Mock test results
- Page name: Mock Test Results
- Route: `/mock-tests/[bookId]/results/[sessionId]`
- Purpose: Review completed FLP attempt.
- Main content: score, stat cards, time metrics, section breakdown, full question review.
- Main CTA(s): `Back to FLP`, `Mock Tests`.
- Secondary CTA(s): None found in code.
- Visibility by user state: Logged-in only.
- Dependencies:
  - Auth required.
  - Session ownership must match user and `bookId`.
  - `hasBookAccess` required or route redirects back to mock-test detail.
  - If client fetch fails, page shows `Result not found`.
- File paths:
  - `app/(main)/mock-tests/[bookId]/results/[sessionId]/page.tsx`
  - `components/mock-tests/FlpResultsClient.tsx`
- Related components: `QuestionReviewCard`, `Badge`, `Button`.
- Page type: Directly routed, nested, protected.

#### 24. Book detail
- Page name: Book Detail
- Route: `/books/[bookId]`
- Purpose: Book overview, access/upsell layer, and chapter launcher.
- Main content: breadcrumb, stat bar, locked-book upsell section if needed, chapter grid or structure preview.
- Main CTA(s):
  - Locked: `Start Free Chapter`, `Sign In to Start Free`, `Unlock Full Access`, `View [Exam] Pack`, `Buy This Book`
  - Unlocked: open chapter launch modal from chapter/topic cards
- Secondary CTA(s): WhatsApp pre-purchase help.
- Visibility by user state: Visible to logged-out and logged-in users.
- Dependencies:
  - Book must exist or `notFound()`.
  - Locked vs unlocked UI depends on `hasBookAccess`.
  - Free demo CTA depends on `chapter.isFreeDemo`.
  - Logged-out users can inspect the page but demo start points send them to login first.
  - For books with only one structural chapter, page intentionally suppresses fake chapter navigation.
- File paths:
  - `app/(main)/books/[bookId]/page.tsx`
  - `components/book/ChapterGrid.tsx`
  - `components/book/SessionLauncherModal.tsx`
  - `lib/access.ts`
  - `lib/catalog.ts`
- Related components: `ChapterGrid`, `SessionLauncherModal`, `WhatsAppHelpLink`, `Badge`.
- Page type: Directly routed, nested, public-ish detail page, not server-protected.

#### 25. Chapter redirect wrapper
- Page name: Chapter Detail Redirect
- Route: `/books/[bookId]/chapters/[chapterId]`
- Purpose: No standalone chapter page; route immediately redirects to practice mode.
- Main content: None. Redirect only.
- Main CTA(s): Not found in code.
- Secondary CTA(s): Not found in code.
- Visibility by user state: Depends on target practice page after redirect.
- Dependencies: Always redirects to `/books/[bookId]/chapters/[chapterId]/practice`.
- File paths:
  - `app/(main)/books/[bookId]/chapters/[chapterId]/page.tsx`
- Related components: None.
- Page type: Directly routed, nested, redirect-only wrapper.

#### 26. Chapter practice
- Page name: Practice Mode
- Route: `/books/[bookId]/chapters/[chapterId]/practice`
- Purpose: Full-screen chapter practice flow with instant reveal and review.
- Main content: question-by-question practice, explanations, bookmarks, reporting, timer, save-and-quit, review screen.
- Main CTA(s): answer option click, `Explain with AI`, `Next`, `Skip`, `Save & Quit`.
- Secondary CTA(s): `Prev`, bookmark, report question, resume/start-fresh prompt.
- Visibility by user state: Logged-in only.
- Dependencies:
  - Auth required.
  - Access allowed if chapter is `isFreeDemo` or user has book access.
  - Otherwise redirects to `/books/[bookId]?error=AccessDenied`.
  - If a saved local or DB session exists, `ResumePrompt` blocks entry until user chooses resume vs fresh.
  - Review screen appears when practice session completes.
- File paths:
  - `app/(main)/books/[bookId]/chapters/[chapterId]/practice/page.tsx`
  - `app/(main)/books/[bookId]/chapters/[chapterId]/practice/PracticeClient.tsx`
  - `components/ui/ResumePrompt.tsx`
  - `components/ui/modals/QuestionReportModal.tsx`
- Related components: `ResumePrompt`, `QuestionReportModal`, `BookmarkButton`, `QuestionReviewCard`, `MCQOption`, `Timer`.
- Page type: Directly routed, nested, protected.

#### 27. Chapter test
- Page name: Test Mode
- Route: `/books/[bookId]/chapters/[chapterId]/test`
- Purpose: Full-screen timed chapter test flow.
- Main content: timed exam interface, palette, submit flow, completion summary, detailed result link.
- Main CTA(s): answer options, `Submit`, `Next`, `Previous`, `Retake`, `Review Detailed Answers`.
- Secondary CTA(s): `Back to Book`, `Dashboard`, palette, flag, bookmark.
- Visibility by user state: Not explicitly server-guarded in page code.
- Dependencies:
  - The page itself is a client component with no server auth redirect.
  - Real data comes from `/api/test/start`, `/api/test/[sessionId]`, and other authenticated APIs, so practical use depends on an authenticated session.
  - Query params `count` and `time` control question count and time limit.
- File paths:
  - `app/(main)/books/[bookId]/chapters/[chapterId]/test/page.tsx`
  - `hooks/useTestMode.ts`
- Related components: `QuestionPalette`, `MCQOption`, `ProgressBar`, `Timer`, `BookmarkButton`, `Button`.
- Page type: Directly routed, nested, client-driven, effectively protected by API auth rather than page redirect.

#### 28. Chapter test results
- Page name: Test Results
- Route: `/test/results/[sessionId]`
- Purpose: Review completed chapter test.
- Main content: score header, performance analysis, timing, full question review.
- Main CTA(s): `Back to Book`, `Dashboard`.
- Secondary CTA(s): `Back`.
- Visibility by user state: Not explicitly server-guarded in page code.
- Dependencies:
  - Data fetch goes through `/api/test/[sessionId]`, which is API-auth protected by `proxy.ts`.
  - If fetch fails or session is unavailable, page shows `Test not found`.
- File paths:
  - `app/test/results/[sessionId]/page.tsx`
- Related components: `QuestionReviewCard`, `Button`.
- Page type: Directly routed, standalone review route, effectively protected by API auth rather than page redirect.

### Admin pages

#### 29. Admin dashboard
- Page name: Admin Dashboard
- Route: `/admin`
- Purpose: Admin overview of users, attempts, sessions, and pending purchases.
- Main content: metric cards, recent registrations table, shortcuts to user/purchase/book/stats pages.
- Main CTA(s): `Manage Users`, `Review Purchases`, `Book Access`, `View Stats`.
- Secondary CTA(s): None found in code.
- Visibility by user state: Admin only.
- Dependencies: Requires authenticated session with `role === "ADMIN"`.
- File paths:
  - `app/admin/page.tsx`
  - `app/admin/layout.tsx`
  - `components/layout/AdminLayoutClient.tsx`
  - `components/layout/AdminSidebar.tsx`
- Related components: `Button`.
- Page type: Directly routed, protected, admin-only.

#### 30. Admin users
- Page name: Admin Users
- Route: `/admin/users`
- Purpose: Search users and manage role/active status.
- Main content: searchable user table with attempts/book-access counts.
- Main CTA(s): `Search`, `Promote`/`Demote`, `Activate`/`Deactivate`, progress-link button.
- Secondary CTA(s): None found in code.
- Visibility by user state: Admin only.
- Dependencies: Client page assumes admin session; admin layout and client redirect enforce admin access.
- File paths:
  - `app/admin/users/page.tsx`
  - `app/admin/layout.tsx`
- Related components: `Button`, `Badge`, toast hooks.
- Page type: Directly routed, protected, admin-only.

#### 31. Admin user detail
- Page name: Admin User Progress
- Route: `/admin/users/[userId]`
- Purpose: Inspect one user’s profile, learning stats, purchases, access, and devices.
- Main content: user info, learning performance by book, purchase history, manual access, active session/device list.
- Main CTA(s): back to users.
- Secondary CTA(s): None found in code.
- Visibility by user state: Admin only.
- Dependencies:
  - Admin required.
  - `notFound()` if user does not exist.
- File paths:
  - `app/admin/users/[userId]/page.tsx`
  - `components/admin/UserSessionList.tsx`
- Related components: `UserSessionList`, `Badge`.
- Page type: Directly routed, nested, protected, admin-only.

#### 32. Admin purchases
- Page name: Admin Purchases
- Route: `/admin/purchases`
- Purpose: Review submitted payment screenshots and approve/reject purchases.
- Main content: filtered purchase table, screenshot modal, duration picker, reject note input.
- Main CTA(s): `Approve`, `Reject`, `View` screenshot.
- Secondary CTA(s): filter tabs.
- Visibility by user state: Admin only.
- Dependencies:
  - Admin required.
  - Pending purchases expose approval/rejection controls.
  - Approved rows can show expiry dates; rejected rows can show rejection note.
- File paths:
  - `app/admin/purchases/page.tsx`
  - `app/admin/layout.tsx`
- Related components: `Button`, `Badge`.
- Page type: Directly routed, protected, admin-only, modal-based screenshot preview.

#### 33. Admin book access
- Page name: Admin Book Access
- Route: `/admin/books`
- Purpose: Grant or revoke manual book access per user.
- Main content: book selector cards, users-with-access column, users-without-access column.
- Main CTA(s): `Grant`, `Revoke`.
- Secondary CTA(s): select book card.
- Visibility by user state: Admin only.
- Dependencies: Admin required; page is client-driven from `/api/admin/access` and `/api/admin/users`.
- File paths:
  - `app/admin/books/page.tsx`
- Related components: `Card`, `Button`, `Badge`.
- Page type: Directly routed, protected, admin-only.

#### 34. Admin book requests
- Page name: Admin Book Requests
- Route: `/admin/book-requests`
- Purpose: Review user-submitted requested books.
- Main content: status filters and request table.
- Main CTA(s): mark `ADDED`, mark `REJECTED`.
- Secondary CTA(s): filter tabs.
- Visibility by user state: Admin only.
- Dependencies: Admin required; status controls only appear on `PENDING` rows.
- File paths:
  - `app/admin/book-requests/page.tsx`
- Related components: None beyond standard buttons/icons.
- Page type: Directly routed, protected, admin-only.

#### 35. Admin content
- Page name: Admin Content
- Route: `/admin/content`
- Purpose: Read-only overview of books, chapters, and free-demo markings.
- Main content: books list with chapter rows and MCQ counts.
- Main CTA(s): None found in code.
- Secondary CTA(s): None found in code.
- Visibility by user state: Admin only.
- Dependencies: Admin required.
- File paths:
  - `app/admin/content/page.tsx`
- Related components: `Badge`.
- Page type: Directly routed, protected, admin-only.

#### 36. Admin stats
- Page name: Admin Stats
- Route: `/admin/stats`
- Purpose: Platform-wide usage stats and top-user leaderboard.
- Main content: platform metric cards, difficulty accuracy bars, most-active-users table.
- Main CTA(s): None found in code.
- Secondary CTA(s): None found in code.
- Visibility by user state: Admin only.
- Dependencies: Admin required.
- File paths:
  - `app/admin/stats/page.tsx`
- Related components: `ProgressBar`.
- Page type: Directly routed, protected, admin-only.

#### 37. Admin settings
- Page name: Admin Settings
- Route: `/admin/settings`
- Purpose: Configure payment details, bundle pricing, default duration, global free mode, and per-book pricing.
- Main content: editable setting sections with save actions.
- Main CTA(s): `Save Bank Details`, `Save Bundle Prices`, `Save Duration`, other save actions per section.
- Secondary CTA(s): global free-mode toggle.
- Visibility by user state: Admin only.
- Dependencies:
  - Admin required.
  - `allBooksFree` affects learner-facing access globally through `lib/access.ts`.
- File paths:
  - `app/admin/settings/page.tsx`
  - `lib/settings.ts`
- Related components: `Button`, toast hooks.
- Page type: Directly routed, protected, admin-only.

#### 38. Admin reports
- Page name: Admin Reports
- Route: `/admin/reports`
- Purpose: Review pending chapter-level and question-level user reports.
- Main content: chapter report list and question report list.
- Main CTA(s): Depends on list components; resolve/review actions are in child lists.
- Secondary CTA(s): None found in code at page level.
- Visibility by user state: Admin only.
- Dependencies: Admin required; page only fetches `PENDING` reports.
- File paths:
  - `app/admin/reports/page.tsx`
  - `components/admin/QuestionReportList.tsx`
  - `components/admin/ChapterReportList.tsx`
- Related components: `QuestionReportList`, `ChapterReportList`.
- Page type: Directly routed, protected, admin-only.

### Modal-only or conditionally shown user surfaces

These are not standalone routes, but they are user-facing product surfaces implemented in code and affect navigation or purchase flow.

#### Welcome tour modal
- Surface name: Welcome Tour
- Route context: All `(main)` pages via layout provider
- Purpose: Force first exam selection and explain core product features.
- Main CTA(s): select `MDCAT`, `ECAT`, or `NET`; `Next`; `Get Started`.
- Visibility by user state: Logged-in user with no `academicGoals`.
- Dependencies:
  - Shown by `components/onboarding/OnboardingProvider.tsx`
  - Blocks skipping on first step until an exam is saved.
- File paths:
  - `components/onboarding/OnboardingProvider.tsx`
  - `components/onboarding/WelcomeTour.tsx`
- Type: Modal-based, conditionally shown.

#### Session launcher modal
- Surface name: Session Launcher
- Route context: Book detail chapter/topic cards
- Purpose: Choose practice vs test mode and question count before entering a chapter.
- Main CTA(s): `Start Practice`, `Start Test`.
- Secondary CTA(s): mode toggle, count buttons, `Cancel`.
- Visibility by user state: Only from unlocked/free-demo chapter cards on book detail.
- Dependencies: chapter must be selected from `ChapterGrid`.
- File paths:
  - `components/book/SessionLauncherModal.tsx`
  - `components/book/ChapterGrid.tsx`
- Type: Modal-based, conditionally shown.

#### Purchase modal
- Surface name: Purchase Modal
- Route context: Pricing page
- Purpose: Complete manual payment flow by copying bank details and uploading screenshot proof.
- Main CTA(s): `Submit Payment Proof`.
- Secondary CTA(s): copy bank fields, WhatsApp support link.
- Visibility by user state: Opened from pricing checkout actions; checkout initiation requires login.
- Dependencies: item/book/bundle context and bank details passed from pricing page.
- File paths:
  - `components/purchase/PurchaseModal.tsx`
  - `app/(main)/pricing/page.tsx`
- Type: Modal-based, conditionally shown.

#### Book request modal
- Surface name: Book Request Modal
- Route context: Library
- Purpose: Submit a request for a missing book.
- Main CTA(s): `Submit Request`.
- Secondary CTA(s): close modal.
- Visibility by user state: Logged-in users only; button hidden for anonymous users.
- Dependencies: Opened by `LibraryClient`.
- File paths:
  - `components/library/BookRequestModal.tsx`
  - `components/library/LibraryClient.tsx`
- Type: Modal-based, conditionally shown.

#### Resume prompt
- Surface name: Resume Prompt
- Route context: Chapter practice
- Purpose: Choose whether to resume saved practice session or start fresh.
- Main CTA(s): `Resume`, `Start Fresh`.
- Visibility by user state: Logged-in user with saved local or DB practice session.
- Dependencies: Requires matching `chapterId` and session metadata.
- File paths:
  - `components/ui/ResumePrompt.tsx`
  - `app/(main)/books/[bookId]/chapters/[chapterId]/practice/PracticeClient.tsx`
- Type: Modal-like blocking screen, conditionally shown.

## 2. Global Routing/System Analysis

### Routing structure
- App router with route groups:
  - Public marketing: `app/(public)`
  - Auth: `app/(auth)`
  - Main app: `app/(main)`
  - Admin: `app/admin`
- Important nuance: `(main)` is not a protection boundary by itself. Several `(main)` routes are public storefront pages:
  - `/library`
  - `/pricing`
  - `/mock-tests`
  - `/books/[bookId]`
- Routes that explicitly redirect to login per page:
  - `/dashboard`
  - `/getting-started`
  - `/my-library`
  - `/saved`
  - `/settings`
  - `/analytics`
  - `/library/wrong-questions`
  - `/mock-tests/[bookId]`
  - `/mock-tests/[bookId]/attempt/[sessionId]`
  - `/mock-tests/[bookId]/results/[sessionId]`
  - `/books/[bookId]/chapters/[chapterId]/practice`
- Admin routes are protected both by `app/admin/layout.tsx` and by individual pages in many cases.

### Layout wrappers
- Root layout: `app/layout.tsx`
  - Global providers: `SessionProvider`, `ThemeProvider`, `ToastProvider`
  - Global metadata, GA, theme bootstrapping
- Auth layout: `app/(auth)/layout.tsx`
  - Two-column auth shell with marketing panel on desktop
- Main layout: `app/(main)/layout.tsx`
  - `OnboardingProvider`
  - `AppShell`
  - shared `Topbar`
  - `BottomNav`
- Admin layout: `app/admin/layout.tsx`
  - Server-side admin guard
  - `AdminLayoutClient`
  - `AdminSidebar`
  - `Topbar` with fixed `Admin Panel` breadcrumb

### Route guards
- `proxy.ts`
  - Redirects logged-in users away from `/login` and `/register` to `/dashboard`
  - Redirects deactivated users to `/login?error=Deactivated`
  - Protects non-auth APIs and admin APIs
  - Does not protect app pages globally except login/register guest-only behavior
- Per-page guards
  - Main learner pages use `getServerSession(authOptions)` and `redirect("/login")`
  - Admin layout/page checks `session.user.role === "ADMIN"`
- Redirect wrapper route
  - `/books/[bookId]/chapters/[chapterId]` always redirects to practice mode

### Auth gates
- Confirmed in code:
  - Credentials sign-in checks email/password, `isActive`, and 3-device session limit
  - Google sign-in upserts user and also enforces 3-device limit
  - Session refresh re-validates user active state and session staleness
  - Logout callback in sidebar goes to `/login`
- Not found in code:
  - Dedicated forgot-password page
  - Email verification gate

### Purchase gates
- Confirmed in `lib/access.ts`:
  - Access granted if admin
  - Or global `allBooksFree` is enabled
  - Or manual `UserBookAccess` exists
  - Or approved active direct book purchase exists
  - Or approved active bundle covering the book exists
- Learner-facing purchase-gated surfaces:
  - Locked book detail upsell section on `/books/[bookId]`
  - Locked FLP detail on `/mock-tests/[bookId]`
  - Chapter practice requires free-demo or owned-book access
  - FLP attempt/results require owned-book access

### Category-selection logic
- Confirmed category-like selection in code is exam preference via `academicGoals`.
- Sources:
  - Onboarding first step in `components/onboarding/WelcomeTour.tsx`
  - Settings profile tab in `app/(main)/settings/SettingsClient.tsx`
- Uses of selected goal:
  - Preselects exam tab in library
  - Personalizes dashboard and getting-started pricing links
  - Filters recommended demo/unlocked books on getting-started
  - Reorders pricing exam packs
- Not found in code:
  - Separate persistent subject-selection system
  - Separate category selector beyond academic goal/exam selection

### Reusable UI shells
- Public shell: `LandingNav`
- Main app shell: `AppShell`, `Topbar`, `Sidebar`, `BottomNav`
- Admin shell: `AdminLayoutClient`, `AdminSidebar`, `Topbar`
- Reusable blocking/overlay surfaces:
  - `WelcomeTour`
  - `SessionLauncherModal`
  - `PurchaseModal`
  - `BookRequestModal`
  - `ResumePrompt`
  - report modals

### Repeated page patterns
- Public marketing pages repeat:
  - hero
  - stats strip
  - topic/subject grid
  - FAQ
  - `LandingNav`
- Learner dashboards repeat:
  - top heading
  - stat-card strip
  - empty-state fallback when no underlying activity exists
- Storefront pages repeat:
  - value-first ordering: Full Access -> exam packs -> books
  - owned/pending/available status states
- Practice/test pages repeat:
  - fixed full-screen shell
  - question flow
  - result/review screen

### Dead or unreachable routes if found
- No clearly dead `page.tsx` routes were confirmed.
- One redirect-only route exists by design:
  - `/books/[bookId]/chapters/[chapterId]`
- One route is structurally reachable but practically depends on authenticated API access rather than server-side page guard:
  - `/test/results/[sessionId]`
- One client page in `(main)` test mode is not server-guarded in page code and relies on authenticated APIs for real functionality:
  - `/books/[bookId]/chapters/[chapterId]/test`

## 3. User-State Model Inferred From Code

Below, `Confirmed` means there is explicit code or data branching. `Inferred` means the product implication is derived from confirmed conditionals.

### Confirmed user states

#### Logged out
- Confirmed by absence of `session?.user?.id`.
- Effects:
  - Can browse public marketing pages.
  - Can browse `/library`, `/pricing`, `/mock-tests`, and `/books/[bookId]`.
  - Cannot open protected learner pages; those redirect to `/login`.
  - Pricing checkout pushes to login with callback.
  - Library hides `Request a Book` and `Wrong Questions`.

#### Logged in
- Confirmed by `session?.user?.id`.
- Effects:
  - Can access protected learner pages.
  - Gets access-aware storefront states, purchase flows, resume banners, request-book modal.

#### Admin
- Confirmed by `session.user.role === "ADMIN"`.
- Effects:
  - Access to all admin routes.
  - Access to all books via `hasBookAccess`.
  - Admin links appear in learner sidebar.

#### Non-admin user
- Confirmed by role checks and default role `USER`.
- Effects:
  - No admin route access.
  - Subject to purchase/manual-access/free-demo rules.

#### Deactivated account
- Confirmed by `token.isActive === false` handling in `proxy.ts`.
- Effects:
  - Redirect to `/login?error=Deactivated`
  - auth cookies cleared

#### No academic goal selected
- Confirmed by `session.user.academicGoals.length === 0` checks.
- Effects:
  - Welcome tour modal appears on `(main)` pages.
  - No preferred exam preselection.
  - Getting-started recommendations are not narrowed by exam.

#### Academic goal selected
- Confirmed by `session.user.academicGoals?.[0]`.
- Effects:
  - Personalized bundle links
  - preferred library exam pack
  - filtered getting-started recommendations

#### No attempts yet
- Confirmed by `totalAttempts === 0` in dashboard and analytics.
- Effects:
  - `/dashboard` redirects to `/getting-started`
  - `/analytics` shows empty state

#### Returning learner with attempts
- Confirmed by `totalAttempts > 0`.
- Effects:
  - Dashboard renders instead of redirecting to getting-started
  - analytics charts populate

#### Active practice session present
- Confirmed by unfinished `practiceSession`.
- Effects:
  - Continue banner/card on dashboard, library, my-library

#### Saved local or DB practice session
- Confirmed in `PracticeClient`.
- Effects:
  - `ResumePrompt` appears before entering practice flow

#### Free demo chapter available
- Confirmed by `chapter.isFreeDemo`.
- Effects:
  - Can practice chapter without owning book, but only after login
  - Book detail shows demo CTA or demo badge
  - Getting-started recommends those chapters

#### No book access
- Confirmed by `hasBookAccess(...) === false` and empty `accessibleIds`.
- Effects:
  - Upgrade banner on dashboard
  - locked book upsell on book detail
  - no owned books in My Library
  - FLP detail shows purchase required

#### Has book access
- Confirmed by `hasBookAccess(...) === true`.
- Effects:
  - unlocked chapters
  - FLP start/resume allowed
  - owned/unlocked states in library, pricing, and my-library

#### Manual access owner
- Confirmed by `UserBookAccess`.
- Effects:
  - Counts as owned/unlocked book access

#### Approved purchaser
- Confirmed by `Purchase.status === "APPROVED"` and valid `endDate`.
- Effects:
  - Gains direct book or bundle-derived access

#### Pending purchaser
- Confirmed by `Purchase.status === "PENDING"`.
- Effects:
  - Pricing and admin UI show pending review state
  - Not counted as unlocked access yet

#### Rejected purchaser
- Confirmed by `Purchase.status === "REJECTED"`.
- Effects:
  - Admin purchase UI can show rejection note

#### Expired purchaser
- Confirmed by `PurchaseStatus` type includes `EXPIRED`, and access code checks `endDate`.
- Effects:
  - Expired purchases do not grant access
- Note: explicit learner-facing expired UI state was not found in code.

#### Global free mode
- Confirmed by `allBooksFree` in site settings.
- Effects:
  - All books resolve as accessible for everyone in `lib/access.ts`

#### Wrong-question backlog exists
- Confirmed by unmastered incorrect attempts.
- Effects:
  - `/library/wrong-questions` shows stats and review list

#### No wrong-question backlog
- Confirmed by zero distinct wrong questions.
- Effects:
  - empty state on wrong questions page

#### Book request workflow states
- Confirmed by request statuses:
  - `PENDING`
  - `ADDED`
  - `REJECTED`
- Effects:
  - admin filters and actions

#### Question/chapter report pending states
- Confirmed by report `status === "PENDING"` fetches in admin reports.

#### Device limit reached
- Confirmed by `MAX_ACTIVE_SESSIONS = 3`.
- Effects:
  - login/register flow can surface “already logged in on 3 devices”

### Inferred user states from confirmed conditionals

#### Free user
- Inferred from no accessible books and upgrade messaging like “You’re currently on the free plan.”
- Confirmed evidence:
  - dashboard upgrade banner
  - book detail lock state

#### Paid user
- Inferred from active approved purchase or bundle ownership.
- Confirmed evidence:
  - owned/unlocked states in library, pricing, and my-library

#### Owns some books/content
- Inferred from non-empty accessible book set smaller than total book set.
- Confirmed evidence:
  - `My Library`
  - library unlocked book ordering

#### Post-purchase user
- Inferred from purchase submission success and pending-review confirmation.
- Confirmed evidence:
  - `PurchaseModal`
  - pricing page checkout success message

#### Partially completed learner
- Inferred from active session or saved session prompt.
- Confirmed evidence:
  - continue banners
  - `ResumePrompt`

#### Returning learner
- Inferred from attempt history and recent chapter entries.
- Confirmed evidence:
  - dashboard sections `Continue Learning` and `Weak Areas`

#### Unknown/loading state
- Confirmed by multiple client pages showing loaders before data resolves:
  - pricing
  - settings
  - admin client pages
  - saved/test/flp result pages
  - practice/test shells

## Notes

- No route or flow for forgot password reset was found in code.
- No standalone purchase history page exists outside the Settings subscription tab data.
- No standalone chapter-detail content page exists; chapter routes collapse into practice mode.
- No separate subject/category personalization model beyond `academicGoals` was found in code.
