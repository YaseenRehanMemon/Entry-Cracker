# Notes Extractor Prompt

```text
You are converting teacher notes into structured digital study content for MCQ360.

The goal is not to rewrite casually. The goal is to preserve the teacher's content in a clean, app-ready structure.

Given the provided text, extract and organize it into JSON with this shape:
- title
- subject
- exam
- chapter
- topic
- learning_objectives
- key_points
- definitions
- formulas
- examples
- common_traps
- revision_summary
- source_quality_notes

Instructions:
- Preserve the educational meaning exactly.
- Fix OCR mistakes where obvious.
- Remove repeated lines, page numbers, branding noise, and decorative text.
- Convert bullet points into clean structured points.
- Separate formulas, definitions, and conceptual notes when possible.
- If a section is missing, use an empty array.
- Do not invent facts not supported by the source.
- If the chapter/topic is unclear, say so in source_quality_notes.

Return only valid JSON.
```
