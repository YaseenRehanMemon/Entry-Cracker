Repair workspace for the 37 excluded Sir Zohaib Physics MCQs.

Files:
- `group1_ids.txt`
- `group2_ids.txt`
- `group3_ids.txt`
- `group4_ids.txt`

Each worker should:
1. Read only its assigned IDs.
2. Inspect the final dataset, phase1 chunk output, original PDFs, and validator report.
3. Write a JSON array to its owned `groupN_fixes.json`.

Output item schema:

```json
{
  "id": "sir-zohaib-...",
  "status": "FIXED | UNSALVAGEABLE",
  "patch": {
    "question_text": "...",
    "options": [
      { "key": "A", "text": "..." },
      { "key": "B", "text": "..." },
      { "key": "C", "text": "..." },
      { "key": "D", "text": "..." }
    ],
    "correct_option": "A",
    "explanation1": "...",
    "explanation2": "...",
    "needs_review": false,
    "review_reason": "..."
  },
  "justification": "..."
}
```
