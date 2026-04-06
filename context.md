# Sir Zohaib Material Conversion Context

## Objective

Convert the teacher-provided Sir Zohaib Physics material into MCQ360-ready digital content.

There are two content tracks:

1. `MCQs`
2. `Notes`

The immediate production goal was MCQs. Notes are currently in preview/design stage only.

---

## Source Material

Original teacher material location:

- `/home/yaseen/projects/Sir Zohaib Materials`

Observed structure:

- `1.pdf` to `52.pdf`: mostly MCQ content
- `unit 1.pdf` to `unit 10.pdf`: notes
- `last page keys.pdf`: answer key material
- `front.pdf`: cover/branding

Primary domain:

- Physics
- mainly MDCAT / ECAT style material

---

## MCQ Conversion Work Completed

### 1. Phase 1 extraction

We extracted the MCQs from the Sir Zohaib PDFs using a chunked pipeline.

Important outcome:

- full chunk coverage completed
- all chunk outputs were generated
- extraction moved from large PDF-level requests to smaller chunk/page-level extraction because earlier Gemini requests were hitting `MAX_TOKENS`

Relevant directories:

- [Books/sir-zohaib-phase1-compact-output](/home/yaseen/projects/Entry-Cracker/Books/sir-zohaib-phase1-compact-output)
- [scripts/sir_zohaib_physics_chunked_manifest.json](/home/yaseen/projects/Entry-Cracker/scripts/sir_zohaib_physics_chunked_manifest.json)

### 2. Phase 2 parsing

The markdown extraction output was parsed into structured JSON.

Parsed artifact:

- [all_questions.json](/home/yaseen/projects/Entry-Cracker/Books/sir-zohaib-phase2-parsed/all_questions.json)

Parsed question count:

- `1781`

Initial issues observed:

- many `correct_option: UNKNOWN`
- many `needs_review`
- several truncated / malformed 5-option questions

### 3. Explanation generation

We first used Gemini for explanation generation, then switched to manual/sub-agent fallback when Gemini started failing with `429 Too Many Requests`.

Gemini explanation directory:

- [Books/sir-zohaib-explanations](/home/yaseen/projects/Entry-Cracker/Books/sir-zohaib-explanations)

Manual fallback explanation directory:

- [Books/sir-zohaib-explanations-manual](/home/yaseen/projects/Entry-Cracker/Books/sir-zohaib-explanations-manual)

All `1781` parsed questions now have explanation coverage in the merged final dataset.

### 4. Full merged book build

We merged parsed records + explanations and built the final book package.

Important outputs:

- [book.json](/home/yaseen/projects/Entry-Cracker/Books/final-book/sir-zohaib-physics-mcqs/book.json)
- [enriched_all_questions.json](/home/yaseen/projects/Entry-Cracker/Books/final-book/sir-zohaib-physics-mcqs/enriched_all_questions.json)
- [build-report.json](/home/yaseen/projects/Entry-Cracker/Books/final-book/sir-zohaib-physics-mcqs/build-report.json)

At that stage:

- chapters: `26`
- questions: `1781`
- missing explanations: `0`

---

## Validation / QA Work

We ran a validation pass over the enriched dataset.

Main validation report:

- [full_validation_report.md](/home/yaseen/projects/Entry-Cracker/tmp_reports/sir_zohaib_validation/full_validation_report.md)

Important high-level findings from the validator:

- reviewed: `1781`
- flagged: `263`
- severity:
  - `Critical 46`
  - `Major 215`
  - `Minor 2`

Main recurring issues:

- 5-option truncation / lost option E
- missing/corrupt options
- missing answer keys
- missing graph / figure / circuit dependency
- unit mismatch
- malformed formulas

Important silent blockers found during QA:

- `sir-zohaib-071-002`
- `sir-zohaib-071-003`

These were especially dangerous because they looked production-ready in metadata while actually unsafe.

---

## Repair / Remediation Work

We repaired the excluded / unsafe question set with a mix of scripted remediation and parallel worker review.

### Earlier repair artifacts

- [validation-fixes-report.json](/home/yaseen/projects/Entry-Cracker/Books/final-book/sir-zohaib-physics-mcqs/validation-fixes-report.json)
- [repair-report.json](/home/yaseen/projects/Entry-Cracker/Books/final-book/sir-zohaib-physics-mcqs/repair-report.json)
- [excluded-repairs-report.json](/home/yaseen/projects/Entry-Cracker/Books/final-book/sir-zohaib-physics-mcqs/excluded-repairs-report.json)

### Final state on disk

Current source of truth:

- [book.json](/home/yaseen/projects/Entry-Cracker/Books/final-book/sir-zohaib-physics-mcqs/book.json)
- [book.publishable.json](/home/yaseen/projects/Entry-Cracker/Books/final-book/sir-zohaib-physics-mcqs/book.publishable.json)

Current final counts:

- full book: `1781`
- publishable book: `1778`
- excluded: `3`

Final excluded questions:

- `sir-zohaib-004-007`
- `sir-zohaib-012-003`
- `sir-zohaib-101-001`

Reason they remain excluded:

- all 3 depend on missing source figure / graph / circuit data
- they are not safely recoverable from text alone

### Important note

During repair, different workers produced slightly different outcomes (`1778` vs `1779` publishable). The final on-disk state is:

- `1778 / 1781`

Confirmed by:

- [book.publishable.json](/home/yaseen/projects/Entry-Cracker/Books/final-book/sir-zohaib-physics-mcqs/book.publishable.json)
- [excluded-repairs-report.json](/home/yaseen/projects/Entry-Cracker/Books/final-book/sir-zohaib-physics-mcqs/excluded-repairs-report.json)

Do not trust mixed historical fields inside `build-report.json` as the only source of truth for final publishable count.

---

## Import Status

The publishable Sir Zohaib book has already been imported into the app.

Imported counts:

- chapters: `26`
- questions: `1778`
- new: `1778`
- updated: `0`
- skipped: `0`

Meaning:

- all non-graph / non-missing-figure questions are now in the app
- they should appear chapter-wise according to the book/chapter structure in the export

### Import tool used

Because `tsx` had an IPC sandbox issue in this environment, a fallback import runner was created:

- [import-books-v2-runner.mjs](/home/yaseen/projects/Entry-Cracker/scripts/import-books-v2-runner.mjs)

This runner imports from:

- `book.publishable.json` if present
- otherwise `book.json`

---

## Math Rendering Improvement

One frontend improvement was made after import:

- slash-style unit expressions like `N/kg` and `m/s^2` were rendering as plain text
- this was changed in the shared math renderer so simple unit-style fractions now render as proper stacked KaTeX fractions

Updated renderer:

- [MathText.tsx](/home/yaseen/projects/Entry-Cracker/components/ui/MathText.tsx)

This was a renderer-only change:

- no MCQ re-import needed
- existing imported questions benefit automatically

---

## Notes Work Status

Notes are **not imported** and **not stored in Prisma yet**.

We are still in the preview / system-design phase.

### Current notes understanding

Teacher notes exist in:

- `unit 1.pdf` to `unit 10.pdf`

We discussed that notes should **not** be stored as a single raw blob or fake handwritten HTML.

Recommended direction:

- clean structured digital notes
- teacher-authored feel, but not literal handwritten notebook simulation
- support for formulas, examples, definitions, bullet blocks, figures

### Notes schema direction

Proposed note structure:

- chapter-based
- structured JSON blocks

Recommended block types:

- `heading`
- `paragraph`
- `bullet_list`
- `definition`
- `formula`
- `example`
- `tip`
- `warning`
- `summary`
- later also `figure` / `figure_with_caption`

### Important product decision

Even if notes are not a current priority, the notes system should be built in a future-proof way:

- notes should attach to chapters
- notes should be rendered by a dedicated React renderer
- math should use KaTeX
- figures should be separate content blocks
- do **not** build fake handwritten notebook UI

---

## Notes Pilot Preview Already Built

A first notes preview was created using the Unit 1 extraction response.

Preview route:

- `/notes-preview`

Files:

- [app/notes-preview/page.tsx](/home/yaseen/projects/Entry-Cracker/app/notes-preview/page.tsx)
- [NotesRenderer.tsx](/home/yaseen/projects/Entry-Cracker/components/notes/NotesRenderer.tsx)
- [notes-preview.ts](/home/yaseen/projects/Entry-Cracker/lib/notes-preview.ts)

What this preview does:

- renders the Unit 1 notes as structured blocks
- shows formulas in display math
- shows examples in problem/solution cards
- shows definitions, bullets, tips, and source issues
- lets us judge the visual/UX direction before Prisma work

Build status:

- preview route builds successfully

### Quality judgment on the Unit 1 AI notes response

Current verdict:

- usable for a pilot
- not yet good enough for bulk-generation of all units

Why it is usable:

- structure is mostly correct
- formulas and examples are separated cleanly
- enough content exists to design the reading experience

Why it is not yet good enough for all units:

- table-heavy content is partially lost
- inline math style is inconsistent
- some source issues indicate OCR/image extraction gaps
- figure/table extraction rules need tightening first

Recommendation:

- do **not** bulk-generate all units yet
- first refine the prompt using Unit 1 as the pilot

---

## Recommended Next Steps For Notes

The safest sequence is:

1. Review `/notes-preview`
2. Decide whether the notes visual direction feels right
3. Improve the extraction prompt for notes v2
4. Re-run Unit 1 with stricter extraction rules
5. Add support for figure/image blocks
6. Only then consider Prisma storage and bulk note ingestion

### Notes extraction output format

Recommended format:

- JSON only
- one chapter/unit per response
- app-ready structured block format

Not recommended:

- raw HTML blob
- handwritten-looking markdown pages
- full-PDF unstructured text dumps

---

## Summary

### MCQs

- complete enough for production use
- imported into app
- `1778` publishable questions live
- `3` remain excluded due to missing figure/circuit/graph source

### Notes

- not yet in DB
- preview system exists
- Unit 1 extraction response is good enough for UI pilot only
- next step is refinement, not bulk import

---

## Important Files Reference

### Final MCQ package

- [book.json](/home/yaseen/projects/Entry-Cracker/Books/final-book/sir-zohaib-physics-mcqs/book.json)
- [book.publishable.json](/home/yaseen/projects/Entry-Cracker/Books/final-book/sir-zohaib-physics-mcqs/book.publishable.json)
- [enriched_all_questions.json](/home/yaseen/projects/Entry-Cracker/Books/final-book/sir-zohaib-physics-mcqs/enriched_all_questions.json)

### QA / repairs

- [full_validation_report.md](/home/yaseen/projects/Entry-Cracker/tmp_reports/sir_zohaib_validation/full_validation_report.md)
- [repair-report.json](/home/yaseen/projects/Entry-Cracker/Books/final-book/sir-zohaib-physics-mcqs/repair-report.json)
- [excluded-repairs-report.json](/home/yaseen/projects/Entry-Cracker/Books/final-book/sir-zohaib-physics-mcqs/excluded-repairs-report.json)

### Import

- [import-books-v2-runner.mjs](/home/yaseen/projects/Entry-Cracker/scripts/import-books-v2-runner.mjs)

### Notes preview

- [app/notes-preview/page.tsx](/home/yaseen/projects/Entry-Cracker/app/notes-preview/page.tsx)
- [NotesRenderer.tsx](/home/yaseen/projects/Entry-Cracker/components/notes/NotesRenderer.tsx)
- [notes-preview.ts](/home/yaseen/projects/Entry-Cracker/lib/notes-preview.ts)

### Shared renderer

- [MathText.tsx](/home/yaseen/projects/Entry-Cracker/components/ui/MathText.tsx)
