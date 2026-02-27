# EntryCracker — Complete UI System Redesign

---

## PHASE 1: FULL UI AUDIT

---

### 1.1 Global System Issues

| Issue | Details |
|-------|---------|
| **Inconsistent spacing scale** | `space-y-3`, `space-y-4`, `space-y-5`, `space-y-6` used interchangeably across pages with no logic. Dashboard uses `space-y-6`, Library uses `space-y-5`, Analytics uses `space-y-6`, Mock Tests uses `space-y-6`. No rhythm. |
| **Card-itis** | Every piece of content is wrapped in a `Card` component with `shadow-md`, `border`, and `rounded-xl`. Stat blocks, navigation items, content sections, option buttons — all cards. Creates visual noise where nothing stands out. |
| **Shadow overuse** | `shadow-md` is the default on cards, buttons, toasts, timer pills, active nav items. `hover:shadow-lg` on every interactive element. Shadows should indicate elevation hierarchy — when everything has shadow, nothing has elevation. |
| **Inconsistent border-radius** | `rounded-lg` (buttons, inputs, nav items), `rounded-xl` (cards, MCQ options), `rounded-2xl` (containers, bottom nav), `rounded-[8px]` (admin nav), `rounded-[10px]` (toasts), `rounded-full` (badges, progress bars). 6 different radius values with no system. |
| **Gratuitous hover animations** | `hover:-translate-y-0.5` on cards, buttons, MCQ options. Lift-on-hover is a decorative pattern that feels playful, not engineered. A serious exam platform should use color/border state changes, not bouncing elements. |
| **Glassmorphism overuse** | `backdrop-blur-xl` on Sidebar, Topbar, BottomNav, and landing page. Three simultaneous blurred surfaces is a performance cost for a visual trend that doesn't serve the product. |
| **Gradient primary button** | `bg-gradient-to-r from-[#1B2A4A] to-[#2563EB]` — gradients on primary buttons are decorative. A serious platform uses flat, solid buttons. |
| **Glow effects on progress bars** | Custom `shadow-[0_0_6px_rgba(...)]` glow on every progress bar. This is gamification styling, not engineering styling. |
| **No container width system** | `max-w-[720px]`, `max-w-[960px]`, `max-w-[1200px]`, `max-w-2xl`, `max-w-lg`, `max-w-sm` — 6+ arbitrary max-widths with no grid system. |
| **Inconsistent component padding** | Cards use `p-4` (compact), `p-5` (default), `p-6` (some pages). Sections use `px-4 lg:px-8`, `px-4 lg:px-6`, `px-5`, `px-3`. No rule governs when to use which. |

---

### 1.2 Page-by-Page Audit

#### Dashboard (`/dashboard`)

| Problem | Location |
|---------|----------|
| **Stat cards have left border-l-4 + shadow-md + border + rounded-xl** | 4 stat cards at top. Triple visual treatment (color border + shadow + border) is redundant. Pick one. |
| **"Continue Learning" cards use border-l-4 accent + shadow + hover lift** | These are navigation links. They don't need card treatment — a simple list row with hover background would be cleaner and faster to scan. |
| **Two-column grid uses `grid-cols-5`** | 3/5 + 2/5 split is awkward. Should be 3/5 = 60% but rendered as fractional grid. Use proper percentage or 8/12 + 4/12. |
| **"Weak Areas" section uses error-bg background** | Alert-style colored backgrounds for persistent content creates alarm fatigue. Use neutral surface with a small color indicator. |
| **Greeting section has date badge hidden on mobile** | The date is useful context. Hiding it on mobile saves almost no space. |
| **Empty state icon is `h-20 w-20`** | Oversized. Empty states should be understated, not dominating. |
| **Mixed vertical spacing** | `space-y-6` main, `space-y-5` within sections, `gap-5` grid, `gap-3` stat grid. 4 different spacing values in one page. |

#### Library (`/library`)

| Problem | Location |
|---------|----------|
| **Book cards are overly complex** | Each card has: color thumbnail (w-20 gradient), content area, right stat panel (hidden on mobile), progress bar, 3 badges, lock icon. Too many elements fighting for attention. |
| **min-h-[140px] fixed height** | Arbitrary minimum height creates uneven cards when content varies. |
| **Right stats panel hidden on mobile** | Progress % and accuracy are the most important data points — hiding them on mobile defeats the purpose. |
| **Badge overuse** | Subject badge + chapter count badge + MCQ count badge per card. Three badges per item is noise. |
| **Inconsistent spacing** | `space-y-5` main, `space-y-3` book list, `p-4 md:p-5` content, `px-5` right stats. |

#### Book Detail (`/books/[bookId]`)

| Problem | Location |
|---------|----------|
| **Chapter table uses `grid-cols-12`** | 12-column grid for a simple 5-column table. Overengineered layout approach for tabular data. |
| **Desktop header hidden on mobile** | Table headers disappear on mobile, leaving data without context. |
| **4 stat cards at top repeat library info** | Total MCQs, Solved, Accuracy, Mastery — these should be a compact inline bar, not 4 separate cards with shadows. |
| **Breadcrumb is `text-body-sm`** | Too prominent. Breadcrumbs should be minimal wayfinding, not content. |

#### Chapter Detail (`/books/[bookId]/chapters/[chapterId]`)

| Problem | Location |
|---------|----------|
| **max-w-2xl arbitrarily narrow** | This page has very little content (2 mode cards + progress). The narrow width makes it feel empty, not focused. |
| **Mode selection cards are interactive cards with hover lift** | Two large cards for two options. This is a simple binary choice — it doesn't need cards with shadows and animations. A cleaner pattern: two prominent buttons or a compact selection panel. |
| **Progress section uses overline label "Your Progress"** | Overline text is `0.6875rem` — too small to introduce an important section. |

#### Practice Mode (`/books/[bookId]/chapters/[chapterId]/practice`)

| Problem | Location |
|---------|----------|
| **Top bar is too complex** | Back button + counter + timer pill + exit button all in one row. On mobile, 4 items in `justify-between` creates cramped layout. |
| **Question card has too many elements** | Difficulty badge + exam tags + question text + options + tags section. 5 distinct zones in one card. |
| **`mb-4`, `mb-5`, `mb-6` mixed** | Three different bottom margins in sequence (top bar mb-4, progress mb-6, card mb-6). |
| **Explanation section is visually disconnected** | After answering: result indicator + explanation box + AI toggle + AI box — 4 separate visual blocks. Should be one cohesive section. |
| **Completion screen centers everything** | `text-center` with `py-10 space-y-6` creates a floating island. Doesn't feel like part of the same interface. |
| **MCQ options hover-lift** | `-translate-y-0.5` on hover. In an exam context, options should feel grounded and stable, not bouncy. |

#### Test Mode (`/books/[bookId]/chapters/[chapterId]/test`)

| Problem | Location |
|---------|----------|
| **Two-panel layout has wrong proportions** | Main area `lg:w-[65%]` + palette `w-60` (240px). On a 1200px container, that's 780px + 240px + 24px gap = 1044px. Leaves 156px unused. Proportions are off. |
| **Question palette is `sticky top-20`** | `top-20` (80px) is arbitrary. Should align to the actual topbar height (56px) + spacing. |
| **Submit modal uses `fixed overlay with blur`** | A full-screen modal for "are you sure?" is heavy-handed. A simpler confirmation pattern would maintain flow. |
| **Mobile palette toggle is separate from navigation** | On mobile, you get: prev/next buttons + palette toggle button. The palette appears between question and navigation, breaking spatial flow. |
| **Navigation buttons are ghost variant** | Ghost buttons for critical navigation (next/previous question) have too little visual weight. |

#### Test Results (`/test/results/[sessionId]`)

| Problem | Location |
|---------|----------|
| **SVG donut chart is custom-built** | A large decorative donut chart takes up prime screen space. The score number is more important than the chart. |
| **`max-w-[720px]` different from test mode `max-w-[960px]`** | Results page is narrower than the test page. Width inconsistency breaks spatial continuity. |
| **Collapsible question review uses ChevronDown** | Accordion pattern for reviewing answers adds click overhead. Consider showing all questions expanded by default. |
| **3 stat cards (Correct, Wrong, Time) are grid-cols-3** | At small sizes, three cards in a row get cramped. Time doesn't need equal visual weight as correct/wrong. |

#### Analytics (`/analytics`)

| Problem | Location |
|---------|----------|
| **Copy-paste layout from Dashboard** | Same `grid-cols-5` two-column layout, same stat card pattern. No differentiation in information architecture. |
| **Weekly Goal card has gradient background** | `from-[#0B1120] to-[#1A2540]` — a dark card in a light page creates jarring contrast and feels like a marketing block. |
| **Difficulty breakdown uses `grid-cols-3`** | Three cards for Easy/Medium/Hard. A horizontal bar chart or stacked bar would convey the same info in less space. |
| **Subject performance is just progress bars** | Name + bar + percentage. No spark of insight. Should show trend, comparison, or relative standing. |

#### Mock Tests (`/mock-tests`)

| Problem | Location |
|---------|----------|
| **"Quick Start" cards look like feature cards** | Icon box + heading + description for "Chapter Test" and "Subject Test". These are just two links — they don't need card-level promotion. |
| **Recent results use `!p-0 divide-y`** | Overriding card padding with `!p-0` is a code smell. The card component shouldn't be used here if its defaults are wrong. |
| **Score badges have inconsistent color logic** | Color based on score thresholds that aren't documented. |

#### Settings (`/settings`)

| Problem | Location |
|---------|----------|
| **Active tab uses `bg-accent text-white shadow-md`** | Tabs should indicate state with minimal style (underline or background tint), not full button treatment with shadows. |
| **Form layout is basic `space-y-4`** | No field grouping, no sections, no visual hierarchy between form areas. |
| **Toggle switches are custom with `w-11 h-6`** | Small, non-standard toggle size. |

#### Landing Page (`/`)

| Problem | Location |
|---------|----------|
| **Over-designed hero** | Floating animated badges, gradient buttons, backdrop-blur header, glassmorphism stats. Too many visual effects competing. |
| **Stats section and features section use different grid patterns** | Stats: `grid-cols-3`. Features: `grid-cols-3`. Subject cards: `grid-cols-2 md:grid-cols-4`. No consistent grid. |
| **Footer uses hardcoded dark color `#0B1120`** | Should use theme tokens. |
| **Too many CTAs** | "Get Started Free", "Browse Library", another CTA in footer. Three CTAs dilute urgency. |

#### Auth Pages (`/login`, `/register`)

| Problem | Location |
|---------|----------|
| **Left panel gradient orbs** | Decorative floating gradient circles. Adds visual noise without information. |
| **Card container is `max-w-[480px] p-8 md:p-10`** | Inconsistent with rest of app's card padding (`p-4`/`p-5`). |
| **"OR CONTINUE WITH" divider** | Full-caps divider with horizontal rules is a dated pattern. |
| **Register puts Google first, Login puts form first** | Inconsistent ordering creates cognitive friction. |

#### Admin Pages

| Problem | Location |
|---------|----------|
| **Admin sidebar is `w-60` while main sidebar is `w-64`** | 4px width difference between two sidebars. Should be identical. |
| **Admin uses `px-4 lg:px-6` while main uses `px-4 lg:px-8`** | Different horizontal padding between admin and main layout. |
| **Tables use raw HTML without consistent styling** | No shared table component. Each admin page builds its own table with slightly different padding and styles. |
| **User management table overflows on tablet** | `overflow-x-auto` is a band-aid. The table should be responsive. |

---

### 1.3 Component-Level Issues

| Component | Issues |
|-----------|--------|
| **Card** | Used for everything. No guidance on when NOT to use. Default shadow-md is too heavy for most cases. Glass variant adds unnecessary complexity. |
| **Button** | Gradient primary is decorative. `hover:-translate-y-0.5` lift is playful. Size scale (sm/md/lg) has only 3px height difference between sm and md (36px vs 40px) — too similar. |
| **Input** | `h-12` (48px) is tall for a data-dense application. Standard is 36-40px. |
| **Badge** | `font-bold` on badges is too heavy. Badges should be quiet metadata, not shouting. |
| **MCQOption** | Hover lift, shadow-sm default, shadow-md hover. An exam option should feel stable and trustworthy, not animated. |
| **ProgressBar** | Glow shadow effect on every bar. `h-2.5` default is thick. |
| **Timer** | Pill variant has `shadow-md` — unnecessary depth on an inline element. |
| **QuestionPalette** | `hover:scale-105` is gamified. Grid of 5 columns doesn't adapt to question count. |
| **EmptyState** | `py-16` is excessive whitespace. `w-24 h-24` icon container is oversized. |
| **Toast** | `rounded-[10px]` — non-standard radius outside the system. |
| **Sidebar** | `backdrop-blur-xl` with 80% opacity is expensive and unnecessary for a persistent nav element. |
| **Topbar** | `shadow-sm` + `backdrop-blur-xl` + `border-b` — triple treatment for a simple header bar. |
| **BottomNav** | `rounded-2xl` floating pill shape. `shadow-lg` is heavy. Floating bottom nav wastes 12px on each side + 12px bottom. |

---

## PHASE 2: THE NEW DESIGN SYSTEM

---

### 2.1 Design Principles

1. **Subtract, don't add.** Every shadow, border, gradient, and animation must justify its existence.
2. **Flat by default, elevated by exception.** Surfaces are flat. Only modals and popovers get shadows.
3. **Structure through space, not decoration.** Use whitespace and alignment to create hierarchy, not borders and cards.
4. **Density over decoration.** Show more information in less space. Reduce padding, increase content ratio.
5. **Stable interactions.** Hover states use color shifts, not transforms. Nothing bounces or lifts.

---

### 2.2 Grid System

#### Container Widths (3 tiers only)

| Token | Value | Use Case |
|-------|-------|----------|
| `--container-narrow` | `680px` | Practice mode, chapter detail, test results review |
| `--container-default` | `960px` | Dashboard, analytics, settings, most pages |
| `--container-wide` | `1120px` | Test mode (with sidebar palette), admin tables |

**Rules:**
- All containers center with `mx-auto`
- Horizontal page padding: `px-5 lg:px-8` (consistent everywhere)
- Never use arbitrary `max-w-[xxx]` values

#### Column System

Use a **12-column grid** for layouts, but only these splits:

| Split | Columns | Use Case |
|-------|---------|----------|
| Full | 12 | Single-column content |
| 8 + 4 | 66% + 33% | Dashboard (main + aside), Analytics |
| 7 + 5 | 58% + 42% | Test mode (question + palette) |
| 6 + 6 | 50% + 50% | Two equal columns, auth layout |
| 4 + 4 + 4 | 33% each | Stat grids (3-up) |
| 3 + 3 + 3 + 3 | 25% each | Stat grids (4-up) |

**Implementation:**
```
grid grid-cols-12 gap-6
```

Child elements use `col-span-X` to claim columns.

#### Breakpoints

| Token | Value | Behavior |
|-------|-------|----------|
| `sm` | `640px` | Minor adjustments (badge visibility, text size) |
| `md` | `768px` | Two-column layouts begin |
| `lg` | `1024px` | Sidebar appears, full layouts |
| `xl` | `1280px` | Max content width reached |

**Rule:** The sidebar is `256px` (w-64). On `lg+`, the main content area shifts right by `256px`. Below `lg`, sidebar is hidden and BottomNav appears.

---

### 2.3 Spacing Scale

**Base unit: 4px**

| Token | Value | Use Case |
|-------|-------|----------|
| `space-0` | `0px` | — |
| `space-1` | `4px` | Inline gaps (icon + text), tight pairs |
| `space-2` | `8px` | Between related elements (label + input, badge gaps) |
| `space-3` | `12px` | Between list items, form fields |
| `space-4` | `16px` | Between sections within a group |
| `space-6` | `24px` | Between major sections on a page |
| `space-8` | `32px` | Page top padding, between page zones |
| `space-10` | `40px` | Hero sections, major separations |

**Tailwind mapping:** These map directly to Tailwind's spacing scale (`gap-1` = 4px, `gap-2` = 8px, etc.)

#### Vertical Rhythm Rules

1. **Page title to first content:** `mb-6` (24px)
2. **Between page sections:** `space-y-6` (24px) — ALWAYS. No mixing.
3. **Between items in a list:** `space-y-3` (12px) — ALWAYS.
4. **Between form fields:** `space-y-3` (12px)
5. **Between inline elements:** `gap-2` (8px)
6. **Card internal padding:** `p-4` (16px) — ALWAYS. No `p-5` or `p-6`.
7. **Section internal padding:** `p-4` for compact, `p-5` for standard

**One rule to kill spacing chaos:** Every page uses `space-y-6` at the top level. Every section uses `space-y-3` internally. No exceptions.

---

### 2.4 Surface Hierarchy

#### When to Use Cards

| Use Card | Don't Use Card |
|----------|----------------|
| Self-contained interactive items (book in library, test result) | Stat blocks (use flat surface-tertiary) |
| Modal/dialog content | List items (use divider rows) |
| Isolated action groups (mode selection) | Navigation elements |
| Content that could be rearranged | Inline metadata |

#### Surface Depth Rules (Maximum 2 layers)

```
Layer 0: Page background (surface-primary)
  └── Layer 1: Card or section (surface-secondary) — border only, NO shadow
       └── Layer 2: Nested element (surface-tertiary) — for code blocks, input fields, badges
```

**NEVER:**
- Card inside a card
- Shadow on Layer 1 (cards get `border` only)
- Background color + border + shadow together

#### When to Use Dividers vs Cards

| Pattern | Use When |
|---------|----------|
| **Horizontal divider** (`border-b`) | Separating list items of the same type (questions, chapters, activity rows) |
| **Section gap** (`space-y-6`) | Separating different content sections on a page |
| **Card** | Wrapping a discrete, self-contained unit that could stand alone |
| **Background tint** (`bg-surface-tertiary`) | Highlighting a subsection within a card or creating a "well" |

---

### 2.5 Component Architecture

---

#### CARD

**Purpose:** Container for self-contained, discrete content units.

**Structure:**
```
bg-surface-secondary
border border-border-default
rounded-lg          ← NOT rounded-xl
p-4                 ← always 16px, never 20px or 24px
NO shadow           ← shadows only on modals/popovers
```

**Interactive variant:**
```
hover:bg-surface-hover       ← background shift only
hover:border-border-strong   ← subtle border darken
transition-colors duration-150
cursor-pointer
NO translate, NO shadow change
```

**When to use:** Book cards, result cards, mode selection cards.
**When NOT to use:** Stat blocks, list items, navigation, inline content.

**Variants:**
- `default` — as above
- `interactive` — adds hover:bg-surface-hover
- Remove `glass` variant entirely
- Remove `compact` — padding is always `p-4`

---

#### BUTTON

**Purpose:** Trigger actions. Must be immediately distinguishable from content.

**Structure:**
```
Primary:   bg-accent text-white hover:bg-accent-hover
Secondary: bg-transparent border border-border-strong text-text-primary hover:bg-surface-hover
Ghost:     bg-transparent text-text-secondary hover:bg-surface-hover
Danger:    bg-error text-white hover:bg-error/90
```

**Remove:**
- Gradient backgrounds
- `hover:-translate-y-0.5` lift
- `shadow-md` and `hover:shadow-lg`
- `font-semibold` → use `font-medium`

**Sizes:**
| Size | Height | Padding | Font | Use |
|------|--------|---------|------|-----|
| `sm` | `h-8` (32px) | `px-3` | `text-body-sm` (13px) | Inline actions, table rows |
| `md` | `h-9` (36px) | `px-4` | `text-body` (14px) | Default everywhere |
| `lg` | `h-10` (40px) | `px-5` | `text-body` (14px) | Primary CTAs, hero buttons |

**Border radius:** `rounded-md` (6px) — always. Not rounded-lg.

**Hover:** Color change only. No transforms. `transition-colors duration-150`.

---

#### INPUT

**Purpose:** Data entry field.

**Structure:**
```
h-9 (36px)          ← down from h-12. Denser, more professional.
px-3                ← down from px-4
bg-surface-primary
border border-border-default
rounded-md          ← 6px, matches buttons
text-body (14px)
placeholder:text-text-tertiary
focus:border-accent focus:ring-1 focus:ring-accent/30   ← ring-1 not ring-2
```

**With icon:** `pl-9` (icon at `left-3`, icon size `h-4 w-4`)
**Label:** `text-caption font-medium mb-1.5`
**Error:** `border-error text-caption text-error mt-1`

**Spacing between fields:** `space-y-3` (12px)

---

#### MCQ OPTION

**Purpose:** Selectable answer in practice/test mode. Must feel stable, clear, and trustworthy.

**Structure:**
```
w-full
flex items-center gap-3
px-4 py-3           ← slightly less padding than current
rounded-md          ← 6px, not rounded-xl
border border-border-default
bg-surface-secondary
text-left
transition-colors duration-150
```

**States:**
| State | Style |
|-------|-------|
| Default | `bg-surface-secondary border-border-default` |
| Hover | `bg-surface-hover border-border-strong` — NO lift, NO shadow |
| Selected | `bg-accent-subtle border-accent border-l-3` |
| Correct | `bg-success-bg border-success border-l-3` |
| Wrong | `bg-error-bg border-error border-l-3` |
| Disabled | `opacity-60 cursor-default` |

**Option key indicator:**
```
w-7 h-7 rounded-md          ← square-ish, not circular
flex items-center justify-center
text-caption font-semibold   ← not font-bold
bg-surface-tertiary border border-border-default
```

Changes by state:
- Selected: `bg-accent text-white border-accent`
- Correct: `bg-success text-white`
- Wrong: `bg-error text-white`

**Remove:** `shadow-sm`, `hover:shadow-md`, `hover:-translate-y-0.5`, `rounded-xl`

---

#### SIDEBAR

**Purpose:** Primary navigation on desktop.

**Structure:**
```
w-64 h-screen fixed left-0 top-0
bg-surface-secondary         ← solid, NO backdrop-blur, NO opacity
border-r border-border-default
z-30
```

**Remove:** `backdrop-blur-xl`, `/80` opacity, glassmorphism.

**Logo area:**
```
h-14 px-4 flex items-center   ← match topbar height exactly
border-b border-border-default ← consistent separator
```

Remove the gradient divider `from-accent/30 to-transparent`.

**Nav links:**
```
h-9 px-3 rounded-md gap-2.5
text-body font-medium
```

| State | Style |
|-------|-------|
| Default | `text-text-secondary` |
| Hover | `bg-surface-hover text-text-primary` |
| Active | `bg-surface-tertiary text-text-primary font-semibold` — NO bg-accent, NO text-white, NO shadow |

**Rationale for active state change:** Using `bg-accent text-white` for active nav makes the sidebar feel like a toolbar, not navigation. Active state should be subtle (tinted background) so the page content remains the focus.

**User section (footer):**
```
px-3 py-3 border-t border-border-default
Avatar: w-8 h-8 rounded-md bg-accent text-white text-caption font-semibold
```

Remove: `ring-2 ring-offset-2`, gradient avatar background.

---

#### TOPBAR

**Purpose:** Context bar with breadcrumbs on desktop, app title on mobile.

**Structure:**
```
sticky top-0 z-20
h-14                          ← same height as sidebar header
bg-surface-primary            ← solid, matches page background
border-b border-border-default
flex items-center
px-5 lg:px-8                  ← match page horizontal padding
```

**Remove:** `backdrop-blur-xl`, `/60` opacity, `shadow-sm`. The topbar should feel like part of the page, not a floating element.

---

#### BOTTOM NAV (Mobile)

**Purpose:** Primary navigation on mobile.

**Structure:**
```
fixed bottom-0 left-0 right-0   ← full width, NOT floating
z-30
h-14                             ← compact, not h-16
bg-surface-secondary
border-t border-border-default
flex items-center justify-around
px-1
```

**Remove:** `rounded-2xl`, `shadow-lg`, `backdrop-blur-xl`, `bottom-3 left-3 right-3` floating position.

**Tab items:**
```
flex flex-col items-center gap-0.5
py-1.5 px-2
text-[10px] font-medium         ← not font-semibold
```

| State | Style |
|-------|-------|
| Default | `text-text-tertiary` |
| Active | `text-accent` |

Remove the active dot indicator (`w-1 h-1 rounded-full`). The color change is sufficient.

---

#### STAT BLOCKS

**Purpose:** Display key metrics. Used on Dashboard, Book Detail, Analytics, Admin.

**DO NOT use Card component.** Use flat inline blocks.

**Structure:**
```
bg-surface-tertiary rounded-md p-3
```

**Internal layout:**
```
<div>
  <p class="text-caption text-text-tertiary uppercase tracking-wide">Label</p>
  <p class="text-h3 text-text-primary mt-0.5">Value</p>
</div>
```

**Remove:** Icon boxes, colored left borders, shadow-md, colored icon backgrounds. The value IS the content. Don't decorate it.

**Grid:** Always `grid grid-cols-2 lg:grid-cols-4 gap-3`

---

#### PROGRESS BAR

**Purpose:** Show completion percentage.

**Structure:**
```
w-full bg-surface-tertiary rounded-sm overflow-hidden
h-1.5                        ← thin always. Remove thick variant.
```

**Fill:**
```
h-full rounded-sm
bg-accent                    ← default color
transition-all duration-300
```

**Remove:** Glow shadows entirely. Remove `h-2.5` thick variant.

**Colors:** `accent` (default), `success`, `warning`, `error`. No `blue` alias — use `accent`.

---

#### BADGE

**Purpose:** Metadata label. Must be quiet, not attention-grabbing.

**Structure:**
```
inline-flex items-center gap-1
px-2 py-0.5
rounded-md                   ← not rounded-full. Pills are for tags, not status.
text-[11px] font-medium      ← smaller, lighter than current
tracking-wide
```

**Remove:** `font-bold`, `rounded-full`, `gap-1.5`, `py-1`

**Variants:**
| Variant | Style |
|---------|-------|
| neutral | `bg-surface-tertiary text-text-secondary` |
| accent | `bg-accent-subtle text-accent` |
| success | `bg-success-bg text-success` |
| error | `bg-error-bg text-error` |
| warning | `bg-warning-bg text-warning` |

---

#### TIMER

**Purpose:** Display elapsed or remaining time.

**Structure (inline):**
```
inline-flex items-center gap-1.5
font-mono text-body-sm font-medium
text-text-secondary
```

**Pill variant (test mode):**
```
px-3 py-1.5
rounded-md
bg-surface-tertiary
border border-border-default
NO shadow
```

**Warning:** `text-warning`
**Critical:** `text-error` — remove `animate-pulse-warning` and `animate-glow-pulse`. Use a simple static red color. Pulsing is distracting during a timed exam.

---

#### QUESTION PALETTE

**Purpose:** Grid of question numbers for navigation in test mode.

**Structure:**
```
grid grid-cols-5 gap-1.5     ← tighter gap
```

**Button:**
```
w-9 h-9                      ← slightly smaller (36px vs 40px)
rounded-md
text-caption font-medium
flex items-center justify-center
transition-colors duration-150
```

**States:**
| State | Style |
|-------|-------|
| Unanswered | `bg-surface-tertiary text-text-tertiary` |
| Answered | `bg-accent-subtle text-accent` |
| Current | `bg-accent text-white` |
| Flagged | `border border-dashed border-warning text-warning bg-warning-bg` |

**Remove:** `hover:scale-105`. Use `hover:bg-surface-hover` instead.

---

#### TOAST

**Purpose:** Transient notification.

**Structure:**
```
flex items-center gap-2.5
px-4 py-2.5
rounded-md                    ← matches system radius, not rounded-[10px]
bg-surface-secondary
border border-border-default
shadow-lg                      ← toasts are the ONE thing that gets elevation
text-body-sm
```

**Position:** `fixed bottom-4 right-4` (desktop), `fixed bottom-16 left-4 right-4` (mobile, above bottom nav)

---

#### MODAL / DIALOG

**Purpose:** Interrupting action that requires confirmation.

**Overlay:** `fixed inset-0 bg-black/40 z-50` — no backdrop-blur.

**Container:**
```
fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
bg-surface-secondary
border border-border-default
rounded-lg
shadow-lg               ← modals get shadow
p-5
max-w-sm w-full mx-4
animate-scale-in
```

---

#### TABLE (new component needed)

**Purpose:** Tabular data display for admin pages, chapter lists, results.

**Structure:**
```
w-full
border border-border-default rounded-lg overflow-hidden
```

**Header row:**
```
bg-surface-tertiary
text-overline text-text-tertiary
px-4 py-2
```

**Body rows:**
```
px-4 py-2.5
border-b border-border-default last:border-b-0
hover:bg-surface-hover transition-colors
text-body
```

---

### 2.6 Spacing Quick Reference

| Context | Value |
|---------|-------|
| Page horizontal padding | `px-5 lg:px-8` |
| Between page sections | `space-y-6` (24px) |
| Page title to content | `mb-6` |
| Between list items | `space-y-3` or `divide-y` |
| Card internal padding | `p-4` |
| Between form fields | `space-y-3` |
| Grid gap (default) | `gap-3` for stat grids, `gap-6` for layout columns |
| Inline element gap | `gap-2` |
| Icon + text gap | `gap-2` (8px) |
| Badge internal | `px-2 py-0.5 gap-1` |

---

## PHASE 3: PAGE RESTRUCTURE

---

### 3.1 Main Layout

```
┌─────────────────────────────────────────────────────────┐
│ SIDEBAR (w-64, desktop only)  │  MAIN CONTENT AREA      │
│                               │                          │
│ ┌─ Logo (h-14) ────────────┐ │  ┌─ Topbar (h-14) ─────┐│
│ │ EntryCracker              │ │  │ breadcrumb    [theme]││
│ ├───────────────────────────┤ │  ├──────────────────────┤│
│ │ Nav links (space-y-1)     │ │  │                      ││
│ │  Dashboard                │ │  │  PAGE CONTENT        ││
│ │  Library                  │ │  │  max-w-[container]   ││
│ │  Mock Tests               │ │  │  mx-auto             ││
│ │  Analytics                │ │  │  px-5 lg:px-8        ││
│ │  Saved                    │ │  │  py-6                ││
│ │  Settings                 │ │  │                      ││
│ │                           │ │  │                      ││
│ ├───────────────────────────┤ │  │                      ││
│ │ Theme toggle              │ │  │                      ││
│ │ User info + logout        │ │  │                      ││
│ └───────────────────────────┘ │  └──────────────────────┘│
│                               │  ┌─ BottomNav (mobile) ─┐│
│                               │  │ Home Lib Tests Ana Set││
│                               │  └──────────────────────┘│
└─────────────────────────────────────────────────────────┘
```

**Changes:**
- Topbar: solid background, no blur
- BottomNav: flush to edges, no floating, no rounded corners
- Sidebar: solid background, subtle active state
- Content: consistent padding everywhere

---

### 3.2 Dashboard

**Container:** `max-w-[960px]`

```
DASHBOARD (space-y-6)
│
├── HEADER ROW
│   flex items-baseline justify-between
│   ├── h1 "Dashboard" (text-h1)
│   └── <span text-body-sm text-text-tertiary>Feb 27, 2026</span>
│
├── STAT BAR (grid grid-cols-2 lg:grid-cols-4 gap-3)
│   ├── [bg-surface-tertiary p-3 rounded-md]
│   │   text-caption: "QUESTIONS SOLVED"
│   │   text-h3: "247"
│   ├── [same pattern]
│   │   "ACCURACY" → "78%"
│   ├── "CORRECT" → "193"
│   └── "CHAPTERS" → "12"
│
├── MAIN GRID (grid grid-cols-12 gap-6)
│   │
│   ├── LEFT (col-span-12 lg:col-span-8)  ← was col-span-3/5
│   │   │
│   │   ├── SECTION: "Continue Learning" (space-y-3)
│   │   │   h2 text-h3 text-text-primary mb-3
│   │   │   ├── [Row] flex items-center justify-between
│   │   │   │    px-4 py-3 rounded-md bg-surface-secondary
│   │   │   │    border border-border-default
│   │   │   │    hover:bg-surface-hover
│   │   │   │   ├── Book > Chapter > Mode (text-body)
│   │   │   │   └── → arrow
│   │   │   ├── [Row] same
│   │   │   └── [Row] same
│   │   │
│   │   └── SECTION: "Recent Activity" (space-y-0)
│   │       h2 text-h3 text-text-primary mb-3
│   │       [divide-y border rounded-md overflow-hidden]
│   │       ├── row: date | action | score
│   │       ├── row
│   │       └── row
│   │
│   └── RIGHT (col-span-12 lg:col-span-4)
│       │
│       └── SECTION: "Weak Areas" (space-y-3)
│           h2 text-h3 text-text-primary mb-3
│           ├── [flat row] flex items-center gap-3
│           │   topic name + accuracy % + thin progress bar
│           ├── [flat row]
│           └── [flat row]
│
└── (empty state replaces all above if no data)
    EmptyState (py-10, icon w-16 h-16)
```

**Key changes:**
- Stat blocks: flat `bg-surface-tertiary`, no icons, no colored borders, no shadows
- Continue Learning: simple rows, not cards with colored left borders
- Grid: proper 8+4 split using `col-span-8` and `col-span-4`
- Weak Areas: flat rows with inline progress, not alert-style colored blocks
- Spacing: consistent `space-y-6` between sections, `space-y-3` within

---

### 3.3 Library

**Container:** `max-w-[960px]`

```
LIBRARY (space-y-6)
│
├── HEADER
│   h1 "Library" (text-h1)
│   p text-body text-text-secondary mt-1
│
└── BOOK LIST (space-y-3)
    │
    ├── BOOK ROW
    │   [Card interactive, flex items-center gap-4]
    │   ├── COLOR BAR (w-1.5 self-stretch rounded-full bg-[subjectColor])
    │   ├── CONTENT (flex-1 min-w-0)
    │   │   ├── flex items-center gap-2
    │   │   │   h3 text-body font-semibold truncate
    │   │   │   <Badge neutral>Biology</Badge>
    │   │   │   {locked && <Lock h-3.5 w-3.5 text-text-tertiary />}
    │   │   ├── text-caption text-text-tertiary mt-0.5
    │   │   │   "24 chapters · 1,200 MCQs"
    │   │   └── {progress > 0 &&
    │   │        <div class="mt-2 flex items-center gap-3 max-w-xs">
    │   │          <ProgressBar value={progress} thin />
    │   │          <span text-caption text-text-secondary>{progress}%</span>
    │   │        </div>}
    │   └── STATS (flex items-center gap-4 text-caption text-text-secondary)
    │       ├── {accuracy}% accuracy
    │       └── <ChevronRight h-4 w-4 text-text-tertiary />
    │
    ├── BOOK ROW (same pattern)
    └── ...
```

**Key changes:**
- Color thumbnail replaced with thin color bar (w-1.5) — less visual weight, same information
- Badges reduced to just subject name — chapter/MCQ count moved to subtitle text
- Stats visible on all screen sizes (not hidden on mobile)
- Removed: `min-h-[140px]`, `rounded-l-xl` thumbnail, hidden right panel

---

### 3.4 Book Detail

**Container:** `max-w-[960px]`

```
BOOK DETAIL (space-y-6)
│
├── BREADCRUMB
│   text-caption text-text-tertiary
│   Library / Book Name
│
├── HEADER ROW
│   flex items-baseline justify-between
│   ├── h1 text-h1 "Biology Complete Guide"
│   └── <Badge neutral>MDCAT · Biology</Badge>
│
├── STAT BAR (same flat pattern as dashboard)
│   grid grid-cols-2 lg:grid-cols-4 gap-3
│   Total MCQs | Solved | Accuracy | Mastery
│
└── CHAPTER TABLE
    [border rounded-lg overflow-hidden]
    ├── HEADER ROW (bg-surface-tertiary)
    │   grid grid-cols-12
    │   col-span-5: "CHAPTER"
    │   col-span-2: "MCQs"
    │   col-span-2: "PROGRESS"
    │   col-span-2: "ACCURACY"
    │   col-span-1: ""
    │
    ├── DATA ROW (border-b hover:bg-surface-hover)
    │   col-span-5: "1. Cell Biology" + {badges}
    │   col-span-2: "45"
    │   col-span-2: <ProgressBar thin /> "67%"
    │   col-span-2: "82%"
    │   col-span-1: →
    │
    └── ...rows
```

**Key changes:**
- Chapter table wrapped in a bordered container, not raw divide-y
- Header row always visible (including mobile, horizontally scrollable if needed)
- Stats use flat blocks, not cards

---

### 3.5 Chapter Detail

**Container:** `max-w-[680px]`

```
CHAPTER DETAIL (space-y-6)
│
├── BREADCRUMB
│   text-caption text-text-tertiary
│
├── HEADER
│   h1 text-h1 "Cell Biology"
│   p text-body text-text-secondary mt-1 "45 questions"
│
├── PROGRESS (if attempted) ← flat, no card
│   flex items-center gap-4
│   ├── <ProgressBar thin class="flex-1" />
│   ├── text-body-sm font-medium "32/45 solved"
│   └── text-body-sm text-text-secondary "82% accuracy"
│
└── MODE SELECTION (grid grid-cols-1 sm:grid-cols-2 gap-3)
    ├── [Card interactive, p-4]
    │   flex items-center gap-3
    │   ├── <BookOpen h-5 w-5 text-accent />
    │   ├── div
    │   │   h3 text-body font-semibold "Practice Mode"
    │   │   p text-caption text-text-secondary
    │   │     "Learn at your pace with explanations"
    │   └── <ChevronRight h-4 w-4 text-text-tertiary ml-auto />
    │
    └── [Card interactive, p-4]
        same pattern with Clock icon for "Test Mode"
```

**Key changes:**
- Progress: inline bar, not a separate section with overline label
- Mode cards: compact, side-by-side on tablet+, not stacked full-width
- Container narrowed for focus

---

### 3.6 Practice Mode (MOST IMPORTANT)

**Container:** `max-w-[680px]`

This screen should feel **immersive and focused**. Minimal chrome. Maximum content.

```
PRACTICE MODE
│
├── TOOLBAR (flex items-center justify-between h-10 mb-4)
│   [sticky top-14 z-10 bg-surface-primary py-2]  ← sticks below topbar
│   ├── LEFT: flex items-center gap-3
│   │   ├── <button ghost size="sm"> ← Back
│   │   └── text-body-sm font-medium text-text-secondary
│   │       "12 / 45"
│   ├── CENTER (absolute or flex-1 text-center):
│   │   <Timer mode="stopwatch" /> ← inline, NOT pill
│   └── RIGHT:
│       <button ghost size="sm"> × Exit
│
├── PROGRESS BAR (thin, full width, mb-6)
│   <ProgressBar thin value={12} max={45} />
│
├── QUESTION AREA (space-y-5, mb-6)
│   │
│   ├── METADATA ROW (flex items-center gap-2 mb-4)
│   │   <Badge>Medium</Badge>
│   │   <Badge neutral>MDCAT 2023</Badge>
│   │
│   ├── QUESTION TEXT
│   │   text-body-lg text-text-primary leading-relaxed
│   │   "Which of the following structures is responsible for..."
│   │
│   └── OPTIONS (space-y-2 mt-5)
│       ├── <MCQOption key="A" text="..." state="default" />
│       ├── <MCQOption key="B" text="..." state="selected" />
│       ├── <MCQOption key="C" text="..." state="default" />
│       └── <MCQOption key="D" text="..." state="default" />
│
├── EXPLANATION (if revealed, space-y-3, mb-6)
│   ├── RESULT INDICATOR
│   │   flex items-center gap-2
│   │   <CheckCircle h-5 w-5 text-success />
│   │   <span text-body font-semibold text-success>Correct</span>
│   │
│   ├── EXPLANATION TEXT
│   │   bg-surface-tertiary rounded-md p-4
│   │   text-body text-text-primary leading-relaxed
│   │
│   └── AI EXPLANATION (if available)
│       bg-accent-subtle rounded-md p-4 mt-2
│       text-body text-text-primary
│
├── BOTTOM BAR (flex items-center justify-between pt-4 border-t)
│   ├── <Button ghost size="sm">Previous</Button>
│   ├── <Button ghost size="sm">Skip</Button>  ← or "Report"
│   └── <Button primary size="md">Submit</Button>
│       OR (if revealed):
│       <Button primary size="md">Next →</Button>
│
└── COMPLETION SCREEN (replaces all above)
    max-w-sm mx-auto py-8 space-y-6 text-center
    ├── <CheckCircle h-12 w-12 text-success />
    ├── h1 text-h2 "Practice Complete"
    ├── STATS ROW (flex justify-center gap-6)
    │   ├── div: text-h2 "38" + text-caption "Correct"
    │   ├── div: text-h2 "7" + text-caption "Wrong"
    │   └── div: text-h2 "12:45" + text-caption "Time"
    └── ACTIONS (flex gap-3 justify-center)
        <Button secondary>Practice Again</Button>
        <Button primary>Back to Chapter</Button>
```

**Key changes:**
- **Immersive:** No card wrapper around the question. The question IS the page.
- **Toolbar:** Compact single row, sticky below topbar. Timer inline, not pill.
- **Options:** No shadow, no lift. Clean, grounded state changes.
- **Explanation:** Single cohesive section. No separate AI toggle — show it if available.
- **Bottom bar:** Clear three-zone layout (back / secondary / primary action)
- **Completion:** Compact. Stats as inline numbers, not cards. Smaller icon.

---

### 3.7 Test Mode (SECOND MOST IMPORTANT)

**Container:** `max-w-[1120px]`

```
TEST MODE
│
├── TOOLBAR (flex items-center justify-between h-10 mb-4)
│   [sticky top-14 z-10 bg-surface-primary py-2]
│   ├── LEFT:
│   │   text-body-sm font-medium text-text-secondary
│   │   "Q 5 of 20"
│   ├── CENTER:
│   │   <Timer mode="countdown" pill />
│   └── RIGHT: flex items-center gap-2
│       <Button ghost size="sm">Pause</Button>
│       <Button primary size="sm">Submit Test</Button>
│
├── MAIN LAYOUT (grid grid-cols-12 gap-6)
│   │
│   ├── QUESTION AREA (col-span-12 lg:col-span-8)
│   │   │
│   │   ├── METADATA ROW (flex items-center gap-2 mb-4)
│   │   │   <Badge>Hard</Badge>
│   │   │
│   │   ├── QUESTION TEXT
│   │   │   text-body-lg text-text-primary leading-relaxed
│   │   │
│   │   ├── OPTIONS (space-y-2 mt-5)
│   │   │   MCQOption × 4
│   │   │
│   │   ├── FLAG BUTTON (mt-3)
│   │   │   <button text-caption text-text-tertiary
│   │   │    hover:text-warning flex items-center gap-1>
│   │   │   <Flag h-3.5 w-3.5 /> Flag for review
│   │   │   </button>
│   │   │
│   │   └── NAVIGATION (flex items-center justify-between mt-6)
│   │       <Button ghost size="sm">← Previous</Button>
│   │       <Button ghost size="sm">Next →</Button>
│   │
│   └── PALETTE SIDEBAR (col-span-12 lg:col-span-4)
│       [lg:sticky lg:top-20]
│       │
│       ├── PALETTE HEADER
│       │   text-caption text-text-tertiary uppercase mb-3
│       │   "QUESTION NAVIGATOR"
│       │
│       ├── <QuestionPalette />
│       │
│       ├── PROGRESS (mt-4)
│       │   <ProgressBar thin />
│       │   text-caption text-text-secondary mt-1
│       │   "14 of 20 answered"
│       │
│       └── LEGEND (mt-4 flex gap-4 flex-wrap)
│           text-caption text-text-tertiary
│           ● Answered  ○ Unanswered  ◇ Flagged
│
└── SUBMIT CONFIRMATION (Modal)
    ├── h2 "Submit Test?"
    ├── p "You have 3 unanswered and 1 flagged question."
    └── flex gap-3
        <Button secondary>Continue Test</Button>
        <Button primary>Submit</Button>
```

**Key changes:**
- **No card wrapper** around the question area — flat on page
- **Palette sidebar:** flat, not in a card. Sticky positioning with proper offset.
- **8+4 grid split** (not percentages)
- **Confirmation:** Simple modal, not full-screen overlay
- **Timer:** pill variant only here (countdown), centered
- **Flag button:** small, tucked under options — not a prominent UI element

---

### 3.8 Test Results

**Container:** `max-w-[680px]`

```
TEST RESULTS (space-y-6)
│
├── BACK LINK
│   text-body-sm text-text-secondary hover:text-text-primary
│   "← Back to chapter"
│
├── SCORE SECTION (text-center py-6)
│   ├── SCORE NUMBER
│   │   text-display text-text-primary
│   │   "76%"
│   │   ← NO donut chart. The number IS the visualization.
│   ├── h1 text-h2 mt-2 "Test Complete"
│   └── p text-body text-text-secondary "Cell Biology · Biology Complete Guide"
│
├── STAT BAR (grid grid-cols-3 gap-3)
│   ├── [bg-success-bg rounded-md p-3 text-center]
│   │   text-h3 text-success "38"
│   │   text-caption text-text-secondary "Correct"
│   ├── [bg-error-bg rounded-md p-3 text-center]
│   │   text-h3 text-error "7"
│   │   text-caption "Wrong"
│   └── [bg-surface-tertiary rounded-md p-3 text-center]
│       text-h3 text-text-primary "12:45"
│       text-caption "Time"
│
├── QUESTION REVIEW
│   [border rounded-lg overflow-hidden divide-y]
│   ├── QUESTION ROW (px-4 py-3)
│   │   flex items-center gap-3
│   │   ├── text-caption font-medium text-text-tertiary "Q1"
│   │   ├── text-body flex-1 truncate "Which structure..."
│   │   ├── <Badge success>Correct</Badge>
│   │   └── <ChevronDown /> (toggle)
│   │
│   │   EXPANDED (if open, pt-3 border-t mt-3):
│   │   ├── Your answer: A (styled)
│   │   ├── Correct answer: C (styled)
│   │   └── Explanation text
│   │
│   └── ...more rows
│
└── ACTIONS (flex gap-3 justify-center pt-2)
    <Button secondary>Back to Book</Button>
    <Button primary>Dashboard</Button>
```

**Key changes:**
- **Score as large number**, NOT a donut chart. The donut is decorative — the number communicates faster.
- Same `max-w-[680px]` as practice mode for consistency
- Question review in a proper bordered container with divide-y
- Stat blocks use semantic background colors (success-bg, error-bg)

---

### 3.9 Analytics

**Container:** `max-w-[960px]`

```
ANALYTICS (space-y-6)
│
├── h1 "Analytics" (text-h1)
│
├── STAT BAR (grid grid-cols-2 lg:grid-cols-4 gap-3)
│   Same flat stat block pattern
│
├── MAIN GRID (grid grid-cols-12 gap-6)
│   │
│   ├── LEFT (col-span-12 lg:col-span-8)
│   │   │
│   │   ├── SECTION: "Subject Performance"
│   │   │   h2 text-h3 mb-3
│   │   │   [space-y-3]
│   │   │   ├── ROW: flex items-center gap-3
│   │   │   │   <span w-2 h-2 rounded-full bg-[subjectColor] />
│   │   │   │   <span text-body font-medium flex-1>Biology</span>
│   │   │   │   <span text-body-sm text-text-secondary>82%</span>
│   │   │   │   <ProgressBar thin class="w-32" />
│   │   │   └── ...rows
│   │   │
│   │   └── SECTION: "Difficulty Breakdown"
│   │       h2 text-h3 mb-3
│   │       [Single horizontal bar showing Easy|Medium|Hard proportions]
│   │       ← NOT three separate cards. One stacked bar.
│   │       <div class="flex h-3 rounded-sm overflow-hidden">
│   │         <div class="bg-success" style="width: 45%"/>
│   │         <div class="bg-warning" style="width: 35%"/>
│   │         <div class="bg-error" style="width: 20%"/>
│   │       </div>
│   │       Legend row below
│   │
│   └── RIGHT (col-span-12 lg:col-span-4)
│       │
│       ├── SECTION: "Weekly Goal"
│       │   bg-surface-tertiary rounded-md p-4
│       │   ← NOT a dark gradient card
│       │   text-caption text-text-tertiary "THIS WEEK"
│       │   text-h2 "142 / 200"
│       │   text-body-sm text-text-secondary "questions"
│       │   <ProgressBar thin value={142} max={200} class="mt-3"/>
│       │
│       └── SECTION: "Weak Chapters"
│           h2 text-h3 mb-3
│           [space-y-2]
│           simple text rows with accuracy percentages
```

**Key changes:**
- Difficulty breakdown: one stacked bar, not three cards
- Weekly goal: flat surface-tertiary block, not dark gradient card
- Subject colors shown as small dots, not backgrounds
- Grid: proper 8+4 split

---

### 3.10 Mock Tests

**Container:** `max-w-[960px]`

```
MOCK TESTS (space-y-6)
│
├── h1 "Mock Tests" (text-h1)
│
├── QUICK START (grid grid-cols-1 sm:grid-cols-2 gap-3)
│   ├── [Card interactive]
│   │   flex items-center gap-3 p-4
│   │   <FileText h-5 w-5 text-accent />
│   │   div: "Chapter Test" + "Test specific chapter"
│   │   <ChevronRight ml-auto />
│   │
│   └── [Card interactive]
│       same for "Subject Test"
│
└── RECENT RESULTS (if any)
    h2 text-h3 mb-3
    [border rounded-lg overflow-hidden divide-y]
    ├── RESULT ROW (px-4 py-3 flex items-center)
    │   ├── <Badge success>86%</Badge>
    │   ├── div flex-1 ml-3
    │   │   text-body font-medium "Cell Biology"
    │   │   text-caption text-text-secondary "20 questions · 12 min"
    │   ├── text-caption text-text-tertiary "2d ago"
    │   └── <ChevronRight />
    └── ...rows
```

**Key changes:**
- Quick start: compact cards, not oversized feature promotions
- Recent results: table-like container, not card with `!p-0` override

---

### 3.11 Settings

**Container:** `max-w-[960px]`

```
SETTINGS (space-y-6)
│
├── h1 "Settings" (text-h1)
│
└── LAYOUT (grid grid-cols-12 gap-6)
    │
    ├── TAB NAV (col-span-12 lg:col-span-3)
    │   [space-y-0.5]
    │   ├── [tab] h-9 px-3 rounded-md text-body
    │   │   Active: bg-surface-tertiary text-text-primary font-medium
    │   │   Inactive: text-text-secondary hover:bg-surface-hover
    │   └── ...tabs
    │
    └── CONTENT (col-span-12 lg:col-span-9)
        │
        ├── PROFILE TAB
        │   space-y-6
        │   ├── AVATAR + INFO (flex items-center gap-4)
        │   │   w-14 h-14 rounded-lg bg-accent text-white
        │   │   text-h2 font-bold (initial)
        │   │   div: name + email
        │   │
        │   ├── FORM (space-y-3)
        │   │   <Input label="Full Name" />
        │   │   <Input label="Email" disabled />
        │   │   <Input label="Phone" />
        │   │
        │   └── GOALS
        │       text-body font-medium mb-2 "Academic Goals"
        │       flex gap-2 flex-wrap
        │       [goal pills: px-3 py-1.5 rounded-md text-body-sm
        │        active: bg-accent text-white
        │        inactive: bg-surface-tertiary text-text-secondary]
        │
        └── ...other tabs
```

**Key changes:**
- Tab navigation: subtle background tint for active, not accent+white+shadow
- Form spacing: `space-y-3` consistently
- Avatar: `rounded-lg` square avatar, not circular with ring decorations
- Grid: 3+9 split

---

### 3.12 Auth Pages (Login / Register)

```
AUTH LAYOUT
│
├── LEFT PANEL (lg:w-1/2, hidden on mobile)
│   bg-surface-tertiary
│   flex items-center justify-center
│   ├── div max-w-sm text-center
│   │   h1 text-h1 "EntryCracker"
│   │   p text-body text-text-secondary mt-2
│   │     "Master your entry test preparation"
│   │   ├── STAT ROW (flex gap-6 mt-8 justify-center)
│   │   │   ├── div: text-h2 "8,000+" + text-caption "MCQs"
│   │   │   ├── div: text-h2 "4" + text-caption "Subjects"
│   │   │   └── div: text-h2 "94%" + text-caption "Pass Rate"
│   │   └── ← NO floating badges, NO gradient orbs, NO glassmorphism
│
├── RIGHT PANEL (w-full lg:w-1/2)
│   flex items-center justify-center px-5
│   ├── div max-w-[400px] w-full
│   │   ├── MOBILE LOGO (lg:hidden mb-8)
│   │   │   text-h2 font-bold "EntryCracker"
│   │   │
│   │   ├── HEADER (mb-6)
│   │   │   h1 text-h1 "Sign in" ← shorter than "Welcome back"
│   │   │   p text-body text-text-secondary mt-1
│   │   │
│   │   ├── FORM (space-y-3)
│   │   │   <Input label="Email" />
│   │   │   <Input label="Password" type="password" />
│   │   │   <div flex justify-end>
│   │   │     <a text-body-sm text-accent>Forgot password?</a>
│   │   │   </div>
│   │   │   <Button primary size="lg" class="w-full mt-2">Sign in</Button>
│   │   │
│   │   ├── DIVIDER (flex items-center gap-3 my-4)
│   │   │   <hr flex-1 /> <span text-caption text-text-tertiary>or</span> <hr flex-1 />
│   │   │   ← just "or", not "OR CONTINUE WITH"
│   │   │
│   │   ├── GOOGLE BUTTON
│   │   │   <Button secondary size="lg" class="w-full">
│   │   │     <GoogleIcon /> Continue with Google
│   │   │   </Button>
│   │   │
│   │   └── FOOTER (text-center mt-6)
│   │       text-body-sm text-text-secondary
│   │       "Don't have an account?" <a text-accent>Sign up</a>
│   └──
└──
```

**Key changes:**
- Left panel: clean flat surface, stats as plain text, no decorative elements
- Form: tighter spacing, shorter labels
- Divider: lowercase "or", not "OR CONTINUE WITH"
- Consistent order: both login and register show form first, then Google
- Max-width reduced from 480px to 400px

---

### 3.13 Admin Pages

**Container:** `max-w-[1120px]`

- AdminSidebar: match main sidebar width (`w-64` not `w-60`)
- AdminSidebar active state: same as main sidebar (subtle tint, not accent background)
- All admin tables: use shared Table pattern (bordered container, bg-surface-tertiary header)
- Admin layout padding: match main layout (`px-5 lg:px-8`)
- Stat blocks: same flat pattern as dashboard

---

### 3.14 Landing Page

**Container:** `max-w-[1120px]`

```
LANDING PAGE
│
├── HEADER (sticky top-0 bg-surface-primary border-b z-30)
│   max-w-[1120px] mx-auto h-14 flex items-center justify-between px-5
│   ├── text-h3 font-bold "EntryCracker"
│   ├── NAV (hidden md:flex gap-6)
│   │   text-body text-text-secondary hover:text-text-primary
│   └── flex gap-2
│       <Button ghost size="sm">Sign in</Button>
│       <Button primary size="sm">Get Started</Button>
│
├── HERO (py-16 lg:py-20 text-center)
│   max-w-2xl mx-auto
│   h1 text-display "Master Your Entry Test Preparation"
│   p text-body-lg text-text-secondary mt-4 max-w-lg mx-auto
│   flex gap-3 justify-center mt-8
│     <Button primary size="lg">Get Started</Button>
│     <Button secondary size="lg">Browse Library</Button>
│   ← NO floating badges, NO animations
│
├── STATS (py-10 border-y)
│   flex justify-center gap-12
│   ├── div text-center: "8,000+" text-h2 + "MCQs" text-caption
│   ├── "4 Subjects"
│   └── "94% Pass Rate"
│   ← NOT cards. Just text.
│
├── SUBJECTS (py-12)
│   grid grid-cols-2 lg:grid-cols-4 gap-3
│   [simple cards with subject name + question count]
│
├── FEATURES (py-12 bg-surface-tertiary)
│   grid grid-cols-1 md:grid-cols-3 gap-6
│   ← flat sections, no cards
│
└── FOOTER (py-8 border-t)
    flex justify-between items-center
    text-body-sm text-text-secondary
```

**Key changes:**
- Remove all glassmorphism, gradient orbs, animated badges
- Stats as flat text, not cards
- Single CTA hierarchy (primary + secondary)
- Footer: minimal, no dark background block

---

## PHASE 4: VISUAL IDENTITY REFINEMENT

---

### 4.1 Typography Scale (Revised)

| Token | Size | Weight | Line Height | Letter Spacing | Use |
|-------|------|--------|-------------|----------------|-----|
| `text-display` | `2.5rem` (40px) | 800 | 1.1 | -0.03em | Score numbers, hero heading |
| `text-h1` | `1.5rem` (24px) | 700 | 1.25 | -0.02em | Page titles |
| `text-h2` | `1.25rem` (20px) | 600 | 1.3 | -0.015em | Section headings, large stat values |
| `text-h3` | `1rem` (16px) | 600 | 1.35 | -0.01em | Subsection headings, stat values |
| `text-body-lg` | `1rem` (16px) | 400 | 1.6 | 0 | Question text (practice/test) |
| `text-body` | `0.875rem` (14px) | 400 | 1.5 | 0 | Default body text |
| `text-body-sm` | `0.8125rem` (13px) | 400 | 1.5 | 0 | Secondary info, timestamps |
| `text-caption` | `0.75rem` (12px) | 500 | 1.4 | 0 | Labels, badges, metadata |
| `text-overline` | `0.6875rem` (11px) | 600 | 1.3 | 0.06em | Table headers, section labels (uppercase) |

**Changes from current:**
- `text-h1` reduced from `1.875rem` to `1.5rem` — less dramatic, more professional
- `text-h2` reduced from `1.5rem` to `1.25rem`
- `text-display` reduced from `2.75rem` to `2.5rem`
- All heading weights reviewed — h2 and h3 use 600 not 700

---

### 4.2 Contrast System

**Text on backgrounds:**

| Background | Primary Text | Secondary Text | Tertiary Text |
|------------|-------------|----------------|---------------|
| surface-primary | text-primary (1B2A4A) | text-secondary (6B7280) | text-tertiary (9CA3AF) |
| surface-secondary | text-primary | text-secondary | text-tertiary |
| surface-tertiary | text-primary | text-secondary | — |
| accent | text-inverse (white) | — | — |

**Rule:** Never use text-tertiary on surface-tertiary. The contrast is too low.

---

### 4.3 Border Logic

**Reduce borders:**
- Cards: `border border-border-default` — keep
- Inputs: `border border-border-default` — keep
- Topbar/sidebar borders: `border-b` / `border-r` — keep
- Table rows: `border-b` — keep (via divide-y)
- Stat blocks: NO border. Background tint is sufficient.
- Badges: NO border. Background tint is sufficient.
- MCQ options: `border border-border-default` — keep for structure
- Progress bars: NO border.

**Rule:** Borders separate adjacent elements. They don't decorate isolated elements. If an element has a background color that differs from its parent, it doesn't also need a border.

---

### 4.4 Radius Consistency

**THREE values only:**

| Token | Value | Use |
|-------|-------|-----|
| `rounded-sm` | `4px` | Progress bars, tiny elements |
| `rounded-md` | `6px` | Buttons, inputs, badges, table containers, cards, stat blocks, nav items |
| `rounded-lg` | `10px` | Modals, bottom sheets (larger containers only) |

**Remove entirely:**
- `rounded-xl` (12px) — replaced by `rounded-md`
- `rounded-2xl` (16px) — not needed
- `rounded-[8px]`, `rounded-[10px]` — use `rounded-md`
- `rounded-full` on non-circular elements — badges use `rounded-md` now

**`rounded-full` preserved for:** avatars, dot indicators, progress bar tracks only.

---

### 4.5 Shadow Removal / Refinement

**Shadows are reserved for elevated elements only:**

| Element | Shadow |
|---------|--------|
| Cards | `none` — use border only |
| Buttons | `none` |
| Sidebar/Topbar | `none` — use border only |
| Bottom Nav | `none` — use border only |
| Active nav items | `none` |
| Toasts | `shadow-lg` — toasts float above content |
| Modals | `shadow-lg` — modals float above everything |
| Dropdowns/popovers | `shadow-lg` |

**Everything else:** no shadow. This is the single biggest change that will make the UI feel engineered vs decorated.

---

### 4.6 Density Tuning

| Element | Current | New | Savings |
|---------|---------|-----|---------|
| Card padding | p-5 (20px) | p-4 (16px) | 8px total |
| Input height | h-12 (48px) | h-9 (36px) | 12px per field |
| Button height (md) | h-10 (40px) | h-9 (36px) | 4px |
| Nav link height | h-11 (44px) | h-9 (36px) | 8px per link |
| Sidebar width | w-64 (256px) | w-64 (256px) | keep |
| Topbar height | h-14 (56px) | h-14 (56px) | keep |
| BottomNav height | h-16 (64px) | h-14 (56px) | 8px |
| MCQ option padding | p-4 (16px) | px-4 py-3 (12px vert) | 8px per option |
| Badge padding | px-2.5 py-1 | px-2 py-0.5 | 4px vert |
| EmptyState padding | py-16 | py-10 | 48px total |

**Net effect:** ~30-40% more content visible above the fold on every page.

---

## PHASE 5: IMPLEMENTATION INSTRUCTIONS

---

### 5.1 Implementation Priority Order

**Phase A — Foundation (do first, everything depends on this)**

1. **Update `globals.css`**
   - Revise typography scale (reduce heading sizes)
   - Update shadow tokens (remove shadow-sm and shadow-md from most usage)
   - Update radius tokens
   - Remove glow effects from progress bar colors

2. **Update `Card.tsx`**
   - Remove shadow-md
   - Change `rounded-xl` → `rounded-md`
   - Remove glass variant
   - Remove compact variant (always p-4)
   - Remove `hover:-translate-y-0.5`
   - Interactive: `hover:bg-surface-hover hover:border-border-strong transition-colors duration-150`

3. **Update `Button.tsx`**
   - Remove gradient on primary (solid `bg-accent text-white`)
   - Remove `hover:-translate-y-0.5`
   - Remove `shadow-md` and `hover:shadow-lg`
   - `font-semibold` → `font-medium`
   - Resize: sm=h-8, md=h-9, lg=h-10
   - `rounded-lg` → `rounded-md`

4. **Update `Input.tsx`**
   - `h-12` → `h-9`
   - `px-4` → `px-3`
   - `rounded-lg` → `rounded-md`
   - `focus:ring-2` → `focus:ring-1`

5. **Update `Badge.tsx`**
   - `rounded-full` → `rounded-md`
   - `font-bold` → `font-medium`
   - `px-2.5 py-1` → `px-2 py-0.5`
   - `text-caption` → `text-[11px]`

6. **Update `ProgressBar.tsx`**
   - Remove all glow shadows
   - Remove thick variant (always h-1.5)
   - `rounded-full` → `rounded-sm`

---

**Phase B — Layout Chrome (sidebar, topbar, bottom nav)**

7. **Update `Sidebar.tsx`**
   - Remove `backdrop-blur-xl` and `/80` opacity → solid `bg-surface-secondary`
   - Remove gradient divider under logo
   - Active state: `bg-surface-tertiary text-text-primary font-semibold` instead of `bg-accent text-white shadow-md`
   - Nav links: `h-9 px-3 rounded-md gap-2.5`
   - Avatar: remove ring, use `w-8 h-8 rounded-md`

8. **Update `Topbar.tsx`**
   - Remove `backdrop-blur-xl` and `/60` opacity → solid `bg-surface-primary`
   - Remove `shadow-sm`

9. **Update `BottomNav.tsx`**
   - Remove floating position → `fixed bottom-0 left-0 right-0`
   - Remove `rounded-2xl`, `shadow-lg`, `backdrop-blur-xl`
   - `h-16` → `h-14`
   - `border` → `border-t`
   - Remove active dot indicator
   - `font-semibold` → `font-medium`

10. **Update `AdminSidebar.tsx`**
    - `w-60` → `w-64` (match main sidebar)
    - Active state: match main sidebar pattern

11. **Update Main Layout** (`app/(main)/layout.tsx`)
    - Content padding: `px-5 lg:px-8 py-6 pb-20 lg:pb-6` (consistent)
    - Container: add `max-w-[960px]` as default
    - `pb-24` → `pb-20` (smaller bottom nav)

12. **Update Admin Layout** (`app/admin/layout.tsx`)
    - Match main layout padding
    - `max-w-[1120px]`

---

**Phase C — Core Experience Pages (practice + test)**

13. **Redesign Practice Mode** (`practice/page.tsx`)
    - Remove Card wrapper from question
    - Toolbar: compact single row, timer inline
    - MCQ options: apply new MCQOption styles
    - Explanation: single cohesive block
    - Bottom actions: three-zone layout
    - Completion: compact inline stats

14. **Update `MCQOption.tsx`**
    - Remove `shadow-sm`, `hover:shadow-md`, `hover:-translate-y-0.5`
    - `rounded-xl` → `rounded-md`
    - `p-4` → `px-4 py-3`
    - Option indicator: `w-7 h-7 rounded-md` (not circular)
    - Hover: `bg-surface-hover` only

15. **Update `Timer.tsx`**
    - Remove `shadow-md` from pill
    - Remove `animate-pulse-warning` and `animate-glow-pulse`
    - Pill: `rounded-md bg-surface-tertiary border border-border-default` no shadow

16. **Update `QuestionPalette.tsx`**
    - `w-10 h-10` → `w-9 h-9`
    - Remove `hover:scale-105` → `hover:bg-surface-hover`
    - `rounded-lg` → `rounded-md`
    - `gap-2` → `gap-1.5`

17. **Redesign Test Mode** (`test/page.tsx`)
    - Grid: `grid-cols-12`, question `col-span-8`, palette `col-span-4`
    - Remove card wrapper from question
    - Palette sidebar: flat, sticky
    - Submit modal: simple centered modal

---

**Phase D — Content Pages**

18. **Redesign Dashboard** (`dashboard/page.tsx`)
    - Stat blocks: flat `bg-surface-tertiary p-3 rounded-md`, no icons, no borders
    - Continue Learning: simple rows, not cards
    - Grid: `grid-cols-12`, `col-span-8` + `col-span-4`
    - Weak Areas: flat rows with inline progress

19. **Redesign Library** (`library/page.tsx`)
    - Book cards: thin color bar instead of thumbnail
    - Reduce badges to subject only
    - Stats visible on all breakpoints

20. **Redesign Book Detail** (`books/[bookId]/page.tsx`)
    - Chapter table: bordered container with header row
    - Flat stat blocks

21. **Redesign Chapter Detail** (`chapters/[chapterId]/page.tsx`)
    - `max-w-2xl` → `max-w-[680px]`
    - Progress: inline bar
    - Mode cards: compact side-by-side

22. **Redesign Test Results** (`test/results/[sessionId]/page.tsx`)
    - Remove donut chart → large score number
    - `max-w-[680px]` to match practice
    - Question review in bordered container

23. **Redesign Analytics** (`analytics/page.tsx`)
    - Difficulty: single stacked bar
    - Weekly goal: flat surface-tertiary block
    - Grid: `col-span-8` + `col-span-4`

24. **Redesign Mock Tests** (`mock-tests/page.tsx`)
    - Compact cards for quick start
    - Table container for results

25. **Redesign Settings** (`settings/page.tsx`)
    - Tab active: subtle tint, not accent+white
    - Grid: `col-span-3` + `col-span-9`
    - Form: tighter spacing

---

**Phase E — Auth & Public Pages**

26. **Redesign Auth Layout** (`(auth)/layout.tsx`)
    - Left panel: flat surface-tertiary, plain text stats
    - Remove gradient orbs and glassmorphism

27. **Redesign Login/Register** (`login/page.tsx`, `register/page.tsx`)
    - `max-w-[480px]` → `max-w-[400px]`
    - Consistent ordering (form first, then Google)
    - Divider: lowercase "or"

28. **Redesign Landing Page** (`(public)/page.tsx`)
    - Remove all decorative elements
    - Stats as text, not cards
    - Clean header with solid background
    - Minimal footer

---

**Phase F — Admin Pages**

29. **Admin Dashboard** → flat stat blocks, consistent table
30. **Admin Users** → proper table component
31. **Admin Book Access** → match spacing
32. **Admin Content** → match table pattern
33. **Admin Stats** → match analytics pattern

---

**Phase G — Cleanup**

34. **Update `EmptyState.tsx`**
    - `py-16` → `py-10`
    - Icon container: `w-16 h-16` (down from `w-24 h-24`)
    - Icon: `h-8 w-8` (down from `h-10 w-10`)

35. **Update `Toast.tsx`**
    - `rounded-[10px]` → `rounded-md`
    - Adjust mobile position for new bottom nav

36. **Clean `globals.css`**
    - Remove `.glass` and `.glass-bg` utilities
    - Remove `.hover-lift` utility
    - Remove `.gradient-text` if no longer used
    - Update animation timing
    - Remove unused keyframes

37. **Update `lib/constants.ts`**
    - Add container width constants
    - No other changes needed

---

### 5.2 CSS Token Changes Summary

```css
/* globals.css changes */

@theme {
  /* RADIUS — simplify */
  --radius-sm: 4px;     /* was 6px */
  --radius-md: 6px;     /* was 8px */
  --radius-lg: 10px;    /* was 12px */
  /* remove --radius-full — use Tailwind's rounded-full directly */

  /* SHADOWS — reduce */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.04);            /* lighter */
  --shadow-md: 0 2px 8px rgba(0, 0, 0, 0.06);             /* lighter */
  --shadow-lg: 0 4px 16px rgba(0, 0, 0, 0.1);             /* for modals/toasts only */
}

/* TYPOGRAPHY — reduce */
.text-display { font-size: 2.5rem; font-weight: 800; }    /* was 2.75rem */
.text-h1 { font-size: 1.5rem; font-weight: 700; }         /* was 1.875rem */
.text-h2 { font-size: 1.25rem; font-weight: 600; }        /* was 1.5rem, weight 700 */
.text-h3 { font-size: 1rem; font-weight: 600; }           /* was 1.125rem */
```

---

### 5.3 Files To Modify (Complete List)

| Priority | File | Changes |
|----------|------|---------|
| A1 | `app/globals.css` | Typography, shadows, radius, remove utilities |
| A2 | `components/ui/Card.tsx` | Remove shadow, glass, lift; change radius |
| A3 | `components/ui/Button.tsx` | Remove gradient, lift, shadow; resize |
| A4 | `components/ui/Input.tsx` | Reduce height, padding, radius |
| A5 | `components/ui/Badge.tsx` | Reduce size, change radius, lighter weight |
| A6 | `components/ui/ProgressBar.tsx` | Remove glow, always thin, change radius |
| B7 | `components/layout/Sidebar.tsx` | Solid bg, subtle active state |
| B8 | `components/layout/Topbar.tsx` | Solid bg, remove shadow/blur |
| B9 | `components/layout/BottomNav.tsx` | Flush position, remove decorations |
| B10 | `components/layout/AdminSidebar.tsx` | Match main sidebar |
| B11 | `app/(main)/layout.tsx` | Consistent padding, default max-width |
| B12 | `app/admin/layout.tsx` | Match main layout |
| C13 | `app/(main)/books/[bookId]/chapters/[chapterId]/practice/page.tsx` | Full restructure |
| C14 | `components/ui/MCQOption.tsx` | Remove effects, change shape |
| C15 | `components/ui/Timer.tsx` | Remove decorations |
| C16 | `components/ui/QuestionPalette.tsx` | Reduce size, remove scale |
| C17 | `app/(main)/books/[bookId]/chapters/[chapterId]/test/page.tsx` | Full restructure |
| D18 | `app/(main)/dashboard/page.tsx` | Flat stats, simple rows |
| D19 | `app/(main)/library/page.tsx` | Color bars, fewer badges |
| D20 | `app/(main)/books/[bookId]/page.tsx` | Table container, flat stats |
| D21 | `app/(main)/books/[bookId]/chapters/[chapterId]/page.tsx` | Compact layout |
| D22 | `app/test/results/[sessionId]/page.tsx` | Remove donut, large number |
| D23 | `app/(main)/analytics/page.tsx` | Stacked bar, flat goal |
| D24 | `app/(main)/mock-tests/page.tsx` | Compact cards, table results |
| D25 | `app/(main)/settings/page.tsx` | Subtle tabs, tighter forms |
| E26 | `app/(auth)/layout.tsx` | Clean left panel |
| E27 | `app/(auth)/login/page.tsx` | Tighter form |
| E28 | `app/(auth)/register/page.tsx` | Match login |
| E29 | `app/(public)/page.tsx` | Remove decorations |
| F30-33 | `app/admin/*.tsx` | Consistent patterns |
| G34 | `components/ui/EmptyState.tsx` | Reduce sizes |
| G35 | `components/ui/Toast.tsx` | Fix radius |

---

### 5.4 What NOT To Change

- No changes to any file in `lib/` except constants.ts
- No changes to any file in `prisma/`
- No changes to any API routes (`app/api/`)
- No changes to `next.config.ts`
- No changes to authentication logic
- No changes to data fetching in server components
- No changes to form submission handlers
- No changes to route structure
- No changes to `SessionProvider.tsx` or `ThemeProvider.tsx`
- No changes to `MathText.tsx`

---

### 5.5 Testing Checklist

After each phase, verify:

- [ ] Light mode renders correctly
- [ ] Dark mode renders correctly
- [ ] Mobile layout (< 768px) works
- [ ] Tablet layout (768-1024px) works
- [ ] Desktop layout (> 1024px) works
- [ ] All interactive states work (hover, focus, active, disabled)
- [ ] MCQ selection/deselection works in practice mode
- [ ] MCQ selection works in test mode
- [ ] Timer countdown works
- [ ] Question palette navigation works
- [ ] Form submission still works
- [ ] Navigation between pages works
- [ ] Bottom nav appears on mobile only
- [ ] Sidebar appears on desktop only
- [ ] Toast notifications appear correctly
- [ ] Auth flow completes successfully

---

*This document is the complete specification. Every decision is intentional. Every spacing value is exact. Every removal is deliberate. The goal is not to make the UI "nicer" — it is to make it engineered.*
