#!/usr/bin/env python3
from __future__ import annotations

import argparse
import json
import os
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any


DEFAULT_MODEL = os.environ.get("GEMINI_MODEL", "gemini-3-flash-preview")
DATA_FILE = Path("/home/yaseen/projects/datacollector/flps_json/all_flps_combined.json")
OUTPUT_DIR = Path("/home/yaseen/projects/datacollector/flp_enrichment_runs")
REQUEST_LOG = OUTPUT_DIR / "request-log.json"


PROMPT_TEMPLATE = """
You are enriching already-extracted MCQs for an exam-prep app.

Audience:
- Students preparing for entry tests.
- Explanations should be clear, trustworthy, and useful in-app.
- Avoid robotic wording.
- Keep explanations concise but actually helpful.

You will receive a JSON array of MCQs.
Each MCQ already contains:
- id
- subject
- question
- options
- flags such as has_math / has_diagram_dependency / needs_review

Your job:
- Return ONLY enrichment data.
- Do NOT repeat question text.
- Do NOT repeat option text.
- Return exactly one output object for every input id.

Tasks for each MCQ:
1. Determine the best correct option: A, B, C, or D.
2. Write explanation_1:
   - short
   - student-friendly
   - exam-oriented
   - direct
3. Write explanation_2:
   - different wording from explanation_1
   - a second helpful way to understand the answer
   - may be slightly more intuitive or stepwise
4. Preserve mathematical meaning carefully.
5. Use KaTeX-compatible LaTeX only where needed.
6. If the question is ambiguous, OCR-damaged, or diagram-dependent, still give your best answer, but mark needs_review=true and explain why.

Important rules:
- Do not change the original question.
- Do not change the option order.
- Do not invent missing options.
- Do not assume missing diagram values, shapes, labels, or measurements.
- If a diagram is missing or unreadable, do not fabricate a geometric setup.
- In such cases, give the best available answer only if one option is still strongly supported; otherwise choose the most likely answer, set needs_review=true, and state clearly that the missing diagram limits certainty.
- Do not output markdown fences.
- Do not output prose outside the JSON array.
- Keep LaTeX minimal and valid.
- Use inline math with $...$ only when needed.
- If uncertain, still provide your best answer, but lower confidence.
- explanation_1 and explanation_2 must be meaningfully different.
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
- id must exactly match an input id
- correct_option must be one of A/B/C/D
- review_reason must be empty string if needs_review is false
- latex_review_needed should be true only when the math formatting may need human checking

Subject focus:
{subject_focus}

Input MCQs JSON:
{batch_json}
""".strip()


SUBJECT_FOCUS = {
    "mathematics": "Mathematics. Prioritize mathematical correctness and careful LaTeX handling.",
    "physics": "Physics. Prioritize formula correctness, units, and conceptual accuracy.",
    "chemistry": "Chemistry. Prioritize reactions, formulas, and conceptual distinctions.",
    "english": "English. Prioritize grammar, vocabulary, and idiomatic correctness.",
    "intelligence": "Intelligence. Prioritize logical reasoning and pattern clarity.",
}


def get_api_keys() -> list[str]:
    if os.environ.get("GEMINI_API_KEYS"):
        keys = json.loads(os.environ["GEMINI_API_KEYS"])
        if not isinstance(keys, list) or not keys:
            raise SystemExit("GEMINI_API_KEYS must be a non-empty JSON array")
        return keys
    if os.environ.get("GEMINI_API_KEY"):
        return [os.environ["GEMINI_API_KEY"]]
    raise SystemExit("Set GEMINI_API_KEY or GEMINI_API_KEYS before running this script.")


def load_records() -> list[dict[str, Any]]:
    return json.loads(DATA_FILE.read_text(encoding="utf-8"))


def build_input_items(records: list[dict[str, Any]]) -> list[dict[str, Any]]:
    items: list[dict[str, Any]] = []
    for record in records:
        options = {}
        for idx, letter in enumerate(["A", "B", "C", "D"]):
            options[letter] = record["options"][idx]["text"]
        items.append(
            {
                "id": record["id"],
                "subject": record.get("subject"),
                "question": record.get("question"),
                "options": options,
                "has_math": record.get("has_math", False),
                "has_diagram_dependency": record.get("has_diagram_dependency", False),
                "needs_review": record.get("needs_review", False),
                "review_reason": record.get("review_reason", ""),
            }
        )
    return items


def call_gemini(prompt: str, key: str, model: str, timeout: int) -> dict[str, Any]:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}"
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.2,
            "topP": 0.95,
            "responseMimeType": "application/json",
        },
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=timeout) as response:
        return json.loads(response.read().decode("utf-8"))


def extract_text(response_json: dict[str, Any]) -> str:
    candidates = response_json.get("candidates") or []
    if not candidates:
        raise ValueError("No candidates returned by Gemini")
    parts = candidates[0].get("content", {}).get("parts", [])
    if not parts:
        raise ValueError("No content parts returned by Gemini")
    text = parts[0].get("text", "")
    if not text:
        raise ValueError("Empty text returned by Gemini")
    return text


def append_log(entry: dict[str, Any]) -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    if REQUEST_LOG.exists():
        data = json.loads(REQUEST_LOG.read_text(encoding="utf-8"))
    else:
        data = {"total_requests": 0, "runs": []}
    data["total_requests"] += 1
    data["runs"].append(entry)
    REQUEST_LOG.write_text(json.dumps(data, indent=2), encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--subject", required=True, choices=sorted(SUBJECT_FOCUS.keys()))
    parser.add_argument("--start", type=int, default=0)
    parser.add_argument("--limit", type=int, default=50)
    parser.add_argument("--timeout", type=int, default=180)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    records = [r for r in load_records() if r.get("subject") == args.subject]
    batch = records[args.start:args.start + args.limit]
    if not batch:
        raise SystemExit("No records found for the requested subject/start/limit")

    batch_items = build_input_items(batch)
    prompt = PROMPT_TEMPLATE.format(
        subject_focus=SUBJECT_FOCUS[args.subject],
        batch_json=json.dumps(batch_items, ensure_ascii=True, indent=2),
    )

    batch_id = f"{args.subject}_{args.start:04d}_{args.start + len(batch) - 1:04d}"
    out_dir = OUTPUT_DIR / batch_id
    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "input.json").write_text(json.dumps(batch_items, ensure_ascii=True, indent=2), encoding="utf-8")
    (out_dir / "prompt.txt").write_text(prompt, encoding="utf-8")

    if args.dry_run:
        print(batch_id)
        return

    keys = get_api_keys()
    errors: list[str] = []
    start_time = time.time()
    for idx, key in enumerate(keys):
        try:
            response_json = call_gemini(prompt, key, DEFAULT_MODEL, args.timeout)
            text = extract_text(response_json)
            (out_dir / "response.json").write_text(json.dumps(response_json, ensure_ascii=True, indent=2), encoding="utf-8")
            (out_dir / "output.json").write_text(text, encoding="utf-8")
            append_log(
                {
                    "batch_id": batch_id,
                    "subject": args.subject,
                    "start": args.start,
                    "limit": len(batch),
                    "success": True,
                    "model": DEFAULT_MODEL,
                    "key_index": idx,
                    "elapsed_seconds": round(time.time() - start_time, 2),
                    "output_json_path": str(out_dir / "output.json"),
                }
            )
            print(f"[OK] {batch_id} -> {out_dir / 'output.json'}")
            return
        except urllib.error.HTTPError as exc:
            errors.append(f"HTTP {exc.code}: {exc.reason}")
        except Exception as exc:  # noqa: BLE001
            errors.append(str(exc))

    append_log(
        {
            "batch_id": batch_id,
            "subject": args.subject,
            "start": args.start,
            "limit": len(batch),
            "success": False,
            "model": DEFAULT_MODEL,
            "error": " | ".join(errors),
        }
    )
    raise SystemExit(f"[FAIL] {batch_id}: {' | '.join(errors)}")


if __name__ == "__main__":
    main()
