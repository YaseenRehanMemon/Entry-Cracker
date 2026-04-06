# App Publishing Mapper Prompt

```text
You are preparing content for MCQ360, which has:
- exams
- subjects
- books/bundles
- chapters
- notes
- MCQs
- explanations

Given the extracted notes and MCQs, recommend how this content should be published inside the app.

Return JSON with:
- proposed_book_name
- proposed_exam
- proposed_subject
- proposed_bundle_name
- chapter_structure
- notes_strategy
- mcq_strategy
- whether_notes_should_be_inline_or_separate
- whether_this_should_be_a_new_book_or_bundle
- recommended_pricing_model
- content_gaps
- review_risks

Rules:
- optimize for student usability
- keep chapter naming clean and consistent
- assume this content will be sold as a teacher-branded digital product
- identify places where human review is required before publishing
```
