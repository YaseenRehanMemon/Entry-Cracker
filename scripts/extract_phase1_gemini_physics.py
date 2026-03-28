#!/usr/bin/env python3
"""
Phase-1 Gemini extractor for KIPS FUNG Physics chapter PDFs.
"""

from __future__ import annotations

import argparse
import base64
import concurrent.futures
import json
import os
import random
import re
import sys
import time
import urllib.error
import urllib.request
from dataclasses import dataclass
from pathlib import Path
from typing import Any


DEFAULT_MANIFEST = Path("scripts/kips_fung_physics_manifest.json")
DEFAULT_MODEL = os.environ.get("GEMINI_MODEL", "gemini-3-flash-preview")
DEFAULT_OUTPUT_DIR = Path("Books/physics-phase1-output")
REQUEST_LOG_NAME = "request-log.json"


PHASE1_PROMPT = """
You are helping build a production-quality MCQ learning app for non-technical students.

Project context:
- We are converting a Physics MCQ book into structured digital MCQs for our app.
- Our users are non-technical students preparing for entry tests like ECAT and related aptitude tests.
- Physics notation, units, symbols, equations, and vectors must be extracted in clean, readable, KaTeX-compatible LaTeX.
- The extracted output will later be parsed by script and imported into our database.
- High extraction accuracy is more important than speed.
- Preserve source meaning exactly.
- Do not paraphrase unless OCR is clearly broken and correction is necessary.
- If something is unclear, mark it explicitly instead of inventing.

Important policy for this book:
- Ignore questions that are impossible to understand without a diagram or figure.
- If a question references a diagram but the question still makes full sense without showing it, keep it.
- If a question is too dependent on the missing figure to be reliable, SKIP it completely.
- Never invent or describe a missing figure in this phase.

Database-oriented target fields we can use in later phases:
- questionText
- options A/B/C/D
- correct option
- exam/paper appearance labels if explicitly printed
- section type (Practice Exercise / Self Assessment Test / Post-Assessment Test / Other)
- source question number
- review flags for malformed or uncertain extraction

This is PHASE 1 only.
Your task in this phase:
1. Extract all usable MCQs from the provided chapter PDF.
2. Extract all 4 options for each usable MCQ.
3. Extract the correct answer for each MCQ if available in the provided chapter PDF.
4. Preserve question numbering exactly where possible.
5. Detect whether the question belongs to:
   - Practice Exercise
   - Self Assessment Test
   - Post-Assessment Test
   - Other / Unknown
6. Convert all physics/math notation into clean KaTeX-compatible LaTeX.
7. Capture any printed exam/paper reference if it appears explicitly near the question, in the heading, or in the test label.
8. Skip unusable figure-dependent questions entirely.
9. Keep output strict and parsable.
10. Do NOT generate explanations, difficulty, tags, or commentary in this phase.

Critical formatting rules:
- Use LaTeX everywhere mathematical or physics notation appears.
- Inline math must use single-dollar delimiters like `$F=ma$`.
- Use proper LaTeX for:
  - fractions
  - roots
  - exponents and subscripts
  - vectors
  - Greek letters
  - scientific notation
  - units when symbolic formatting is needed
  - equations and inequalities
  - trigonometric notation
- Clean OCR errors when clearly obvious.
- Do not over-format normal English into LaTeX.

Physics-specific rules:
- Preserve units carefully, for example: `$m\\,s^{-1}$`, `$kg$`, `$N$`, `$J$`, `$V$`, `$A$`, `$\\Omega$`.
- Preserve vector arrows or vector notation if clearly present.
- Preserve circuit/graph references only if the question is still understandable without the figure.
- If a question starts with "in the figure", "from the graph", "in the circuit shown", or similar and cannot stand alone, SKIP it.

Correct answer rules:
- If the correct option is clearly available in the provided PDF chapter, extract it.
- If the answer key is not present or mapping is ambiguous, set correct_option to `UNKNOWN`.
- Do not guess correct answers.
- Do not solve the question unless the source explicitly provides the answer key.

Quality rules:
- Most questions should have exactly 4 options: A, B, C, D.
- If a question is malformed but still recoverable, extract it and set `needs_review: true`.
- If numbering is skipped or duplicated, preserve the visible numbering and mark review if needed.
- If the text is uncertain due to OCR, preserve best effort and mark review.
- If the chapter contains both MCQs and answer key tables, use the answer key carefully and map answers correctly to the matching section only.
- Do not merge two questions into one.
- Do not split one question into two.
- Do not include skipped questions in the output at all.

Return format:
Return ONLY structured markdown in the exact format below.
Do not add intro text, summaries, code fences, bullet lists, JSON, or prose outside the MCQ blocks.

Metadata rules you must follow exactly:
- `chunk_id` must be copied exactly as provided.
- `book_title`, `chapter_name`, and `chapter_slug` must be copied exactly as provided.
- `source_pdf_page_range` must use absolute PDF page numbers from the full source book, not relative page numbers inside the chapter PDF.
- If a question spans multiple absolute PDF pages, write the inclusive absolute range like `12-13`.
- If a question is fully on one absolute PDF page, write a single absolute page number like `12`.

For each MCQ use this exact block format:

[MCQ]
chunk_id: {chunk_id}
book_title: {book_title}
chapter_name: {chapter_name}
chapter_slug: {chapter_slug}
section_type: Practice Exercise | Self Assessment Test | Post-Assessment Test | Other | Unknown
source_pdf_page_range: {start_pdf_page}-{end_pdf_page}
question_no:
question_text:
option_a:
option_b:
option_c:
option_d:
correct_option: A | B | C | D | UNKNOWN
answer_source: inline | answer_key | inferred_from_layout | unknown
paper_reference:
source_label:
has_math: true | false
has_diagram_dependency: true | false
needs_review: true | false
review_reason:
[/MCQ]

Additional output rules:
- One `[MCQ]...[/MCQ]` block per question.
- Preserve extraction order as it appears in the source.
- If the answer key mapping is ambiguous, set:
  - `correct_option: UNKNOWN`
  - `needs_review: true`
  - `review_reason: ambiguous answer key mapping`
- If no paper reference is explicitly printed, leave `paper_reference:` blank.
- If no source label is explicitly printed, leave `source_label:` blank.

Goal:
Produce the highest-quality parsable MCQ extraction possible for this physics chapter, with physics notation normalized into clean LaTeX and unusable diagram-dependent questions skipped.
""".strip()


@dataclass
class Chapter:
    index: int
    slug: str
    name: str
    pdf_path: Path
    start_pdf_page: int
    end_pdf_page: int
    estimated_mcqs: int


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


def build_chapters(manifest: dict[str, Any]) -> list[Chapter]:
    return [
        Chapter(
            index=int(item["index"]),
            slug=item["slug"],
            name=item["name"],
            pdf_path=Path(item["pdf_path"]),
            start_pdf_page=int(item["start_pdf_page"]),
            end_pdf_page=int(item["end_pdf_page"]),
            estimated_mcqs=int(item["estimated_mcqs"]),
        )
        for item in manifest["chapters"]
    ]


def pick_chapters(chapters: list[Chapter], args: argparse.Namespace) -> list[Chapter]:
    if args.index_range:
        try:
            start_str, end_str = args.index_range.split("-", 1)
            start_idx = int(start_str)
            end_idx = int(end_str)
        except Exception as exc:
            raise SystemExit("--index-range must look like START-END, for example 2-22") from exc
        matches = [c for c in chapters if start_idx <= c.index <= end_idx]
        if not matches:
            raise SystemExit(f"No chapters found in index range: {args.index_range}")
        return matches
    if args.chapter_slug:
        matches = [c for c in chapters if c.slug == args.chapter_slug]
        if not matches:
            raise SystemExit(f"Chapter slug not found: {args.chapter_slug}")
        return matches
    if args.chapter_index:
        matches = [c for c in chapters if c.index == args.chapter_index]
        if not matches:
            raise SystemExit(f"Chapter index not found: {args.chapter_index}")
        return matches
    if args.all:
        return chapters
    raise SystemExit("Choose one of: --chapter-slug, --chapter-index, or --all")


def make_prompt(book_title: str, chapter: Chapter, chunk_id: str) -> str:
    prompt = PHASE1_PROMPT
    replacements = {
        "{chunk_id}": chunk_id,
        "{book_title}": book_title,
        "{chapter_name}": chapter.name,
        "{chapter_slug}": chapter.slug,
        "{start_pdf_page}": str(chapter.start_pdf_page),
        "{end_pdf_page}": str(chapter.end_pdf_page),
    }
    for key, value in replacements.items():
        prompt = prompt.replace(key, value)
    return prompt


def gemini_request(model: str, key: str, prompt: str, pdf_bytes: bytes, timeout: int) -> dict[str, Any]:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}"
    payload = {
        "contents": [
            {
                "parts": [
                    {"text": prompt},
                    {
                        "inline_data": {
                            "mime_type": "application/pdf",
                            "data": base64.b64encode(pdf_bytes).decode("ascii"),
                        }
                    },
                ]
            }
        ],
        "generationConfig": {
            "temperature": 0.1,
            "topP": 0.95,
            "responseMimeType": "text/plain",
        },
    }
    request = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(request, timeout=timeout) as response:
        return json.loads(response.read().decode("utf-8"))


def ordered_keys_for_chapter(keys: list[str], chapter: Chapter) -> list[tuple[int, str]]:
    if not keys:
        return []
    ordered = list(enumerate(keys))
    rng = random.SystemRandom()
    rng.shuffle(ordered)
    return ordered


def call_with_key_rotation(model: str, ordered_keys: list[tuple[int, str]], prompt: str, pdf_bytes: bytes, timeout: int) -> tuple[dict[str, Any], int]:
    last_error: Exception | None = None
    for original_index, key in ordered_keys:
        try:
            return gemini_request(model, key, prompt, pdf_bytes, timeout), original_index
        except urllib.error.HTTPError as exc:
            last_error = exc
            if exc.code not in (429, 500, 502, 503, 504):
                details = exc.read().decode("utf-8", errors="ignore")
                raise RuntimeError(f"Gemini request failed with HTTP {exc.code}: {details}") from exc
        except Exception as exc:
            last_error = exc
    raise RuntimeError(f"All API keys failed for model {model}: {last_error}")


def extract_text_from_response(data: dict[str, Any]) -> str:
    parts: list[str] = []
    for candidate in data.get("candidates", []):
        for part in candidate.get("content", {}).get("parts", []):
            text = part.get("text")
            if text:
                parts.append(text)
    return "\n".join(parts).strip()


def response_finish_reasons(data: dict[str, Any]) -> list[str]:
    reasons: list[str] = []
    for candidate in data.get("candidates", []):
        reason = candidate.get("finishReason")
        if reason:
            reasons.append(str(reason))
    return reasons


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


def normalize_page_range_value(raw_value: str, chapter: Chapter) -> str:
    value = raw_value.strip()
    if not value:
        return f"{chapter.start_pdf_page}-{chapter.end_pdf_page}"

    match = re.fullmatch(r"(\d+)(?:\s*-\s*(\d+))?", value)
    if not match:
        return value

    start = int(match.group(1))
    end = int(match.group(2) or match.group(1))

    if chapter.start_pdf_page <= start <= chapter.end_pdf_page and chapter.start_pdf_page <= end <= chapter.end_pdf_page:
        return f"{start}-{end}" if start != end else str(start)

    chapter_len = chapter.end_pdf_page - chapter.start_pdf_page + 1
    if 1 <= start <= chapter_len and 1 <= end <= chapter_len:
        abs_start = chapter.start_pdf_page + start - 1
        abs_end = chapter.start_pdf_page + end - 1
        return f"{abs_start}-{abs_end}" if abs_start != abs_end else str(abs_start)

    return f"{chapter.start_pdf_page}-{chapter.end_pdf_page}"


def normalize_output_markdown(text_output: str, chapter: Chapter) -> str:
    normalized_lines: list[str] = []
    for line in text_output.splitlines():
        if line.startswith("source_pdf_page_range:"):
            _, raw_value = line.split(":", 1)
            fixed_value = normalize_page_range_value(raw_value, chapter)
            normalized_lines.append(f"source_pdf_page_range: {fixed_value}")
        else:
            normalized_lines.append(line)
    normalized_text = "\n".join(normalized_lines)
    if text_output.endswith("\n"):
        normalized_text += "\n"
    return normalized_text


def save_outputs(output_dir: Path, chapter: Chapter, response: dict[str, Any], text_output: str) -> tuple[Path, Path]:
    chapter_dir = output_dir / chapter.slug
    ensure_dir(chapter_dir)
    raw_path = chapter_dir / "phase1-response.json"
    text_path = chapter_dir / "phase1-output.md"
    raw_path.write_text(json.dumps(response, indent=2), encoding="utf-8")
    text_path.write_text(text_output, encoding="utf-8")
    return raw_path, text_path


def process_chapter(chapter: Chapter, manifest: dict[str, Any], model: str, keys: list[str], output_dir: Path, timeout: int, dry_run: bool = False) -> dict[str, Any]:
    chunk_id = f"{chapter.slug}__p{chapter.start_pdf_page}-{chapter.end_pdf_page}"
    prompt = make_prompt(manifest["book_title"], chapter, chunk_id)
    if dry_run:
        return {"chapter_slug": chapter.slug, "prompt_preview": prompt[:1500], "planned_request_count": 1}
    pdf_bytes = chapter.pdf_path.read_bytes()
    started_at = time.time()
    response, key_index = call_with_key_rotation(model, ordered_keys_for_chapter(keys, chapter), prompt, pdf_bytes, timeout)
    elapsed = round(time.time() - started_at, 2)
    text_output_raw = extract_text_from_response(response)
    finish_reasons = response_finish_reasons(response)
    if not text_output_raw:
        finish_reason_label = ",".join(finish_reasons) if finish_reasons else "EMPTY"
        raise RuntimeError(f"Gemini returned no text output for {chapter.slug} (finishReason={finish_reason_label})")
    text_output = normalize_output_markdown(text_output_raw, chapter)
    raw_path, text_path = save_outputs(output_dir, chapter, response, text_output)
    return {
        "chapter_slug": chapter.slug,
        "chapter_name": chapter.name,
        "success": True,
        "model": model,
        "key_index": key_index,
        "pdf_path": str(chapter.pdf_path),
        "raw_response_path": str(raw_path),
        "output_markdown_path": str(text_path),
        "elapsed_seconds": elapsed,
        "finish_reasons": finish_reasons,
        **usage_counts(response),
    }


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Run Gemini phase-1 MCQ extraction on KIPS FUNG Physics chapter PDFs.")
    parser.add_argument("--manifest", default=str(DEFAULT_MANIFEST))
    parser.add_argument("--model", default=DEFAULT_MODEL)
    parser.add_argument("--output-dir", default=str(DEFAULT_OUTPUT_DIR))
    parser.add_argument("--chapter-slug")
    parser.add_argument("--chapter-index", type=int)
    parser.add_argument("--index-range")
    parser.add_argument("--all", action="store_true")
    parser.add_argument("--workers", type=int, default=1)
    parser.add_argument("--timeout", type=int, default=300)
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--print-plan", action="store_true")
    return parser.parse_args()


def print_plan(chapters: list[Chapter], model: str) -> None:
    print(f"Model: {model}")
    print(f"Planned requests: {len(chapters)}")
    for chapter in chapters:
        print(f"- {chapter.index:02d} {chapter.slug}: {chapter.pdf_path} (pdf pages {chapter.start_pdf_page}-{chapter.end_pdf_page}, estimated_mcqs={chapter.estimated_mcqs})")


def main() -> int:
    args = parse_args()
    manifest = load_manifest(Path(args.manifest))
    chapters = build_chapters(manifest)
    selected = pick_chapters(chapters, args)
    output_dir = Path(args.output_dir)
    ensure_dir(output_dir)
    request_log_path = output_dir / REQUEST_LOG_NAME

    if args.print_plan or args.dry_run:
        print_plan(selected, args.model)
        if args.dry_run:
            for chapter in selected:
                preview = process_chapter(chapter, manifest, args.model, ["DRY_RUN"], output_dir, args.timeout, dry_run=True)
                print(f"\n--- {chapter.slug} prompt preview ---\n")
                print(preview["prompt_preview"])
            return 0

    keys = get_api_keys()
    results: list[dict[str, Any]] = []

    if args.workers == 1 or len(selected) == 1:
        for chapter in selected:
            try:
                result = process_chapter(chapter, manifest, args.model, keys, output_dir, args.timeout)
                append_request_log(request_log_path, result)
                results.append(result)
                print(f"[OK] {chapter.slug} -> {result['output_markdown_path']} (requests=1, tokens={result['total_tokens']}, elapsed={result['elapsed_seconds']}s)")
            except Exception as exc:
                failure = {"chapter_slug": chapter.slug, "chapter_name": chapter.name, "success": False, "error": str(exc), "model": args.model}
                append_request_log(request_log_path, failure)
                results.append(failure)
                print(f"[FAIL] {chapter.slug}: {exc}", file=sys.stderr)
    else:
        with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as executor:
            future_map = {executor.submit(process_chapter, chapter, manifest, args.model, keys, output_dir, args.timeout): chapter for chapter in selected}
            for future in concurrent.futures.as_completed(future_map):
                chapter = future_map[future]
                try:
                    result = future.result()
                    append_request_log(request_log_path, result)
                    results.append(result)
                    print(f"[OK] {chapter.slug} -> {result['output_markdown_path']} (requests=1, tokens={result['total_tokens']}, elapsed={result['elapsed_seconds']}s)")
                except Exception as exc:
                    failure = {"chapter_slug": chapter.slug, "chapter_name": chapter.name, "success": False, "error": str(exc), "model": args.model}
                    append_request_log(request_log_path, failure)
                    results.append(failure)
                    print(f"[FAIL] {chapter.slug}: {exc}", file=sys.stderr)

    failures = [r for r in results if not r.get("success")]
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
