# Sir Zohaib Physics MCQs Validation Report

- Dataset reviewed: `/home/yaseen/projects/Entry-Cracker/Books/final-book/sir-zohaib-physics-mcqs/enriched_all_questions.json`
- Report path: `/home/yaseen/projects/Entry-Cracker/tmp_reports/sir_zohaib_validation/full_validation_report.md`
- Total records reviewed: 1781
- Total flagged records: 263 / 1781 (14.8%)
- Severity counts: Critical 46, Major 215, Minor 2

## Coverage and limits

- I parsed and structurally reviewed all 1,781 records.
- I manually inspected the full flagged set (263 records), including all `correct_option: UNKNOWN` items, missing-option cases, unit mismatches, diagram-dependent items, and malformed-formula clusters.
- I did not re-derive every unflagged MCQ from scratch. The remaining 1,518 records were covered by full-pass structural/content linting plus anomaly comparison, so low-frequency domain mistakes may still remain in the unflagged remainder.

## High-risk notes

- There are 30 records with `correct_option: UNKNOWN`.
- There are 12 records containing `UNKNOWN` as option text.
- Silent blockers not marked `needs_review`: `sir-zohaib-071-002` and `sir-zohaib-071-003` both carry `correct_option: UNKNOWN` even though `needs_review` is `false`. These are especially dangerous because they look production-ready in metadata.
- Representative hard failures: `sir-zohaib-006-006` (correct unit vector `\hat{k}` missing from options), `sir-zohaib-088-012` / `sir-zohaib-091-004` (question asks frequency but options are in joules), `sir-zohaib-101-001` (circuit figure required), `sir-zohaib-082-013` (AM-expression option text is mathematically malformed).

## Top recurring issue patterns

_Counts below are non-exclusive; one record can appear in more than one pattern._

- 5-option truncation / lost option E: 176
- Missing/corrupt options or answer key: 38
- No valid answer in A-D: 14
- Diagram/circuit dependency: 10
- Unit/quantity mismatch: 6
- Malformed formula / LaTeX reconstruction risk: 3

## Flagged question groups

_Grouping is exclusive here: every flagged ID appears in exactly one bucket below._

### Critical: Missing/corrupt options or answer key (38)

- Issue: Options or answer key are missing/corrupted (`UNKNOWN` key or `UNKNOWN` option text, incomplete source capture, or unresolved placeholder content).
- Suggested fix: Restore the source item, repopulate all options, and set a verifiable `correct_option`. Do not ship until the source page is re-checked.
- IDs:
```text
  sir-zohaib-006-006, sir-zohaib-006-018, sir-zohaib-019-015, sir-zohaib-019-021, sir-
  zohaib-027-023, sir-zohaib-030-002, sir-zohaib-030-003, sir-zohaib-034-022, sir-
  zohaib-040-015, sir-zohaib-045-010, sir-zohaib-047-012, sir-zohaib-050-024, sir-
  zohaib-061-011, sir-zohaib-062-011, sir-zohaib-063-006, sir-zohaib-064-007, sir-
  zohaib-071-001, sir-zohaib-071-002, sir-zohaib-071-003, sir-zohaib-073-004, sir-
  zohaib-073-019, sir-zohaib-074-005, sir-zohaib-075-001, sir-zohaib-081-015, sir-
  zohaib-085-011, sir-zohaib-087-020, sir-zohaib-088-012, sir-zohaib-089-008, sir-
  zohaib-094-004, sir-zohaib-094-005, sir-zohaib-094-006, sir-zohaib-097-005, sir-
  zohaib-100-014, sir-zohaib-101-001, sir-zohaib-101-002, sir-zohaib-101-003, sir-
  zohaib-101-023, sir-zohaib-102-006
```

### Critical: Unit/quantity mismatch (4)

- Issue: Stem asks for one physical quantity but the options are expressed in different units or incomplete target quantities.
- Suggested fix: Rewrite either the stem or the options so units and requested quantity match, then re-key from first principles.
- IDs:
```text
  sir-zohaib-001-015, sir-zohaib-050-020, sir-zohaib-072-021, sir-zohaib-091-004
```

### Critical: Missing required figure/circuit (2)

- Issue: Question cannot be validated from text alone because the referenced figure/graph/circuit is required and absent.
- Suggested fix: Re-extract the figure or drop the item; do not infer geometry/circuit topology from partial text.
- IDs:
```text
  sir-zohaib-004-007, sir-zohaib-012-003
```

### Critical: No valid answer in A-D (2)

- Issue: The calculation/explanation resolves to a value that is not present among the visible answer choices.
- Suggested fix: Correct the options or replace the item; current A-D set is unscorable.
- IDs:
```text
  sir-zohaib-018-001, sir-zohaib-032-014
```

### Major: 5-option truncation / lost option E (166)

- Issue: Source items were forced into 4 options. This changes the authored MCQ structure and in some records likely drops `E`, `N.O.T`, or the originally intended alternative.
- Suggested fix: Preserve the original option count or rewrite each item into a genuine 4-option MCQ and re-key against the source.
- IDs:
```text
  sir-zohaib-003-005, sir-zohaib-004-002, sir-zohaib-004-006, sir-zohaib-007-002, sir-
  zohaib-007-005, sir-zohaib-007-007, sir-zohaib-007-014, sir-zohaib-007-015, sir-
  zohaib-008-006, sir-zohaib-009-005, sir-zohaib-012-019, sir-zohaib-013-002, sir-
  zohaib-013-018, sir-zohaib-013-020, sir-zohaib-013-022, sir-zohaib-013-025, sir-
  zohaib-014-014, sir-zohaib-016-017, sir-zohaib-017-004, sir-zohaib-017-007, sir-
  zohaib-017-027, sir-zohaib-018-016, sir-zohaib-019-004, sir-zohaib-019-010, sir-
  zohaib-019-011, sir-zohaib-019-012, sir-zohaib-019-014, sir-zohaib-020-002, sir-
  zohaib-020-008, sir-zohaib-020-011, sir-zohaib-020-012, sir-zohaib-020-017, sir-
  zohaib-020-018, sir-zohaib-020-022, sir-zohaib-023-010, sir-zohaib-023-017, sir-
  zohaib-024-001, sir-zohaib-024-004, sir-zohaib-024-009, sir-zohaib-024-012, sir-
  zohaib-025-001, sir-zohaib-025-002, sir-zohaib-025-005, sir-zohaib-026-006, sir-
  zohaib-027-001, sir-zohaib-027-003, sir-zohaib-027-005, sir-zohaib-027-012, sir-
  zohaib-027-019, sir-zohaib-029-015, sir-zohaib-032-005, sir-zohaib-033-003, sir-
  zohaib-033-012, sir-zohaib-033-014, sir-zohaib-033-015, sir-zohaib-035-010, sir-
  zohaib-035-011, sir-zohaib-035-012, sir-zohaib-036-015, sir-zohaib-036-018, sir-
  zohaib-036-019, sir-zohaib-037-005, sir-zohaib-037-010, sir-zohaib-037-012, sir-
  zohaib-037-016, sir-zohaib-037-021, sir-zohaib-037-022, sir-zohaib-037-025, sir-
  zohaib-037-027, sir-zohaib-038-004, sir-zohaib-038-008, sir-zohaib-038-009, sir-
  zohaib-038-010, sir-zohaib-039-001, sir-zohaib-039-003, sir-zohaib-039-005, sir-
  zohaib-039-008, sir-zohaib-039-011, sir-zohaib-040-001, sir-zohaib-040-003, sir-
  zohaib-040-005, sir-zohaib-040-011, sir-zohaib-040-016, sir-zohaib-040-017, sir-
  zohaib-041-011, sir-zohaib-041-012, sir-zohaib-042-002, sir-zohaib-042-005, sir-
  zohaib-043-004, sir-zohaib-043-005, sir-zohaib-043-007, sir-zohaib-043-008, sir-
  zohaib-043-012, sir-zohaib-043-015, sir-zohaib-043-016, sir-zohaib-043-024, sir-
  zohaib-044-008, sir-zohaib-044-011, sir-zohaib-044-019, sir-zohaib-048-008, sir-
  zohaib-050-023, sir-zohaib-051-004, sir-zohaib-051-007, sir-zohaib-051-008, sir-
  zohaib-051-009, sir-zohaib-051-010, sir-zohaib-052-004, sir-zohaib-053-012, sir-
  zohaib-057-011, sir-zohaib-057-012, sir-zohaib-058-002, sir-zohaib-058-007, sir-
  zohaib-058-017, sir-zohaib-060-008, sir-zohaib-066-003, sir-zohaib-066-004, sir-
  zohaib-066-005, sir-zohaib-066-006, sir-zohaib-070-011, sir-zohaib-070-018, sir-
  zohaib-071-008, sir-zohaib-071-015, sir-zohaib-071-025, sir-zohaib-072-011, sir-
  zohaib-072-022, sir-zohaib-073-009, sir-zohaib-073-010, sir-zohaib-073-011, sir-
  zohaib-074-021, sir-zohaib-074-022, sir-zohaib-075-009, sir-zohaib-075-010, sir-
  zohaib-075-012, sir-zohaib-075-013, sir-zohaib-075-021, sir-zohaib-075-023, sir-
  zohaib-077-001, sir-zohaib-077-002, sir-zohaib-077-004, sir-zohaib-077-006, sir-
  zohaib-077-010, sir-zohaib-077-011, sir-zohaib-078-002, sir-zohaib-078-008, sir-
  zohaib-078-014, sir-zohaib-078-016, sir-zohaib-078-020, sir-zohaib-079-017, sir-
  zohaib-079-025, sir-zohaib-084-017, sir-zohaib-085-003, sir-zohaib-093-007, sir-
  zohaib-093-012, sir-zohaib-096-013, sir-zohaib-098-011, sir-zohaib-100-003, sir-
  zohaib-100-005, sir-zohaib-100-007, sir-zohaib-100-012, sir-zohaib-100-016, sir-
  zohaib-101-004, sir-zohaib-101-006, sir-zohaib-101-014, sir-zohaib-101-017, sir-
  zohaib-102-002, sir-zohaib-102-005
```

### Major: Ambiguous/flawed content (46)

- Issue: Question wording, physics framing, explanation logic, or answer semantics are ambiguous, conditional, or otherwise production-risky even when partly solvable.
- Suggested fix: Manual subject-matter review is needed; tighten the stem, fix the concept wording, and verify the answer/explanation pair against the source.
- IDs:
```text
  sir-zohaib-006-007, sir-zohaib-006-008, sir-zohaib-008-011, sir-zohaib-011-012, sir-
  zohaib-013-005, sir-zohaib-015-013, sir-zohaib-018-004, sir-zohaib-020-009, sir-
  zohaib-021-006, sir-zohaib-022-012, sir-zohaib-024-003, sir-zohaib-025-003, sir-
  zohaib-025-004, sir-zohaib-025-006, sir-zohaib-025-007, sir-zohaib-026-016, sir-
  zohaib-031-009, sir-zohaib-035-027, sir-zohaib-036-023, sir-zohaib-040-008, sir-
  zohaib-040-010, sir-zohaib-043-011, sir-zohaib-044-021, sir-zohaib-048-006, sir-
  zohaib-051-001, sir-zohaib-053-009, sir-zohaib-054-007, sir-zohaib-054-012, sir-
  zohaib-058-013, sir-zohaib-064-001, sir-zohaib-067-004, sir-zohaib-068-002, sir-
  zohaib-068-009, sir-zohaib-068-014, sir-zohaib-075-024, sir-zohaib-085-010, sir-
  zohaib-087-012, sir-zohaib-088-014, sir-zohaib-090-015, sir-zohaib-092-010, sir-
  zohaib-092-013, sir-zohaib-093-005, sir-zohaib-093-015, sir-zohaib-095-012, sir-
  zohaib-099-018, sir-zohaib-102-001
```

### Major: Malformed/reconstructed formulas or options (3)

- Issue: Formula-bearing options were OCR-damaged or manually reconstructed, so notation reliability is low even where the likely concept is identifiable.
- Suggested fix: Re-read the source page and rebuild the expression exactly; then validate LaTeX and answer alignment.
- IDs:
```text
  sir-zohaib-027-009, sir-zohaib-041-014, sir-zohaib-082-013
```

### Minor: False diagram dependency metadata (1)

- Issue: Record is flagged only because metadata says a diagram is required, but the question itself is text-only.
- Suggested fix: Clear the bad metadata flag and leave the substantive content unchanged after a quick source check.
- IDs:
```text
  sir-zohaib-011-001
```

### Minor: Non-blocking diagram reference (1)

- Issue: Question mentions a graph/diagram, but the text already contains enough information to solve it.
- Suggested fix: Either remove the unnecessary figure reference from the stem or include the figure for consistency.
- IDs:
```text
  sir-zohaib-012-008
```
