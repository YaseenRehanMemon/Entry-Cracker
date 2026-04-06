#!/usr/bin/env python3
from __future__ import annotations

import argparse
import json
import os
import re
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_MODEL = os.environ.get("GEMINI_MODEL", "gemini-3-flash-preview")
DEFAULT_INPUT = ROOT / "Books" / "sir-zohaib-phase2-parsed" / "all_questions.json"
DEFAULT_OUTPUT_DIR = ROOT / "Books" / "sir-zohaib-explanations"
REQUEST_LOG = DEFAULT_OUTPUT_DIR / "request-log.json"


PROMPT_TEMPLATE = """
You are enriching already-extracted physics MCQs for a production MCQ app.

The input questions have already been extracted from teacher material.
Your job is to return explanation and answer enrichment only.

Rules:
- Return ONLY a JSON array.
- Return exactly one output object per input id.
- Do not repeat the original question text or options.
- Keep explanations concise, useful, and student-friendly.
- explanation_1 and explanation_2 must be meaningfully different.
- Use KaTeX-compatible LaTeX only where needed.
- If the question is ambiguous, damaged, or diagram-dependent, still give your best answer but set needs_review=true.
- If the current correct_option is UNKNOWN, infer the best answer from the question and options.

Return schema:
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

Input JSON:
{batch_json}
""".strip()


def load_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def save_text(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def save_json(path: Path, payload: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")


def get_api_keys() -> list[str]:
    if os.environ.get("GEMINI_API_KEYS"):
        keys = json.loads(os.environ["GEMINI_API_KEYS"])
        if isinstance(keys, list) and keys:
            return keys
    if os.environ.get("GEMINI_API_KEY"):
        return [os.environ["GEMINI_API_KEY"]]
    raise SystemExit("Set GEMINI_API_KEY or GEMINI_API_KEYS before running.")


def build_batch_items(records: list[dict[str, Any]]) -> list[dict[str, Any]]:
    items: list[dict[str, Any]] = []
    for record in records:
        options = {option["key"]: option["text"] for option in record["options"]}
        items.append(
            {
                "id": record["id"],
                "question": record["question_text"],
                "options": options,
                "correct_option": record.get("correct_option", "UNKNOWN"),
                "needs_review": record.get("needs_review", False),
                "review_reason": record.get("review_reason", ""),
                "has_math": record.get("has_math", False),
                "has_diagram_dependency": record.get("has_diagram_dependency", False),
                "chapter_hint": record.get("chapter_hint", ""),
                "primary_topic": record.get("primary_topic", ""),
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
    if not parts or not parts[0].get("text"):
        raise ValueError("No text returned by Gemini")
    return parts[0]["text"]


def response_finish_reason(response_json: dict[str, Any]) -> str:
    candidates = response_json.get("candidates") or []
    if not candidates:
        return "UNKNOWN"
    return str(candidates[0].get("finishReason") or "UNKNOWN")


def append_log(entry: dict[str, Any]) -> None:
    DEFAULT_OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    if REQUEST_LOG.exists():
        data = load_json(REQUEST_LOG)
    else:
        data = {"total_requests": 0, "total_success": 0, "total_failed": 0, "runs": []}
    data["total_requests"] += 1
    if entry.get("success"):
        data["total_success"] += 1
    else:
        data["total_failed"] += 1
    data["runs"].append(entry)
    save_json(REQUEST_LOG, data)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Generate Sir Zohaib MCQ explanations in JSON batches.")
    parser.add_argument("--input", default=str(DEFAULT_INPUT))
    parser.add_argument("--output-dir", default=str(DEFAULT_OUTPUT_DIR))
    parser.add_argument("--model", default=DEFAULT_MODEL)
    parser.add_argument("--start", type=int, default=0)
    parser.add_argument("--batch-size", type=int, default=25)
    parser.add_argument("--max-batches", type=int, default=1)
    parser.add_argument("--timeout", type=int, default=180)
    parser.add_argument("--dry-run", action="store_true")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    parsed = load_json(Path(args.input))
    records = parsed["records"]
    output_dir = Path(args.output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)
    keys = get_api_keys() if not args.dry_run else []

    processed = 0
    for batch_number in range(args.max_batches):
        start = args.start + batch_number * args.batch_size
        batch = records[start:start + args.batch_size]
        if not batch:
            break
        batch_items = build_batch_items(batch)
        batch_id = f"{start:05d}_{start + len(batch) - 1:05d}"
        batch_dir = output_dir / batch_id
        prompt = PROMPT_TEMPLATE.format(batch_json=json.dumps(batch_items, ensure_ascii=True, indent=2))
        save_json(batch_dir / "input.json", batch_items)
        save_text(batch_dir / "prompt.txt", prompt)

        if args.dry_run:
            print(f"[DRY RUN] {batch_id} ({len(batch)} questions)")
            processed += len(batch)
            continue

        errors: list[str] = []
        started = time.time()
        for key_index, key in enumerate(keys):
            try:
                response_json = call_gemini(prompt, key, args.model, args.timeout)
                text = extract_text(response_json)
                save_json(batch_dir / "response.json", response_json)
                save_text(batch_dir / "output.json", text)
                append_log(
                    {
                        "batch_id": batch_id,
                        "start": start,
                        "limit": len(batch),
                        "success": True,
                        "model": args.model,
                        "key_index": key_index,
                        "elapsed_seconds": round(time.time() - started, 2),
                        "finish_reason": response_finish_reason(response_json),
                        "output_json_path": str(batch_dir / "output.json"),
                    }
                )
                print(f"[OK] {batch_id} -> {batch_dir / 'output.json'}")
                processed += len(batch)
                break
            except urllib.error.HTTPError as exc:
                errors.append(f"HTTP {exc.code}: {exc.reason}")
            except Exception as exc:  # noqa: BLE001
                errors.append(str(exc))
        else:
            append_log(
                {
                    "batch_id": batch_id,
                    "start": start,
                    "limit": len(batch),
                    "success": False,
                    "model": args.model,
                    "errors": errors,
                }
            )
            print(f"[FAIL] {batch_id}: {' | '.join(errors)}")
            return 1

    print(f"[DONE] processed {processed} questions")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
