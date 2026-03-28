#!/usr/bin/env python3
"""
Phase-2 Gemini enrichment for phase-1 extracted chapter markdown.

Input:
- Books/phase1-output/<chapter-slug>/phase1-output.md

Output:
- Books/phase2-output/<chapter-slug>/phase2-output.md
- Books/phase2-output/<chapter-slug>/phase2-response.json
- Books/phase2-output/request-log.json
"""

from __future__ import annotations

import argparse
import json
import os
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any


DEFAULT_MANIFEST = Path("scripts/kips_fung_math_manifest.json")
DEFAULT_MODEL = os.environ.get("GEMINI_MODEL", "gemini-3-flash-preview")
DEFAULT_INPUT_DIR = Path("Books/phase1-output")
DEFAULT_OUTPUT_DIR = Path("Books/phase2-output")
REQUEST_LOG_NAME = "request-log.json"


PHASE2_PROMPT = """
You are performing PHASE 2 enrichment for a production-quality MCQ learning app for non-technical students.

Context:
- Phase 1 has already extracted question text, options, correct answers, section type, and source metadata.
- Your job now is to enrich each MCQ while preserving source fidelity.
- Users are non-technical students, so explanations must be simple, direct, high quality, and mathematically clean.
- All math must remain KaTeX-compatible LaTeX.

This is PHASE 2 only.
Do these tasks:
1. Read the provided phase-1 MCQ blocks.
2. Preserve the extracted question/order structure.
3. Produce:
   - explanation1
   - explanation2
   - difficulty as EASY | MEDIUM | HARD
   - normalized tags
   - exam_history derived from paper_reference/source_label only when explicit
   - final cleaned text fields only if there is an obvious OCR/math cleanup needed
4. If the source key appears mathematically wrong, keep the best mathematically correct interpretation but mark it for review.
5. If a phase-1 item already has needs_review true, respect that and only improve it carefully.

Critical rules:
- Do NOT freely rewrite questions.
- Do NOT invent paper history.
- Do NOT guess hidden source facts.
- Keep question_no unchanged.
- Keep option count unchanged.
- Keep correct_option unless it is clearly impossible mathematically or internally contradictory.
- If you change question text, option text, or correct option, mark needs_review true and explain why.
- Use concise, student-friendly explanations.
- explanation1 and explanation2 must not be identical.
- explanation2 should explain from a different angle or with a shorter shortcut.
- All mathematics must use clean LaTeX with single-dollar inline math.

Tag rules:
- Return 2 to 6 normalized lowercase tags.
- Use short topical tags like:
  number_systems, trigonometry, identities, limits, matrices, determinants, quadratic_equations, vectors
- No spaces in tags; use underscores.

Exam history rules:
- Only fill exam_history if paper_reference or source_label explicitly provides exam/test info.
- Format as semicolon-separated items using:
  EXAM_NAME|YEAR_OR_UNKNOWN|SESSION_OR_UNKNOWN
- If nothing explicit exists, leave exam_history blank.

Difficulty guidance:
- EASY: direct recall / one-step
- MEDIUM: requires concept + light manipulation
- HARD: multi-step, subtle identity, proof-like, or trap-heavy

Return ONLY blocks in this exact format:

[ENRICH]
chapter_slug:
question_no:
question_text_final:
option_a_final:
option_b_final:
option_c_final:
option_d_final:
correct_option_final:
explanation1:
explanation2:
difficulty:
tags:
exam_history:
needs_review:
review_reason:
[/ENRICH]

Output rules:
- One [ENRICH] block per input MCQ.
- No prose outside the blocks.
- No code fences.
- No JSON.
- Keep order exactly the same as input.
""".strip()


def load_manifest(path: Path) -> dict[str, Any]:
    return json.loads(path.read_text(encoding="utf-8"))


def get_api_keys() -> list[str]:
    if os.environ.get("GEMINI_API_KEYS"):
        keys = json.loads(os.environ["GEMINI_API_KEYS"])
        if not isinstance(keys, list) or not keys:
            raise SystemExit("GEMINI_API_KEYS must be a non-empty JSON array")
        return [str(k).strip() for k in keys if str(k).strip()]
    if os.environ.get("GEMINI_API_KEY"):
        return [os.environ["GEMINI_API_KEY"].strip()]
    raise SystemExit("Set GEMINI_API_KEY or GEMINI_API_KEYS before running this script.")


def chapter_info(manifest: dict[str, Any], slug: str) -> dict[str, Any]:
    for chapter in manifest["chapters"]:
        if chapter["slug"] == slug:
            return chapter
    raise SystemExit(f"Unknown chapter slug: {slug}")


def build_prompt(chapter: dict[str, Any], phase1_text: str) -> str:
    return (
        f"{PHASE2_PROMPT}\n\n"
        f"Book Title: {chapter.get('book_title', 'KIPS Entry Tests Series - Practice Book Mathematics FUNG')}\n"
        f"Chapter Name: {chapter['name']}\n"
        f"Chapter Slug: {chapter['slug']}\n"
        f"Absolute PDF Page Range: {chapter['start_pdf_page']}-{chapter['end_pdf_page']}\n\n"
        f"Phase 1 MCQ blocks begin below:\n\n"
        f"{phase1_text}"
    )


def gemini_request(model: str, key: str, prompt: str, timeout: int) -> dict[str, Any]:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}"
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.15,
            "topP": 0.95,
            "responseMimeType": "text/plain",
        },
    }
    body = json.dumps(payload).encode("utf-8")
    request = urllib.request.Request(
        url,
        data=body,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(request, timeout=timeout) as response:
        data = response.read()
    return json.loads(data.decode("utf-8"))


def call_with_key_rotation(model: str, keys: list[str], prompt: str, timeout: int) -> tuple[dict[str, Any], int]:
    last_error: Exception | None = None
    for idx, key in enumerate(keys):
        try:
            return gemini_request(model, key, prompt, timeout), idx
        except urllib.error.HTTPError as exc:
            last_error = exc
            if exc.code not in (429, 500, 502, 503, 504):
                details = exc.read().decode("utf-8", errors="ignore")
                raise RuntimeError(f"Gemini request failed with HTTP {exc.code}: {details}") from exc
            continue
        except Exception as exc:
            last_error = exc
            continue
    raise RuntimeError(f"All API keys failed for model {model}: {last_error}")


def extract_text(data: dict[str, Any]) -> str:
    parts: list[str] = []
    for candidate in data.get("candidates", []):
        for part in candidate.get("content", {}).get("parts", []):
            text = part.get("text")
            if text:
                parts.append(text)
    return "\n".join(parts).strip()


def usage_counts(data: dict[str, Any]) -> dict[str, int]:
    usage = data.get("usageMetadata", {}) or {}
    return {
        "prompt_tokens": int(usage.get("promptTokenCount", 0) or 0),
        "candidates_tokens": int(usage.get("candidatesTokenCount", 0) or 0),
        "total_tokens": int(usage.get("totalTokenCount", 0) or 0),
    }


def ensure_dir(path: Path) -> None:
    path.mkdir(parents=True, exist_ok=True)


def load_request_log(path: Path) -> dict[str, Any]:
    if not path.exists():
        return {"total_requests": 0, "total_success": 0, "runs": []}
    return json.loads(path.read_text(encoding="utf-8"))


def save_request_log(path: Path, log: dict[str, Any]) -> None:
    path.write_text(json.dumps(log, indent=2), encoding="utf-8")


def append_request_log(path: Path, entry: dict[str, Any]) -> None:
    log = load_request_log(path)
    log["total_requests"] = int(log.get("total_requests", 0)) + 1
    if entry.get("success"):
        log["total_success"] = int(log.get("total_success", 0)) + 1
    log.setdefault("runs", []).append(entry)
    save_request_log(path, log)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Run Gemini phase-2 enrichment on chapter phase-1 markdown.")
    parser.add_argument("--manifest", default=str(DEFAULT_MANIFEST))
    parser.add_argument("--input-dir", default=str(DEFAULT_INPUT_DIR))
    parser.add_argument("--output-dir", default=str(DEFAULT_OUTPUT_DIR))
    parser.add_argument("--model", default=DEFAULT_MODEL)
    parser.add_argument("--chapter-slug", required=True)
    parser.add_argument("--timeout", type=int, default=300)
    parser.add_argument("--dry-run", action="store_true")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    manifest = load_manifest(Path(args.manifest))
    chapter = chapter_info(manifest, args.chapter_slug)
    input_path = Path(args.input_dir) / args.chapter_slug / "phase1-output.md"
    if not input_path.exists():
        raise SystemExit(f"Missing phase-1 input file: {input_path}")

    phase1_text = input_path.read_text(encoding="utf-8")
    prompt = build_prompt(chapter, phase1_text)
    if args.dry_run:
        print(prompt[:5000])
        return 0

    output_dir = Path(args.output_dir) / args.chapter_slug
    ensure_dir(output_dir)
    log_path = Path(args.output_dir) / REQUEST_LOG_NAME
    ensure_dir(Path(args.output_dir))

    keys = get_api_keys()
    started_at = time.time()
    response, key_index = call_with_key_rotation(args.model, keys, prompt, args.timeout)
    elapsed = round(time.time() - started_at, 2)
    text_output = extract_text(response)

    raw_path = output_dir / "phase2-response.json"
    text_path = output_dir / "phase2-output.md"
    raw_path.write_text(json.dumps(response, indent=2), encoding="utf-8")
    text_path.write_text(text_output, encoding="utf-8")

    result = {
        "chapter_slug": args.chapter_slug,
        "chapter_name": chapter["name"],
        "success": True,
        "model": args.model,
        "key_index": key_index,
        "input_markdown_path": str(input_path),
        "raw_response_path": str(raw_path),
        "output_markdown_path": str(text_path),
        "elapsed_seconds": elapsed,
        **usage_counts(response),
    }
    append_request_log(log_path, result)

    print(
        f"[OK] {args.chapter_slug} -> {text_path} "
        f"(requests=1, tokens={result['total_tokens']}, elapsed={elapsed}s)"
    )
    print(f"Request log: {log_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
