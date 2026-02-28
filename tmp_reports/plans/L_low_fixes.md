# Low-Priority Fixes — Consolidated Plan

All issues are low priority. Group them by theme and tackle in any order. Each entry states the file, the exact location, and the precise change required.

---

## Security

### L1: Screenshot access not scoped to owner
**File:** `app/api/uploads/screenshots/[filename]/route.ts`

The filename format is `{userId}-{timestamp}.{ext}`. Any authenticated user who guesses or discovers a filename can fetch another user's payment screenshot. Admins legitimately need access to all screenshots; regular users should only access their own.

**Fix:**
1. After sanitizing the filename, split on `-` and take the first segment as the embedded `ownerId` (e.g. `const ownerId = sanitized.split('-')[0]`).
2. Check `session.user.role === 'ADMIN' || session.user.id === ownerId`. If neither, return `403 Forbidden`.
3. Add this check between the current auth check (line 19-22) and the extension validation (line 32).

---

## Cleanup

### L2: Delete dead `vercel.json`
**File:** `vercel.json` (project root)

The file contains a Vercel deployment config (`framework: nextjs`, `regions: bom1`) but the project deploys to Oracle Cloud via PM2 and Caddy. The file has no effect and is misleading.

**Fix:** Delete the file entirely.

---

### L6: Remove dead `PracticeState` and `TestState` interfaces
**File:** `types/index.ts`, lines 49-80

`PracticeState` (lines 49-64) and `TestState` (lines 66-80) are never imported anywhere. Both are superseded by local private interfaces inside `hooks/usePracticeMode.ts` and `hooks/useTestMode.ts`.

**Fix:** Delete lines 49-80 from `types/index.ts`. No consumers to update.

---

### L10: Move `prisma` CLI from dependencies to devDependencies
**File:** `package.json`, line 25

`prisma` (the CLI) is listed under `dependencies` at line 25 alongside `@prisma/client`. The CLI is only needed for migrations and schema generation, not at runtime.

**Fix:** Move `"prisma": "^7.4.1"` from the `dependencies` block to the `devDependencies` block. `@prisma/client` stays in `dependencies`.

---

## Performance

### L3: Wrap `usePracticeMode` return object in `useMemo`
**File:** `hooks/usePracticeMode.ts`, lines 207-219

The hook returns a new object literal on every render, causing every consumer that uses the return value as a dependency or passes it as props to re-render unnecessarily.

**Fix:** Add `useMemo` to the import list (it is not currently imported — the file only imports `useState`, `useCallback`, `useRef`). Wrap the return block in `useMemo`:

```ts
return useMemo(() => ({
  ...state,
  currentQuestion,
  totalQuestions: questions.length,
  results: resultsRef.current,
  reviewExplanations: reviewExplanationsRef.current,
  answerQuestion,
  showExplanationWithDelay,
  saveAndQuit,
  nextQuestion,
  previousQuestion,
  skip,
}), [
  state,
  currentQuestion,
  questions.length,
  answerQuestion,
  showExplanationWithDelay,
  saveAndQuit,
  nextQuestion,
  previousQuestion,
  skip,
]);
```

Note: `resultsRef.current` and `reviewExplanationsRef.current` are refs — they are stable references and do not need to be in the dependency array.

---

### L9: Standardize bcrypt cost to 10
**File 1:** `app/api/auth/register/route.ts`, line 31 — currently uses cost `12`
**File 2:** `app/api/settings/route.ts`, line 108 — currently uses cost `10`

Inconsistent cost factors mean registration hashes take significantly longer than password-change hashes. Standardize to `10` (the lower, already-deployed value) to avoid a regression for existing users on re-hash and to keep response times consistent.

**Fix:** In `register/route.ts` line 31, change `bcrypt.hash(password, 12)` to `bcrypt.hash(password, 10)`.

---

## Code Quality

### L4: Revoke `URL.createObjectURL` in `PurchaseModal`
**File:** `components/purchase/PurchaseModal.tsx`

`URL.createObjectURL(selected)` is called at line 60 inside `handleFileChange` but the resulting object URL is never revoked. This leaks memory for the lifetime of the page session, compounding on repeated file selections.

**Fix:**
1. Store the current preview URL in a `useRef` (e.g. `const previewUrlRef = useRef<string | null>(null)`).
2. In `handleFileChange`, before calling `URL.createObjectURL`, revoke any existing URL:
   ```ts
   if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
   const url = URL.createObjectURL(selected);
   previewUrlRef.current = url;
   setPreview(url);
   ```
3. In `handleClose` (lines 88-94), after `setPreview(null)`, add:
   ```ts
   if (previewUrlRef.current) {
     URL.revokeObjectURL(previewUrlRef.current);
     previewUrlRef.current = null;
   }
   ```

---

### L5: Move side effect out of `setTimeMs` updater in `useTimer`
**File:** `hooks/useTimer.ts`, lines 18-31

`onCompleteRef.current?.()` is called on line 24 inside the `setTimeMs` state updater function. React may invoke state updaters more than once in Strict Mode or concurrent rendering, causing the callback to fire multiple times. Side effects must not live inside state updaters.

**Fix:** Remove the callback call from inside `setTimeMs`. Instead, track completion separately:

```ts
const tick = useCallback(() => {
  if (mode === "countdown") {
    setTimeMs((prev) => {
      const next = prev - 100;
      return next <= 0 ? 0 : next;
    });
  } else {
    setTimeMs((prev) => prev + 100);
  }
}, [mode]);

// Stop the interval and fire the callback when countdown reaches zero
useEffect(() => {
  if (mode === "countdown" && timeMs <= 0 && isRunning) {
    setIsRunning(false);
    onCompleteRef.current?.();
  }
}, [timeMs, isRunning, mode]);
```

Remove the `setIsRunning(false)` and `onCompleteRef.current?.()` lines from inside the `setTimeMs` updater (lines 23-24).

---

### L7: Extract duplicated `pickExplanation` and `formatTime` to shared utilities

#### `pickExplanation` — duplicated in two files:
- `hooks/usePracticeMode.ts`, lines 29-33
- `app/test/results/[sessionId]/page.tsx`, lines 35-40

Both are identical in logic (pick one of two explanations at random, fall back to whichever exists). The practice page version has a slightly different type signature but the logic is the same.

**Fix:** Export `pickExplanation` from `lib/utils.ts`:
```ts
export function pickExplanation(
  e1: string | null | undefined,
  e2: string | null | undefined
): string | null {
  if (e1 && e2) return Math.random() < 0.5 ? e1 : e2;
  return e1 || e2 || null;
}
```
Update both call sites to import and use this shared version. Update `usePracticeMode.ts` to call `pickExplanation(q.explanation1, q.explanation2)`. Update `results/[sessionId]/page.tsx` to call `pickExplanation(q.explanation1, q.explanation2)`.

#### `formatTime` — duplicated in three places:
- `lib/utils.ts` lines 7-16 — formats as `mm:ss` or `h:mm:ss` (timer display format)
- `app/(main)/books/[bookId]/chapters/[chapterId]/practice/page.tsx` lines 400-406 — formats as `Xs` / `Xm Xs` (results summary format)
- `app/test/results/[sessionId]/page.tsx` lines 42-48 — same `Xs` / `Xm Xs` format as practice page

The `lib/utils.ts` version uses a different display format (mm:ss) than the two page-level versions (human-readable shorthand like "2m 30s"). The two page-level versions are identical to each other.

**Fix:** Add a second export to `lib/utils.ts` named `formatDuration` for the human-readable shorthand format:
```ts
export function formatDuration(ms: number): string {
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}m ${rem}s`;
}
```
Delete the local `formatTime` functions in `practice/page.tsx` (line 400-406) and `results/[sessionId]/page.tsx` (lines 42-48). Import and call `formatDuration` from `@/lib/utils` in both pages.

---

### L8: Extract shared `QuestionReviewCard` component
**File 1:** `app/(main)/books/[bookId]/chapters/[chapterId]/practice/page.tsx`, lines 466-559 (the question card rendered in the review loop)
**File 2:** `app/test/results/[sessionId]/page.tsx`, lines 223-318 (the question card rendered in the review loop)

Both render an identical card structure: question number header, status badge, question text with `MathText`, options list with correct/wrong/neutral coloring, and an explanation footer. The only differences are in how they receive data (practice uses index-based `result` object; test uses `TestAnswer` object).

**Fix:** Create `components/ui/QuestionReviewCard.tsx` with a unified props interface:
```ts
interface QuestionReviewCardProps {
  index: number;
  questionText: string;
  options: { key: string; text: string; isCorrect: boolean }[];
  selectedOption: string | null | undefined;
  explanation: string | null | undefined;
}
```
Move the shared JSX into this component. Replace the inline card JSX in both pages with `<QuestionReviewCard ... />`. Both pages already have access to all required data — it is purely a structural extraction.

---

### L11: Fix null check for `bestTest.score`
**File:** `app/(main)/books/[bookId]/chapters/[chapterId]/page.tsx`, line 80

```ts
{bestTest?.score !== undefined && (
```

`TestSession.score` is `Int?` in Prisma schema (line 165 of `prisma/schema.prisma`), meaning it can be `null` at the TypeScript level. The check `!== undefined` will pass when `score` is `null`, which would render `Best: null%`. The idiomatic check for "neither null nor undefined" is `!= null`.

**Fix:** Change line 80 from:
```ts
{bestTest?.score !== undefined && (
```
to:
```ts
{bestTest?.score != null && (
```

---

### L17: Log silent `.catch(() => {})` blocks
**Files and lines:**
- `app/(main)/pricing/page.tsx`, line 52
- `app/admin/settings/page.tsx`, line 49
- `app/admin/purchases/page.tsx`, line 60
- `hooks/useTestMode.ts`, line 98 (inner catch of the retry block)

All four silently swallow fetch errors with an empty catch. This makes it impossible to diagnose production failures.

**Fix:** In each case, replace `.catch(() => {})` or `catch {}` with a minimal console log:
```ts
.catch((err) => console.error('[ComponentName] fetch failed:', err))
```
or for try/catch blocks:
```ts
catch (err) { console.error('[useTestMode] answer persist failed:', err); }
```
This keeps the silent-failure behavior (no user-visible error) while still emitting diagnostic output in the browser console and server logs.

---

## Accessibility

### L12: Add `aria-label` to icon-only interactive elements
**File 1:** `components/layout/Topbar.tsx`
- Line 18-22: The hamburger menu `<button>` wrapping `<Menu>` icon has no `aria-label`. Add `aria-label="Open menu"`.
- Line 35-39: The theme toggle `<button>` wrapping `<Sun>`/`<Moon>` icon has no `aria-label`. Add a dynamic `aria-label={resolved === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}`.

**File 2:** `components/ui/Input.tsx`
- Line 45-52: The password visibility toggle `<button>` has no `aria-label`. Add `aria-label={showPassword ? 'Hide password' : 'Show password'}`.

---

## UX

### L13: Add mobile navigation to landing page
**File:** `app/(public)/page.tsx`, lines 32-37

The nav links (`Features`, `How it Works`, `Analytics`, `Reviews`) are wrapped in `<div className="hidden md:flex ...">`. On mobile, only the "Get Started" CTA button is visible — there is no way to navigate to page sections.

**Fix:** Add a mobile menu. Minimal approach:
1. Convert `LandingPage` to a client component (`"use client"`).
2. Add a `useState<boolean>` for mobile menu open state.
3. Add a hamburger button (`<Menu>` icon from lucide-react) that is `flex md:hidden`, positioned in the navbar next to the existing CTA.
4. Conditionally render the nav links in a dropdown panel below the navbar when open.

Alternatively, the nav links could be moved to the footer on mobile (no JS needed), but the interactive hamburger approach is more conventional.

---

### L18: Move admin redirect from render to `useEffect`
**Files:**
- `app/admin/purchases/page.tsx`, line 52: `if (session && session.user?.role !== "ADMIN") redirect("/dashboard");`
- `app/admin/settings/page.tsx`, line 35: `if (session && session.user?.role !== "ADMIN") redirect("/dashboard");`

Calling `redirect()` (from `next/navigation`) during the render phase of a client component is not supported and can cause hydration errors or silent failures in certain Next.js versions. The correct pattern for client components is to redirect inside a `useEffect`.

**Fix:** In both files, remove the inline `redirect()` call and replace with:
```ts
useEffect(() => {
  if (session && session.user?.role !== "ADMIN") {
    router.replace("/dashboard");
  }
}, [session, router]);
```
Add `useRouter` import from `next/navigation` and call `const router = useRouter()` at the top of each component. Remove the `redirect` import if it is no longer used elsewhere in the file.

---

## Infra

### L14: Update PostgreSQL tuning comment from 6GB to 24GB
**File:** `infra/setup.sh`, line 108 and line 118 (inside the heredoc)

The log message and the embedded comment both say "6GB RAM" but Oracle Cloud free tier provides 24GB. The tuning values themselves (`shared_buffers = 1536MB`, `effective_cache_size = 4GB`) are conservatively set for 6GB and are significantly underutilizing the actual memory.

**Fix (comment):** Change `log "Tuning PostgreSQL for 6GB RAM..."` (line 108) to `log "Tuning PostgreSQL for 24GB RAM..."` and change the heredoc comment `# ── EntryCracker tuning for 6GB RAM ──` (line 118) to `# ── EntryCracker tuning for 24GB RAM ──`.

**Fix (values):** Update the tuning parameters to reflect 24GB:
```
shared_buffers = 6GB               # ~25% of 24GB
effective_cache_size = 18GB        # ~75% of 24GB
maintenance_work_mem = 1536MB
work_mem = 32MB
wal_buffers = 64MB
max_worker_processes = 8
max_parallel_workers_per_gather = 4
max_parallel_workers = 8
max_parallel_maintenance_workers = 4
```
(Other values can remain unchanged.)

---

### L15: Install PM2 log rotation
**File:** `infra/setup.sh`, section 6 (lines 161-169)

PM2 logs grow unboundedly. Without rotation, `/home/ubuntu/.pm2/logs/` will fill the disk over time on a long-running server.

**Fix:** After `npm install -g pm2` (line 163), add:
```bash
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 50M
pm2 set pm2-logrotate:retain 7
pm2 set pm2-logrotate:compress true
log "PM2 log rotation configured"
```

---

### L16: Add success verification to backup cron
**File:** `infra/setup.sh`, lines 252-260 (the cron definition heredoc)

The backup cron command pipes `pg_dump` output directly to `gzip` and redirects to a file with no error checking. A silent failure (e.g. pg_dump authentication error, disk full) will produce an empty or corrupt `.sql.gz` file with no notification.

**Fix:** Replace the single-line backup command with a small inline script that verifies the output file is non-empty:
```bash
0 3 * * * ${APP_USER} bash -c 'DEST=${BACKUP_DIR}/db-$(date +\%Y\%m\%d-\%H\%M).sql.gz && pg_dump -U ${DB_USER} ${DB_NAME} | gzip > "$$DEST" && [ -s "$$DEST" ] && echo "Backup OK: $$DEST" || { echo "Backup FAILED" >&2; rm -f "$$DEST"; exit 1; }' >> /var/log/entrycracker-backup.log 2>&1
```
This logs success with the filename and removes corrupt/empty files on failure. The output goes to a dedicated log file for monitoring.

---

### L19: Enforce `Purchase.bookId`/`bundleType` mutual exclusivity at DB level
**File:** `prisma/schema.prisma`, `Purchase` model (lines 186-204)

Both `bookId` and `bundleType` are nullable. There is no constraint preventing a row where both are set or both are null. This invariant is currently enforced only in application code.

**Fix:** Add a PostgreSQL check constraint via a Prisma migration. Since Prisma does not support `CHECK` constraints in the schema DSL, add it as a raw SQL migration:

Create a new migration file (e.g. `prisma/migrations/YYYYMMDDHHMMSS_purchase_exclusivity/migration.sql`):
```sql
ALTER TABLE "Purchase"
ADD CONSTRAINT purchase_book_or_bundle_exclusive
CHECK (
  ("bookId" IS NOT NULL AND "bundleType" IS NULL) OR
  ("bookId" IS NULL AND "bundleType" IS NOT NULL)
);
```
Add a comment to the `Purchase` model in `schema.prisma` noting this constraint exists via raw migration so future maintainers are aware:
```
// DB-level CHECK constraint enforces that exactly one of bookId/bundleType is set.
// See migration: purchase_book_or_bundle_exclusive
```

---

### L20: Change `Purchase.approvedBy` from plain string to a User relation
**File:** `prisma/schema.prisma`, line 199: `approvedBy String?`

`approvedBy` stores a plain string (presumably an admin user ID or name) with no referential integrity. There is no way to join to the `User` record or enforce that the value corresponds to a valid admin user.

**Fix:** Add a proper relation:
1. Rename `approvedBy` to `approvedById` (keep as `String?`).
2. Add a relation field:
   ```prisma
   approvedById String?
   approver     User?   @relation("PurchaseApprover", fields: [approvedById], references: [id], onDelete: SetNull)
   ```
3. Add the back-relation on the `User` model:
   ```prisma
   approvedPurchases Purchase[] @relation("PurchaseApprover")
   ```
4. Generate and apply a migration: the column rename from `approvedBy` to `approvedById` requires a migration with `RENAME COLUMN`.
5. Update all API code that sets `approvedBy` (search for `approvedBy` in `app/api/admin/purchases/`) to set `approvedById` instead, using `session.user.id`.

---

## Plan Adjustments

- **L13 (Mobile landing nav)**: Skipped — already implemented in `components/layout/LandingNav.tsx` which has a hamburger menu with mobile dropdown.
- **L3 (useMemo)**: The return object also includes `clearSession` and `updateElapsedMs` which weren't in the original plan's dependency array. Added them.
- **L5 (useTimer)**: Timer uses 1000ms intervals (not 100ms as the plan stated). Fixed to match actual code.
- **L7 (pickExplanation)**: The shared version takes two string args `(e1, e2)` instead of a question object. Updated all call sites accordingly.
- **L19 (Purchase exclusivity)**: No `prisma/migrations/` directory exists — project doesn't use Prisma Migrate. Added the constraint as a comment in schema.prisma for manual application.
- **L20 (approvedBy rename)**: Applied as schema change + API code update. Migration needs manual application since no migrations directory exists.
