#!/usr/bin/env python3
from __future__ import annotations

import json
import math
import shutil
from pathlib import Path


DATA_FILE = Path("/home/yaseen/projects/datacollector/flps_json/all_flps_combined.json")
OUT_DIR = Path("/home/yaseen/projects/datacollector/flp_prompt_library")
BATCH_SIZE = 50


PROMPT_TEMPLATE = """You are enriching already-extracted MCQs for an exam-prep app.

Audience:
- Students preparing for entry tests.
- Explanations should be clear, trustworthy, and useful in-app.
- Avoid robotic wording.
- Keep explanations concise but actually helpful.

You will receive a JSON array of MCQs.
Each MCQ already contains:
- `id`
- `subject`
- `question`
- `options`
- flags such as `has_math`, `has_diagram_dependency`, `needs_review`

Your job:
- Return ONLY enrichment data.
- Do NOT repeat question text.
- Do NOT repeat option text.
- Return exactly one output object for every input `id`.

Tasks for each MCQ:
1. Determine the best correct option: `A`, `B`, `C`, or `D`.
2. Write `explanation_1`:
   - short
   - student-friendly
   - exam-oriented
   - direct
3. Write `explanation_2`:
   - different wording from `explanation_1`
   - a second helpful way to understand the answer
   - may be slightly more intuitive or stepwise
4. Preserve mathematical meaning carefully.
5. Use KaTeX-compatible LaTeX only where needed.
6. If the question is ambiguous, OCR-damaged, or diagram-dependent, still give your best answer, but mark `needs_review=true` and explain why.

Important rules:
- Do not change the original question.
- Do not change the option order.
- Do not invent missing options.
- Do not assume missing diagram values, shapes, labels, or measurements.
- If a diagram is missing or unreadable, do not fabricate a geometric setup.
- In such cases, give the best available answer only if one option is still strongly supported; otherwise choose the most likely answer, set `needs_review=true`, and state clearly that the missing diagram limits certainty.
- Do not output markdown fences.
- Do not output prose outside the JSON array.
- Keep LaTeX minimal and valid.
- Use inline math with `$...$` only when needed.
- If uncertain, still provide your best answer, but lower confidence.
- `explanation_1` and `explanation_2` must be meaningfully different.
- Prefer language suitable for app users, not for teachers writing a textbook.

Return format:
Return ONLY a JSON array.
Each object must follow exactly this schema:

[
  {{
    "id": "same as input",
    "correct_option": "A | B | C | D",
    "confidence": "high | medium | low",
    "explanation_1": "string",
    "explanation_2": "string",
    "needs_review": true,
    "review_reason": "string",
    "latex_review_needed": false
  }}
]

Field rules:
- `id` must exactly match an input `id`
- `correct_option` must be one of `A/B/C/D`
- `review_reason` must be empty string if `needs_review` is false
- `latex_review_needed` should be true only when the math formatting may need human checking
- If confidence is `low`, `needs_review` should usually be `true`

Subject focus:
{subject_focus}

Input MCQs JSON:
Use the contents of `input.json`.
"""


SUBJECT_FOCUS = {
    "mathematics": "Mathematics. Prioritize mathematical correctness and careful LaTeX handling.",
    "physics": "Physics. Prioritize formula correctness, units, and conceptual accuracy.",
    "chemistry": "Chemistry. Prioritize reactions, formulas, and conceptual distinctions.",
    "english": "English. Prioritize grammar, vocabulary, and idiomatic correctness.",
}


RESPONSE_SCHEMA = [
    {
        "id": "string",
        "correct_option": "A",
        "confidence": "high",
        "explanation_1": "Short app-friendly explanation.",
        "explanation_2": "Alternative explanation in different wording.",
        "needs_review": False,
        "review_reason": "",
        "latex_review_needed": False,
    }
]


def load_records() -> list[dict]:
    return json.loads(DATA_FILE.read_text(encoding="utf-8"))


def to_input_record(record: dict) -> dict:
    return {
        "id": record["id"],
        "subject": record["subject"],
        "question": record["question"],
        "options": {
            "A": record["options"][0]["text"],
            "B": record["options"][1]["text"],
            "C": record["options"][2]["text"],
            "D": record["options"][3]["text"],
        },
        "has_math": record.get("has_math", False),
        "has_diagram_dependency": record.get("has_diagram_dependency", False),
        "needs_review": record.get("needs_review", False),
        "review_reason": record.get("review_reason", ""),
    }


def main() -> None:
    if OUT_DIR.exists():
        for child in OUT_DIR.iterdir():
            if child.is_dir():
                shutil.rmtree(child)
            else:
                child.unlink()
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    records = load_records()
    subjects = ["mathematics", "physics", "chemistry", "english"]

    prompt_index = 1
    manifest: list[dict] = []

    for subject in subjects:
        subject_records = [r for r in records if r.get("subject") == subject]
        total_batches = math.ceil(len(subject_records) / BATCH_SIZE)
        for batch_no in range(total_batches):
            start = batch_no * BATCH_SIZE
            end = min(start + BATCH_SIZE, len(subject_records))
            batch_records = [to_input_record(r) for r in subject_records[start:end]]

            folder = OUT_DIR / f"prompt_{prompt_index:03d}"
            folder.mkdir(parents=True, exist_ok=True)

            prompt_text = PROMPT_TEMPLATE.format(subject_focus=SUBJECT_FOCUS[subject])
            (folder / "PROMPT.md").write_text(prompt_text, encoding="utf-8")
            (folder / "input.json").write_text(json.dumps(batch_records, ensure_ascii=True, indent=2), encoding="utf-8")
            (folder / "response_schema.json").write_text(json.dumps(RESPONSE_SCHEMA, ensure_ascii=True, indent=2), encoding="utf-8")

            metadata = {
                "prompt_no": prompt_index,
                "subject": subject,
                "batch_no_within_subject": batch_no + 1,
                "batch_size": len(batch_records),
                "start_index_within_subject": start,
                "end_index_within_subject": end - 1,
                "id_range": [batch_records[0]["id"], batch_records[-1]["id"]],
            }
            (folder / "metadata.json").write_text(json.dumps(metadata, ensure_ascii=True, indent=2), encoding="utf-8")
            manifest.append(metadata)
            prompt_index += 1

    (OUT_DIR / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=True, indent=2), encoding="utf-8")
    print(json.dumps({"prompt_count": len(manifest), "output_dir": str(OUT_DIR)}, indent=2))


if __name__ == "__main__":
    main()
