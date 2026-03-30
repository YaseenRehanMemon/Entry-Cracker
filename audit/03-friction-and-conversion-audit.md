# MCQ360 Friction and Conversion Audit

This audit redesigns current workflows for clarity, speed, and conversion while staying realistic to the current product surface and codebase.

It uses:
- [01-page-inventory.md](/home/yaseen/projects/Entry-Cracker/audit/01-page-inventory.md)
- [02-flow-analysis.md](/home/yaseen/projects/Entry-Cracker/audit/02-flow-analysis.md)
- implemented code paths in the app

## Executive view

### Current product pattern
- The product already has three useful assets:
  - public browseable catalog
  - real free-demo chapter support
  - strong logged-in continuation flows for existing learners
- The weakest area is the new-user conversion arc:
  - homepage is broad
  - free value is not delivered fast enough
  - category selection is delayed until after signup
  - purchase is manual and high-friction
  - pending buyers are not meaningfully moved into a “while you wait” flow

### Core redesign principle
- Show relevance first
- Show one obvious next step
- Reuse remembered category everywhere
- Use free content to prove value before pricing
- Move pricing to the moment of intent, not before proof
- Treat free users, owners, pending buyers, and returning learners differently

---

## 1. First-time visitor

### 1. Current flow summary
- Lands on `/`
- Sees general homepage
- Can choose `Get Started Free` or `Browse Library`
- Category relevance is visible later, not immediately

### 2. Main problem
- The homepage is too broad for low-attention ad traffic.
- The first-click decision is between account creation and browsing, not between obvious user intents.

### 3. Recommended improved flow
- The first screen should become a fast routing layer:
  - choose exam
  - start free practice
  - browse library
- Keep the long homepage content lower on the page for credibility, not as the first required reading experience.

### 4. Ideal step order
1. Arrive on homepage
2. Immediately see exam relevance
3. Choose exam or continue if already inferred
4. Click a specific CTA
5. Land in either free practice or exam-filtered library

### 5. Ideal page transitions
- `/` -> `/mdcat` or `/ecat` or exam-filtered `/library`
- `/` -> selected book free chapter detail or practice entry if already logged in

### 6. Ideal CTA strategy
- Replace generic top-level language with:
  - `Start Free MDCAT Practice`
  - `Start Free ECAT Practice`
  - `Browse MDCAT Books`
  - `Browse ECAT Books`

### 7. Ideal personalization strategy
- Use source context and first click to infer exam intent.
- If the user clicks into MDCAT once, reuse that preference in CTA labels and library preselection.

### 8. When to show free content
- Immediately after exam choice
- Above pricing
- As the main “proof” path for new traffic

### 9. When to show pricing
- After free-content discovery
- On locked-book detail
- On clear purchase intent moments

### 10. When to show library / continue learning
- Library after exam intent is known
- Continue learning only for recognized logged-in users

### 11. How to reduce clicks
- Let homepage route directly into exam-filtered browse or free practice
- Remove unnecessary detour from broad homepage to broad library

### 12. How to reduce reading burden
- Use short headline + exam chips + one primary CTA
- Move long explanatory sections below the first action zone

### 13. How to improve trust
- Show:
  - number of MCQs
  - book sources
  - free chapters available
  - real practice preview

### 14. Why this change is better
- It matches low-attention user behavior: identify self, click once, see value fast.

### 15. Expected effect on conversion, engagement, and retention
- Higher homepage-to-action conversion
- More free-practice starts
- Lower bounce from ad traffic

---

## 2. First-time signup

### 1. Current flow summary
- Homepage -> `/register`
- Register form
- Post-signup onboarding modal later asks for exam category

### 2. Main problem
- Signup asks for account info before asking the question that matters most to the product journey: which exam the user cares about.

### 3. Recommended improved flow
- Put exam choice before or inside signup.
- Keep signup short and purpose-linked.

### 4. Ideal step order
1. Choose exam
2. See promise tied to that exam
3. Create account
4. Land in exam-personalized getting-started or free chapter

### 5. Ideal page transitions
- `/` -> exam-specific landing or exam-selected signup
- `/register?goal=MDCAT` -> `/getting-started` or direct free-practice handoff

### 6. Ideal CTA strategy
- Use:
  - `Create Free MDCAT Account`
  - `Create Free ECAT Account`

### 7. Ideal personalization strategy
- Carry chosen goal through signup query state and save it at account creation or immediate post-auth commit.

### 8. When to show free content
- Directly after signup as the first next step

### 9. When to show pricing
- Not during signup

### 10. When to show library / continue learning
- Show free-practice first
- Show library as secondary browse option

### 11. How to reduce clicks
- Avoid signup -> getting-started -> forced modal -> then actual learning

### 12. How to reduce reading burden
- Short form plus one sentence:
  - “Create your account to save progress and unlock free chapters.”

### 13. How to improve trust
- Explain why account creation matters:
  - save progress
  - continue later
  - unlock demo chapters

### 14. Why this change is better
- Signup becomes part of the learning journey, not a detached admin step.

### 15. Expected effect on conversion, engagement, and retention
- Better register completion
- Higher first-session practice start rate
- Lower confusion immediately after signup

---

## 3. No-category user

### 1. Current flow summary
- Logged-in users with no `academicGoals` see a blocking onboarding modal on `(main)` routes.

### 2. Main problem
- The category step exists, but it happens as an interruption after login rather than as a fast identity choice before the user tries to do something.

### 3. Recommended improved flow
- Keep the category requirement, but convert it from an interruption into a routing step with immediate payoff.

### 4. Ideal step order
1. Ask exam
2. Save exam
3. Immediately show exam-specific next step

### 5. Ideal page transitions
- no-goal state -> lightweight goal selector -> exam-filtered destination

### 6. Ideal CTA strategy
- Use purpose-driven buttons:
  - `I’m Preparing for MDCAT`
  - `I’m Preparing for ECAT`
  - `I’m Preparing for NET`

### 7. Ideal personalization strategy
- Persist goal everywhere:
  - homepage
  - library
  - pricing
  - dashboard
  - getting-started

### 8. When to show free content
- Immediately after goal save

### 9. When to show pricing
- Only after the user sees the relevant free/demo content

### 10. When to show library / continue learning
- Library if they want to browse
- continue learning only if prior progress exists

### 11. How to reduce clicks
- Save goal once and immediately route to best next action

### 12. How to reduce reading burden
- Remove long welcome explanation from the critical first action

### 13. How to improve trust
- Tell the user why the category matters:
  - “We’ll show the right books and packs first.”

### 14. Why this change is better
- The required step becomes useful, not blocking.

### 15. Expected effect on conversion, engagement, and retention
- Faster activation
- Less post-login drop-off

---

## 4. Category-selected user

### 1. Current flow summary
- Receives limited personalization:
  - pricing emphasis
  - library preselection
  - getting-started filtering

### 2. Main problem
- Personalization exists but is too light.

### 3. Recommended improved flow
- Treat selected category as the product’s primary context.

### 4. Ideal step order
1. Load remembered category
2. Personalize first CTA
3. Show relevant free and paid options in order

### 5. Ideal page transitions
- Logged-in goal-known user -> goal-specific dashboard or library state

### 6. Ideal CTA strategy
- Replace generic CTAs with:
  - `Continue MDCAT Practice`
  - `View My MDCAT Books`
  - `Unlock Full MDCAT Pack`

### 7. Ideal personalization strategy
- Reuse goal in:
  - nav label
  - dashboard hero
  - library default exam
  - pricing defaults
  - getting-started

### 8. When to show free content
- If user is still free, show goal-matched free chapters first

### 9. When to show pricing
- If user hits a locked boundary within their selected exam

### 10. When to show library / continue learning
- Continue learning first for active learners
- library first for low-activity users

### 11. How to reduce clicks
- Put category-specific destination at the first logged-in touchpoint

### 12. How to reduce reading burden
- Show short exam-specific microcopy instead of generic prep copy

### 13. How to improve trust
- Make the app feel like it remembers them

### 14. Why this change is better
- Familiarity and relevance increase perceived product quality

### 15. Expected effect on conversion, engagement, and retention
- Better repeat engagement
- Better pack conversion from relevant pricing

---

## 5. Free browser

### 1. Current flow summary
- Can browse library and books
- Free-demo promise exists
- Logged-out users still hit auth before actual practice

### 2. Main problem
- Free value is visible but not fast enough to start.

### 3. Recommended improved flow
- Make free-demo paths explicit and direct.

### 4. Ideal step order
1. Show free-demo items first inside selected exam
2. Let user click one free chapter CTA
3. Require account only at the moment progress/save matters, or at least route directly into the selected demo after auth

### 5. Ideal page transitions
- library -> free-demo book -> selected free chapter
- if login required:
  - free chapter CTA -> login -> free chapter directly

### 6. Ideal CTA strategy
- Use:
  - `Start Free Chapter`
  - `Try 20 Free MCQs`
  - `Practice Free Demo`

### 7. Ideal personalization strategy
- Sort free-demo content by selected or inferred exam

### 8. When to show free content
- Before pricing
- Before account-heavy asks

### 9. When to show pricing
- After the user sees locked continuation inside that same book or exam path

### 10. When to show library / continue learning
- Library for browsing
- Continue learning only after user becomes recognized and active

### 11. How to reduce clicks
- Deep-link free CTA to the free chapter, not just the book detail

### 12. How to reduce reading burden
- Replace broad book copy with “Free chapter available” + MCQ count

### 13. How to improve trust
- Show exactly what is free:
  - chapter count
  - question count

### 14. Why this change is better
- Users feel proof before payment pressure.

### 15. Expected effect on conversion, engagement, and retention
- More free-practice starts
- Higher account creation from demonstrated value

---

## 6. Purchase-intent user

### 1. Current flow summary
- Often routed into broad pricing surface
- Manual payment flow with screenshot upload
- Access stays pending after purchase submission

### 2. Main problem
- Purchase intent is real, but the path is still long and cognitively heavy.

### 3. Recommended improved flow
- Narrow the purchase view based on the user’s actual intent.

### 4. Ideal step order
1. Show the exact item user came for
2. Show best-value alternative
3. Show single clear recommended action
4. Open purchase modal
5. Show pending-confirmation with what happens next

### 5. Ideal page transitions
- book intent -> focused pricing state
- pack intent -> focused pricing state
- focused pricing -> modal

### 6. Ideal CTA strategy
- Specific CTAs:
  - `Unlock This Book`
  - `Unlock Full MDCAT Pack`
  - `Unlock Full Access`

### 7. Ideal personalization strategy
- Use:
  - selected exam
  - current item
  - owned content
  - pending purchases

### 8. When to show free content
- If the item has a free chapter, show it before or beside pricing

### 9. When to show pricing
- At the locked boundary
- Keep full pricing page for comparison, but default into focused mode

### 10. When to show library / continue learning
- Not during purchase unless user backs out

### 11. How to reduce clicks
- Keep user in focused item purchase state
- Avoid broad re-browse unless requested

### 12. How to reduce reading burden
- Show one recommendation and one alternative
- Avoid three equally weighted options in the first purchase moment

### 13. How to improve trust
- Add clear payment steps and expected approval timing in short bullets
- Keep WhatsApp support visible

### 14. Why this change is better
- High-intent users need confidence and speed, not more comparison work.

### 15. Expected effect on conversion, engagement, and retention
- Higher checkout completion
- Lower pre-purchase abandonment

---

## 7. Already-paid user

### 1. Current flow summary
- Stronger than new-user flows
- Can access My Library and unlocked books
- Can continue from dashboard/library

### 2. Main problem
- Some surfaces still feel generic and commerce-heavy instead of ownership-aware.

### 3. Recommended improved flow
- Shift first prompts away from buying and toward continuing, exploring owned content, and upgrading only when relevant.

### 4. Ideal step order
1. Recognize ownership
2. Offer continue learning
3. Offer owned library
4. Offer expansion only as secondary action

### 5. Ideal page transitions
- login or revisit -> dashboard -> continue or my-library

### 6. Ideal CTA strategy
- Use:
  - `Continue Practice`
  - `View My Library`
  - `Start Full Paper`

### 7. Ideal personalization strategy
- Owned content should modify homepage, library, and pricing:
  - owned books first
  - hide irrelevant buy prompts
  - show “already included” clearly

### 8. When to show free content
- Not as the main primary path once the user owns content

### 9. When to show pricing
- Only when they explore locked content outside ownership

### 10. When to show library / continue learning
- Immediately on dashboard and nav

### 11. How to reduce clicks
- Put continue-learning CTA first

### 12. How to reduce reading burden
- Replace explanatory upsell language with direct ownership-aware actions

### 13. How to improve trust
- Make ownership visible and stable across pages

### 14. Why this change is better
- Owners should feel the product is working for them, not still selling to them.

### 15. Expected effect on conversion, engagement, and retention
- Higher retention
- Better session restart rate

---

## 8. Returning learner

### 1. Current flow summary
- Dashboard resume and recent-learning flows already exist
- Practice resume prompt also exists

### 2. Main problem
- Continuation is good, but not always the first or most obvious action across all surfaces.

### 3. Recommended improved flow
- Make “continue” the dominant action wherever resume data exists.

### 4. Ideal step order
1. Detect unfinished session
2. Surface continue first
3. Show alternate routes second

### 5. Ideal page transitions
- revisit -> dashboard -> resume route directly

### 6. Ideal CTA strategy
- `Continue Practice`
- `Resume Full Paper`
- `Continue [Book/Chapter]`

### 7. Ideal personalization strategy
- Use:
  - last active chapter
  - current exam
  - owned book set

### 8. When to show free content
- Only if user has no active owned/started path

### 9. When to show pricing
- Not in primary position for an active learner

### 10. When to show library / continue learning
- Continue learning first
- library second

### 11. How to reduce clicks
- Direct resume CTA should route straight into active session

### 12. How to reduce reading burden
- Compress dashboard hero into one main action and one secondary action

### 13. How to improve trust
- Show saved progress clearly

### 14. Why this change is better
- Returning learners are intent-rich and should not re-navigate the product.

### 15. Expected effect on conversion, engagement, and retention
- Better day-to-day return rate
- Higher practice completion

---

## 9. Repeat buyer

### 1. Current flow summary
- Partial owners browse more content through the same generic pricing structure

### 2. Main problem
- The product does not clearly separate “expand my library” from “buy for the first time.”

### 3. Recommended improved flow
- Make repeat-buy flow upgrade-aware and ownership-aware.

### 4. Ideal step order
1. Detect existing owned set
2. Show target locked item
3. Compare:
   - buy this item
   - upgrade to pack
   - upgrade to full access
4. Present one recommendation based on gap and value

### 5. Ideal page transitions
- owned-content context -> target locked item -> focused upsell state

### 6. Ideal CTA strategy
- Use:
  - `Add This Book`
  - `Upgrade to Full MDCAT Pack`
  - `Upgrade to Full Access`

### 7. Ideal personalization strategy
- Calculate recommendation from:
  - current owned books
  - target book’s exam
  - price gap vs bundle/full access

### 8. When to show free content
- If locked target has demo chapters, show as proof first

### 9. When to show pricing
- At the targeted book detail level, not only generic pricing page

### 10. When to show library / continue learning
- Keep owned library accessible but secondary during active repeat-buy intent

### 11. How to reduce clicks
- Avoid forcing repeat buyers to scan full catalog again

### 12. How to reduce reading burden
- Summarize tradeoff in one line

### 13. How to improve trust
- Explicitly show what they already own and what this purchase adds

### 14. Why this change is better
- Repeat buyers need clarity on value delta, not general merchandising.

### 15. Expected effect on conversion, engagement, and retention
- More cross-sell and upgrade conversion

---

## 10. Dropped-off returning user

### 1. Current flow summary
- Abandoned purchase/cart intent is not meaningfully persisted
- Returning user re-enters generic flow

### 2. Main problem
- Warm intent is lost too easily.

### 3. Recommended improved flow
- Reconstruct last meaningful intent from available signals:
  - callback URL
  - goal
  - pending purchases
  - last visited locked book
  - active sessions

### 4. Ideal step order
1. Recognize whether user is:
   - active learner
   - pending purchaser
   - recent locked-content browser
2. Route first CTA accordingly

### 5. Ideal page transitions
- returning user -> dashboard or focused pricing state depending on last meaningful intent

### 6. Ideal CTA strategy
- Use:
  - `Continue Practice`
  - `Complete Your Purchase`
  - `Return to This Book`

### 7. Ideal personalization strategy
- Use session and purchase state before rendering generic prompts

### 8. When to show free content
- For users who dropped before purchase but never tried demo, show demo again before price

### 9. When to show pricing
- If user had clear recent purchase intent or pending purchase state

### 10. When to show library / continue learning
- Continue first if they already learned
- library if they never engaged deeply

### 11. How to reduce clicks
- Send them back to last meaningful context

### 12. How to reduce reading burden
- Replace generic re-entry with one personalized card and one secondary option

### 13. How to improve trust
- Acknowledge state honestly:
  - “Your payment is pending review”
  - “You were practicing this chapter”

### 14. Why this change is better
- It preserves intent without deceptive urgency.

### 15. Expected effect on conversion, engagement, and retention
- Better recovery of abandoned buyers and dormant learners

---

## Homepage messaging audit

### Is homepage messaging too generic?
- Yes, for low-attention ad traffic.
- The page is credible, but the first interaction layer is too broad relative to the likely intent of paid social traffic.

### What should “Get Started” become?
- Logged out unknown visitor:
  - `Start Free Practice`
- Logged-in active learner:
  - `Continue Practice`
- Logged-in owner:
  - `View My Library`
- Goal-selected free user:
  - `Start Free MDCAT Practice`
  - `Start Free ECAT Practice`
- Goal-selected locked user at purchase intent:
  - `Unlock Full MDCAT Pack`
  - `Unlock Full ECAT Pack`

### How category should be remembered and reused everywhere
- Save once to `academicGoals`
- Reuse on:
  - homepage CTA wording
  - landing-page default section
  - library default exam filter
  - dashboard copy
  - getting-started recommendations
  - pricing recommendation order

### How owned content should change homepage/library/purchase prompts
- Homepage for logged-in owner:
  - `Continue Practice`
  - `View My Library`
- Library:
  - owned books first
  - locked books clearly second
- Pricing:
  - suppress generic hard-sell for already included items
  - show upgrade framing only when content is outside current ownership

### How to make flows feel faster without adding deception
- Route directly to the most relevant next step
- Show one obvious action above all others
- Preselect remembered category
- Deep-link free-demo CTAs into the actual free chapter path
- Use concise UI copy instead of long generic blocks

### Ethical conversion ideas only
- Lead with real free proof
- Use honest recommendation framing
- Explain why account creation is needed
- Explain payment review timing clearly
- Never imply instant unlock if admin approval is still required

---

## Top 10 UX/conversion problems

1. Homepage is too generic for low-attention Instagram/Meta traffic.
2. First meaningful category selection happens after signup, not before value routing.
3. `Get Started Free` leads to account creation, not directly to free practice.
4. Free-demo discovery exists, but free-demo entry still requires too many clicks.
5. Logged-out users cannot be returned directly into the selected free chapter after auth.
6. Pricing flow is too broad for high-intent single-item buyers.
7. Manual payment flow is long and unlock is delayed, but the post-purchase state is underdesigned.
8. Pending buyers are not given a strong “what next while you wait” flow.
9. Partial owners and repeat buyers are treated too much like first-time buyers.
10. Abandoned intent is not well preserved for returning users.

## Top 10 Highest-Impact Fixes

1. Make homepage first action exam-specific and specific-CTA driven.
2. Move category choice before or inside signup, not only after signup.
3. Change top CTA language from generic `Get Started` to specific intent CTAs.
4. Deep-link free-demo CTA to the actual demo chapter path.
5. Preserve demo intent across login and return users directly to the chosen free chapter.
6. Default pricing into a focused mode based on the item the user came from.
7. Show one recommended purchase option first, with one clear alternative.
8. Add a real pending-purchase next-step experience that points users to demos, library, or status.
9. Make owned-content state dominate dashboard and homepage prompts for existing buyers.
10. Re-enter returning users into their last meaningful context: continue, pending purchase, or locked target content.
