### SECTION 1: HUMAN AUDIT

**A. Basic Book Identification**
* **Title:** KIPS Entry Tests Series - Practice Book Mathematics FUNG
* **Subject:** Mathematics
* **Exam Type:** Engineering University Entry Tests (FUNG: FAST, UET, NUST, GIKI, etc.)
* **Publisher:** KIPS / A Kitab Dost Publication
* **Edition/Year:** Not explicitly mentioned (Likely an older edition given the physical wear, but standardized for KIPS curriculum).
* **Organization:** The book is strictly **chapter-based**, divided into Book-I (Part 1/First Year math) and Book-II (Part 2/Second Year math), followed by Additional Topics and Post-Assessment full-length tests.

**B. Page Structure**
* **Total PDF Pages:** 174
* **Front Matter:** PDF pages 1 to 6 contain the cover, table of contents, and a symbols/notations guide. 
* **Pagination Mapping:** The printed page numbers **differ** from the PDF page indices.
  * PDF page 7 corresponds to Printed page 1.
  * **Critical Layout Note:** From PDF page 8 onwards, almost all PDF pages are **2-page scanned spreads** (e.g., PDF page 8 contains printed pages 2 and 3). This means a single PDF image contains two physical pages side-by-side. 
* **Content Boundaries:** Main content begins on PDF page 7 (Printed Page 1) and ends on PDF page 173. PDF page 174 is the back cover.

**C. Chapter / Section Map**
The book is highly structured and consistent. Almost every standard chapter follows this exact sequence:
1. **Practice Exercise** (Topic-wise/Chapter-wise MCQs)
2. **Answer Key** (Grid/table format for Practice Exercise)
3. **Self Assessment Test** (Further MCQs)
4. **Answer Key** (Grid/table format for Self Assessment Test)
5. **Explanatory Notes** (Step-by-step math solutions for selected difficult questions from both exercises).

**D. MCQ Format Audit**
* **Question Format:** Highly consistent. Questions are numbered as `(1), (2), (3)...`.
* **Options:** Consistently 4 options per question, labeled `(a), (b), (c), (d)`.
* **Answers:** Correct answers are NOT marked inline. They are provided in a grid-like table at the end of each test/exercise.
* **Explanations:** Present at the end of every chapter under the heading "EXPLANATORY NOTES". They are referenced by the question number but do not reprint the question itself. Not every question gets an explanation; usually, only complex mathematical problems do.
* **Columns:** The MCQs are laid out in a strict 2-column format on each physical printed page.

**E. Extraction Difficulty / Risks**
* **OCR Difficulty (High):** The combination of two-page spreads, two columns per physical page (meaning 4 columns of text per PDF image), and dense spacing creates a high risk of text jumbling for standard OCR engines.
* **Math Notation (Very High):** The book is entirely Mathematics. It is packed with complex LaTeX-level notation: integrals, limits, matrices, complex numbers, exponents, trigonometry, and calculus. Standard text OCR will fail completely. A specialized Math/Vision model (like Mathpix or GPT-4o with strict markdown instructions) is mandatory.
* **Diagrams:** Some chapters (Trigonometric Graphs, Linear Programming, Conic Sections) feature coordinate graphs and geometric diagrams. 
* **Answer Key Grid:** The answer keys are densely packed in a matrix format (e.g., `1 | a | 11 | b | 21 | c`). Simple row-by-row extraction might corrupt the key mapping.

**F. Recommended Extraction Strategy**
1. **Pre-processing (Mandatory):** Crop/split all PDF pages (from PDF 8 onwards) vertically down the middle to convert 2-page spreads into single-page images. 
2. **Chunking Strategy:** Process the book **chapter by chapter**, but split the API calls by sub-section (i.e., extract Practice MCQs, extract Answer Key, extract Explanations as three distinct tasks). 
3. **Extraction Model:** Use an advanced Multimodal LLM to extract directly to JSON/Markdown, instructing it explicitly to wrap all equations in LaTeX `$$` and `$` delimiters.
4. **Answer Key Mapping:** Extract the Answer Key grids independently using a specialized prompt to output a simple JSON map (`{"1": "a", "2": "b"}`). Merge this with the questions programmatically afterward.

***

### SECTION 2: CHAPTER MAP TABLE

| section_no | exact_name | slug_suggestion | type | start_pdf_page | end_pdf_page | start_printed_page | end_printed_page | estimated_mcqs | boundary_confidence | notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Chapter 1: Number Systems | ch_01_number_systems | chapter | 7 | 13 | 1 | 13 | 100 | high | Contains Practice, SAT, Keys, Explanations |
| 2 | Chapter 2: Sets, Functions and Groups | ch_02_sets_functions | chapter | 14 | 19 | 14 | 24 | 110 | high | |
| 3 | Chapter 3: Matrices and Determinants | ch_03_matrices | chapter | 19 | 27 | 25 | 41 | 130 | high | |
| 4 | Chapter 4: Quadratic Equations | ch_04_quadratic_eq | chapter | 28 | 34 | 42 | 54 | 120 | high | |
| 5 | Chapter 5: Partial Fractions | ch_05_partial_fractions | chapter | 34 | 37 | 55 | 61 | 60 | high | |
| 6 | Chapter 6: Sequence and Series | ch_06_sequence_series | chapter | 38 | 44 | 62 | 74 | 130 | high | |
| 7 | Chapter 7: Permutation, Combination and Probability | ch_07_permutation_prob | chapter | 44 | 49 | 75 | 85 | 100 | high | |
| 8 | Chapter 8: Mathematical Induction and Binomial Theorem | ch_08_binomial_theorem | chapter | 50 | 55 | 86 | 97 | 100 | high | |
| 9 | Chapter 9: Fundamentals of Trigonometry | ch_09_trig_fundamentals | chapter | 56 | 61 | 98 | 109 | 90 | high | |
| 10 | Chapter 10: Trigonometric Identities, Sum and Difference of Angles | ch_10_trig_identities | chapter | 62 | 67 | 110 | 121 | 100 | high | |
| 11 | Chapter 11: Trigonometric Functions and Their Graphs | ch_11_trig_graphs | chapter | 68 | 73 | 122 | 132 | 70 | high | Contains graphical diagrams |
| 12 | Chapter 12: Application of Trigonometry | ch_12_trig_applications | chapter | 73 | 79 | 133 | 145 | 100 | high | |
| 13 | Chapter 13+14: Inverse Trigonometric Functions + Solutions of Trigonometric Equations | ch_13_14_inverse_trig | chapter | 80 | 85 | 146 | 157 | 90 | high | Chapters 13 and 14 combined |
| 14 | Book-II Chapter 1: Functions and Limits | ch_b2_01_functions_limits | chapter | 87 | 95 | 158 | 174 | 130 | high | Start of Book II (Calculus) |
| 15 | Chapter 2: Differentiation | ch_b2_02_differentiation | chapter | 96 | 103 | 175 | 189 | 120 | high | |
| 16 | Chapter 3: Integration | ch_b2_03_integration | chapter | 103 | 112 | 190 | 207 | 140 | high | |
| 17 | Chapter 4: Introduction to Analytic Geometry | ch_b2_04_analytic_geometry | chapter | 112 | 119 | 208 | 221 | 130 | high | |
| 18 | Chapter 5: Linear Inequalities and Linear Programming | ch_b2_05_linear_inequalities | chapter | 120 | 123 | 222 | 227 | 40 | high | Contains multiple graphical coordinate plots |
| 19 | Chapter 6: Conic Section | ch_b2_06_conic_section | chapter | 123 | 132 | 228 | 245 | 150 | high | |
| 20 | Chapter 7: Vectors | ch_b2_07_vectors | chapter | 132 | 138 | 246 | 257 | 100 | high | |
| 21 | Additional Topic: Logarithmic and Exponential Equations | add_log_exp_equations | chapter | 139 | 144 | 258 | 267 | 70 | high | |
| 22 | Additional Topic: Quadratic Inequalities | add_quad_inequalities | chapter | 145 | 148 | 268 | 274 | 30 | high | Contains number line diagrams |
| 23 | Post-Assessment Tests | post_assessment_tests | model_paper | 148 | 173 | 275 | 325 | 300 | medium | Contains mixed ECAT, GIKI, NUST past/model tests and explanations |

***

### SECTION 3: JSON AUDIT

```json
{
  "book_title": "KIPS Entry Tests Series - Practice Book Mathematics FUNG",
  "subject": "Mathematics",
  "exam_type": "Engineering Entry Tests (FAST, UET, NUST, GIKI, etc.)",
  "publisher": "KIPS / A Kitab Dost Publication",
  "edition_or_year": "Unknown",
  "pdf_total_pages": 174,
  "printed_pagination_differs": true,
  "printed_pagination_notes": "PDF Page 7 equals Printed Page 1. Note: From PDF page 8 onwards, almost all images are two-page spreads (2 printed pages per 1 PDF page).",
  "main_content_start_pdf_page": 7,
  "main_content_end_pdf_page": 173,
  "organization_type": "chapter_based",
  "has_table_of_contents": true,
  "has_answer_keys": true,
  "answer_key_style": "end_of_chapter",
  "has_explanations": true,
  "explanation_style": "end_of_chapter",
  "correct_answers_available": true,
  "mcq_option_format": "A_B_C_D",
  "mostly_four_options": true,
  "has_math_notation": true,
  "has_chemistry_notation": false,
  "has_biology_terms": false,
  "has_diagrams": true,
  "ocr_difficulty": "high",
  "format_consistency": "high",
  "chunking_recommendation": {
    "recommended_unit": "chapter",
    "recommended_chunk_size_pages": 4,
    "recommended_chunk_size_mcqs": 50,
    "notes": "Before chunking, split all 2-page spread images vertically. Extract Practice MCQs, Answer Keys, and Explanations as independent workflow steps to maintain mapping accuracy."
  },
  "sections": [
    {
      "section_no": 1,
      "exact_name": "Chapter 1: Number Systems",
      "slug_suggestion": "ch_01_number_systems",
      "type": "chapter",
      "start_pdf_page": 7,
      "end_pdf_page": 13,
      "start_printed_page": 1,
      "end_printed_page": 13,
      "estimated_mcqs": 100,
      "boundary_confidence": "high",
      "has_questions": true,
      "has_answer_key": true,
      "has_explanations": true,
      "exclude_from_pipeline": false,
      "notes": "Follows the standard Practice -> Key -> SAT -> Key -> Explanations flow."
    },
    {
      "section_no": 2,
      "exact_name": "Chapter 2: Sets, Functions and Groups",
      "slug_suggestion": "ch_02_sets_functions",
      "type": "chapter",
      "start_pdf_page": 14,
      "end_pdf_page": 19,
      "start_printed_page": 14,
      "end_printed_page": 24,
      "estimated_mcqs": 110,
      "boundary_confidence": "high",
      "has_questions": true,
      "has_answer_key": true,
      "has_explanations": true,
      "exclude_from_pipeline": false,
      "notes": ""
    },
    {
      "section_no": 3,
      "exact_name": "Chapter 3: Matrices and Determinants",
      "slug_suggestion": "ch_03_matrices",
      "type": "chapter",
      "start_pdf_page": 19,
      "end_pdf_page": 27,
      "start_printed_page": 25,
      "end_printed_page": 41,
      "estimated_mcqs": 130,
      "boundary_confidence": "high",
      "has_questions": true,
      "has_answer_key": true,
      "has_explanations": true,
      "exclude_from_pipeline": false,
      "notes": ""
    },
    {
      "section_no": 4,
      "exact_name": "Chapter 4: Quadratic Equations",
      "slug_suggestion": "ch_04_quadratic_eq",
      "type": "chapter",
      "start_pdf_page": 28,
      "end_pdf_page": 34,
      "start_printed_page": 42,
      "end_printed_page": 54,
      "estimated_mcqs": 120,
      "boundary_confidence": "high",
      "has_questions": true,
      "has_answer_key": true,
      "has_explanations": true,
      "exclude_from_pipeline": false,
      "notes": ""
    },
    {
      "section_no": 5,
      "exact_name": "Chapter 5: Partial Fractions",
      "slug_suggestion": "ch_05_partial_fractions",
      "type": "chapter",
      "start_pdf_page": 34,
      "end_pdf_page": 37,
      "start_printed_page": 55,
      "end_printed_page": 61,
      "estimated_mcqs": 60,
      "boundary_confidence": "high",
      "has_questions": true,
      "has_answer_key": true,
      "has_explanations": true,
      "exclude_from_pipeline": false,
      "notes": ""
    },
    {
      "section_no": 6,
      "exact_name": "Chapter 6: Sequence and Series",
      "slug_suggestion": "ch_06_sequence_series",
      "type": "chapter",
      "start_pdf_page": 38,
      "end_pdf_page": 44,
      "start_printed_page": 62,
      "end_printed_page": 74,
      "estimated_mcqs": 130,
      "boundary_confidence": "high",
      "has_questions": true,
      "has_answer_key": true,
      "has_explanations": true,
      "exclude_from_pipeline": false,
      "notes": ""
    },
    {
      "section_no": 7,
      "exact_name": "Chapter 7: Permutation, Combination and Probability",
      "slug_suggestion": "ch_07_permutation_prob",
      "type": "chapter",
      "start_pdf_page": 44,
      "end_pdf_page": 49,
      "start_printed_page": 75,
      "end_printed_page": 85,
      "estimated_mcqs": 100,
      "boundary_confidence": "high",
      "has_questions": true,
      "has_answer_key": true,
      "has_explanations": true,
      "exclude_from_pipeline": false,
      "notes": ""
    },
    {
      "section_no": 8,
      "exact_name": "Chapter 8: Mathematical Induction and Binomial Theorem",
      "slug_suggestion": "ch_08_binomial_theorem",
      "type": "chapter",
      "start_pdf_page": 50,
      "end_pdf_page": 55,
      "start_printed_page": 86,
      "end_printed_page": 97,
      "estimated_mcqs": 100,
      "boundary_confidence": "high",
      "has_questions": true,
      "has_answer_key": true,
      "has_explanations": true,
      "exclude_from_pipeline": false,
      "notes": ""
    },
    {
      "section_no": 9,
      "exact_name": "Chapter 9: Fundamentals of Trigonometry",
      "slug_suggestion": "ch_09_trig_fundamentals",
      "type": "chapter",
      "start_pdf_page": 56,
      "end_pdf_page": 61,
      "start_printed_page": 98,
      "end_printed_page": 109,
      "estimated_mcqs": 90,
      "boundary_confidence": "high",
      "has_questions": true,
      "has_answer_key": true,
      "has_explanations": true,
      "exclude_from_pipeline": false,
      "notes": ""
    },
    {
      "section_no": 10,
      "exact_name": "Chapter 10: Trigonometric Identities, Sum and Difference of Angles",
      "slug_suggestion": "ch_10_trig_identities",
      "type": "chapter",
      "start_pdf_page": 62,
      "end_pdf_page": 67,
      "start_printed_page": 110,
      "end_printed_page": 121,
      "estimated_mcqs": 100,
      "boundary_confidence": "high",
      "has_questions": true,
      "has_answer_key": true,
      "has_explanations": true,
      "exclude_from_pipeline": false,
      "notes": ""
    },
    {
      "section_no": 11,
      "exact_name": "Chapter 11: Trigonometric Functions and Their Graphs",
      "slug_suggestion": "ch_11_trig_graphs",
      "type": "chapter",
      "start_pdf_page": 68,
      "end_pdf_page": 73,
      "start_printed_page": 122,
      "end_printed_page": 132,
      "estimated_mcqs": 70,
      "boundary_confidence": "high",
      "has_questions": true,
      "has_answer_key": true,
      "has_explanations": true,
      "exclude_from_pipeline": false,
      "notes": "Contains graphical diagrams."
    },
    {
      "section_no": 12,
      "exact_name": "Chapter 12: Application of Trigonometry",
      "slug_suggestion": "ch_12_trig_applications",
      "type": "chapter",
      "start_pdf_page": 73,
      "end_pdf_page": 79,
      "start_printed_page": 133,
      "end_printed_page": 145,
      "estimated_mcqs": 100,
      "boundary_confidence": "high",
      "has_questions": true,
      "has_answer_key": true,
      "has_explanations": true,
      "exclude_from_pipeline": false,
      "notes": ""
    },
    {
      "section_no": 13,
      "exact_name": "Chapter 13+14: Inverse Trigonometric Functions + Solutions of Trigonometric Equations",
      "slug_suggestion": "ch_13_14_inverse_trig",
      "type": "chapter",
      "start_pdf_page": 80,
      "end_pdf_page": 85,
      "start_printed_page": 146,
      "end_printed_page": 157,
      "estimated_mcqs": 90,
      "boundary_confidence": "high",
      "has_questions": true,
      "has_answer_key": true,
      "has_explanations": true,
      "exclude_from_pipeline": false,
      "notes": ""
    },
    {
      "section_no": 14,
      "exact_name": "Book-II Chapter 1: Functions and Limits",
      "slug_suggestion": "ch_b2_01_functions_limits",
      "type": "chapter",
      "start_pdf_page": 87,
      "end_pdf_page": 95,
      "start_printed_page": 158,
      "end_printed_page": 174,
      "estimated_mcqs": 130,
      "boundary_confidence": "high",
      "has_questions": true,
      "has_answer_key": true,
      "has_explanations": true,
      "exclude_from_pipeline": false,
      "notes": ""
    },
    {
      "section_no": 15,
      "exact_name": "Book-II Chapter 2: Differentiation",
      "slug_suggestion": "ch_b2_02_differentiation",
      "type": "chapter",
      "start_pdf_page": 96,
      "end_pdf_page": 103,
      "start_printed_page": 175,
      "end_printed_page": 189,
      "estimated_mcqs": 120,
      "boundary_confidence": "high",
      "has_questions": true,
      "has_answer_key": true,
      "has_explanations": true,
      "exclude_from_pipeline": false,
      "notes": ""
    },
    {
      "section_no": 16,
      "exact_name": "Book-II Chapter 3: Integration",
      "slug_suggestion": "ch_b2_03_integration",
      "type": "chapter",
      "start_pdf_page": 103,
      "end_pdf_page": 112,
      "start_printed_page": 190,
      "end_printed_page": 207,
      "estimated_mcqs": 140,
      "boundary_confidence": "high",
      "has_questions": true,
      "has_answer_key": true,
      "has_explanations": true,
      "exclude_from_pipeline": false,
      "notes": ""
    },
    {
      "section_no": 17,
      "exact_name": "Book-II Chapter 4: Introduction to Analytic Geometry",
      "slug_suggestion": "ch_b2_04_analytic_geometry",
      "type": "chapter",
      "start_pdf_page": 112,
      "end_pdf_page": 119,
      "start_printed_page": 208,
      "end_printed_page": 221,
      "estimated_mcqs": 130,
      "boundary_confidence": "high",
      "has_questions": true,
      "has_answer_key": true,
      "has_explanations": true,
      "exclude_from_pipeline": false,
      "notes": ""
    },
    {
      "section_no": 18,
      "exact_name": "Book-II Chapter 5: Linear Inequalities and Linear Programming",
      "slug_suggestion": "ch_b2_05_linear_inequalities",
      "type": "chapter",
      "start_pdf_page": 120,
      "end_pdf_page": 123,
      "start_printed_page": 222,
      "end_printed_page": 227,
      "estimated_mcqs": 40,
      "boundary_confidence": "high",
      "has_questions": true,
      "has_answer_key": true,
      "has_explanations": true,
      "exclude_from_pipeline": false,
      "notes": "Heavy diagram usage"
    },
    {
      "section_no": 19,
      "exact_name": "Book-II Chapter 6: Conic Section",
      "slug_suggestion": "ch_b2_06_conic_section",
      "type": "chapter",
      "start_pdf_page": 123,
      "end_pdf_page": 132,
      "start_printed_page": 228,
      "end_printed_page": 245,
      "estimated_mcqs": 150,
      "boundary_confidence": "high",
      "has_questions": true,
      "has_answer_key": true,
      "has_explanations": true,
      "exclude_from_pipeline": false,
      "notes": ""
    },
    {
      "section_no": 20,
      "exact_name": "Book-II Chapter 7: Vectors",
      "slug_suggestion": "ch_b2_07_vectors",
      "type": "chapter",
      "start_pdf_page": 132,
      "end_pdf_page": 138,
      "start_printed_page": 246,
      "end_printed_page": 257,
      "estimated_mcqs": 100,
      "boundary_confidence": "high",
      "has_questions": true,
      "has_answer_key": true,
      "has_explanations": true,
      "exclude_from_pipeline": false,
      "notes": ""
    },
    {
      "section_no": 21,
      "exact_name": "Additional Topic: Logarithmic and Exponential Equations",
      "slug_suggestion": "add_log_exp_equations",
      "type": "chapter",
      "start_pdf_page": 139,
      "end_pdf_page": 144,
      "start_printed_page": 258,
      "end_printed_page": 267,
      "estimated_mcqs": 70,
      "boundary_confidence": "high",
      "has_questions": true,
      "has_answer_key": true,
      "has_explanations": true,
      "exclude_from_pipeline": false,
      "notes": ""
    },
    {
      "section_no": 22,
      "exact_name": "Additional Topic: Quadratic Inequalities",
      "slug_suggestion": "add_quad_inequalities",
      "type": "chapter",
      "start_pdf_page": 145,
      "end_pdf_page": 148,
      "start_printed_page": 268,
      "end_printed_page": 274,
      "estimated_mcqs": 30,
      "boundary_confidence": "high",
      "has_questions": true,
      "has_answer_key": true,
      "has_explanations": true,
      "exclude_from_pipeline": false,
      "notes": "Heavy diagram usage (number lines)"
    },
    {
      "section_no": 23,
      "exact_name": "Post-Assessment Tests",
      "slug_suggestion": "post_assessment_tests",
      "type": "model_paper",
      "start_pdf_page": 148,
      "end_pdf_page": 173,
      "start_printed_page": 275,
      "end_printed_page": 325,
      "estimated_mcqs": 300,
      "boundary_confidence": "medium",
      "has_questions": true,
      "has_answer_key": true,
      "has_explanations": true,
      "exclude_from_pipeline": false,
      "notes": "Contains mixed testing for ECAT, GIKI, NUST, etc."
    }
  ],
  "extraction_risks": [
    "Two-page spread images (Pages 8+ are dual physical pages). Pipeline MUST split images to preserve spatial reading logic.",
    "Very heavy advanced mathematics notation. Standard OCR will fail and produce garbage. Requires specialized LaTeX vision extraction.",
    "Grid-format answer keys are highly susceptible to column mix-ups by AI/OCR. They must be extracted with structure-aware prompts.",
    "Explanations at the end of chapters refer back to question numbers but do not contain the text. Joining them safely requires confident ID mapping.",
    "Diagram-based questions in coordinate geometry, inequalities, and graphs will require multimodal extraction capabilities."
  ],
  "recommended_exclusions": [
    "Pages 1 through 6 (Front cover, Content pages, Symbols list)",
    "Page 86 (Book-II Title Cover)",
    "Page 174 (Back Cover)"
  ]
}
```
