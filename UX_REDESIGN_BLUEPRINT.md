# OETP Digital MCQ Platform — Complete UI/UX Redesign Blueprint

**Product:** EntryCracker — Crack Every Entry Test
**Date:** 2026-02-27
**Scope:** Full platform redesign across 18 screens, 17 components, 15 API endpoints

---

## 1. EXECUTIVE SUMMARY

EntryCracker is a Next.js 16 full-stack MCQ preparation platform targeting Pakistani entry test students (MDCAT, ECAT, NUST, NUMS). The codebase is well-structured with clear separation of concerns, but the UI/UX has significant gaps that limit conversion, engagement, and retention.

### Key Findings

**What works:**
- Solid tech foundation (Next.js 16, Prisma, Turso, TypeScript)
- Clean routing architecture with proper route groups
- Good theme system with light/dark mode via CSS custom properties
- Practice and Test mode logic is robust (hooks are well-built)
- Math rendering with KaTeX is correctly implemented

**What's broken:**
- **Landing page is generic** — no social proof, no pricing, no differentiation from competitors
- **Dashboard is underwhelming** — shows 4 stat cards and a list; no motivation engine
- **Library page lacks hierarchy** — books shown as a flat list with no subject grouping
- **Analytics is primitive** — no charts, no trends, no comparative analysis; just progress bars
- **Saved page is a dead end** — shows an empty state with no implementation
- **Mock Tests page is underdeveloped** — no full mock test functionality, just chapter tests relabeled
- **No onboarding flow** — users land on dashboard with zero guidance
- **No pricing/subscription page** — access is admin-granted with no self-serve payment
- **No profile/settings page** — users can't manage their account
- **No leaderboard or social features** — no motivation or competition mechanics
- **Admin panel is bare-bones** — tables with minimal functionality
- **Mobile navigation is disconnected** — BottomNav links don't match Sidebar links perfectly
- **No skeleton loading states** — pages either show nothing or everything at once
- **Toast notifications are the only feedback** — no inline validation, no confirmation dialogs

### Impact Assessment
- **Conversion Rate:** Critical blockers — no pricing page, no value demonstration, no social proof
- **Retention Rate:** High risk — no streaks, no gamification, no progress milestones
- **Engagement:** Medium risk — practice/test modes work but lack polish and delight
- **Trust:** Critical gap — no testimonials, no institution branding, no security indicators

---

## 2. COMPLETE SCREEN INVENTORY TABLE

| # | Route | Page Name | User Type | Purpose | Current State | Redesign Priority |
|---|-------|-----------|-----------|---------|---------------|-------------------|
| 1 | `/` | Landing Page | Guest | Marketing, conversion | Generic hero + features list | **Critical** |
| 2 | `/login` | Login | Guest | Authentication | Functional but plain | Medium |
| 3 | `/register` | Register | Guest | Account creation | Functional but plain | Medium |
| 4 | `/dashboard` | Dashboard | Student | Home, stats, continue | Underwhelming, no guidance | **Critical** |
| 5 | `/library` | Library | Student | Browse books | Flat list, no grouping | **High** |
| 6 | `/books/[bookId]` | Book Detail | Student | Browse chapters | Functional, needs polish | High |
| 7 | `/books/.../chapters/[chapterId]` | Chapter Detail | Student | Mode selection | Bare, needs enrichment | Medium |
| 8 | `/books/.../practice` | Practice Mode | Student | Learn with feedback | Core flow works, UX gaps | **High** |
| 9 | `/books/.../test` | Test Mode | Student | Exam simulation | Core flow works, UX gaps | **High** |
| 10 | `/test/results/[sessionId]` | Test Results | Student | Review answers | Basic, lacks depth | High |
| 11 | `/analytics` | Analytics | Student | Performance review | Primitive, no charts | **High** |
| 12 | `/saved` | Saved Questions | Student | Bookmarked Qs | **Not implemented** | Medium |
| 13 | `/mock-tests` | Mock Tests | Student | Full exam simulation | Underdeveloped | High |
| 14 | `/admin` | Admin Dashboard | Admin | Overview | Bare tables | Low |
| 15 | `/admin/users` | Admin Users | Admin | User management | Functional | Low |
| 16 | `/admin/books` | Admin Access | Admin | Grant book access | Functional | Low |
| 17 | `/admin/content` | Admin Content | Admin | Content inventory | Read-only | Low |
| 18 | `/admin/stats` | Admin Stats | Admin | Platform analytics | Basic | Low |

### Missing Pages That Should Exist

| # | Proposed Route | Page Name | Purpose | Priority |
|---|---------------|-----------|---------|----------|
| M1 | `/pricing` | Pricing/Plans | Self-serve subscription | **Critical** |
| M2 | `/onboarding` | Onboarding Flow | Goal selection, exam selection | **Critical** |
| M3 | `/profile` | Profile & Settings | Account management | High |
| M4 | `/leaderboard` | Leaderboard | Social competition | Medium |
| M5 | `/books/.../practice/review` | Practice Review | Review all attempted Qs | Medium |
| M6 | `/streak` | Streak/Progress | Daily streak tracker | Medium |
| M7 | `/support` | Help/Support | FAQ, contact | Medium |
| M8 | `/about` | About | Team, mission | Low |

---

## 3. UX PROBLEMS & SEVERITY TABLE

### Critical Issues

| # | Problem | Location | Impact | Evidence |
|---|---------|----------|--------|----------|
| C1 | No pricing/payment flow | Global | Users cannot self-purchase access; admin bottleneck | No payment API, no pricing page, `UserBookAccess` is admin-granted only |
| C2 | No onboarding flow | Post-registration | Users land on empty dashboard; no guidance | Dashboard shows "Welcome" with zero context on what to do |
| C3 | Landing page lacks conversion elements | `/` | Low visitor-to-signup rate | No pricing, no testimonials, no comparison, no demo, no video |
| C4 | No skeleton/loading states | All pages | Perceived performance suffers; layout shift | Pages use `getServerSession` + DB queries with no loading UI |
| C5 | Dashboard has no motivational hooks | `/dashboard` | No reason to come back daily | No streaks, no goals, no progress milestones, no daily challenges |
| C6 | Saved page is non-functional | `/saved` | Broken feature promise in navigation | EmptyState with no backend implementation; navigation shows "Saved" tab |

### High Issues

| # | Problem | Location | Impact | Evidence |
|---|---------|----------|--------|----------|
| H1 | Analytics has no charts/visualizations | `/analytics` | Data is hard to parse; feels amateur | Only `ProgressBar` components; no line charts, no pie charts, no trend analysis |
| H2 | Library has no subject grouping | `/library` | Cognitive overload finding books | Flat list of all books; no tabs, filters, or subject sections |
| H3 | Practice mode lacks progress persistence | Practice page | Users lose position on refresh | Client-side state; no URL persistence for current question index |
| H4 | Test mode has no pre-test configuration | Test page | Users can't choose question count/time | Hardcoded 20 questions / 30 minutes; `testStartSchema` supports params but UI doesn't |
| H5 | Mobile sidebar-to-bottom-nav mismatch | Layout | Confusing navigation on mobile | Sidebar has 5 items + Admin; BottomNav has 5 different items (Profile instead of Mock Tests) |
| H6 | No confirmation before destructive actions | Test mode | Accidental test submission | Only a basic modal with unanswered count; no "are you sure?" friction |
| H7 | Mock tests page is misleading | `/mock-tests` | Promises full mock tests but only offers chapter tests | "Subject Test" card exists but leads nowhere; only chapter test history shown |
| H8 | No error boundaries | All pages | Unhandled errors crash entire page | No `error.tsx` files in any route segment |
| H9 | Free demo access unclear | Library/Book | Users don't know what's free | Small "Free demo available" text; no clear CTA to try free content |

### Medium Issues

| # | Problem | Location | Impact | Evidence |
|---|---------|----------|--------|----------|
| M1 | Auth pages are plain | Login/Register | Low trust, high abandonment | Basic form with no social proof, no benefits list, no branding |
| M2 | No keyboard shortcut indicators | Practice/Test | Discoverability of shortcuts | Keyboard handlers exist (A/B/C/D, arrows) but no visual hints |
| M3 | Question difficulty badge underutilized | Practice/Test | Students can't filter by difficulty | Badge shows difficulty but no filtering or sorting exists |
| M4 | No question reporting/flagging for content issues | Practice/Test | Content errors go unreported | No mechanism to report wrong answers or poor explanations |
| M5 | Admin panel lacks bulk actions | Admin pages | Slow operations for large user bases | One-by-one grant/revoke; no bulk select |
| M6 | Test results don't show time per question | Results | No time-management insights | `UserAttempt.timeTakenMs` collected but not displayed in results |
| M7 | No breadcrumb navigation | Deep pages | Users get lost in book > chapter > practice | `Topbar` supports breadcrumb prop but only shows one level |
| M8 | Toast is the only notification system | Global | Easy to miss, no persistence | 4-second auto-dismiss; no notification center |

### Low Issues

| # | Problem | Location | Impact | Evidence |
|---|---------|----------|--------|----------|
| L1 | No favicon/app icons | Global | Unprofessional appearance | No favicon detected in public/ |
| L2 | `coverColor` underutilized | Library | Books look similar | Color bar exists but doesn't create visual distinction |
| L3 | No 404 page design | Global | Generic error experience | No `not-found.tsx` at root level |
| L4 | Font loading not optimized | Global | Flash of unstyled text | Inter loaded via CSS, not Next.js font optimization |
| L5 | No print styles for results | Test results | Students can't print their results | No @media print styles |

---

## 4. PAGE-BY-PAGE REDESIGN SPECS

---

### PAGE 1: Landing Page

- **Route:** `/`
- **Primary User Goal:** Understand what EntryCracker offers and decide to sign up
- **Business Goal:** Convert visitors to registered users; showcase premium value

**Recommended Layout Wireframe:**
```
┌─────────────────────────────────────────────────┐
│ NAVBAR: Logo | Features | Pricing | Login | CTA │
├─────────────────────────────────────────────────┤
│ HERO SECTION                                     │
│ ┌─────────────────────┬───────────────────────┐ │
│ │ Headline:           │ Hero Visual:          │ │
│ │ "Crack MDCAT, ECAT  │ Animated mockup of    │ │
│ │  & NUST in 2025"    │ practice mode on      │ │
│ │                     │ phone/laptop          │ │
│ │ Subhead: 8000+ MCQs │                       │ │
│ │ from past papers    │                       │ │
│ │                     │                       │ │
│ │ [Start Free] [Demo] │                       │ │
│ └─────────────────────┴───────────────────────┘ │
├─────────────────────────────────────────────────┤
│ SOCIAL PROOF BAR                                 │
│ "Trusted by 2,500+ students" | Rating stars     │
│ University logos: UHS, UET, NUST, NUMS           │
├─────────────────────────────────────────────────┤
│ EXAM CARDS (horizontal scroll on mobile)         │
│ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐            │
│ │ MDCAT│ │ ECAT │ │ NUST │ │ NUMS │            │
│ │ 4500 │ │ 2000 │ │ 800  │ │ 700  │            │
│ │ MCQs │ │ MCQs │ │ MCQs │ │ MCQs │            │
│ └──────┘ └──────┘ └──────┘ └──────┘            │
├─────────────────────────────────────────────────┤
│ HOW IT WORKS (3-step visual)                     │
│ 1. Pick exam → 2. Practice/Test → 3. Analyze    │
├─────────────────────────────────────────────────┤
│ FEATURE SHOWCASE (2x3 grid)                      │
│ - Past Paper MCQs     - AI Explanations          │
│ - Timed Mock Tests    - Chapter-wise Practice    │
│ - Performance Analytics- Mobile-First Design     │
├─────────────────────────────────────────────────┤
│ INTERACTIVE DEMO                                 │
│ Embedded mini practice question (try without     │
│ signing up, gated after 1 question)              │
├─────────────────────────────────────────────────┤
│ PRICING SECTION                                  │
│ ┌──────────┐ ┌──────────────┐ ┌──────────┐     │
│ │ Free     │ │ Pro (Popular)│ │ Premium  │     │
│ │ 1 demo   │ │ All subjects │ │ All + AI │     │
│ │ chapter  │ │ Rs. 499/mo   │ │ Rs.799/mo│     │
│ │ [Try]    │ │ [Subscribe]  │ │ [Get]    │     │
│ └──────────┘ └──────────────┘ └──────────┘     │
├─────────────────────────────────────────────────┤
│ TESTIMONIALS (3 student quotes with photos)      │
├─────────────────────────────────────────────────┤
│ FAQ ACCORDION                                    │
├─────────────────────────────────────────────────┤
│ FOOTER CTA                                       │
│ "Start preparing today" + [Create Free Account]  │
├─────────────────────────────────────────────────┤
│ FOOTER: Links | Social | Legal                   │
└─────────────────────────────────────────────────┘
```

**Key Components Needed:**
- `LandingNavbar` (transparent, sticky, CTA button)
- `HeroSection` with animated device mockup
- `SocialProofBar` with counters and logos
- `ExamCard` (clickable, shows MCQ count per exam)
- `StepCard` (numbered, icon, description)
- `FeatureCard` (icon, title, description)
- `InteractiveDemo` (embedded question widget)
- `PricingCard` (tier name, price, features list, CTA)
- `TestimonialCard` (photo, name, exam, quote)
- `FAQAccordion` (expandable items)
- `Footer` (multi-column links)

**UX Behavior Rules:**
- Navbar becomes opaque on scroll (backdrop-blur)
- CTA buttons use accent color with hover animation
- Interactive demo shows 1 question, then prompts signup
- Pricing cards highlight "Popular" tier with elevation
- Social proof numbers animate on scroll into view
- Mobile: stack all sections vertically, horizontal scroll for exam cards

**Empty/Loading/Error States:**
- Page is entirely static/SSG — no loading states needed
- If visitor is already logged in, redirect to `/dashboard`

**Mobile Layout Strategy:**
- Single column, full width
- Navbar collapses to hamburger menu
- Exam cards in horizontal scroll container
- Pricing cards stack vertically with Popular on top
- Hero image hidden on mobile; only text + CTA

**Conversion Opportunities:**
- Exit-intent popup with free trial CTA
- Sticky mobile CTA bar at bottom
- Urgency: "Exam season starts in X weeks"
- Social proof counter ("127 students signed up this week")

**Notes for UI Generator:**
- Use warm accent (#C45D3E) for primary CTAs
- Dark hero background with light text
- Cards should have 16px radius, subtle shadows
- Animations: fade-in on scroll, number counting, slide-in cards

---

### PAGE 2: Login Page

- **Route:** `/login`
- **Primary User Goal:** Access their account quickly
- **Business Goal:** Reduce login friction, upsell to unregistered visitors

**Recommended Layout Wireframe:**
```
┌─────────────────────────────────────────────┐
│             SPLIT LAYOUT                     │
│ ┌───────────────────┬─────────────────────┐ │
│ │   LEFT PANEL      │   RIGHT PANEL       │ │
│ │   (brand/value)   │   (form)            │ │
│ │                   │                     │ │
│ │   EntryCracker    │   Welcome back      │ │
│ │   Logo            │                     │ │
│ │                   │   [Email input]     │ │
│ │   "8,000+ MCQs    │   [Password input]  │ │
│ │    from 10 years  │   [Forgot password?]│ │
│ │    of past papers" │                     │ │
│ │                   │   [Sign In button]  │ │
│ │   Illustration    │                     │ │
│ │   of student      │   ─── or ───        │ │
│ │   studying        │                     │ │
│ │                   │   [Google] [Phone]  │ │
│ │                   │                     │ │
│ │                   │   Don't have an     │ │
│ │                   │   account? Register │ │
│ └───────────────────┴─────────────────────┘ │
└─────────────────────────────────────────────┘
```

**Key Components Needed:**
- `AuthLayout` (split panel, responsive)
- `Input` (with validation states)
- `Button` (primary, full-width)
- `SocialAuthButton` (Google, Phone)
- `Divider` with "or" text

**UX Behavior Rules:**
- Auto-focus email field on mount
- Real-time email format validation
- Password field with show/hide toggle (exists)
- Button shows loading spinner during auth (exists)
- Error message appears inline below form, not just in general area
- "Remember me" checkbox for session persistence
- Redirect to intended page after login (not always dashboard)

**Empty/Loading/Error States:**
- Loading: Button spinner + disabled form
- Error: Red inline error below relevant field + general error banner
- Network error: "Could not connect. Check your internet."

**Mobile Layout Strategy:**
- Single column, left panel becomes top banner with logo + tagline
- Form takes full width
- Social auth buttons stack vertically

**Conversion Opportunities:**
- Show "New here? Get 1 free chapter" below register link
- Social proof: "Join 2,500+ students" near register link

**Notes for UI Generator:**
- Left panel: dark background with accent gradient overlay
- Right panel: clean white/surface-primary
- Form max-width 400px, centered in right panel
- 24px spacing between form fields

---

### PAGE 3: Register Page

- **Route:** `/register`
- **Primary User Goal:** Create account to start practicing
- **Business Goal:** Maximize signups, collect exam preference data

**Recommended Layout Wireframe:**
```
┌─────────────────────────────────────────────┐
│             SPLIT LAYOUT                     │
│ ┌───────────────────┬─────────────────────┐ │
│ │   LEFT PANEL      │   RIGHT PANEL       │ │
│ │                   │                     │ │
│ │   Benefits list:  │   Create Account    │ │
│ │   ✓ 8,000+ MCQs  │                     │ │
│ │   ✓ Past papers   │   [Full name]       │ │
│ │   ✓ AI explains   │   [Email]           │ │
│ │   ✓ Free demo     │   [Phone (opt)]     │ │
│ │                   │   [Password]        │ │
│ │   Student avatar  │   [Confirm pass]    │ │
│ │   illustration    │                     │ │
│ │                   │   Select your exam: │ │
│ │                   │   ○ MDCAT ○ ECAT    │ │
│ │                   │   ○ NUST  ○ NUMS    │ │
│ │                   │                     │ │
│ │                   │   [Create Account]  │ │
│ │                   │                     │ │
│ │                   │   Already have one? │ │
│ │                   │   Sign in           │ │
│ └───────────────────┴─────────────────────┘ │
└─────────────────────────────────────────────┘
```

**Key Components Needed:**
- Same as Login + `ExamSelector` (radio group for exam type)
- `PasswordStrength` indicator
- `BenefitsList` (checkmark items)

**UX Behavior Rules:**
- Multi-step option: Step 1 = credentials, Step 2 = exam selection (can skip)
- Password strength indicator (weak/medium/strong)
- Real-time validation on blur
- Exam selection stored in user profile for personalized dashboard
- Auto-login after successful registration (exists)
- Show password requirements below field

**Mobile Layout Strategy:**
- Single column, benefits become horizontal scroll chips
- Form takes full width

**Conversion Opportunities:**
- "1 free chapter included" badge on CTA button
- "No credit card required" below CTA
- Progress indicator if multi-step

**Notes for UI Generator:**
- Same layout as login for consistency
- Benefits list uses checkmark icons in accent color
- Exam selector uses pill-style radio buttons

---

### PAGE 4: Dashboard

- **Route:** `/dashboard`
- **Primary User Goal:** See progress, continue where they left off, feel motivated
- **Business Goal:** Drive daily engagement, surface premium content

**Recommended Layout Wireframe:**
```
┌──────────────────────────────────────────────┐
│ GREETING + STREAK BAR                         │
│ "Good morning, Yaseen! 🔥 5-day streak"      │
│ [Daily Goal: 20/50 questions] ████████░░░    │
├──────────────────────────────────────────────┤
│ CONTINUE LEARNING (if in-progress)            │
│ ┌──────────────────────────────────────────┐ │
│ │ Biology > Genetics > Q 14/30             │ │
│ │ ████████████░░░░░ 46% complete           │ │
│ │                         [Continue →]     │ │
│ └──────────────────────────────────────────┘ │
├──────────────────────────────────────────────┤
│ STATS OVERVIEW (4 cards, 2x2 grid)            │
│ ┌─────────┐ ┌─────────┐                      │
│ │ 342     │ │ 78%     │                      │
│ │ Solved  │ │ Accuracy│                      │
│ │ +12 today│ │ ↑3% wk │                      │
│ ├─────────┤ ├─────────┤                      │
│ │ 5 🔥    │ │ 8/24    │                      │
│ │ Streak  │ │ Chapters│                      │
│ │ Best: 12│ │ ████░░  │                      │
│ └─────────┘ └─────────┘                      │
├──────────────────────────────────────────────┤
│ DAILY CHALLENGE (gamification)                │
│ ┌──────────────────────────────────────────┐ │
│ │ ⚡ Today's Challenge: Biology Speed Run  │ │
│ │ Answer 10 questions in under 5 minutes   │ │
│ │                              [Start →]   │ │
│ └──────────────────────────────────────────┘ │
├──────────────────────────────────────────────┤
│ SUBJECT PROGRESS (horizontal subject cards)   │
│ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐│
│ │Biology │ │Chem    │ │Physics │ │English ││
│ │ 67%    │ │ 45%    │ │ 23%    │ │ 89%    ││
│ │ ████░░ │ │ ███░░░ │ │ ██░░░░ │ │ █████░ ││
│ └────────┘ └────────┘ └────────┘ └────────┘│
├──────────────────────────────────────────────┤
│ RECENT ACTIVITY (compact list)                │
│ ✓ Genetics - Q14 correct       2 min ago     │
│ ✗ Cell Biology - Q8 wrong      5 min ago     │
│ ✓ Organic Chem - Q22 correct   1 hr ago      │
│                           [View All →]       │
├──────────────────────────────────────────────┤
│ QUICK ACTIONS                                 │
│ [📖 Continue Practice] [📝 Take a Test]      │
│ [📊 View Analytics]    [🎯 Weak Areas]       │
└──────────────────────────────────────────────┘
```

**Key Components Needed:**
- `StreakBar` (flame icon, day count, best streak)
- `DailyGoalProgress` (questions done / target)
- `ContinueLearningCard` (book, chapter, progress, CTA)
- `StatCard` (value, label, trend indicator)
- `DailyChallengeCard` (challenge type, description, CTA)
- `SubjectProgressCard` (subject color, name, percentage, bar)
- `ActivityItem` (correct/wrong icon, question info, time ago)
- `QuickActionGrid` (icon buttons for common actions)

**UX Behavior Rules:**
- Greeting changes based on time of day (Good morning/afternoon/evening)
- Streak resets at midnight; show warning at 11pm if no activity
- Continue card only shows if user has in-progress content
- Daily challenge rotates based on weak areas
- Stats show trend vs last week (↑ or ↓ with color)
- Subject cards link to that subject's books in library
- Activity list limited to 5 items with "View All" link

**Empty/Loading/Error States:**
- New user: Show onboarding wizard overlay instead of empty dashboard
- Loading: Skeleton cards with shimmer animation
- No activity: Show "Start your first practice session" CTA
- Error: Inline error banner with retry button

**Mobile Layout Strategy:**
- Streak + greeting as sticky header
- Stats in 2x2 grid (maintained)
- Subject progress in horizontal scroll
- Continue card full width
- Quick actions in 2x2 grid

**Conversion Opportunities:**
- Locked subject card with "Unlock with Pro" badge
- "You've used 3/5 free questions today" progress for free users
- Daily challenge creates FOMO if skipped
- Streak motivates daily return

**Notes for UI Generator:**
- Streak flame icon animated (subtle pulse)
- Stat cards use frosted glass effect (backdrop-blur)
- Subject cards use their SUBJECT_COLORS as accent
- Trend arrows: green for up, red for down
- Activity list items use alternating subtle backgrounds

---

### PAGE 5: Library

- **Route:** `/library`
- **Primary User Goal:** Find the right book/subject to study
- **Business Goal:** Drive content engagement, show premium value

**Recommended Layout Wireframe:**
```
┌──────────────────────────────────────────────┐
│ PAGE HEADER                                   │
│ Library                                       │
│ "Your study materials — organized by exam"    │
├──────────────────────────────────────────────┤
│ EXAM FILTER TABS                              │
│ [All] [MDCAT] [ECAT] [NUST] [NUMS]          │
├──────────────────────────────────────────────┤
│ SEARCH + FILTER BAR                           │
│ [🔍 Search books...] [Filter: Subject ▼]     │
├──────────────────────────────────────────────┤
│ SUBJECT SECTION: Biology                      │
│ ─────────────────────────                    │
│ ┌──────────────────┐ ┌──────────────────┐    │
│ │ 📗 Biology Ch 1-5│ │ 📗 Biology Ch 6+ │    │
│ │ MDCAT            │ │ MDCAT            │    │
│ │ 120 MCQs         │ │ 95 MCQs          │    │
│ │ 67% complete     │ │ 🔒 Premium       │    │
│ │ ████████░░       │ │                  │    │
│ │ 85% accuracy     │ │ [Unlock →]       │    │
│ │ [Continue →]     │ │                  │    │
│ └──────────────────┘ └──────────────────┘    │
├──────────────────────────────────────────────┤
│ SUBJECT SECTION: Chemistry                    │
│ ─────────────────────────                    │
│ ┌──────────────────┐ ┌──────────────────┐    │
│ │ 🧪 Organic Chem  │ │ 🧪 Inorganic     │    │
│ │ ...               │ │ ...              │    │
│ └──────────────────┘ └──────────────────┘    │
├──────────────────────────────────────────────┤
│ (repeat for Physics, English)                 │
└──────────────────────────────────────────────┘
```

**Key Components Needed:**
- `ExamFilterTabs` (pill-style tab bar)
- `SearchBar` (with icon, debounced)
- `SubjectSection` (collapsible header with subject color)
- `BookCard` (cover color, title, exam badge, MCQ count, progress, accuracy, lock/unlock state)
- `LockedBookOverlay` (blur + lock icon + "Unlock" CTA)

**UX Behavior Rules:**
- Default tab: user's selected exam (from onboarding) or "All"
- Books grouped by subject with subject-colored section headers
- Free books/chapters clearly marked with green "FREE" badge
- Locked books show content count but blurred progress
- Search filters across all books in real-time
- Progress shows attempted vs total (existing)
- Clicking locked book shows upgrade modal

**Empty/Loading/Error States:**
- Loading: Grid of skeleton BookCards
- No results: "No books found for [search term]"
- No books in exam: "More content coming soon for [exam]"

**Mobile Layout Strategy:**
- Exam tabs in horizontal scroll
- Single column book cards, full width
- Subject headers sticky on scroll

**Conversion Opportunities:**
- Locked books show "Unlock all Biology for Rs. 199/month"
- Progress comparison: "You're ahead of 65% of students"
- "New!" badge on recently added books

**Notes for UI Generator:**
- Book cards use `coverColor` as top gradient stripe
- Subject sections use SUBJECT_COLORS for headers
- Locked state uses backdrop-filter: blur(4px) with lock icon overlay
- Cards have 14px border-radius, subtle shadow-md

---

### PAGE 6: Book Detail

- **Route:** `/books/[bookId]`
- **Primary User Goal:** Choose a chapter to study
- **Business Goal:** Maximize chapter engagement, show locked content value

**Recommended Layout Wireframe:**
```
┌──────────────────────────────────────────────┐
│ BREADCRUMB: Library > Biology > Book Name     │
├──────────────────────────────────────────────┤
│ BOOK HEADER                                   │
│ ┌───────┬──────────────────────────────────┐ │
│ │ Cover │ Book Name                        │ │
│ │ Color │ Subject: Biology | Exam: MDCAT   │ │
│ │ Block │ 15 Chapters | 450 MCQs           │ │
│ │       │                                  │ │
│ │       │ Your Progress:                   │ │
│ │       │ ████████░░░ 234/450 (52%)       │ │
│ │       │ Accuracy: 78% | Best Test: 85%   │ │
│ └───────┴──────────────────────────────────┘ │
├──────────────────────────────────────────────┤
│ CHAPTER LIST                                  │
│ ┌──────────────────────────────────────────┐ │
│ │ Ch 1: Cell Biology              FREE     │ │
│ │ 30 MCQs | Solved: 28 | Accuracy: 82%    │ │
│ │ ████████████████░░ 93% complete          │ │
│ │                               [Start →]  │ │
│ ├──────────────────────────────────────────┤ │
│ │ Ch 2: Genetics                           │ │
│ │ 25 MCQs | Solved: 14 | Accuracy: 71%    │ │
│ │ █████████░░░░░░░░ 56% complete           │ │
│ │                            [Continue →]  │ │
│ ├──────────────────────────────────────────┤ │
│ │ Ch 3: Evolution                  🔒      │ │
│ │ 35 MCQs                                  │ │
│ │                            [Unlock →]    │ │
│ └──────────────────────────────────────────┘ │
└──────────────────────────────────────────────┘
```

**Key Components Needed:**
- `Breadcrumb` (multi-level with links)
- `BookHeader` (cover, metadata, progress)
- `ChapterListItem` (number, name, stats, progress, CTA, lock state)

**UX Behavior Rules:**
- Chapters sorted by `sortOrder`
- Free chapters highlighted with green "FREE" badge
- In-progress chapters show "Continue" vs "Start"
- Locked chapters show question count but no stats
- Back button → library

**Mobile Layout Strategy:**
- Book header stacks vertically (cover block → text)
- Chapter list full width, compact mode
- Sticky book name as scroll header

---

### PAGE 7: Chapter Detail

- **Route:** `/books/[bookId]/chapters/[chapterId]`
- **Primary User Goal:** Choose between Practice and Test mode
- **Business Goal:** Drive test mode engagement (deeper commitment)

**Recommended Layout Wireframe:**
```
┌──────────────────────────────────────────────┐
│ BREADCRUMB: Library > Biology > Book > Ch.    │
├──────────────────────────────────────────────┤
│ CHAPTER HEADER                                │
│ Chapter 3: Genetics                           │
│ 30 MCQs | ████████░░░ 18/30 solved          │
│ Accuracy: 72% | Best Test: 80%               │
├──────────────────────────────────────────────┤
│ MODE SELECTION (2 large cards)                │
│ ┌───────────────────┐ ┌───────────────────┐  │
│ │  📖 PRACTICE      │ │  📝 TEST MODE     │  │
│ │                   │ │                   │  │
│ │  Learn at your    │ │  Simulate exam    │  │
│ │  own pace         │ │  conditions       │  │
│ │                   │ │                   │  │
│ │  • Instant        │ │  • 20 questions   │  │
│ │    feedback       │ │  • 30 min timer   │  │
│ │  • Explanations   │ │  • Score at end   │  │
│ │  • No timer       │ │  • Flag & review  │  │
│ │                   │ │                   │  │
│ │  [Start Practice] │ │  [Configure ▼]   │  │
│ │                   │ │  [Start Test]     │  │
│ └───────────────────┘ └───────────────────┘  │
├──────────────────────────────────────────────┤
│ TEST CONFIGURATION (collapsible)              │
│ Questions: [10] [20] [30] [All]              │
│ Time: [15 min] [30 min] [45 min] [No limit]  │
├──────────────────────────────────────────────┤
│ PAST PERFORMANCE (if attempted)               │
│ Practice: 18/30 solved, 72% acc              │
│ Tests: 3 taken, Best: 80%, Avg: 68%         │
└──────────────────────────────────────────────┘
```

**Key Components Needed:**
- `ModeCard` (icon, title, description, feature list, CTA)
- `TestConfig` (question count selector, time selector)
- `PastPerformance` (stats summary)

**UX Behavior Rules:**
- Test config expands when "Configure" is clicked
- Default test settings: 20 questions, 30 minutes
- If chapter has <20 questions, adjust max count
- Past performance only shows if user has attempts
- Practice button: "Continue" if in-progress, "Start" if new

**Mobile Layout Strategy:**
- Mode cards stack vertically
- Test config inline below test card

---

### PAGE 8: Practice Mode

- **Route:** `/books/[bookId]/chapters/[chapterId]/practice`
- **Primary User Goal:** Learn content with immediate feedback
- **Business Goal:** Maximize questions attempted, show AI explanation value

**Recommended Layout Wireframe:**
```
┌──────────────────────────────────────────────┐
│ STICKY HEADER                                 │
│ ← Back | Ch: Genetics | Q 14/30 | ⏱ 2:34    │
│ ████████████████░░░░░░░░ 46%                 │
├──────────────────────────────────────────────┤
│ QUESTION AREA                                 │
│                                               │
│ [MEDIUM] [MDCAT 2023] [MDCAT 2024]          │
│                                               │
│ Q14. What is the role of mRNA in             │
│ protein synthesis?                            │
│                                               │
│ ┌─────────────────────────────────────────┐  │
│ │ (A) Carries genetic code from DNA       │  │
│ │     to ribosome                         │  │
│ ├─────────────────────────────────────────┤  │
│ │ (B) Builds amino acid chains            │  │
│ ├─────────────────────────────────────────┤  │
│ │ (C) Stores genetic information          │  │
│ ├─────────────────────────────────────────┤  │
│ │ (D) Replicates DNA during cell          │  │
│ │     division                            │  │
│ └─────────────────────────────────────────┘  │
│                                               │
│ Tags: #mRNA #protein-synthesis #genetics     │
├──────────────────────────────────────────────┤
│ EXPLANATION PANEL (shown after answering)      │
│ ┌─────────────────────────────────────────┐  │
│ │ ✅ Correct! Option A is right.         │  │
│ │                                         │  │
│ │ 📝 Explanation:                        │  │
│ │ mRNA (messenger RNA) carries the        │  │
│ │ genetic code from DNA in the nucleus... │  │
│ │                                         │  │
│ │ 🤖 [Explain with AI ▼]                │  │
│ │ (Premium: detailed AI explanation)      │  │
│ └─────────────────────────────────────────┘  │
├──────────────────────────────────────────────┤
│ BOTTOM BAR                                    │
│ [← Prev]   [Skip ⏭]   [Next →]             │
│                                               │
│ Keyboard: A B C D for options | ← → nav      │
└──────────────────────────────────────────────┘
```

**Key Components Needed:**
- `PracticeHeader` (back, chapter, progress, timer)
- `QuestionDisplay` (difficulty badge, exam history, question text with MathText)
- `MCQOption` (existing, enhanced with animations)
- `TagList` (horizontal tag pills)
- `ExplanationPanel` (correct/wrong indicator, explanation text, AI toggle)
- `PracticeNavBar` (prev, skip, next buttons)
- `KeyboardShortcutHint` (small hint text)
- `CompletionScreen` (stats summary, retake CTA)

**UX Behavior Rules:**
- Options lock after selection + submit (existing)
- Correct answer highlighted green, wrong answer red (existing)
- Explanation panel slides up after answering
- AI explanation gated for premium users (show blur + unlock CTA for free)
- Keyboard shortcuts (A/B/C/D for options, arrows for nav) — show hint first time
- Timer counts up (stopwatch mode, existing)
- Progress bar updates on each question
- URL should persist question index: `?q=14`
- Swipe left/right for navigation on mobile

**Empty/Loading/Error States:**
- Loading: Skeleton question with 4 skeleton options
- Error submitting: Inline "Could not save. Retry?" with retry button
- No questions: "No questions in this chapter yet"
- Completion: Stats summary with confetti animation

**Mobile Layout Strategy:**
- Full screen experience (hide sidebar and bottom nav)
- Sticky header with progress
- Options full width
- Navigation at bottom (above fold)
- Swipe gestures for prev/next

**Conversion Opportunities:**
- AI explanation locked for free users → "Unlock AI explanations with Pro"
- After completion: "You scored 78%. Take a timed test to challenge yourself!"
- Streak progress: "2 more questions to maintain your streak"

**Notes for UI Generator:**
- Option hover: subtle background shift
- Correct animation: green border + checkmark slides in
- Wrong animation: red border + shake + X icon
- Explanation panel: slide-up with spring animation
- AI explanation: typing animation effect

---

### PAGE 9: Test Mode

- **Route:** `/books/[bookId]/chapters/[chapterId]/test`
- **Primary User Goal:** Simulate exam conditions and evaluate readiness
- **Business Goal:** Drive repeat testing, show analytics value

**Recommended Layout Wireframe:**
```
┌──────────────────────────────────────────────┐
│ STICKY TEST HEADER                            │
│ Genetics — Test Mode                          │
│ ⏱ 24:36 remaining    Q 8/20    [Submit ▸]   │
├──────────────────────────────────────────────┤
│ ┌───────────────────────────┬──────────────┐ │
│ │ QUESTION AREA             │ Q PALETTE    │ │
│ │                           │ ┌──┬──┬──┬──┐│ │
│ │ Q8. Which enzyme...       │ │1 │2 │3●│4 ││ │
│ │                           │ ├──┼──┼──┼──┤│ │
│ │ (A) Helicase              │ │5 │6 │7 │8★││ │
│ │ (B) Ligase   ← selected  │ ├──┼──┼──┼──┤│ │
│ │ (C) Polymerase            │ │9 │10│11│12││ │
│ │ (D) Gyrase                │ ├──┼──┼──┼──┤│ │
│ │                           │ │13│14│15│16││ │
│ │                           │ ├──┼──┼──┼──┤│ │
│ │ [🚩 Flag for Review]     │ │17│18│19│20││ │
│ │                           │ └──┴──┴──┴──┘│ │
│ │                           │              │ │
│ │                           │ Legend:       │ │
│ │                           │ ● Answered   │ │
│ │                           │ ★ Current    │ │
│ │                           │ 🚩 Flagged   │ │
│ │                           │ ○ Unanswered │ │
│ └───────────────────────────┴──────────────┘ │
├──────────────────────────────────────────────┤
│ [← Previous]              [Next →]           │
└──────────────────────────────────────────────┘
```

**Key Components Needed:**
- `TestHeader` (title, timer, question counter, submit button)
- `QuestionDisplay` (shared with practice)
- `MCQOption` (existing, test state — no correct/wrong reveal)
- `QuestionPalette` (existing, enhanced with legend)
- `FlagButton` (toggle flag for review)
- `SubmitConfirmModal` (summary of unanswered/flagged, confirm/cancel)
- `TestNavBar` (prev/next)

**UX Behavior Rules:**
- Timer countdown with warning at 5min (yellow) and 1min (red + pulse) (exists)
- Auto-submit on timer completion (exists)
- Questions persist to server on answer change (exists)
- Flag icon toggles yellow state (exists)
- Submit modal shows: X answered, Y unanswered, Z flagged
- Palette updates in real-time as questions are answered
- Cannot go back to review answers after submit
- No correct/wrong feedback during test

**Empty/Loading/Error States:**
- Loading: "Preparing your test..." with progress bar
- Save error: "Answer not saved. Retrying..." toast (existing retry logic)
- Submit error: "Could not submit. Please try again." with retry

**Mobile Layout Strategy:**
- Question palette moves to bottom sheet (swipe up to show)
- Timer and submit in compact sticky header
- Flag button inline below options
- Full screen, hide all navigation

**Notes for UI Generator:**
- Timer: monospace font, warning colors at thresholds
- Palette: 5-column grid, 40x40px buttons
- Selected option: accent border with filled dot
- Flagged: yellow-orange dashed border

---

### PAGE 10: Test Results

- **Route:** `/test/results/[sessionId]`
- **Primary User Goal:** Understand test performance, review mistakes
- **Business Goal:** Drive retesting, show analytics depth

**Recommended Layout Wireframe:**
```
┌──────────────────────────────────────────────┐
│ RESULT HEADER                                 │
│ ┌──────────────────────────────────────────┐ │
│ │            TEST COMPLETE                 │ │
│ │                                          │ │
│ │         ┌────────────┐                   │ │
│ │         │            │                   │ │
│ │         │    78%     │ (circular gauge)   │ │
│ │         │            │                   │ │
│ │         └────────────┘                   │ │
│ │                                          │ │
│ │  Genetics — Chapter Test                 │ │
│ │  Completed in 18:42                      │ │
│ └──────────────────────────────────────────┘ │
├──────────────────────────────────────────────┤
│ STATS ROW                                     │
│ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ │
│ │ 16     │ │ 4      │ │ 0      │ │ 18:42  │ │
│ │Correct │ │Wrong   │ │Skipped │ │ Time   │ │
│ │ 🟢     │ │ 🔴     │ │ ⚪     │ │ ⏱      │ │
│ └────────┘ └────────┘ └────────┘ └────────┘ │
├──────────────────────────────────────────────┤
│ PERFORMANCE INSIGHTS                          │
│ ┌──────────────────────────────────────────┐ │
│ │ ⚡ You scored above 70% of students     │ │
│ │ 📈 +5% improvement from last test       │ │
│ │ ⏱ Avg time per Q: 56s (target: 90s)    │ │
│ └──────────────────────────────────────────┘ │
├──────────────────────────────────────────────┤
│ QUESTION REVIEW                               │
│ Filter: [All] [Wrong Only] [Flagged]         │
│                                               │
│ ┌──────────────────────────────────────────┐ │
│ │ Q1 ✅ What is the function of...        │ │
│ │ Your answer: A | Correct: A | Time: 45s │ │
│ │                              [Expand ▼]  │ │
│ ├──────────────────────────────────────────┤ │
│ │ Q2 ❌ Which organelle...                │ │
│ │ Your answer: C | Correct: B | Time: 72s │ │
│ │                              [Expand ▼]  │ │
│ │ ┌────────────────────────────────────┐   │ │
│ │ │ Full question text...              │   │ │
│ │ │ (A) Option...                      │   │ │
│ │ │ (B) Option... ← CORRECT           │   │ │
│ │ │ (C) Option... ← YOUR ANSWER       │   │ │
│ │ │ (D) Option...                      │   │ │
│ │ │                                    │   │ │
│ │ │ Explanation: ...                   │   │ │
│ │ └────────────────────────────────────┘   │ │
│ └──────────────────────────────────────────┘ │
├──────────────────────────────────────────────┤
│ ACTIONS                                       │
│ [🔄 Retake Test] [📊 Full Analytics] [← Back]│
└──────────────────────────────────────────────┘
```

**Key Components Needed:**
- `ScoreGauge` (circular progress with percentage, color-coded)
- `StatsRow` (4 stat items in grid)
- `InsightCard` (icon + text insight items)
- `QuestionReviewFilter` (filter tabs)
- `QuestionReviewItem` (expandable, shows question + options + explanation)
- `ActionBar` (retake, analytics, back buttons)

**UX Behavior Rules:**
- Score color: <50% red, 50-70% yellow, 70-90% green, 90%+ gold
- Circular gauge animates on mount
- Questions default to showing wrong/flagged first
- Expand shows full question with correct/user answer highlighted
- Time per question shown if data available
- Insights generated from comparison with past tests

**Mobile Layout Strategy:**
- Score gauge full width, centered
- Stats in 2x2 grid
- Question review full width, expandable
- Actions as sticky bottom bar

---

### PAGE 11: Analytics

- **Route:** `/analytics`
- **Primary User Goal:** Understand strengths, weaknesses, and progress trends
- **Business Goal:** Demonstrate analytics value, upsell premium analytics

**Recommended Layout Wireframe:**
```
┌──────────────────────────────────────────────┐
│ PAGE HEADER: Your Analytics                   │
│ Period: [This Week] [This Month] [All Time]  │
├──────────────────────────────────────────────┤
│ OVERVIEW STATS (4 cards)                      │
│ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────┐│
│ │ 342     │ │ 78%     │ │ 56s     │ │ 4   ││
│ │ Solved  │ │Accuracy │ │Avg Time │ │Subj ││
│ │ +23 wk  │ │ +3% wk  │ │ -5s wk  │ │     ││
│ └─────────┘ └─────────┘ └─────────┘ └─────┘│
├──────────────────────────────────────────────┤
│ ACCURACY TREND (line chart)                   │
│ ┌──────────────────────────────────────────┐ │
│ │   90%│          ╱─╲                      │ │
│ │   80%│     ╱──╱    ╲──╱──               │ │
│ │   70%│ ──╱                               │ │
│ │   60%│                                   │ │
│ │      └──┴──┴──┴──┴──┴──┴──              │ │
│ │       Mon Tue Wed Thu Fri Sat Sun        │ │
│ └──────────────────────────────────────────┘ │
├──────────────────────────────────────────────┤
│ SUBJECT BREAKDOWN                             │
│ ┌──────────────────────────────────────────┐ │
│ │ Biology    ████████████████░░░░ 82%  150Q│ │
│ │ Chemistry  ██████████████░░░░░░ 68%   98Q│ │
│ │ Physics    ████████░░░░░░░░░░░ 45%   52Q│ │
│ │ English    ██████████████████░░ 91%   42Q│ │
│ └──────────────────────────────────────────┘ │
├──────────────────────────────────────────────┤
│ DIFFICULTY BREAKDOWN (3 gauges)               │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐      │
│ │  Easy    │ │ Medium   │ │  Hard    │      │
│ │  92%     │ │  74%     │ │  51%     │      │
│ │  (120Q)  │ │  (150Q)  │ │  (72Q)   │      │
│ └──────────┘ └──────────┘ └──────────┘      │
├──────────────────────────────────────────────┤
│ WEAK CHAPTERS (table)                         │
│ ┌──────────────────────────────────────────┐ │
│ │ Chapter           | Accuracy | Questions │ │
│ │ Organic Chemistry |   42%   |    18     │ │
│ │ Thermodynamics    |   48%   |    12     │ │
│ │ Evolution         |   55%   |    22     │ │
│ │                                          │ │
│ │ [Practice Weak Chapters →]               │ │
│ └──────────────────────────────────────────┘ │
├──────────────────────────────────────────────┤
│ DAILY ACTIVITY HEATMAP (GitHub-style)         │
│ ┌──────────────────────────────────────────┐ │
│ │  Mon ░░██░░██████░░████░░██████░░██     │ │
│ │  Tue ░░████░░████░░██████░░████░░██     │ │
│ │  Wed ██████░░████░░░░████░░██████░░     │ │
│ │  ...                                     │ │
│ └──────────────────────────────────────────┘ │
│ 🔒 Premium: Unlock detailed time analytics   │
└──────────────────────────────────────────────┘
```

**Key Components Needed:**
- `PeriodFilter` (tab selector for time range)
- `TrendStatCard` (value, label, trend delta)
- `AccuracyLineChart` (SVG/Canvas line chart)
- `SubjectProgressList` (colored bars with labels)
- `DifficultyGauge` (circular or bar gauges)
- `WeakChapterTable` (sortable table)
- `ActivityHeatmap` (GitHub-style contribution heatmap)
- `PremiumGate` (blur overlay with upgrade CTA)

**UX Behavior Rules:**
- Period filter changes all data on page
- Charts animate on mount
- Weak chapters link to practice mode for that chapter
- Heatmap shows daily question count (darker = more)
- Premium features blurred with upgrade prompt

**Notes for UI Generator:**
- Charts use clean, minimal style with no gridlines
- Subject bars use SUBJECT_COLORS
- Heatmap cells: 12x12px with 2px gap, 4px radius
- Gauges use circular progress with centered percentage

---

### PAGE 12: Saved Questions

- **Route:** `/saved`
- **Primary User Goal:** Review flagged/bookmarked questions
- **Business Goal:** Drive re-engagement with difficult content

**Recommended Layout Wireframe:**
```
┌──────────────────────────────────────────────┐
│ PAGE HEADER: Saved Questions                  │
│ Filter: [All] [Wrong] [Flagged] [Bookmarked]│
├──────────────────────────────────────────────┤
│ SAVED QUESTION LIST                           │
│ ┌──────────────────────────────────────────┐ │
│ │ 📌 Q: What is the function of...        │ │
│ │ Chapter: Genetics | Difficulty: HARD     │ │
│ │ Last attempted: 2 days ago | ❌ Wrong    │ │
│ │ [Practice Again →]  [Remove Bookmark]    │ │
│ ├──────────────────────────────────────────┤ │
│ │ 📌 Q: Which enzyme catalyzes...         │ │
│ │ Chapter: Enzymes | Difficulty: MEDIUM    │ │
│ │ Last attempted: 1 week ago | ✅ Correct  │ │
│ │ [Practice Again →]  [Remove Bookmark]    │ │
│ └──────────────────────────────────────────┘ │
├──────────────────────────────────────────────┤
│ EMPTY STATE (if no saved)                     │
│ 📌 No saved questions yet                    │
│ Bookmark questions during practice to         │
│ review them later.                            │
│ [Start Practicing →]                         │
└──────────────────────────────────────────────┘
```

**Key Components Needed:**
- `SavedQuestionFilter` (filter tabs)
- `SavedQuestionItem` (question preview, chapter, difficulty, status, actions)
- `EmptyState` (existing, with bookmark icon)

**UX Behavior Rules:**
- Questions bookmarked from practice/test mode appear here
- Filters: All, Wrong answers, Flagged in tests, Manually bookmarked
- "Practice Again" opens that question in practice mode
- Bulk actions: "Clear All", "Practice All Wrong"

**Notes for UI Generator:**
- List items with left color bar indicating correct (green) or wrong (red)
- Compact card design with question preview (first 100 chars)

---

### PAGE 13: Mock Tests

- **Route:** `/mock-tests`
- **Primary User Goal:** Take full exam simulations
- **Business Goal:** Demonstrate exam readiness, drive premium access

**Recommended Layout Wireframe:**
```
┌──────────────────────────────────────────────┐
│ PAGE HEADER: Mock Tests                       │
│ Simulate real exam conditions                 │
├──────────────────────────────────────────────┤
│ AVAILABLE MOCK TESTS                          │
│ ┌──────────────────────────────────────────┐ │
│ │  📝 MDCAT Full Mock Test                 │ │
│ │  200 Questions | 3.5 Hours | All Subjects│ │
│ │  Biology(80) Chemistry(60) Physics(40)   │ │
│ │  English(20)                             │ │
│ │  🔒 Premium                [Unlock →]    │ │
│ ├──────────────────────────────────────────┤ │
│ │  📝 MDCAT Half Mock                      │ │
│ │  100 Questions | 1.75 Hours              │ │
│ │  🔒 Premium                [Unlock →]    │ │
│ ├──────────────────────────────────────────┤ │
│ │  📝 Quick Chapter Test (FREE)            │ │
│ │  20 Questions | 30 Minutes               │ │
│ │  Select chapter...          [Start →]    │ │
│ └──────────────────────────────────────────┘ │
├──────────────────────────────────────────────┤
│ YOUR TEST HISTORY                             │
│ ┌──────────────────────────────────────────┐ │
│ │ Date       | Test           | Score | ⏱  │ │
│ │ Feb 25     | Genetics       | 78%   | 22m│ │
│ │ Feb 24     | Cell Biology   | 85%   | 18m│ │
│ │ Feb 22     | Organic Chem   | 62%   | 28m│ │
│ │                                          │ │
│ │ [View All Results →]                     │ │
│ └──────────────────────────────────────────┘ │
├──────────────────────────────────────────────┤
│ SCORE TREND (mini chart)                      │
│ ┌──────────────────────────────────────────┐ │
│ │ Your average score is improving! 📈      │ │
│ │ Last 5 tests: 62% → 68% → 72% → 78%→85%│ │
│ └──────────────────────────────────────────┘ │
└──────────────────────────────────────────────┘
```

**Key Components Needed:**
- `MockTestCard` (title, question count, time, subjects, lock state)
- `ChapterSelector` (dropdown for quick test)
- `TestHistoryTable` (date, test name, score badge, time, link to results)
- `ScoreTrendMini` (compact trend chart)

---

### PAGES 14-18: Admin Pages

The admin pages are lower priority but should follow the same design system. Key improvements:

**Admin Dashboard (`/admin`):**
- Add real-time activity feed
- Add charts for user growth, daily active users
- Quick action cards for common tasks

**Admin Users (`/admin/users`):**
- Add bulk actions (select multiple, grant/revoke)
- Add user detail modal (click name → see full profile)
- Add export to CSV
- Add pagination (currently loads all)

**Admin Books (`/admin/books`):**
- Visual book-user matrix
- Bulk grant by exam (grant all MDCAT books to user)
- Activity log for grants/revokes

**Admin Content (`/admin/content`):**
- Add content editing capabilities
- Add question preview
- Add bulk import UI
- Question quality metrics

**Admin Stats (`/admin/stats`):**
- Real charts (not just progress bars)
- Date range filtering
- Export capabilities
- Funnel analysis (registered → active → paying)

---

### MISSING PAGES

#### M1: Pricing Page (`/pricing`)
```
┌──────────────────────────────────────────────┐
│ PRICING HEADER                                │
│ "Choose your plan"                            │
│ [Monthly] [Yearly (Save 40%)]                │
├──────────────────────────────────────────────┤
│ PRICING CARDS                                 │
│ ┌──────────┐ ┌──────────────┐ ┌──────────┐  │
│ │ Free     │ │ Pro ⭐       │ │ Premium  │  │
│ │          │ │ MOST POPULAR │ │          │  │
│ │ Rs. 0    │ │ Rs. 499/mo   │ │ Rs.799/mo│  │
│ │          │ │              │ │          │  │
│ │ ✓ 1 demo │ │ ✓ All books  │ │ ✓ All Pro│  │
│ │   chapter│ │ ✓ All tests  │ │ ✓ AI     │  │
│ │ ✓ 5 Q/day│ │ ✓ Analytics  │ │   explain│  │
│ │          │ │ ✓ No limits  │ │ ✓ Mock   │  │
│ │          │ │              │ │   tests  │  │
│ │ [Try]    │ │ [Subscribe]  │ │ [Get]    │  │
│ └──────────┘ └──────────────┘ └──────────┘  │
├──────────────────────────────────────────────┤
│ COMPARISON TABLE                              │
│ Feature          | Free | Pro | Premium      │
│ MCQ Access       |  5/d | All | All          │
│ Mock Tests       |  No  | Ch. | Full         │
│ AI Explanations  |  No  | No  | Yes          │
│ Analytics        | Basic| Full| Advanced     │
│ ...                                          │
├──────────────────────────────────────────────┤
│ FAQ                                           │
│ GUARANTEE: "7-day money-back guarantee"       │
└──────────────────────────────────────────────┘
```

#### M2: Onboarding Flow (`/onboarding`)
```
Step 1: "Which exam are you preparing for?"
        [MDCAT] [ECAT] [NUST] [NUMS]

Step 2: "When is your exam?"
        [Date picker or month selector]

Step 3: "How many hours/day can you study?"
        [1-2] [2-4] [4-6] [6+]

Step 4: "Set your daily goal"
        [10 Qs] [25 Qs] [50 Qs] [Custom]

→ Redirect to personalized dashboard
```

#### M3: Profile & Settings (`/profile`)
```
- Name, email, avatar
- Change password
- Exam preference
- Daily goal setting
- Notification preferences
- Theme preference
- Subscription status + manage
- Data export
- Delete account
```

---

## 5. DESIGN SYSTEM SPEC

### 5.1 Brand Direction
- **Tone:** Serious but encouraging, exam-focused, student-centered
- **Feel:** Clean, modern, trustworthy, premium but accessible
- **Inspiration:** Quizlet meets Khan Academy meets a medical prep platform
- **Cultural context:** Pakistani students, Urdu sensibilities, mobile-first usage

### 5.2 Color System

```
PRIMARY PALETTE
─────────────────────────────────────────
Token                 Light           Dark
─────────────────────────────────────────
--color-accent        #C45D3E         #D4724F
--color-accent-hover  #A84E34         #E08563
--color-accent-subtle #C45D3E10       #D4724F15

SEMANTIC COLORS
─────────────────────────────────────────
--color-success       #2D8659         #3DA06E
--color-error         #C0392B         #D4453A
--color-warning       #B8860B         #CFA120
--color-info          #2563EB         #3B82F6

SURFACE LAYERS
─────────────────────────────────────────
--surface-primary     #FAFAF8         #121212
--surface-secondary   #FFFFFF         #1A1A1A
--surface-tertiary    #F3F3F0         #242424
--surface-hover       #EEEDEA         #2A2A2A
--surface-elevated    #FFFFFF         #1E1E1E

BORDER COLORS
─────────────────────────────────────────
--border-default      #E2E1DD         #2E2E2E
--border-strong       #D1D0CB         #3E3E3E
--border-accent       #C45D3E40       #D4724F40

TEXT COLORS
─────────────────────────────────────────
--text-primary        #1A1A1A         #E8E8E8
--text-secondary      #5C5C5C         #A0A0A0
--text-tertiary       #8A8A8A         #6A6A6A
--text-inverse        #FFFFFF         #121212

SUBJECT COLORS (constant across themes)
─────────────────────────────────────────
--subject-biology     #2D8659
--subject-chemistry   #C0392B
--subject-physics     #B8860B
--subject-english     #2563EB

OPTION STATE COLORS
─────────────────────────────────────────
--option-default      #FFFFFF         #1E1E1E
--option-selected     #C45D3E10       #D4724F15
--option-correct      #2D865918       #3DA06E20
--option-wrong        #C0392B14       #D4453A18
```

### 5.3 Typography System

```
FONT STACK
─────────────────────────────────────────
Primary:    Inter (sans-serif)
Monospace:  JetBrains Mono (code, timer, scores)
Math:       KaTeX default

TYPE SCALE
─────────────────────────────────────────
Token          Size    Weight  Line-Height  Use
─────────────────────────────────────────
display        2.25rem  700    1.2          Hero headlines
h1             1.75rem  700    1.3          Page titles
h2             1.375rem 600    1.35         Section headings
h3             1.125rem 600    1.4          Card titles
body-lg        1rem     400    1.6          Feature descriptions
body           0.875rem 400    1.6          Default body text
body-sm        0.8125rem 400   1.5          Secondary text
caption        0.75rem  500    1.4          Labels, badges
overline       0.6875rem 600   1.3          Category labels

WEIGHT USAGE
─────────────────────────────────────────
400 (Regular):  Body text, descriptions
500 (Medium):   Captions, emphasis
600 (SemiBold): Headings, card titles, buttons
700 (Bold):     Page titles, hero text, stats
```

### 5.4 Spacing + Grid System

```
SPACING SCALE (base: 4px)
─────────────────────────────────────────
--space-1:    4px     (micro gaps)
--space-2:    8px     (tight gaps)
--space-3:    12px    (compact padding)
--space-4:    16px    (default padding)
--space-5:    20px    (card padding)
--space-6:    24px    (section gaps)
--space-8:    32px    (section padding)
--space-10:   40px    (page sections)
--space-12:   48px    (hero spacing)
--space-16:   64px    (major sections)

GRID SYSTEM
─────────────────────────────────────────
Max width:       1200px (existing)
Sidebar width:   240px (existing, w-60)
Gutter:          16px (mobile), 24px (desktop)
Columns:         12-column on desktop
                 4-column on mobile

BREAKPOINTS (Tailwind defaults)
─────────────────────────────────────────
sm:   640px     (large phones)
md:   768px     (tablets)
lg:   1024px    (laptops — sidebar shows)
xl:   1280px    (desktops)
2xl:  1536px    (large desktops)
```

### 5.5 Radius, Border, Elevation

```
BORDER RADIUS
─────────────────────────────────────────
--radius-sm:   6px     (badges, small chips)
--radius-md:   10px    (buttons, inputs)
--radius-lg:   14px    (cards, modals)
--radius-xl:   20px    (hero cards, pricing)
--radius-full: 9999px  (avatars, pills)

BORDER
─────────────────────────────────────────
Default:   1px solid var(--border-default)
Strong:    1px solid var(--border-strong)
Accent:    2px solid var(--color-accent)
Dashed:    1px dashed var(--color-warning)  (flagged state)

ELEVATION (Light Mode)
─────────────────────────────────────────
--shadow-xs:   0 1px 2px rgba(0,0,0,0.04)
--shadow-sm:   0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)
--shadow-md:   0 4px 6px rgba(0,0,0,0.05), 0 2px 4px rgba(0,0,0,0.04)
--shadow-lg:   0 10px 15px rgba(0,0,0,0.06), 0 4px 6px rgba(0,0,0,0.04)
--shadow-xl:   0 20px 25px rgba(0,0,0,0.08)

ELEVATION (Dark Mode)
─────────────────────────────────────────
All shadows: none (use border instead)
Elevated surfaces use lighter background
```

### 5.6 Component States

```
INTERACTIVE STATES
─────────────────────────────────────────
Default:    Base styling
Hover:      Background shifts 1 level darker/lighter
Active:     Scale 0.98 + accent border
Focus:      2px accent ring, 2px offset
Disabled:   Opacity 0.5, cursor not-allowed
Loading:    Shimmer animation or spinner

BUTTON STATES
─────────────────────────────────────────
Primary Default:  bg-accent, text-inverse
Primary Hover:    bg-accent-hover
Primary Active:   scale-[0.98]
Primary Disabled: bg-accent/50
Primary Loading:  spinner + "Loading..."

MCQ OPTION STATES
─────────────────────────────────────────
Default:    bg-option-default, border-default
Hover:      border-strong, bg-surface-hover
Selected:   bg-option-selected, border-accent
Correct:    bg-option-correct, border-success, ✓ icon
Wrong:      bg-option-wrong, border-error, ✗ icon
Disabled:   opacity 0.6, no pointer events

FORM INPUT STATES
─────────────────────────────────────────
Default:    bg-surface-tertiary, border-default
Focus:      border-accent, ring-2 ring-accent/30
Error:      border-error, ring-2 ring-error/30
Disabled:   bg-surface-tertiary/50, text-tertiary
```

### 5.7 Motion Guidelines

```
ANIMATION PRINCIPLES
─────────────────────────────────────────
- Subtle and purposeful; never decorative-only
- Duration: 150ms for micro, 300ms for macro, 500ms for page
- Easing: ease-out for entrances, ease-in for exits
- Reduce motion: respect prefers-reduced-motion

SPECIFIC ANIMATIONS
─────────────────────────────────────────
Page enter:         fade-in + slide-up (200ms)
Card enter:         fade-in + scale(0.97→1) (150ms)
Modal enter:        backdrop fade + slide-up (300ms)
Toast enter:        slide-up from bottom (200ms)
Option select:      border-color transition (150ms)
Correct answer:     green border + ✓ scale-in (200ms)
Wrong answer:       red border + shake (300ms) + ✗ scale-in
Progress bar fill:  width transition (400ms ease-out)
Score gauge:        stroke-dashoffset animation (800ms)
Skeleton shimmer:   horizontal gradient sweep (1.5s infinite)
Number counting:    0 → target over 600ms
Streak flame:       subtle pulse (2s infinite, reduced)
Timer warning:      pulse animation at <60s
```

### 5.8 Iconography Style

```
ICON SYSTEM
─────────────────────────────────────────
Library:    Lucide React (existing)
Style:      Outlined, 1.5px stroke, rounded caps
Sizes:      16px (inline), 20px (default), 24px (prominent), 48px (empty state)
Color:      Inherits text color by default
            Semantic colors for status icons (success, error, warning)

KEY ICONS (already using Lucide)
─────────────────────────────────────────
Navigation:  BookOpen, Target, ClipboardList, BarChart3, Bookmark, User
Actions:     ArrowRight, ArrowLeft, Plus, Minus, Search, X
Status:      CheckCircle2, XCircle, AlertTriangle, Info, Loader2
Features:    Timer, Flag, Lightbulb, Zap, Lock, Eye, EyeOff
Subject:     custom colored circles or subject-specific icons
```

### 5.9 Data Visualization Style

```
CHART GUIDELINES
─────────────────────────────────────────
Line charts:    2px stroke, rounded joins, accent color
                Subtle fill gradient below line (10% opacity)
                No gridlines; only light horizontal guides
                Dots at data points (4px, filled)

Bar charts:     Rounded top corners (4px)
                Subject colors for categorical data
                Horizontal orientation for comparisons

Progress bars:  Height 8px default, 4px thin, 12px thick
                Rounded full
                Smooth width transition

Circular gauge: SVG stroke-based, 8px stroke width
                Background stroke in surface-tertiary
                Animated stroke-dashoffset on mount
                Centered percentage text in h2

Heatmap:        12x12px cells, 2px gap
                5-level intensity scale (lightest to darkest accent)
                Rounded 2px corners per cell

Tooltips:       surface-elevated background
                Small arrow pointer
                caption-sized text
                Appears on hover after 200ms delay
```

### 5.10 Dark Mode and Light Mode Tokens

Already defined in Section 5.2 above. Implementation approach:
- CSS custom properties on `:root` (light) and `.dark` (dark)
- ThemeProvider toggles `.dark` class on `<html>` element (existing)
- All components reference tokens, never raw colors
- Dark mode: remove shadows, use borders for elevation
- Dark mode: slightly brighter accent for contrast
- System preference detection via `prefers-color-scheme` (existing)

---

## 6. STITCH/FIGMA/v0 READY PROMPTS

### 6A. MASTER PROMPT — Full Product UI Generation

```
Design a complete UI for "EntryCracker" — a premium MCQ exam preparation platform
for Pakistani entry tests (MDCAT, ECAT, NUST, NUMS).

PRODUCT CONTEXT:
- Target users: 16-22 year old Pakistani students preparing for medical/engineering
  entry tests
- Core features: Chapter-wise MCQ practice with instant feedback, timed test
  simulations, performance analytics, AI-powered explanations
- Business model: Freemium — free demo chapter + paid subscription (Rs. 499-799/mo)
- Platform: Web-first, mobile-responsive, dark/light mode

DESIGN LANGUAGE:
- Style: Clean, modern, minimal — inspired by Quizlet, Khan Academy, and Notion
- Tone: Serious but motivating; exam-focused with gamification elements (streaks,
  daily goals)
- Colors: Warm accent (#C45D3E), success green (#2D8659), error red (#C0392B),
  warning gold (#B8860B), info blue (#2563EB)
- Surfaces: Warm neutrals (#FAFAF8 primary, #FFFFFF cards, #F3F3F0 inputs)
- Typography: Inter (sans-serif), JetBrains Mono (timers/scores)
- Border radius: 6px small, 10px medium, 14px large
- Spacing: 4px base unit
- Icons: Lucide (outlined, 1.5px stroke)

SCREENS TO DESIGN (18 total + 4 missing):
1. Landing page (marketing + pricing + FAQ)
2. Login (split layout with branding)
3. Register (split layout with benefits)
4. Dashboard (stats + streak + continue learning + daily challenge)
5. Library (subject-grouped books with progress and lock states)
6. Book detail (chapter list with progress)
7. Chapter detail (mode selection + test config)
8. Practice mode (question + options + explanation panel)
9. Test mode (timer + question palette + question)
10. Test results (score gauge + review + insights)
11. Analytics (charts + trends + weak areas + heatmap)
12. Saved questions (filtered list)
13. Mock tests (test types + history + trends)
14. Pricing page (3-tier comparison)
15. Onboarding flow (4-step wizard)
16. Profile/settings page
17. Admin dashboard
18. Admin user management

LAYOUT:
- Desktop: 240px fixed left sidebar + main content (max 1200px)
- Mobile: Bottom tab navigation (5 tabs) + hidden sidebar
- Practice/Test modes: Full-screen immersive (no sidebar/nav)

COMPONENT LIBRARY NEEDED:
Button (primary/secondary/ghost/danger), Input, Card, Badge, ProgressBar,
Timer, Toast, MCQOption (5 states), QuestionPalette, MathText, EmptyState,
ScoreGauge, StatCard, StreakBar, ActivityHeatmap, LineChart, PricingCard,
TestimonialCard, SearchBar, FilterTabs, Breadcrumb, Modal, Tooltip

RESPONSIVE: Design for 1440px, 1024px, 768px, 375px widths.
THEMES: Light mode (primary) and dark mode variants for all screens.
```

---

### 6B. INDIVIDUAL PAGE PROMPTS

#### Landing Page Prompt
```
Design a landing page for "EntryCracker" — a Pakistani entry test MCQ prep platform.

Layout (top to bottom):
1. Transparent sticky navbar: Logo left, [Features, Pricing, Login] center, [Get Started] accent button right
2. Hero section: Split layout — left: headline "Crack MDCAT, ECAT & NUST Entry Tests", subtext "8,000+ MCQs from 10 years of past papers with AI explanations", two CTAs [Start Free Practice] [Watch Demo]. Right: device mockup showing practice question interface
3. Social proof bar: "Trusted by 2,500+ students" with university logos (UHS, UET, NUST, NUMS)
4. Exam cards: 4 horizontal cards for MDCAT/ECAT/NUST/NUMS showing MCQ count per exam
5. How it works: 3 numbered steps with icons — Choose Exam → Practice & Test → Track Progress
6. Features grid: 2x3 cards — Past Papers, AI Explanations, Timed Tests, Chapter Practice, Analytics, Mobile-First
7. Interactive demo: Embedded sample MCQ question with "Try it free" CTA
8. Pricing: 3-tier cards (Free/Pro Rs.499/Premium Rs.799) with feature comparison
9. Testimonials: 3 student quotes with photos and exam results
10. FAQ: 6-item accordion
11. Footer CTA: "Start preparing today" with signup button
12. Footer: Logo, nav links, social links, legal

Colors: Warm accent #C45D3E, backgrounds #FAFAF8, cards #FFFFFF
Typography: Inter, hero at 2.25rem/700, body at 0.875rem/400
Mobile: Single column, hero text only (no mockup), horizontal scroll for exam cards
```

#### Dashboard Prompt
```
Design a student dashboard for "EntryCracker" MCQ prep platform.

Layout: Sidebar navigation on left (240px, hidden on mobile), main content area.

Sections (top to bottom):
1. Greeting bar: "Good evening, Yaseen" + streak flame "🔥 5-day streak" + daily goal progress bar "20/50 questions today"
2. Continue Learning card: Shows last practiced — "Biology > Genetics > Q14/30" with progress bar and [Continue →] button. Only shows if in-progress content exists.
3. Stats grid (2x2): Total Solved (342, +12 today), Accuracy (78%, ↑3% this week), Streak (5 days, best: 12), Chapters (8/24 with mini progress bar)
4. Daily Challenge card: "⚡ Today's Challenge: Biology Speed Run — 10 questions in 5 minutes" with [Start →]
5. Subject Progress: 4 horizontal cards with subject colors — Biology 67%, Chemistry 45%, Physics 23%, English 89% — each with colored progress bar
6. Recent Activity: 5 compact list items — question text truncated, ✓/✗ icon, "2 min ago" timestamp, [View All →] link
7. Quick Actions: 2x2 grid buttons — Continue Practice, Take a Test, View Analytics, Weak Areas

Colors: Stat cards use frosted glass (backdrop-blur-sm). Subject cards use subject-specific colors (#2D8659 bio, #C0392B chem, #B8860B physics, #2563EB english). Streak flame has subtle pulse animation.
Empty state: New user sees onboarding overlay instead.
Mobile: Stack all sections, subject cards horizontal scroll.
```

#### Practice Mode Prompt
```
Design an immersive practice mode screen for an MCQ learning platform.

Context: Student is practicing chapter questions with instant feedback.

Layout — Full screen (no sidebar, no bottom nav):
1. Sticky header: [← Back] | "Genetics" | "Q 14/30" | ⏱ 2:34 (stopwatch) | Below: thin progress bar showing 46%
2. Question area: Difficulty badge [MEDIUM] + exam history badges [MDCAT 2023] [MDCAT 2024]. Question text with LaTeX math support. Tags below: #mRNA #protein-synthesis
3. MCQ options: 4 full-width option buttons (A, B, C, D). Each has circular key indicator on left, option text spanning right. States: default (white bg), hover (gray bg), selected (accent bg/border), correct (green bg + ✓), wrong (red bg + ✗ + shake animation)
4. Explanation panel (slides up after answering): "✅ Correct!" or "❌ Wrong — Correct answer is A". Then explanation text. Then collapsible "🤖 Explain with AI" section (premium-gated with blur for free users).
5. Bottom navigation bar: [← Previous] [Skip ⏭] [Next →]. Keyboard shortcut hint: "Press A-D to select, ← → to navigate"
6. Completion screen: Summary stats (correct/wrong/skipped), accuracy percentage, retake and back buttons.

Option animation: On correct — green border fades in, checkmark scales in. On wrong — red border + 200ms shake, X icon appears, correct option auto-highlights green.
Mobile: Full width options, swipe left/right for navigation.
```

#### Test Mode Prompt
```
Design a timed test simulation screen for an MCQ exam platform.

Context: Student is taking a 20-question, 30-minute chapter test under exam conditions.

Layout — Full screen, split view:
LEFT (70%):
1. Question display: Question number, difficulty badge, question text with math support
2. 4 MCQ option buttons (no correct/wrong feedback during test, only selected state)
3. Flag button: "🚩 Flag for review" toggle
4. Navigation: [← Previous] [Next →]

RIGHT (30%, sidebar):
1. Timer: "24:36" countdown in monospace, large font. Yellow at ≤5min, red+pulse at ≤1min
2. Question palette: 5x4 grid of numbered buttons. States: unanswered (gray), answered (accent fill), flagged (yellow dashed border), current (accent ring)
3. Legend: ● Answered, ★ Current, 🚩 Flagged, ○ Unanswered
4. [Submit Test] button at bottom

Submit modal: "Submit Test? You have X unanswered and Y flagged questions. [Cancel] [Submit]"

Mobile: Palette hidden, accessible via floating button that opens bottom sheet. Timer in compact sticky header.
Keyboard: A-D for options, ← → for nav, F for flag.
```

#### Analytics Prompt
```
Design an analytics dashboard for a student on an MCQ prep platform.

Layout: Standard sidebar layout, scrollable main content.

Sections:
1. Header: "Your Analytics" + period filter tabs [This Week] [This Month] [All Time]
2. Overview stats (4 cards): Solved (342, +23 this week), Accuracy (78%, +3% trend), Avg Time/Q (56s, -5s), Subjects (4). Each card shows trend arrow colored green (improvement) or red.
3. Accuracy trend line chart: 7 data points for the week, clean line chart with accent color, subtle gradient fill below, dots at data points. Y-axis 0-100%, X-axis days.
4. Subject breakdown: 4 horizontal progress bars with subject colors. Each shows subject name, colored bar filling to percentage, percentage text, and question count. Biology #2D8659 82% (150Q), Chemistry #C0392B 68% (98Q), Physics #B8860B 45% (52Q), English #2563EB 91% (42Q).
5. Difficulty breakdown: 3 circular gauges — Easy 92%, Medium 74%, Hard 51% — each with question count below.
6. Weak chapters table: Chapters below 60% accuracy. Columns: Chapter name, Subject, Accuracy bar, Qs attempted. [Practice Weak Chapters →] CTA.
7. Activity heatmap (GitHub-style): 7 rows (days) × 12+ columns (weeks), 5 intensity levels using accent color. Shows daily question count.
8. Premium gate: "🔒 Unlock detailed time analytics, comparative ranking, and predictive scores with Premium"

Charts: Clean, minimal, no gridlines. Use accent color for main data, subject colors for categorical. Light horizontal guide lines only.
Mobile: Charts full width, stats 2x2 grid, heatmap horizontal scroll.
```

#### Pricing Page Prompt
```
Design a pricing page for "EntryCracker" MCQ prep platform targeting Pakistani students.

Layout:
1. Header: "Choose Your Plan" centered, billing toggle [Monthly] [Yearly — Save 40%]
2. Three pricing cards side by side:
   - FREE (Rs. 0): 1 demo chapter per subject, 5 questions/day limit, basic stats. [Start Free]
   - PRO (Rs. 499/mo, highlighted): All books & chapters, unlimited practice & tests, full analytics, all subjects. Badge: "MOST POPULAR". Elevated card with accent border. [Subscribe Now]
   - PREMIUM (Rs. 799/mo): Everything in Pro + AI explanations, full mock tests, priority support, advanced analytics. [Get Premium]
3. Feature comparison table: rows for each feature, columns for each plan, ✓/✗ indicators
4. FAQ section: 6 items about billing, cancellation, etc.
5. Trust bar: "7-day money-back guarantee" + "Secure payment via JazzCash/Easypaisa/Card"
6. Bottom CTA: "Still unsure? Try free for 7 days" + [Start Free Trial]

Style: Pro card slightly larger with shadow-xl and 2px accent border. Price uses h1 typography. Feature list uses body with checkmark icons. PKR currency formatting.
Mobile: Cards stack vertically, Pro card on top.
```

---

### 6C. COMPONENT-LEVEL PROMPTS

#### Question Card (MCQ Option)
```
Design an MCQ option button component with 5 visual states:

1. DEFAULT: White background, 1px border (#E2E1DD), circular key indicator (A/B/C/D) on left with light background, option text right. Height 48px min, 14px border radius.
2. HOVER: Background shifts to #EEEDEA, border darkens to #D1D0CB.
3. SELECTED: Background #C45D3E10 (accent with 6% opacity), border #C45D3E, key circle filled with accent color and white text.
4. CORRECT: Background #2D865918, border #2D8659, green ✓ icon appears on right, key circle filled green.
5. WRONG: Background #C0392B14, border #C0392B, red ✗ icon on right, key circle filled red. Additionally, correct option auto-highlights to green.

Animations: State transitions 150ms ease-out. Wrong state includes 200ms horizontal shake. Icon appears with scale-in effect.
Math: Text supports LaTeX rendering via KaTeX.
Dark mode: Background shifts to darker equivalents maintaining contrast.
```

#### Timer Bar Component
```
Design a countdown timer component for exam mode:

Normal state (>5 min): Clock icon + "24:36" in monospace font, text-primary color, body-lg size.
Warning state (≤5 min): Text turns #B8860B (warning yellow), subtle background highlight.
Critical state (≤1 min): Text turns #C0392B (error red), pulse animation (scale 1→1.05 at 1Hz).

Display format: MM:SS (always 2 digits each).
Layout: Inline-flex with gap-2 between icon and text.
Font: JetBrains Mono, font-weight 600.
```

#### Score Gauge Component
```
Design a circular score gauge for test results:

SVG-based circular progress indicator:
- Size: 160px diameter, 8px stroke width
- Background track: surface-tertiary color
- Progress arc: Color based on score:
  - <50%: error red (#C0392B)
  - 50-70%: warning yellow (#B8860B)
  - 70-90%: success green (#2D8659)
  - 90%+: gold (#D4A017)
- Center: Score percentage in h1 typography (e.g., "78%")
- Below center: "correct / total" in caption text

Animation: Stroke-dashoffset animates from 0% to target over 800ms with ease-out on mount.
```

#### AI Explanation Panel
```
Design an expandable AI explanation panel:

Collapsed: Button "🤖 Explain with AI" with chevron-down icon.
Expanded: Slides down revealing explanation text with:
- Header: "AI Explanation" with robot icon
- Body text with markdown support and math rendering
- Typing animation effect for text appearing (simulates AI generating)
- "Was this helpful? [👍] [👎]" feedback at bottom

Premium gate (for free users):
- Panel shows 2 lines of blurred text
- Overlay: "🔒 Unlock AI Explanations" with [Upgrade to Premium] button
- Frosted glass effect (backdrop-filter: blur 8px)
```

#### Subscription/Pricing Card
```
Design a pricing card component:

Structure:
- Header: Plan name (h3), price "Rs. 499" (display), "/month" (body-sm)
- Popular badge: "MOST POPULAR" badge at top-right corner (accent color, rotated -5deg)
- Feature list: 5-7 features with ✓ checkmark icon, body text
- CTA button: Full-width primary button

Variants:
- Free: White background, default border, secondary button
- Pro (popular): White background, 2px accent border, shadow-xl, accent button
- Premium: White background, gradient top border (accent→info), accent button

Hover: Card lifts slightly (translate-y -2px, shadow increase).
Yearly toggle: Price shows "Rs. 299" with strikethrough "Rs. 499" and "Save 40%" badge.
```

---

### 6D. RESPONSIVE VARIANT PROMPT

```
Generate responsive variants for all EntryCracker screens at 4 breakpoints:

1. DESKTOP (1440px):
   - 240px fixed left sidebar visible
   - Main content max-width 1200px, centered
   - 2-column layouts where applicable (test mode question + palette)
   - Full feature density

2. LAPTOP (1024px):
   - Sidebar visible but slightly compressed (200px)
   - Content fills remaining space
   - Pricing cards in 3-column layout
   - Analytics charts full width

3. TABLET (768px):
   - Sidebar hidden, top bar with hamburger menu
   - Bottom tab navigation visible
   - 2-column grids collapse to single column
   - Test mode: palette moves to bottom sheet (swipe up)
   - Pricing cards stack vertically

4. MOBILE (375px):
   - No sidebar, bottom tab bar (5 items: Home, Library, Analytics, Saved, Profile)
   - Single column everything
   - Practice/Test: full immersive screen, no navigation bars
   - Cards: full width with compact padding
   - Horizontal scroll for: exam filter tabs, subject progress cards
   - Stats: 2x2 grid maintained but smaller
   - Swipe gestures for question navigation
   - Floating action button for question palette in test mode

Special mobile considerations:
   - Touch targets minimum 48px
   - Bottom safe area padding (for notched phones)
   - Pull-to-refresh on dashboard
   - Haptic feedback on option selection (vibrate)
```

---

### 6E. DESIGN CONSISTENCY ENFORCEMENT PROMPT

```
Enforce the following design consistency rules across ALL EntryCracker screens:

SPACING:
- Page padding: 24px on desktop, 16px on mobile
- Card padding: 20px (default), 16px (compact)
- Section gaps: 32px between major sections, 16px between related items
- Button padding: 12px 20px (md), 8px 16px (sm), 16px 24px (lg)

TYPOGRAPHY:
- Every page title: h1 (1.75rem, 700)
- Every section title: h2 (1.375rem, 600)
- Every card title: h3 (1.125rem, 600)
- Body text: body (0.875rem, 400) — NEVER mix sizes within a paragraph
- Stats/numbers: JetBrains Mono everywhere numbers appear prominently

CARDS:
- ALL cards: surface-secondary bg, 1px border-default, radius-lg (14px), shadow-sm
- ALL interactive cards: hover adds border-strong + shadow-md
- Compact cards (in lists): radius-md (10px), padding 16px

BUTTONS:
- Primary: ONLY for the main CTA on a page (one per page max)
- Secondary: For alternative actions
- Ghost: For navigation and tertiary actions
- ALL buttons: 10px radius, 600 weight text

COLORS:
- NEVER use raw hex colors — always reference design tokens
- Subject-related content always uses SUBJECT_COLORS
- Success/error/warning only for semantic meaning, never decorative

ICONS:
- Lucide only, 20px default size, 1.5px stroke
- Always paired with text labels (never icon-only except in compact spaces)
- Status icons: CheckCircle2 (success), XCircle (error), AlertTriangle (warning)

ANIMATION:
- ALL page transitions: fade-in 200ms
- ALL hover effects: 150ms ease-out
- ALL modals: backdrop 300ms + slide-up 300ms
- NEVER animate on scroll (no parallax, no scroll-triggered animations)
- RESPECT prefers-reduced-motion
```

---

## 7. IMPLEMENTATION ROADMAP

### Phase 1: Foundation + Design System (Week 1-2)

| Task | Effort | Dependencies | Quick Win? |
|------|--------|--------------|------------|
| Update CSS tokens for complete design system | S | None | Yes |
| Create `loading.tsx` skeletons for all routes | S | None | Yes |
| Create `error.tsx` boundaries for all routes | S | None | Yes |
| Create `not-found.tsx` custom 404 | S | None | Yes |
| Build `Breadcrumb` component | S | None | Yes |
| Build `Modal/Dialog` component | S | None | No |
| Build `Skeleton` loading component | S | None | Yes |
| Build `ScoreGauge` SVG component | M | None | No |
| Optimize font loading with next/font | S | None | Yes |
| Add favicon and app icons | S | None | Yes |
| Fix mobile BottomNav to match Sidebar links | S | None | Yes |

### Phase 2: Core Learning Flows (Week 3-5)

| Task | Effort | Dependencies | Quick Win? |
|------|--------|--------------|------------|
| Redesign Practice Mode UI | L | Phase 1 | No |
| Add URL persistence for question index | S | None | Yes |
| Add keyboard shortcut hints overlay | S | None | Yes |
| Add swipe gestures for mobile navigation | M | None | No |
| Redesign Test Mode UI | L | Phase 1 | No |
| Build test configuration panel | M | None | No |
| Add bottom sheet question palette for mobile | M | Phase 1 | No |
| Redesign Test Results with ScoreGauge | M | ScoreGauge | No |
| Add question review filters (wrong/flagged) | S | None | Yes |
| Add time-per-question display in results | S | None | Yes |
| Implement Saved Questions backend + UI | L | Phase 1 | No |
| Add bookmark button to practice/test modes | S | Saved backend | No |
| Redesign Chapter Detail with test config | M | Phase 1 | No |

### Phase 3: Analytics + Monetization (Week 6-8)

| Task | Effort | Dependencies | Quick Win? |
|------|--------|--------------|------------|
| Build `LineChart` component (SVG/Canvas) | M | None | No |
| Build `ActivityHeatmap` component | M | None | No |
| Redesign Analytics page with charts | L | LineChart, Heatmap | No |
| Add period filtering to analytics | M | Analytics redesign | No |
| Build Pricing Page | L | None | No |
| Integrate payment provider (JazzCash/Stripe) | L | Pricing page | No |
| Build self-serve subscription flow | L | Payment integration | No |
| Add free-to-paid gating with upgrade prompts | M | Pricing page | No |
| Build AI Explanation premium gating UI | S | Subscription | Yes |
| Add streak tracking backend + UI | M | None | No |
| Add daily goal setting + tracking | M | Streak system | No |

### Phase 4: Polish + Engagement + Growth (Week 9-12)

| Task | Effort | Dependencies | Quick Win? |
|------|--------|--------------|------------|
| Redesign Landing Page | L | Pricing page | No |
| Build Onboarding Flow (4-step wizard) | M | None | No |
| Build Profile/Settings Page | M | None | No |
| Redesign Dashboard with all new widgets | L | Streak, Daily Goal | No |
| Redesign Library with subject grouping | M | Phase 1 | No |
| Add search/filter to Library | S | Library redesign | Yes |
| Build full Mock Test functionality | L | Test mode | No |
| Add question reporting/flagging for errors | S | None | Yes |
| Admin panel: add charts to stats | M | LineChart | No |
| Admin panel: add bulk actions | M | None | No |
| Add confetti/celebration on achievements | S | None | Yes |
| Performance audit + optimization | M | All phases | No |
| Accessibility audit + fixes | M | All phases | No |
| PWA support (offline, push notifications) | L | All phases | No |

### Effort Legend
- **S (Small):** 1-2 hours, single file change
- **M (Medium):** 3-8 hours, 2-5 files
- **L (Large):** 1-3 days, 5+ files, new features

### Dependency Map

```
Phase 1 (Foundation)
  └─→ Phase 2 (Core Flows)
        ├─→ Saved Questions ─→ Bookmark button
        ├─→ Test Config ─→ Mock Tests (Phase 4)
        └─→ ScoreGauge ─→ Test Results
  └─→ Phase 3 (Analytics + Money)
        ├─→ LineChart ─→ Analytics Redesign
        ├─→ Pricing Page ─→ Payment ─→ Subscription ─→ Gating
        └─→ Streak ─→ Daily Goal ─→ Dashboard (Phase 4)
  └─→ Phase 4 (Polish)
        ├─→ All Phase 2+3 ─→ Dashboard Redesign
        ├─→ Pricing ─→ Landing Page
        └─→ All ─→ Performance + Accessibility Audit
```

### Quick Wins (Can Ship This Week)

1. Add `loading.tsx` skeleton files to all route segments
2. Add `error.tsx` error boundaries to all route segments
3. Add `not-found.tsx` custom 404 page
4. Fix BottomNav to match Sidebar navigation links
5. Add favicon and app icons to `/public`
6. Optimize font loading with `next/font`
7. Add `?q=` query param persistence in practice mode URL
8. Add keyboard shortcut hint toast on first practice/test visit
9. Add time-per-question column to test results review
10. Add question review filter tabs (All/Wrong/Flagged) to results page

---

## APPENDIX: CURRENT FILE → REDESIGN MAPPING

| Current File | Changes Needed |
|---|---|
| `app/(public)/page.tsx` | **Complete rewrite** — new sections, pricing, testimonials |
| `app/(auth)/login/page.tsx` | **Major rework** — split layout, social proof |
| `app/(auth)/register/page.tsx` | **Major rework** — split layout, exam selection |
| `app/(auth)/layout.tsx` | **Modify** — support split layout |
| `app/(main)/layout.tsx` | **Minor** — add breadcrumb support |
| `app/(main)/dashboard/page.tsx` | **Complete rewrite** — streak, daily goal, challenges |
| `app/(main)/library/page.tsx` | **Major rework** — subject grouping, search, filters |
| `app/(main)/books/[bookId]/page.tsx` | **Moderate rework** — improved header, breadcrumbs |
| `app/(main)/books/.../[chapterId]/page.tsx` | **Moderate rework** — test config panel |
| `app/(main)/books/.../practice/page.tsx` | **Major rework** — new layout, animations, URL state |
| `app/(main)/books/.../test/page.tsx` | **Major rework** — mobile palette, improved header |
| `app/test/results/[sessionId]/page.tsx` | **Major rework** — score gauge, filters, insights |
| `app/(main)/analytics/page.tsx` | **Complete rewrite** — charts, heatmap, trends |
| `app/(main)/saved/page.tsx` | **Complete rewrite** — implement full feature |
| `app/(main)/mock-tests/page.tsx` | **Major rework** — real mock tests, history |
| `app/admin/*.tsx` (5 files) | **Moderate rework** — charts, bulk actions |
| `components/ui/MCQOption.tsx` | **Enhance** — animations, shake effect |
| `components/ui/QuestionPalette.tsx` | **Enhance** — mobile bottom sheet variant |
| `components/ui/Timer.tsx` | **Enhance** — warning animations |
| `components/ui/Toast.tsx` | **Keep** — works well |
| `components/ui/ProgressBar.tsx` | **Keep** — works well |
| `components/ui/Card.tsx` | **Minor** — add variants |
| `components/ui/Button.tsx` | **Keep** — works well |
| `components/ui/Input.tsx` | **Keep** — works well |
| `components/ui/Badge.tsx` | **Keep** — works well |
| `components/ui/EmptyState.tsx` | **Keep** — works well |
| `components/ui/MathText.tsx` | **Keep** — works well |
| `components/layout/Sidebar.tsx` | **Moderate** — collapsible, improved mobile |
| `components/layout/Topbar.tsx` | **Moderate** — multi-level breadcrumbs |
| `components/layout/BottomNav.tsx` | **Fix** — match sidebar links |
| `components/layout/AdminSidebar.tsx` | **Minor** — style updates |
| `hooks/usePracticeMode.ts` | **Keep** — solid implementation |
| `hooks/useTestMode.ts` | **Keep** — solid implementation |
| `hooks/useTimer.ts` | **Keep** — solid implementation |

### New Files Needed

| File | Purpose |
|---|---|
| `app/(public)/pricing/page.tsx` | Pricing page |
| `app/(main)/onboarding/page.tsx` | Onboarding wizard |
| `app/(main)/profile/page.tsx` | Profile & settings |
| `components/ui/ScoreGauge.tsx` | Circular score gauge |
| `components/ui/LineChart.tsx` | SVG line chart |
| `components/ui/ActivityHeatmap.tsx` | GitHub-style heatmap |
| `components/ui/Modal.tsx` | Reusable modal/dialog |
| `components/ui/Skeleton.tsx` | Loading skeleton |
| `components/ui/Breadcrumb.tsx` | Multi-level breadcrumb |
| `components/ui/Tabs.tsx` | Reusable tab component |
| `components/ui/Accordion.tsx` | FAQ accordion |
| `components/ui/PricingCard.tsx` | Pricing plan card |
| `components/landing/*` | Landing page sections |
| `app/**/loading.tsx` | Loading states (10+ files) |
| `app/**/error.tsx` | Error boundaries (10+ files) |
| `app/not-found.tsx` | Custom 404 |

---

*End of EntryCracker UI/UX Redesign Blueprint*
