#!/usr/bin/env python3
"""
Phase-1 Gemini extractor for chapter PDFs.

What it does:
- Reads chapter PDFs from a tracked manifest
- Sends one chapter PDF per Gemini request
- Saves raw response JSON and parsable markdown output
- Tracks request counts and token usage
- Supports single-chapter test runs first, then parallel runs later

No third-party Python dependencies required.
"""

from __future__ import annotations

import argparse
import base64
import concurrent.futures
import json
import os
import sys
import time
import urllib.error
import urllib.request
from dataclasses import dataclass
from pathlib import Path
from typing import Any


DEFAULT_MANIFEST = Path("scripts/kips_fung_math_manifest.json")
DEFAULT_MODEL = os.environ.get("GEMINI_MODEL", "gemini-3-flash-preview")
DEFAULT_OUTPUT_DIR = Path("Books/phase1-output")
REQUEST_LOG_NAME = "request-log.json"


PHASE1_PROMPT = """
You are helping build a production-quality MCQ learning app for non-technical students.

Project context:
- We are converting a mathematics MCQ book into structured digital MCQs for our app.
- Our users are non-technical students preparing for entry tests.
- Mathematical notation must be extracted in a clean, readable, KaTeX-compatible LaTeX form.
- The extracted output will later be parsed by script and imported into our database.
- High extraction accuracy is more important than speed.
- Preserve source meaning exactly.
- Do not paraphrase unless OCR is clearly broken and correction is necessary.
- If something is unclear, mark it explicitly instead of inventing.

Database-oriented target fields we can use in later phases:
- questionText
- options A/B/C/D
- correct option
- exam/paper appearance labels if explicitly printed
- section type (Practice Exercise / Self Assessment Test / Other)
- source question number
- review flags for malformed or uncertain extraction

This is PHASE 1 only.
Your task in this phase:
1. Extract all MCQs from the provided chapter PDF.
2. Extract all 4 options for each MCQ.
3. Extract the correct answer for each MCQ if available in the provided chapter PDF.
4. Preserve question numbering exactly where possible.
5. Detect whether the question belongs to:
   - Practice Exercise
   - Self Assessment Test
   - Post-Assessment Test
   - Other / Unknown
6. Convert all mathematics into clean KaTeX-compatible LaTeX.
7. Capture any printed exam/paper reference if it appears explicitly near the question, in the heading, or in the test label.
8. Keep output strict and parsable.
9. Do NOT generate explanations, difficulty, tags, or commentary in this phase.

Critical math formatting rules:
- Use LaTeX everywhere mathematical notation appears.
- Inline math must use single-dollar delimiters like `$x^2 + 1$`.
- Use proper LaTeX for:
  - fractions
  - roots
  - exponents and subscripts
  - matrices and determinants
  - sigma notation
  - permutations/combinations
  - trigonometric notation
  - limits
  - calculus notation
  - inequalities
  - intervals
  - absolute values
  - vectors
  - coordinates
- Clean OCR errors when clearly obvious.
- Do not leave broken raw OCR symbols if the intended math is inferable.
- Do not over-format normal English into LaTeX.
- If a diagram-dependent question cannot be fully reconstructed from visible text, still extract best-effort text and mark it for review.

Correct answer rules:
- If the correct option is clearly available in the provided PDF chapter, extract it.
- If the answer key is not present or mapping is ambiguous, set correct_option to `UNKNOWN`.
- Do not guess correct answers.
- Do not solve the question unless the source explicitly provides the answer key.

Quality rules:
- Most questions should have exactly 4 options: A, B, C, D.
- If a question is malformed, still extract it and set `needs_review: true`.
- If numbering is skipped or duplicated, preserve the visible numbering and mark review if needed.
- If the text is uncertain due to OCR, preserve best effort and mark review.
- If the chapter contains both MCQs and answer key tables, use the answer key carefully and map answers correctly to the matching section only.
- Do not merge two questions into one.
- Do not split one question into two.

Return format:
Return ONLY structured markdown in the exact format below.
Do not add intro text, summaries, code fences, bullet lists, JSON, or prose outside the MCQ blocks.

Metadata rules you must follow exactly:
- `chunk_id` must be copied exactly as provided. Do not shorten it, rewrite it, or replace it with relative page labels.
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
Produce the highest-quality parsable MCQ extraction possible for this chapter, with math fully normalized into clean LaTeX and source fidelity preserved.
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
        try:
            keys = json.loads(os.environ["GEMINI_API_KEYS"])
        except json.JSONDecodeError as exc:
            raise SystemExit(f"GEMINI_API_KEYS must be valid JSON array: {exc}") from exc
        if not isinstance(keys, list) or not keys:
            raise SystemExit("GEMINI_API_KEYS must be a non-empty JSON array")
        return [str(k).strip() for k in keys if str(k).strip()]

    if os.environ.get("GEMINI_API_KEY"):
        return [os.environ["GEMINI_API_KEY"].strip()]

    raise SystemExit("Set GEMINI_API_KEY or GEMINI_API_KEYS before running this script.")


def build_chapters(manifest: dict[str, Any]) -> list[Chapter]:
    chapters: list[Chapter] = []
    for item in manifest["chapters"]:
        chapters.append(
            Chapter(
                index=int(item["index"]),
                slug=item["slug"],
                name=item["name"],
                pdf_path=Path(item["pdf_path"]),
                start_pdf_page=int(item["start_pdf_page"]),
                end_pdf_page=int(item["end_pdf_page"]),
                estimated_mcqs=int(item["estimated_mcqs"]),
            )
        )
    return chapters


def pick_chapters(chapters: list[Chapter], args: argparse.Namespace) -> list[Chapter]:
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

    if args.chapter_pdf:
        path = Path(args.chapter_pdf)
        return [
            Chapter(
                index=0,
                slug=path.stem,
                name=path.stem,
                pdf_path=path,
                start_pdf_page=0,
                end_pdf_page=0,
                estimated_mcqs=0,
            )
        ]

    if args.all:
        return chapters

    raise SystemExit("Choose one of: --chapter-slug, --chapter-index, --chapter-pdf, or --all")


def make_prompt(book_title: str, chapter: Chapter, chunk_id: str) -> str:
    return PHASE1_PROMPT.format(
        chunk_id=chunk_id,
        book_title=book_title,
        chapter_name=chapter.name,
        chapter_slug=chapter.slug,
        start_pdf_page=chapter.start_pdf_page,
        end_pdf_page=chapter.end_pdf_page,
    )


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


def call_with_key_rotation(model: str, keys: list[str], prompt: str, pdf_bytes: bytes, timeout: int) -> tuple[dict[str, Any], int]:
    last_error: Exception | None = None
    for idx, key in enumerate(keys):
        try:
            return gemini_request(model, key, prompt, pdf_bytes, timeout), idx
        except urllib.error.HTTPError as exc:
            last_error = exc
            if exc.code not in (429, 500, 502, 503, 504):
                try:
                    details = exc.read().decode("utf-8", errors="ignore")
                except Exception:
                    details = str(exc)
                raise RuntimeError(f"Gemini request failed with HTTP {exc.code}: {details}") from exc
            continue
        except Exception as exc:  # pragma: no cover
            last_error = exc
            continue

    raise RuntimeError(f"All API keys failed for model {model}: {last_error}")


def extract_text_from_response(data: dict[str, Any]) -> str:
    parts: list[str] = []
    for candidate in data.get("candidates", []):
        content = candidate.get("content", {})
        for part in content.get("parts", []):
            text = part.get("text")
            if text:
                parts.append(text)
    return "\n".join(parts).strip()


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


def usage_counts(data: dict[str, Any]) -> dict[str, int]:
    usage = data.get("usageMetadata", {}) or {}
    return {
        "prompt_tokens": int(usage.get("promptTokenCount", 0) or 0),
        "candidates_tokens": int(usage.get("candidatesTokenCount", 0) or 0),
        "total_tokens": int(usage.get("totalTokenCount", 0) or 0),
    }


def save_outputs(output_dir: Path, chapter: Chapter, response: dict[str, Any], text_output: str) -> tuple[Path, Path]:
    chapter_dir = output_dir / chapter.slug
    ensure_dir(chapter_dir)
    raw_path = chapter_dir / "phase1-response.json"
    text_path = chapter_dir / "phase1-output.md"
    raw_path.write_text(json.dumps(response, indent=2), encoding="utf-8")
    text_path.write_text(text_output, encoding="utf-8")
    return raw_path, text_path


def process_chapter(
    chapter: Chapter,
    manifest: dict[str, Any],
    model: str,
    keys: list[str],
    output_dir: Path,
    timeout: int,
    dry_run: bool = False,
) -> dict[str, Any]:
    if not chapter.pdf_path.exists():
        raise FileNotFoundError(f"Missing chapter PDF: {chapter.pdf_path}")

    chunk_id = f"{chapter.slug}__p{chapter.start_pdf_page}-{chapter.end_pdf_page}"
    prompt = make_prompt(manifest["book_title"], chapter, chunk_id)

    if dry_run:
        return {
            "chapter_slug": chapter.slug,
            "success": True,
            "dry_run": True,
            "pdf_path": str(chapter.pdf_path),
            "planned_request_count": 1,
            "prompt_preview": prompt[:1200],
        }

    pdf_bytes = chapter.pdf_path.read_bytes()
    started_at = time.time()
    response, key_index = call_with_key_rotation(model, keys, prompt, pdf_bytes, timeout)
    elapsed = round(time.time() - started_at, 2)
    text_output = extract_text_from_response(response)
    raw_path, text_path = save_outputs(output_dir, chapter, response, text_output)
    counts = usage_counts(response)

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
        **counts,
    }


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Run Gemini phase-1 MCQ extraction on chapter PDFs.")
    parser.add_argument("--manifest", default=str(DEFAULT_MANIFEST))
    parser.add_argument("--model", default=DEFAULT_MODEL)
    parser.add_argument("--output-dir", default=str(DEFAULT_OUTPUT_DIR))
    parser.add_argument("--chapter-slug")
    parser.add_argument("--chapter-index", type=int)
    parser.add_argument("--chapter-pdf")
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
        print(
            f"- {chapter.index:02d} {chapter.slug}: "
            f"{chapter.pdf_path} "
            f"(pdf pages {chapter.start_pdf_page}-{chapter.end_pdf_page}, "
            f"estimated_mcqs={chapter.estimated_mcqs})"
        )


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
                preview = process_chapter(
                    chapter=chapter,
                    manifest=manifest,
                    model=args.model,
                    keys=["DRY_RUN"],
                    output_dir=output_dir,
                    timeout=args.timeout,
                    dry_run=True,
                )
                print(f"\n--- {chapter.slug} prompt preview ---\n")
                print(preview["prompt_preview"])
            return 0

    keys = get_api_keys()

    if args.workers < 1:
        raise SystemExit("--workers must be >= 1")

    results: list[dict[str, Any]] = []

    if args.workers == 1 or len(selected) == 1:
        for chapter in selected:
            try:
                result = process_chapter(
                    chapter=chapter,
                    manifest=manifest,
                    model=args.model,
                    keys=keys,
                    output_dir=output_dir,
                    timeout=args.timeout,
                )
                append_request_log(request_log_path, result)
                results.append(result)
                print(
                    f"[OK] {chapter.slug} -> {result['output_markdown_path']} "
                    f"(requests=1, tokens={result['total_tokens']}, elapsed={result['elapsed_seconds']}s)"
                )
            except Exception as exc:
                failure = {
                    "chapter_slug": chapter.slug,
                    "chapter_name": chapter.name,
                    "success": False,
                    "error": str(exc),
                    "model": args.model,
                }
                append_request_log(request_log_path, failure)
                results.append(failure)
                print(f"[FAIL] {chapter.slug}: {exc}", file=sys.stderr)
    else:
        with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as executor:
            future_map = {
                executor.submit(
                    process_chapter,
                    chapter,
                    manifest,
                    args.model,
                    keys,
                    output_dir,
                    args.timeout,
                ): chapter
                for chapter in selected
            }
            for future in concurrent.futures.as_completed(future_map):
                chapter = future_map[future]
                try:
                    result = future.result()
                    append_request_log(request_log_path, result)
                    results.append(result)
                    print(
                        f"[OK] {chapter.slug} -> {result['output_markdown_path']} "
                        f"(requests=1, tokens={result['total_tokens']}, elapsed={result['elapsed_seconds']}s)"
                    )
                except Exception as exc:
                    failure = {
                        "chapter_slug": chapter.slug,
                        "chapter_name": chapter.name,
                        "success": False,
                        "error": str(exc),
                        "model": args.model,
                    }
                    append_request_log(request_log_path, failure)
                    results.append(failure)
                    print(f"[FAIL] {chapter.slug}: {exc}", file=sys.stderr)

    success_count = sum(1 for item in results if item.get("success"))
    total_requests = len(results)
    total_tokens = sum(int(item.get("total_tokens", 0)) for item in results)
    print(
        f"\nSummary: success={success_count}/{len(results)} "
        f"requests={total_requests} total_tokens={total_tokens}"
    )
    print(f"Request log: {request_log_path}")
    return 0 if success_count == len(results) else 1


if __name__ == "__main__":
    raise SystemExit(main())
