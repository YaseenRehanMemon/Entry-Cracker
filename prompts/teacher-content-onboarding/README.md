# Teacher Content Onboarding Prompts

This prompt pack is for onboarding teacher-provided content into MCQ360.

Recommended order:

1. `01-file-classifier.md`
2. `02-mixed-file-splitter.md`
3. `03-notes-extractor.md`
4. `04-mcq-extractor.md`
5. `05-teacher-clarification-generator.md`
6. `06-app-publishing-mapper.md`

Suggested workflow:

1. Run OCR on every file first.
2. Use the file classifier on each file or OCR batch.
3. If a file contains mixed notes and MCQs, use the mixed file splitter.
4. Extract notes and MCQs separately with their dedicated prompts.
5. Generate clarification questions for the teacher.
6. Use the publishing mapper to decide how the content should appear inside MCQ360.

Notes:

- Keep source files and OCR text archived separately.
- Do not trust AI-generated answers without review when answer keys are unclear.
- Use human review before publishing paid teacher content.
