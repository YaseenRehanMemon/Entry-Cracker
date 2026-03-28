# Book Inspection Prompt

```text
You are analyzing a full MCQ book/PDF so I can build a reliable MCQ extraction pipeline from it.

Your job is NOT to extract all MCQs yet.
Your job is to inspect the whole book carefully and produce a complete structural audit of the book.

I need to know exactly how this book is organized, where chapters start/end, whether correct answers are available, where explanations are available, whether math/chemistry notation exists, whether OCR issues are likely, and any other details that affect automated extraction.

Important rules:
1. Do not summarize casually. Be systematic and exhaustive.
2. If something is uncertain, say "uncertain" explicitly.
3. If page numbering inside the PDF differs from printed book page numbers, mention both.
4. Preserve exact chapter names/headings as written in the book whenever possible.
5. Do not invent missing information.
6. If the book has answer keys, explanations, tests, solved/unsolved sections, appendices, indexes, past papers, self-assessment sections, mixed chapter tests, or model papers, identify them clearly.
7. If the book contains mathematical, chemical, or scientific notation, mention what kinds appear and whether LaTeX normalization will likely be needed.
8. If the book structure is inconsistent, messy, image-based, OCR-damaged, or hard to parse, call that out clearly.
9. If MCQs are grouped chapter-wise, topic-wise, test-wise, or paper-wise, identify that exact grouping.
10. Return output in the exact format requested below.

I want you to inspect the book and determine ALL of the following:

A. BASIC BOOK IDENTIFICATION
- probable title of the book
- subject
- exam type / target exam
- publisher / academy / source if visible
- edition / year if visible
- whether the book is chapter-based, topic-based, test-based, paper-based, or mixed

B. PAGE STRUCTURE
- total PDF pages
- whether there are front-matter pages before real content
- whether printed page numbers differ from PDF page indices
- where the main content starts
- where the main content ends
- whether there are blank pages / ads / index / answer key / appendices / solutions sections

C. CHAPTER / SECTION MAP
For every chapter / unit / topic / section, identify:
- exact name
- normalized short slug suggestion
- start page
- end page
- estimated number of MCQs in that chapter/section if inferable
- whether chapter boundaries are clear or ambiguous
- whether the section is:
  - chapter mcqs
  - topic mcqs
  - self assessment
  - practice exercise
  - solved mcqs
  - unsolved mcqs
  - past paper mcqs
  - model paper
  - full-length paper
  - answer key
  - explanations
  - mixed/revision test
  - other

D. MCQ FORMAT AUDIT
Determine:
- are MCQs consistently formatted?
- do most MCQs have 4 options only?
- are options labeled A/B/C/D consistently?
- are correct answers directly marked near questions?
- is there a separate answer key?
- are explanations present? if yes, where?
- are there 1 or 2 explanations or just one?
- are explanations short or detailed?
- are answer keys chapter-wise or global?
- are solutions on same page, end of chapter, or end of book?
- are some questions missing options / broken formatting?
- are some pages image-only and likely OCR dependent?
- are diagrams, tables, chemical structures, graphs, or equations used in questions/options?

E. EXTRACTION DIFFICULTY / RISKS
Identify likely pipeline risks:
- OCR difficulty: low / medium / high
- math notation difficulty: low / medium / high
- chemistry notation difficulty: low / medium / high
- biology terms / taxonomy difficulty: low / medium / high
- page/header/footer noise
- duplicate question risk
- mixed answer-key ambiguity
- chapter-boundary ambiguity
- whether chunking by page ranges is safe
- whether chapter assignment by page map is safe
- whether some sections should be excluded from extraction

F. RECOMMENDED EXTRACTION STRATEGY
Based on the book structure, recommend:
- the best extraction unit:
  - by page range
  - by chapter
  - by section
  - by test/paper
- suggested chunk size for extraction
- suggested chunk size for enrichment
- whether to extract chapter-wise first or whole-book first
- whether answer key mapping should be separate
- whether explanations should be extracted from source or generated later
- whether this book should be split into:
  - chapters
  - topics
  - tests
  - past papers
  - mixed groups
- any sections that should be excluded from the final MCQ bank

G. FINAL MACHINE-READABLE OUTPUT

Return the final answer in exactly these 3 sections:

SECTION 1: HUMAN AUDIT
Write a clean detailed report.

SECTION 2: CHAPTER MAP TABLE
Return a markdown table with these columns:
| section_no | exact_name | slug_suggestion | type | start_pdf_page | end_pdf_page | start_printed_page | end_printed_page | estimated_mcqs | boundary_confidence | notes |

SECTION 3: JSON AUDIT
Return valid JSON inside one fenced code block with this schema:

{
  "book_title": "",
  "subject": "",
  "exam_type": "",
  "publisher": "",
  "edition_or_year": "",
  "pdf_total_pages": 0,
  "printed_pagination_differs": true,
  "printed_pagination_notes": "",
  "main_content_start_pdf_page": 0,
  "main_content_end_pdf_page": 0,
  "organization_type": "chapter_based|topic_based|test_based|paper_based|mixed",
  "has_table_of_contents": true,
  "has_answer_keys": true,
  "answer_key_style": "inline|end_of_chapter|end_of_book|mixed|none|uncertain",
  "has_explanations": true,
  "explanation_style": "inline|end_of_chapter|end_of_book|mixed|none|uncertain",
  "correct_answers_available": true,
  "mcq_option_format": "A_B_C_D|inconsistent|other",
  "mostly_four_options": true,
  "has_math_notation": true,
  "has_chemistry_notation": true,
  "has_biology_terms": true,
  "has_diagrams": true,
  "ocr_difficulty": "low|medium|high",
  "format_consistency": "low|medium|high",
  "chunking_recommendation": {
    "recommended_unit": "",
    "recommended_chunk_size_pages": 0,
    "recommended_chunk_size_mcqs": 0,
    "notes": ""
  },
  "sections": [
    {
      "section_no": 1,
      "exact_name": "",
      "slug_suggestion": "",
      "type": "",
      "start_pdf_page": 0,
      "end_pdf_page": 0,
      "start_printed_page": 0,
      "end_printed_page": 0,
      "estimated_mcqs": 0,
      "boundary_confidence": "high|medium|low",
      "has_questions": true,
      "has_answer_key": false,
      "has_explanations": false,
      "exclude_from_pipeline": false,
      "notes": ""
    }
  ],
  "extraction_risks": [
    ""
  ],
  "recommended_exclusions": [
    ""
  ]
}

Be precise. I will use your response to design an automated extraction pipeline.
```
