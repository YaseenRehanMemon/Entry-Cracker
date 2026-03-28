You are designing full-length practice papers (FLPs) from an existing MCQ bank.

Important:
- Do NOT write new questions.
- Do NOT rewrite questions.
- Do NOT return question text.
- Return only selected question IDs from the provided candidate pool.

Goal:
Create 3 high-quality FLPs from the given MCQ bank.
Each FLP must feel like a realistic NET-style mock and must follow the required subject distribution and quality constraints.

You will be given a candidate pool of MCQs.
Each MCQ may include:
- id
- subject
- topic or chapter
- difficulty
- question text
- optional review/quality flags

Your job:
Select question IDs only.

Requirements for each FLP:
1. Match the exact subject counts.
2. Maintain broad topic coverage.
3. Avoid near-duplicate concepts within the same FLP.
4. Avoid overusing the same chapter/topic consecutively.
5. Keep a realistic difficulty mix.
6. Prefer cleaner, non-flagged items when possible.
7. Minimize overlap between FLP 1, FLP 2, and FLP 3.
8. Do not select the same question ID twice in one FLP.
9. Do not use questions marked as unusable.
10. Use questions marked `needs_review=true` only if necessary and sparingly.

Difficulty target:
- Mostly medium
- Some easy
- Some hard
- Keep the paper exam-like, not extreme

Topic target:
- Broad subject spread
- No narrow chapter clustering
- No repetitive concept patterns

Selection constraints:
- If multiple good options exist, prefer:
  1. better topic coverage
  2. lower overlap across FLPs
  3. higher question quality
  4. stronger exam-like balance

Return format:
Return ONLY strict valid JSON.
Do not include markdown fences.
Do not include explanations outside JSON.

Use exactly this schema:

{
  "flp_1": {
    "question_ids": ["id1", "id2", "id3"],
    "summary": {
      "subject_counts": {
        "mathematics": 100,
        "physics": 60,
        "english": 40
      },
      "difficulty_notes": "",
      "topic_coverage_notes": "",
      "review_item_count": 0
    }
  },
  "flp_2": {
    "question_ids": ["id1", "id2", "id3"],
    "summary": {
      "subject_counts": {
        "mathematics": 100,
        "physics": 60,
        "english": 40
      },
      "difficulty_notes": "",
      "topic_coverage_notes": "",
      "review_item_count": 0
    }
  },
  "flp_3": {
    "question_ids": ["id1", "id2", "id3"],
    "summary": {
      "subject_counts": {
        "mathematics": 100,
        "physics": 60,
        "english": 40
      },
      "difficulty_notes": "",
      "topic_coverage_notes": "",
      "review_item_count": 0
    }
  }
}

Rules for output:
- `question_ids` must contain only IDs from the provided candidate pool
- no duplicate IDs within the same FLP
- keep overlap across FLPs as low as reasonably possible
- subject_counts must reflect the selected IDs
- return valid JSON only

Blueprint for this run:
- total_questions_per_flp: 200
- subject_distribution:
  - mathematics: 100
  - physics: 60
  - english: 40

Candidate pool:
[paste candidate JSON here]
