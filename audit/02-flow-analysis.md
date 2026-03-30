# MCQ360 Current Flow Analysis

This document reconstructs current user workflows strictly from implemented code, route transitions, auth checks, purchase checks, and UI conditionals.

Where a flow depends on behavior not explicitly implemented, it is marked `Not found in code`.

## Global flow constraints seen in code

- Publicly reachable pages:
  - `/`
  - `/mdcat`
  - `/ecat`
  - `/subjects/*`
  - `/library`
  - `/pricing`
  - `/mock-tests`
  - `/books/[bookId]`
- Logged-in only pages:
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
- Guest-only behavior:
  - `/login` and `/register` redirect to `/dashboard` if a session already exists via `proxy.ts`
- Onboarding/category-selection behavior:
  - Category is stored as `academicGoals`
  - It is not collected on the register page
  - It is collected in `WelcomeTour` modal shown on `(main)` routes when logged in and `academicGoals` is empty
- Purchase behavior:
  - Purchase is manual payment + screenshot upload inside `PurchaseModal`
  - Purchase submission creates `PENDING` records only
  - Access changes only after admin approval

---

## 1. First-time visitor from Instagram/Meta ad

### Starting state
- Logged out
- No session
- No academic goal
- Likely low-intent, low-attention traffic

### Entry point
- Usually `/`
- Could also be `/mdcat`, `/ecat`, or `/subjects/*` if ad links there

### Current step-by-step flow
1. User lands on `/`.
2. Sticky `LandingNav` shows:
   - `Library`
   - `Pricing`
   - `Sign In`
   - `Create Account` on desktop only
3. Hero area shows interactive demo first, then main H1 section below.
4. Main CTA block offers:
   - `Get Started Free`
   - `Browse Library`
5. If user clicks `Get Started Free`, route goes to `/register`.
6. If user clicks `Browse Library`, route goes to `/library`.
7. If user scrolls, they see testimonials and FAQ.

### Screens/pages/modals visited
- `/`
- Possible next routes:
  - `/register`
  - `/library`
  - `/pricing`
  - `/login`

### CTA shown at each step
- On landing nav:
  - `Sign In`
  - `Create Account`
- In CTA section:
  - `Get Started Free`
  - `Browse Library`

### State changes
- No state change until signup/login/purchase starts

### Route transitions
- `/` -> `/register`
- `/` -> `/library`
- `/` -> `/pricing`
- `/` -> `/login`

### Decision points
- Create account now
- Browse books first
- Leave without interacting

### Possible branch paths
- Branch A: clicks `Get Started Free` -> register flow
- Branch B: clicks `Browse Library` -> catalog browsing flow
- Branch C: clicks `Pricing` -> pricing/storefront flow
- Branch D: bounces from landing

### What the user sees if they succeed
- Success depends on which branch they choose:
  - If they register, they eventually reach `/getting-started`
  - If they browse library, they can inspect books and pricing without logging in

### What the user sees if they fail / abandon / lack required state
- If they do nothing, they remain on landing page
- If they try to purchase later while logged out, they are sent to `/login?callbackUrl=...`

### Friction points
- First screen emphasizes demo content, but the strongest value proposition is below the first hero block
- `Create Account` is hidden on mobile in `LandingNav`
- Primary path splits immediately between `Get Started Free` and `Browse Library`

### Confusion points
- The first visible section is “Try a Question Now,” while the major positioning statement is lower on the page
- It is not obvious on first paint whether browsing is allowed without account creation

### Wasted clicks
- Users can go landing -> pricing -> login -> back to pricing later for checkout
- Users can browse book pages logged out, then must still log in to actually start demo practice

### Repeated steps
- Marketing pages repeatedly push to `/library`

### Weak CTA moments
- Mobile top-nav lacks the stronger `Create Account` CTA
- `Browse Library` is secondary in landing CTA block but is one of the real high-intent discovery routes

### Likely low-attention drop-off points
- Before the user reaches the main H1/value section
- At the decision between registration and browsing

### Places where current flow treats different users too similarly
- Ad visitors and organic visitors see the same broad homepage flow
- No ad-specific fast-path is visible in code

### Broken or incomplete flows found in code
- No ad-specific destination logic found in code
- No ultra-short conversion path for “just show me free practice” is visible from landing without eventually hitting auth

---

## 2. New user landing on homepage

### Starting state
- Logged out
- Fresh visitor

### Entry point
- `/`

### Exact current step-by-step flow
1. User lands on `/`.
2. They can:
   - interact with demo block
   - click `Get Started Free`
   - click `Browse Library`
   - use nav links for `Library`, `Pricing`, `Sign In`
3. If they click `Get Started Free`, they go to `/register`.
4. If they click `Browse Library`, they go to `/library`.
5. If they click the logo later while still logged out, logo links back to `/`.

### Screens/pages/modals visited
- `/`
- optionally `/register`, `/library`, `/pricing`, `/login`

### CTA shown at each step
- Same as scenario 1

### State changes
- None until signup/login

### Route transitions
- Same as scenario 1

### Decision points
- Register now vs browse first

### Possible branch paths
- Register path
- Browse path
- Pricing path
- Exit path

### Success view
- Either:
  - reaches registration
  - reaches library and can inspect catalog

### Failure/abandon view
- Static public page only; no forced error state

### Friction points
- Long-form homepage before account or catalog commitment
- No explicit “Free chapters” route from homepage

### Confusion points
- “Get Started Free” leads to account creation, not straight into free practice

### Wasted clicks
- Homepage -> register -> onboarding -> getting-started -> practice is a long chain for a new user whose goal may be immediate MCQ practice

### Repeated steps
- Repeated exposure to library/pricing before action

### Weak CTA moments
- No single explicit CTA like “Start a free chapter now”

### Likely low-attention drop-off points
- Register step after homepage

### Places where current flow treats different users too similarly
- New visitors and high-intent returning anonymous users both get the same homepage

### Broken or incomplete flows found in code
- Not found in code: direct anonymous-to-free-chapter path from homepage

---

## 3. First-time signup flow

### Starting state
- Logged out
- No account

### Entry point
- `/register`

### Exact current step-by-step flow
1. User opens `/register`.
2. Auth layout shows marketing panel on desktop.
3. Registration form asks for:
   - full name
   - email
   - password
   - confirm password
4. User clicks `Create Account`.
5. Frontend validates password match only.
6. POST to `/api/auth/register`.
7. Backend validates schema and either:
   - creates user if email is unused
   - returns HTTP 200 with generic success message even if email already exists
8. Frontend then attempts credential sign-in with entered email/password.
9. If sign-in succeeds:
   - redirect to `/getting-started`
10. If sign-in fails:
   - redirect to `/login`

### Screens/pages/modals visited
- `/register`
- then either `/getting-started` or `/login`

### CTA shown at each step
- `Create Account`
- `Sign up with Google`
- `Sign in`

### State changes
- New user record may be created
- Session created on successful sign-in
- User lands in logged-in state

### Route transitions
- `/register` -> `/getting-started` on successful credentials signup
- `/register` -> `/login` if post-register sign-in fails
- `/register` -> Google sign-in -> `/getting-started`

### Decision points
- Credentials signup vs Google signup

### Possible branch paths
- Branch A: credentials signup succeeds -> `/getting-started`
- Branch B: Google signup succeeds -> `/getting-started`
- Branch C: existing email returns success-shaped response -> sign-in fails -> `/login`
- Branch D: validation error on form/API -> remain on `/register` with error

### What the user sees if they succeed
- `/getting-started`
- Then, because `(main)` layout wraps the route, `WelcomeTour` can appear if no `academicGoals` exist

### What the user sees if they fail / abandon / lack required state
- Password mismatch: inline error `Passwords don't match`
- Backend validation error: inline API error
- Existing email path: likely lands on `/login` without a clear “this email already exists” explanation

### Friction points
- Signup does not capture exam/category inline
- Existing-email case is masked by backend and can dump user into login after a signup attempt

### Confusion points
- User can think signup worked, then be sent to login
- No explanation that onboarding/category selection happens later

### Wasted clicks
- Register form completion can still end in login instead of authenticated progress

### Repeated steps
- User may enter email/password on register, then again on login if sign-in fallback happens

### Weak CTA moments
- No explicit “After signup you’ll choose your exam” cue

### Likely low-attention drop-off points
- Full registration form
- Redirect to login after attempted signup

### Places where current flow treats different users too similarly
- Brand new user and existing-email user share the same backend success-shaped register response

### Broken or incomplete flows found in code
- Existing-email signup flow is incomplete/confusing:
  - API returns success-style 200
  - frontend then tries to sign in
  - on failure, user is sent to `/login`

---

## 4. Signup with category selection

### Starting state
- New logged-in user after successful signup
- `academicGoals` empty

### Entry point
- Usually `/getting-started` immediately after signup

### Exact current step-by-step flow
1. User reaches `/getting-started`.
2. `(main)` layout mounts `OnboardingProvider`.
3. Because user is logged in and has no `academicGoals`, `WelcomeTour` modal appears on top of the page.
4. Step 1 forces exam selection:
   - `MDCAT`
   - `ECAT`
   - `NET`
5. On click, modal:
   - GETs `/api/settings` to preserve name
   - PATCHes `/api/settings` with `section: "profile"` and `academicGoals: [goal]`
   - updates session with `update({ academicGoals: [goal] })`
   - refreshes router
6. After successful save, user can proceed through remaining onboarding steps.
7. On final step, modal closes.
8. User stays on `/getting-started`, now personalized by selected goal.

### Screens/pages/modals visited
- `/getting-started`
- `WelcomeTour` modal

### CTA shown at each step
- Goal buttons: `MDCAT`, `ECAT`, `NET`
- `Next`
- `Get Started`
- `Skip` only after the required selection step

### State changes
- `academicGoals` changes from empty to `[selectedGoal]`
- Session updated
- Onboarding dismissed for current visit

### Route transitions
- `/getting-started` stays `/getting-started`
- No route change required during category selection itself

### Decision points
- Which exam to choose

### Possible branch paths
- Branch A: select exam successfully -> complete tour -> personalized getting-started
- Branch B: save fails -> error shown in modal -> user stuck on required step until successful save

### What the user sees if they succeed
- Tour continues and then closes
- Getting-started page can now show exam-personalized plan links and filtered recommendations

### What the user sees if they fail / abandon / lack required state
- Save failure shows error text inside modal
- User cannot skip the first step before selection is saved

### Friction points
- Category selection is delayed until after signup instead of being part of signup
- The user lands on a full page but immediately gets a blocking modal

### Confusion points
- The page behind the modal is visible, but unusable until category selection succeeds

### Wasted clicks
- Signup completion does not immediately put user into tailored practice; it inserts a separate modal flow

### Repeated steps
- User may later re-edit the same exam category in Settings

### Weak CTA moments
- None severe inside the modal; the required exam buttons are clear

### Likely low-attention drop-off points
- Right after signup if the modal feels like extra work

### Places where current flow treats different users too similarly
- All users with no goal get the same onboarding regardless of signup source or intended exam

### Broken or incomplete flows found in code
- Not found in code: automatic exam inference from landing source, ad campaign, or prior browsing

---

## 5. Signup without category selected

### Starting state
- New logged-in user
- `academicGoals` empty

### Entry point
- `/getting-started`

### Exact current step-by-step flow
1. User signs up and reaches `/getting-started`.
2. `WelcomeTour` appears.
3. On step 1, user has no selected goal and no saved goal.
4. `Next` is effectively blocked because `requiresGoalSelection` is true.
5. `Skip` is hidden/replaced by “Select an exam to continue”.
6. User must pick `MDCAT`, `ECAT`, or `NET` before the modal allows forward progress.

### Screens/pages/modals visited
- `/getting-started`
- `WelcomeTour`

### CTA shown at each step
- Goal buttons
- `Next` is visible but blocked until selection/save

### State changes
- None until a goal is saved

### Route transitions
- None until user selects a goal or leaves the route

### Decision points
- Select goal now or abandon the flow

### Possible branch paths
- Branch A: selects goal -> becomes scenario 4
- Branch B: closes tab / leaves site

### What the user sees if they succeed
- Tour proceeds

### What the user sees if they fail / abandon / lack required state
- They remain blocked on the first onboarding step

### Friction points
- Hard gate immediately after signup

### Confusion points
- User may interpret this as an extra setup step before they can do anything useful

### Wasted clicks
- If they signed up just to explore, they still must set an exam before proceeding in the main app

### Repeated steps
- None inside this flow, but same data exists again in settings later

### Weak CTA moments
- `Next` is shown even when selection is incomplete, which can feel temporarily dead

### Likely low-attention drop-off points
- At the forced onboarding step

### Places where current flow treats different users too similarly
- Same blocking modal for all users with no goal, regardless of intent

### Broken or incomplete flows found in code
- No fallback “continue without selecting for now” path exists on the required first step

---

## 6. User browsing free practice/free books

### Starting state
- Can be logged out or logged in
- No purchase required yet

### Entry point
- Common entry points:
  - `/library`
  - `/books/[bookId]`
  - `/getting-started`

### Exact current step-by-step flow
1. User enters `/library`.
2. Library shows:
   - Full Access card
   - exam packs
   - book cards
3. If a book has `hasFreeDemo`, the book card footer says `Start Free`.
4. Clicking a book card still goes to `/books/[bookId]`, not directly to practice.
5. On `/books/[bookId]`:
   - If user lacks book access and the book has demo chapters:
     - locked upsell area says free chapters are available
     - chapter list shows `Demo available` or `Demo after sign-in`
6. If logged in and chapter is free demo:
   - `Try Demo` CTA routes to `/books/[bookId]/chapters/[chapterId]/practice`
7. If logged out:
   - Book detail can show `Sign In to Start Free`
   - route goes to `/login?callbackUrl=/books/[bookId]`
8. After login, user returns to book page, not directly into the free chapter.
9. User must click demo again to enter practice.

### Screens/pages/modals visited
- `/library`
- `/books/[bookId]`
- optional `/login`
- `/books/[bookId]/chapters/[chapterId]/practice`
- optional `ResumePrompt` if prior saved practice exists

### CTA shown at each step
- Library:
  - `Start Free` footer wording on card
- Book page:
  - `Try Demo`
  - `Sign In to Start Free`
  - `Start Free Chapter`

### State changes
- None for browsing
- Login creates authenticated state
- Practice creates or resumes session state

### Route transitions
- `/library` -> `/books/[bookId]`
- `/books/[bookId]` -> `/login?callbackUrl=...`
- `/login` -> `/books/[bookId]`
- `/books/[bookId]` -> `/books/[bookId]/chapters/[chapterId]/practice`

### Decision points
- Browse multiple books vs start a demo chapter
- Log in now vs leave

### Possible branch paths
- Branch A: logged-in user starts demo chapter
- Branch B: logged-out user is sent to login before demo
- Branch C: user stays at browse layer only

### What the user sees if they succeed
- Practice interface opens for demo chapter

### What the user sees if they fail / abandon / lack required state
- Logged-out user is interrupted by login wall
- User without access and without demo only sees locked book structure + purchase CTAs

### Friction points
- “Free” is visible in library, but actual free practice still requires authentication
- Library card does not deep-link straight to free chapter

### Confusion points
- `Start Free` on book card actually means “view book detail first”
- Logged-out user can think free practice is immediate, then gets login-gated

### Wasted clicks
- Library -> book detail -> login -> book detail -> demo chapter

### Repeated steps
- User has to re-click demo after returning from login

### Weak CTA moments
- Free-practice messaging is weaker than direct “Start this free chapter now”

### Likely low-attention drop-off points
- Login interruption before demo practice
- Book detail page before actual practice starts

### Places where current flow treats different users too similarly
- Logged-in and logged-out users see similar `Start Free` promise in catalog, but their actual next steps differ materially

### Broken or incomplete flows found in code
- No callback path returns the logged-out user directly into the chosen demo chapter

---

## 7. User trying to purchase content

### Starting state
- Can be logged out or logged in
- Wants paid access

### Entry point
- `/pricing`
- `/library`
- `/books/[bookId]`
- `/mock-tests/[bookId]`
- `/dashboard` upsell banner

### Exact current step-by-step flow
1. User reaches a purchase CTA.
2. If on `/pricing`, they see purchase hierarchy:
   - Full Access
   - Exam Packs
   - Individual Books
3. If not logged in and they click a purchase CTA:
   - `startCheckout` routes to `/login?callbackUrl=...`
4. After login, callback returns them to the relevant pricing URL.
5. Clicking checkout while logged in opens `PurchaseModal`.
6. Modal shows:
   - item name
   - amount
   - bank/wallet details with copy actions
   - WhatsApp support
   - screenshot upload area
7. User submits screenshot.
8. `/api/purchases` validates:
   - exactly one selection mode
   - screenshot required and valid
   - no duplicate pending purchase for same item(s)
9. On success:
   - purchase record(s) created with `PENDING`
   - pricing page shows thank-you / pending review message
10. Access does not unlock immediately.

### Screens/pages/modals visited
- source page
- possibly `/login`
- `/pricing`
- `PurchaseModal`

### CTA shown at each step
- `Unlock Full Access`
- `Buy [Bundle]`
- `Add to cart`
- `Checkout selected books`
- Modal: `Submit Payment Proof`

### State changes
- User may move from anonymous to logged-in
- `PENDING` purchase record created
- Cart can be cleared after success

### Route transitions
- source -> `/pricing?...`
- `/pricing?...` -> `/login?callbackUrl=...` if not logged in
- `/login` -> `/pricing?...`
- Modal opens on same route

### Decision points
- Buy Full Access vs bundle vs book vs multiple books
- Submit proof now vs abandon

### Possible branch paths
- Branch A: completes modal successfully -> pending purchase
- Branch B: modal validation fails -> stays in modal
- Branch C: duplicate pending purchase -> error
- Branch D: user leaves before upload

### What the user sees if they succeed
- Confirmation message on pricing page that purchase is pending review
- Item may show `Pending Review` in pricing UI

### What the user sees if they fail / abandon / lack required state
- Not logged in: routed to login
- Missing/invalid screenshot: modal error
- Duplicate pending purchase: modal/API conflict error
- No immediate content unlock after payment submission

### Friction points
- Manual payment plus screenshot is a long flow
- Checkout happens only inside pricing page, even when purchase intent starts elsewhere
- Access is delayed until admin review

### Confusion points
- Users may expect immediate unlock after payment submission
- Book detail and FLP detail both redirect to broader pricing/storefront logic

### Wasted clicks
- Book detail -> pricing -> modal
- Logged-out purchase attempt -> login -> pricing -> modal

### Repeated steps
- Users returning later may repeat pricing inspection because access remains pending

### Weak CTA moments
- Book detail offers multiple parallel purchase options at once

### Likely low-attention drop-off points
- Login requirement
- Manual transfer instructions
- Screenshot upload step
- Waiting period after payment

### Places where current flow treats different users too similarly
- High-intent “buy just this book” users and bundle shoppers both get the same long pricing surface

### Broken or incomplete flows found in code
- No instant payment confirmation or auto-approval flow
- No separate post-purchase “pending review” destination page; feedback is inline on pricing only

---

## 8. User who already owns one book/content and wants to buy another

### Starting state
- Logged in
- Has access to at least one book or bundle

### Entry point
- `/my-library`
- `/library`
- `/books/[newBookId]`
- `/pricing`

### Exact current step-by-step flow
1. User can browse owned content in `/my-library`.
2. To buy more, user clicks `Explore More` -> `/library`.
3. Library sorts owned books before locked books.
4. User chooses a new locked book and opens `/books/[newBookId]`.
5. Locked book detail shows:
   - free chapter CTA if available
   - `Unlock Full Access`
   - exam pack CTA
   - single-book purchase CTA
6. If user wants to purchase, they are sent to `/pricing` with query params.
7. On pricing page:
   - owned books show `Owned`
   - pending items show `Pending Review`
   - new item remains available to add/buy
8. User completes purchase modal as in scenario 7.

### Screens/pages/modals visited
- `/my-library`
- `/library`
- `/books/[bookId]`
- `/pricing`
- `PurchaseModal`

### CTA shown at each step
- `Explore More`
- book card `Explore` / `Start Free` / `Open`
- book detail purchase CTAs
- pricing buy/checkout CTAs

### State changes
- Existing ownership remains
- New purchase may enter `PENDING`

### Route transitions
- `/my-library` -> `/library`
- `/library` -> `/books/[newBookId]`
- `/books/[newBookId]` -> `/pricing?...`

### Decision points
- Try demo first vs purchase
- Buy single book vs exam pack vs full access

### Possible branch paths
- Branch A: free demo first
- Branch B: direct new purchase
- Branch C: user notices bundle/full-access is better value and switches purchase type

### What the user sees if they succeed
- Existing owned content still visible
- New purchase becomes pending

### What the user sees if they fail / abandon / lack required state
- If they abandon before screenshot upload, nothing changes
- If duplicate pending purchase exists, purchase fails with error

### Friction points
- Users with partial ownership still go through the same broad pricing hierarchy
- The system does not appear to provide a dedicated “upgrade from current ownership” path

### Confusion points
- Owned and unowned items coexist, but upgrade logic is still generic

### Wasted clicks
- My Library -> Library -> Book -> Pricing -> Modal

### Repeated steps
- Re-reading broad pricing structure despite already being a paying user

### Weak CTA moments
- The system does not strongly distinguish “add one more book” from “upgrade plan”

### Likely low-attention drop-off points
- At pricing if the user only wanted one incremental purchase

### Places where current flow treats different users too similarly
- Partial owners and first-time buyers share nearly the same pricing path

### Broken or incomplete flows found in code
- Not found in code: differential upgrade flow based on already owned content

---

## 9. User who already owns content and wants to continue learning

### Starting state
- Logged in
- Has book access
- May or may not have an unfinished session

### Entry point
- `/dashboard`
- `/my-library`
- `/library`

### Exact current step-by-step flow
1. User opens `/dashboard`.
2. If they have attempt history:
   - dashboard loads normally
   - if active practice session exists, `Continue where you left off` appears
   - recent chapter entries appear
3. Clicking continue opens `/books/[bookId]/chapters/[chapterId]/practice`.
4. If there is local or DB session state, `ResumePrompt` may appear.
5. Practice resumes or starts fresh.
6. User can also enter from `/my-library`:
   - optional continue banner
   - open owned book -> `/books/[bookId]`
   - launch a chapter via `SessionLauncherModal`
7. If they choose test mode instead of practice, route becomes `/books/[bookId]/chapters/[chapterId]/test?...`.

### Screens/pages/modals visited
- `/dashboard`
- `/my-library`
- `/books/[bookId]`
- `SessionLauncherModal`
- `/books/[bookId]/chapters/[chapterId]/practice`
- optional `ResumePrompt`

### CTA shown at each step
- `Browse Library`
- continue cards
- book card `Start`
- chapter launch modal `Start Practice` or `Start Test`

### State changes
- Practice session resumes or new one starts
- Attempt data updates

### Route transitions
- `/dashboard` -> `/books/.../practice`
- `/my-library` -> `/books/[bookId]`
- `/books/[bookId]` -> `/books/[bookId]/chapters/[chapterId]/practice|test`

### Decision points
- Resume existing session vs start something else
- Practice vs test

### Possible branch paths
- Branch A: resume active session from dashboard/library
- Branch B: open book and choose a different chapter
- Branch C: switch to test mode from chapter launcher

### What the user sees if they succeed
- Immediate continuation or entry into chapter practice/test

### What the user sees if they fail / abandon / lack required state
- If saved session exists, user must choose resume or fresh
- If book access somehow expired, practice route redirects back to book with `error=AccessDenied`

### Friction points
- Continue learning path is spread across dashboard, library, and my-library

### Confusion points
- Continue entry points are duplicated rather than unified

### Wasted clicks
- User may ignore dashboard continue card and navigate via my-library/book/chapter instead

### Repeated steps
- Re-choosing mode and count from launcher modal even for familiar users

### Weak CTA moments
- `SessionLauncherModal` requires another decision layer before practice/test begins

### Likely low-attention drop-off points
- Low for engaged returning owners; this is one of the stronger flows

### Places where current flow treats different users too similarly
- New owners and experienced continuing users both see same chapter-launch modal

### Broken or incomplete flows found in code
- Not found in code: dedicated “resume exactly where you were” route from nav/global shell

---

## 10. Returning user who left and comes back later

### Starting state
- Previously signed up
- Could have attempts, owned books, or no progress

### Entry point
- `/login`
- or direct visit to `/dashboard`, `/library`, or `/books/[bookId]`

### Exact current step-by-step flow
1. If they still have a valid session and visit `/login` or `/register`, `proxy.ts` redirects them to `/dashboard`.
2. If session expired:
   - login required for protected pages
3. After login:
   - if total attempts are 0, `/dashboard` redirects to `/getting-started`
   - if attempts exist, dashboard opens
4. If there is an unfinished practice session, dashboard shows continue card.
5. If they open a practice route with saved local or DB progress, `ResumePrompt` appears.
6. If they were a pending purchaser, pricing/settings can still show pending status.

### Screens/pages/modals visited
- `/login`
- `/dashboard` or `/getting-started`
- optional `ResumePrompt`

### CTA shown at each step
- `Sign In`
- dashboard continue or browse CTAs

### State changes
- Session restored on login

### Route transitions
- `/login` -> callback or `/dashboard`
- `/dashboard` -> `/getting-started` if no attempts

### Decision points
- Resume vs fresh practice if prompted

### Possible branch paths
- Branch A: returning learner with attempts -> dashboard
- Branch B: returning user with no attempts -> getting-started
- Branch C: pending purchaser returns -> pricing/settings status path

### What the user sees if they succeed
- Continue-oriented dashboard or resume prompt

### What the user sees if they fail / abandon / lack required state
- Invalid login shows error
- 3-device limit shows specific error
- deactivated account shows specific error

### Friction points
- Users without attempts are still sent through getting-started even if they are not brand-new in calendar time

### Confusion points
- Returning but never-attempted users may feel like they are treated as new signups again

### Wasted clicks
- Login -> dashboard -> getting-started redirect for zero-attempt users

### Repeated steps
- Re-encountering onboarding/getting-started if they never progressed

### Weak CTA moments
- No special “welcome back” restoration flow outside dashboard continue cards

### Likely low-attention drop-off points
- Login form if they forgot credentials

### Places where current flow treats different users too similarly
- Truly new users and old users with zero attempts converge into `/getting-started`

### Broken or incomplete flows found in code
- Not found in code: separate reacquisition flow for dormant users

---

## 11. Logged-in user with no category selected

### Starting state
- Logged in
- `academicGoals` empty

### Entry point
- Any `(main)` route, especially `/getting-started`, `/dashboard`, `/library`, `/settings`

### Exact current step-by-step flow
1. User enters a `(main)` page.
2. `OnboardingProvider` checks session and `academicGoals`.
3. `WelcomeTour` modal appears.
4. First step requires selecting exam focus.
5. Until goal is saved:
   - cannot meaningfully advance the modal
   - cannot skip
6. After selection/save:
   - modal can continue and then dismiss
7. The underlying page remains the same route.

### Screens/pages/modals visited
- underlying `(main)` route
- `WelcomeTour`

### CTA shown at each step
- goal buttons
- `Next`
- `Get Started`

### State changes
- Once saved, `academicGoals` populated

### Route transitions
- None required

### Decision points
- Which goal to select

### Possible branch paths
- Save succeeds
- Save fails
- User abandons the session/page

### What the user sees if they succeed
- Personalized library/pricing/getting-started behavior from then on

### What the user sees if they fail / abandon / lack required state
- Blocking modal persists on required first step

### Friction points
- Every logged-in no-goal user is interrupted by a modal before normal use

### Confusion points
- They may not know why the app is blocked

### Wasted clicks
- None excessive inside modal, but it is still a forced step

### Repeated steps
- Goal can be edited again later in settings

### Weak CTA moments
- None severe; the more important issue is the forced interruption

### Likely low-attention drop-off points
- Immediately on entering the app

### Places where current flow treats different users too similarly
- Same onboarding modal regardless of what route the user entered from

### Broken or incomplete flows found in code
- Not found in code: route-specific behavior that would make library browsing possible without the blocking tour for logged-in no-goal users

---

## 12. Logged-in user with selected exam category

### Starting state
- Logged in
- At least one `academicGoals` value exists

### Entry point
- Any `(main)` route

### Exact current step-by-step flow
1. User enters app route.
2. `WelcomeTour` does not appear.
3. Personalized effects apply:
   - dashboard pricing CTA uses goal-specific bundle
   - getting-started filters books by selected goal
   - library preselects matching exam pack
   - pricing exam packs reorder/pre-focus around selected goal
4. User continues normal app usage.

### Screens/pages/modals visited
- whichever route they entered

### CTA shown at each step
- Goal-specific variants such as:
  - `See MDCAT Plans`
  - `See ECAT Plans`

### State changes
- None required for entry

### Route transitions
- Standard navigation only

### Decision points
- Standard content and purchase decisions

### Possible branch paths
- Personalized browsing, learning, or purchase paths

### What the user sees if they succeed
- More relevant bundle links and filtered recommendations

### What the user sees if they fail / abandon / lack required state
- Not applicable; this is a ready state

### Friction points
- Personalization is narrow; it mostly affects exam-level filtering and pricing emphasis

### Confusion points
- Subject-level browsing is still broad; only exam preference is personalized

### Wasted clicks
- Fewer than no-goal users, but still can traverse generic pricing hierarchy

### Repeated steps
- Same generic library/pricing structures remain

### Weak CTA moments
- Personalization is present but not strongly surfaced as a guided journey

### Likely low-attention drop-off points
- Lower than no-goal state

### Places where current flow treats different users too similarly
- Goal-selected users still see very similar storefront and onboarding-free main flows, with only limited tailoring

### Broken or incomplete flows found in code
- Not found in code: advanced personalization beyond exam grouping

---

## 13. Free user vs paid user

### Starting state
- Free user:
  - logged in or logged out
  - no accessible books
- Paid user:
  - has manual access, approved purchase, active bundle, admin role, or global free mode

### Entry point
- `/dashboard`
- `/library`
- `/books/[bookId]`
- `/mock-tests/[bookId]`

### Exact current step-by-step flow

#### Free user
1. On dashboard, if logged in with attempts but no accessible books:
   - sees upgrade banner
2. In library:
   - locked books and packs are visible
   - free-demo books can still be discovered
3. On book detail:
   - sees upsell section
   - free demo may be available
4. On FLP detail:
   - sees purchase required

#### Paid user
1. Dashboard has no upgrade banner if access exists.
2. My Library shows owned books.
3. Library sorts owned books first and shows progress if attempted.
4. Book detail shows unlocked chapter grid.
5. FLP detail shows start/resume instead of unlock.

### Screens/pages/modals visited
- Same route family, but UI differs by access state

### CTA shown at each step
- Free user:
  - `Upgrade Now`
  - `See [Goal] Plans`
  - `Unlock This FLP`
  - `Unlock Full Access`
- Paid user:
  - `Open`
  - `Start`
  - `Start Full Paper`
  - chapter launch modal

### State changes
- Free -> paid happens only after purchase approval or manual access resolution

### Route transitions
- Free users are more often routed toward `/pricing`
- Paid users are more often routed toward learning routes

### Decision points
- Free: try demo vs buy
- Paid: continue vs branch to other content

### Possible branch paths
- Free user can remain browse-only, use demos, or attempt purchase
- Paid user can continue or expand purchases

### What the user sees if they succeed
- Free user purchase submission still yields pending, not immediate paid state
- Paid user sees unlocked content flows

### What the user sees if they fail / abandon / lack required state
- Free user without demo sees only locked structure and purchase options

### Friction points
- Free users hit many pricing-oriented moments before value delivery
- Paid-state transition is not immediate post-payment

### Confusion points
- “Paid user” is not the same as “submitted payment”; pending users still behave like free users for access

### Wasted clicks
- Pending purchasers can repeat browsing without seeing access unlock

### Repeated steps
- Free users repeatedly see upgrade layers across dashboard, books, and pricing

### Weak CTA moments
- Free users are offered multiple purchase choices before or alongside demo CTA

### Likely low-attention drop-off points
- High for free users at paywall moments

### Places where current flow treats different users too similarly
- Pending purchasers and true free users are still close in practical access behavior

### Broken or incomplete flows found in code
- No special post-submission interim product state beyond pending labels/messages

---

## 14. User who drops off before purchase and returns

### Starting state
- Could be:
  - logged out and never completed login
  - logged in but never submitted screenshot
  - logged in with cart selections in current pricing session only

### Entry point
- `/pricing`
- `/books/[bookId]`
- `/library`

### Exact current step-by-step flow
1. User begins purchase journey from book/library/dashboard.
2. If logged out, they may be sent to `/login?callbackUrl=...`.
3. If they leave before logging in, no purchase state is saved in code.
4. If they return later manually:
   - they must re-enter same route themselves unless callback flow is still active
5. If logged in and they add books to cart on pricing but leave:
   - cart state is client state only
   - no persistence was found in code
6. If they opened modal but did not submit screenshot:
   - no pending record exists
   - on return they must restart checkout
7. If they submitted screenshot and left:
   - scenario becomes pending/post-purchase, not pre-purchase drop-off

### Screens/pages/modals visited
- `/pricing`
- optional `/login`
- optional `PurchaseModal`

### CTA shown at each step
- Same as pricing/purchase flow

### State changes
- None persisted for abandoned pre-purchase flow, except maybe auth session if login happened

### Route transitions
- Normal pricing/login route changes only

### Decision points
- Return to same item vs browse again

### Possible branch paths
- Branch A: user restarts checkout manually
- Branch B: user re-browses and abandons again

### What the user sees if they succeed
- On restart, same pricing modal flow

### What the user sees if they fail / abandon / lack required state
- No remembered cart or in-progress checkout state

### Friction points
- No persistence of cart or unfinished purchase flow

### Confusion points
- User can lose exact place in checkout if they leave before submit

### Wasted clicks
- Rebuilding cart
- Reopening same pricing path

### Repeated steps
- Re-copying payment details
- Re-uploading screenshot if previously not submitted

### Weak CTA moments
- No recovery CTA for abandoned checkout

### Likely low-attention drop-off points
- Very high if user has to reconstruct intent manually

### Places where current flow treats different users too similarly
- Warm returning almost-converter and cold first-time buyer both re-enter generic pricing surface

### Broken or incomplete flows found in code
- Not found in code:
  - persisted abandoned cart
  - persisted unfinished purchase draft
  - dedicated “resume purchase” flow

---

## 15. Post-purchase workflow

### Starting state
- Logged-in user completed purchase modal submission
- Purchase records are `PENDING`

### Entry point
- End of `PurchaseModal` on `/pricing`

### Exact current step-by-step flow
1. User submits screenshot in `PurchaseModal`.
2. `/api/purchases` creates purchase record(s) with `PENDING`.
3. Modal closes through pricing page success handler.
4. Pricing page shows thank-you/pending-review message.
5. Purchased item may now display `Pending Review`.
6. User does not automatically gain content access.
7. Admin later reviews `/admin/purchases`.
8. If admin approves:
   - purchase becomes approved
   - start/end dates can be set
   - access becomes available through `hasBookAccess`
9. After approval, user can:
   - see book in My Library
   - access locked book/FLP content
10. If admin rejects:
   - purchase shows rejected state in settings history/admin side
   - access remains unavailable

### Screens/pages/modals visited
- `/pricing`
- `PurchaseModal`
- later:
  - `/settings` subscription tab can load purchases
  - `/my-library`
  - `/books/[bookId]`

### CTA shown at each step
- Immediately after submission:
  - no direct “start learning now” unlocked CTA unless demo/free content exists elsewhere

### State changes
- `PENDING` purchase created
- Later possibly `APPROVED` or `REJECTED`

### Route transitions
- Usually remains on `/pricing` after modal success
- No dedicated redirect to a post-purchase page

### Decision points
- Wait for approval
- Continue using free/demo content while waiting
- Revisit settings or library later

### Possible branch paths
- Branch A: admin approves -> access unlocks
- Branch B: admin rejects -> no unlock
- Branch C: user remains pending for some time

### What the user sees if they succeed
- Short-term success:
  - pending confirmation message only
- Final success after admin approval:
  - owned/unlocked states across library, my-library, book detail, FLP detail

### What the user sees if they fail / abandon / lack required state
- If rejected:
  - no access
  - rejection note can appear in purchase history contexts
- If still pending:
  - still mostly behaves like non-owner for access

### Friction points
- Purchase completion is not the same as content unlock
- No clear dedicated waiting-state destination

### Confusion points
- Users may assume payment proof submission equals purchase completion

### Wasted clicks
- User may revisit locked content before approval and still be blocked

### Repeated steps
- Re-checking library/books to see if access has appeared

### Weak CTA moments
- After submission, no strong “while you wait, do this” next step is present in the purchase flow itself

### Likely low-attention drop-off points
- Immediately after payment if access is not instant

### Places where current flow treats different users too similarly
- Pending users and free users are still similar in content access behavior

### Broken or incomplete flows found in code
- No dedicated post-purchase pending page
- No proactive “approval completed” user-facing route or in-app notification found in code

---

## Cross-scenario patterns from code

### Stronger current flows
- Logged-in owner continuing practice from dashboard or my-library
- Goal-selected users browsing personalized bundles/books
- Practice resume flow once the user is already inside learning mode

### Weaker current flows
- Anonymous free-practice discovery
- First-time signup when category selection is deferred
- Purchase journey for low-attention users
- Post-purchase waiting period

### Consistent structural issues seen across flows
- Many high-intent actions pass through extra layers:
  - homepage -> register -> getting-started -> onboarding -> practice
  - library -> book detail -> login -> book detail -> practice
  - book detail -> pricing -> modal -> pending -> later approval
- Access state is modeled carefully in code, but transition states are product-thin:
  - anonymous
  - free
  - pending purchaser
  - owner
- The code has real personalization by exam goal, but much of the surface still behaves generically across very different intent levels.
