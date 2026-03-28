@Physics Phase 1 Vision Extractor

Read `input.pdf` from the current folder.

Use these exact metadata values:
- `chunk_id: ch_19_dawn_of_modern_physics__part2__p210-214`
- `book_title: Practice Book KIPS SATs Physics FUNG`
- `chapter_name: Chapter 19: Dawn of Modern Physics (PART2)`
- `chapter_slug: ch_19_dawn_of_modern_physics__part2`
- `source_pdf_page_range: 210-214`

Task:
- Extract all usable MCQs from the PDF chunk.
- Extract all four options for each usable MCQ.
- Extract correct answers only if they are available in this same chunk.
- Keep `Practice Exercise` / `Self Assessment Test` labels accurate.
- Use clean KaTeX-compatible LaTeX where needed.
- Skip questions that are unusable without a missing diagram.
- Skip questions whose options collapse into placeholders like `(a)`, `(b)`, `(c)`, `(d)`.

Return only strict `[MCQ] ... [/MCQ]` blocks.
Do not output markdown fences.
Do not output prose.
Do not output explanations.
Do not output JSON.

Parser-safety rules:
- Output must be machine-parseable by a Python script.
- Follow the exact field names shown in `output-scheme.md`.
- Keep the same field order as `output-scheme.md`.
- Do not omit any field, even if blank.
- Return exactly one `[MCQ]` block per extracted question.
- Do not duplicate questions.
- Do not write any text before the first `[MCQ]`.
- Do not write any text after the last `[/MCQ]`.
