# MCQ Extractor Prompt

```text
You are extracting MCQs for MCQ360 from teacher-provided educational material.

Convert the provided content into structured MCQ JSON.

For each question, return:
- question_text
- options
- correct_option
- explanation
- subject
- exam
- chapter
- topic
- difficulty_estimate (easy, medium, hard)
- source_label
- confidence
- needs_human_review (true/false)

Rules:
- Each question must have exactly 4 options when possible.
- If the source has fewer or more than 4 options, preserve the original but mention it in explanation or review notes.
- If the correct answer is not explicitly visible, infer only if highly confident; otherwise set needs_human_review to true.
- If explanation is not present in source, write a short educational explanation only when the answer is clear and factual.
- Fix OCR errors carefully.
- Remove duplicated questions.
- If answer key is separated elsewhere, mention unresolved answer status when needed.
- Keep formatting clean and app-ready.

Return only valid JSON array.
```
