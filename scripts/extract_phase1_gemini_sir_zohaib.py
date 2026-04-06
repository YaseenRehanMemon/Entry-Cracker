#!/usr/bin/env python3
"""
Compact phase-1 Gemini extractor for Sir Zohaib Physics chunks.
"""

from __future__ import annotations

import argparse
import sys
import time
from pathlib import Path
from typing import Any

import extract_phase1_gemini_physics as base


DEFAULT_MANIFEST = Path("scripts/sir_zohaib_physics_chunked_manifest.json")
DEFAULT_MODEL = "gemini-3-flash-preview"
DEFAULT_OUTPUT_DIR = Path("Books/sir-zohaib-phase1-compact-output")


PHASE1_PROMPT = """
You are extracting physics MCQs for a production MCQ app.

Context:
- Source is a teacher PDF page from Sir Zohaib Physics material.
- Users are entry-test students.
- Extract only usable MCQs.
- Keep physics/math notation in clean KaTeX-compatible LaTeX.
- Do not invent missing information.
- If correct answer is not explicitly available in this chunk, set it to UNKNOWN.
- Skip figure-dependent questions that are impossible to understand without the figure.

This is a compact phase-1 extraction.
Do NOT generate explanations, tags, difficulty, commentary, or repeated metadata.

Return ONLY structured markdown using this exact format:

[MCQ]
question_no:
question_text:
option_a:
option_b:
option_c:
option_d:
correct_option: A | B | C | D | UNKNOWN
needs_review: true | false
review_reason:
[/MCQ]

Rules:
- One block per question.
- Preserve question order.
- Keep output compact.
- Use LaTeX only where physics/math notation appears.
- If a question has more than 4 options or is malformed, keep the best 4-option representation and mark needs_review true.
""".strip()


def make_prompt(chapter: base.Chapter) -> str:
    topic_hint = ""
    return (
        f"{PHASE1_PROMPT}\n\n"
        f"Chunk metadata:\n"
        f"- chunk_slug: {chapter.slug}\n"
        f"- chunk_name: {chapter.name}\n"
        f"- source_pdf_page: {chapter.start_pdf_page}\n"
        f"{topic_hint}"
    )


def process_chapter(
    chapter: base.Chapter,
    manifest: dict[str, Any],
    model: str,
    keys: list[str],
    output_dir: Path,
    timeout: int,
    dry_run: bool = False,
) -> dict[str, Any]:
    prompt = make_prompt(chapter)
    if dry_run:
        return {"chapter_slug": chapter.slug, "prompt_preview": prompt[:1500], "planned_request_count": 1}
    pdf_bytes = chapter.pdf_path.read_bytes()
    started_at = time.time()
    response, key_index = base.call_with_key_rotation(model, base.ordered_keys_for_chapter(keys, chapter), prompt, pdf_bytes, timeout)
    elapsed = round(time.time() - started_at, 2)
    text_output_raw = base.extract_text_from_response(response)
    finish_reasons = base.response_finish_reasons(response)
    if not text_output_raw:
      finish_reason_label = ",".join(finish_reasons) if finish_reasons else "EMPTY"
      raise RuntimeError(f"Gemini returned no text output for {chapter.slug} (finishReason={finish_reason_label})")
    raw_path, text_path = base.save_outputs(output_dir, chapter, response, text_output_raw)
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
        **base.usage_counts(response),
    }


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Run compact Gemini phase-1 extraction on Sir Zohaib Physics chunks.")
    parser.add_argument("--manifest", default=str(DEFAULT_MANIFEST))
    parser.add_argument("--model", default=DEFAULT_MODEL)
    parser.add_argument("--output-dir", default=str(DEFAULT_OUTPUT_DIR))
    parser.add_argument("--chapter-slug")
    parser.add_argument("--chapter-index", type=int)
    parser.add_argument("--index-range")
    parser.add_argument("--all", action="store_true")
    parser.add_argument("--workers", type=int, default=1)
    parser.add_argument("--timeout", type=int, default=120)
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--print-plan", action="store_true")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    manifest = base.load_manifest(Path(args.manifest))
    chapters = base.build_chapters(manifest)
    selected = base.pick_chapters(chapters, args)
    output_dir = Path(args.output_dir)
    base.ensure_dir(output_dir)
    request_log_path = output_dir / base.REQUEST_LOG_NAME

    if args.print_plan or args.dry_run:
        base.print_plan(selected, args.model)
        if args.dry_run:
            for chapter in selected:
                preview = process_chapter(chapter, manifest, args.model, ["DRY_RUN"], output_dir, args.timeout, dry_run=True)
                print(f"\n--- {chapter.slug} prompt preview ---\n")
                print(preview["prompt_preview"])
            return 0

    keys = base.get_api_keys()
    results: list[dict[str, Any]] = []

    if args.workers == 1 or len(selected) == 1:
        for chapter in selected:
            try:
                result = process_chapter(chapter, manifest, args.model, keys, output_dir, args.timeout)
                base.append_request_log(request_log_path, result)
                results.append(result)
                print(f"[OK] {chapter.slug} -> {result['output_markdown_path']} (tokens={result['total_tokens']}, elapsed={result['elapsed_seconds']}s)")
            except Exception as exc:
                failure = {"chapter_slug": chapter.slug, "chapter_name": chapter.name, "success": False, "error": str(exc), "model": args.model}
                base.append_request_log(request_log_path, failure)
                results.append(failure)
                print(f"[FAIL] {chapter.slug}: {exc}", file=sys.stderr)
    else:
        with base.concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as executor:
            future_map = {executor.submit(process_chapter, chapter, manifest, args.model, keys, output_dir, args.timeout): chapter for chapter in selected}
            for future in base.concurrent.futures.as_completed(future_map):
                chapter = future_map[future]
                try:
                    result = future.result()
                    base.append_request_log(request_log_path, result)
                    results.append(result)
                    print(f"[OK] {chapter.slug} -> {result['output_markdown_path']} (tokens={result['total_tokens']}, elapsed={result['elapsed_seconds']}s)")
                except Exception as exc:
                    failure = {"chapter_slug": chapter.slug, "chapter_name": chapter.name, "success": False, "error": str(exc), "model": args.model}
                    base.append_request_log(request_log_path, failure)
                    results.append(failure)
                    print(f"[FAIL] {chapter.slug}: {exc}", file=sys.stderr)

    failures = [r for r in results if not r.get("success")]
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
