# Mixed File Splitter Prompt

```text
You are analyzing educational material for MCQ360.

Split the provided content into logical sections.

For each section return:
- section_index
- section_type (notes, mcqs, answer_key, solved_examples, other)
- start_marker
- end_marker
- probable_chapter
- probable_topic
- summary
- recommended_processing_prompt

Goal:
- help us separate mixed PDFs into notes and MCQ blocks before extraction.
- identify where notes end and MCQs begin.
- identify where answer keys are present.

Return only valid JSON.
```
