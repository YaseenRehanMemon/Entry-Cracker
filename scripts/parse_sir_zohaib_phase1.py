#!/usr/bin/env python3
from __future__ import annotations

import argparse
import json
import re
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_MANIFEST = ROOT / "scripts" / "sir_zohaib_physics_chunked_manifest.json"
DEFAULT_INPUT_DIR = ROOT / "Books" / "sir-zohaib-phase1-compact-output"
DEFAULT_OUTPUT_DIR = ROOT / "Books" / "sir-zohaib-phase2-parsed"


MCQ_BLOCK_PATTERN = re.compile(r"\[MCQ\](.*?)\[/\s*MCQ\]", re.S)


def load_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def save_json(path: Path, payload: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")


def slugify(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")


def parse_block_lines(text: str) -> dict[str, str]:
    fields: dict[str, str] = {}
    for raw_line in text.splitlines():
        line = raw_line.strip()
        if not line or ":" not in line:
            continue
        key, value = line.split(":", 1)
        fields[key.strip()] = value.strip()
    return fields


def parse_mcq_blocks(text: str) -> list[dict[str, str]]:
    blocks: list[dict[str, str]] = []
    for match in MCQ_BLOCK_PATTERN.findall(text):
        fields = parse_block_lines(match)
        if fields:
            blocks.append(fields)
    return blocks


def make_record(chapter: dict[str, Any], block: dict[str, str], local_index: int) -> dict[str, Any]:
    question_no = (block.get("question_no") or "").strip()
    source_id = f"sir-zohaib-{chapter['index']:03d}-{local_index:03d}"
    options = [
        {"key": "A", "text": (block.get("option_a") or "").strip()},
        {"key": "B", "text": (block.get("option_b") or "").strip()},
        {"key": "C", "text": (block.get("option_c") or "").strip()},
        {"key": "D", "text": (block.get("option_d") or "").strip()},
    ]
    non_empty_options = sum(1 for option in options if option["text"])
    correct_option = (block.get("correct_option") or "UNKNOWN").strip().upper()
    if correct_option not in {"A", "B", "C", "D", "UNKNOWN"}:
        correct_option = "UNKNOWN"
    detected_topics = chapter.get("detected_topics") or []
    question_text = (block.get("question_text") or "").strip()
    review_reason = (block.get("review_reason") or "").strip()
    needs_review = (block.get("needs_review") or "false").strip().lower() == "true"

    if non_empty_options < 4:
        needs_review = True
        review_reason = review_reason or "missing one or more options in phase-1 extraction"

    if not question_text:
        needs_review = True
        review_reason = review_reason or "empty question text in phase-1 extraction"

    return {
        "id": source_id,
        "subject": "Physics",
        "exam": "MDCAT/ECAT",
        "chunk_index": chapter["index"],
        "chunk_slug": chapter["slug"],
        "chunk_name": chapter["name"],
        "source_file": chapter.get("source_file"),
        "source_page": chapter.get("source_page"),
        "question_no": question_no,
        "question_text": question_text,
        "options": options,
        "correct_option": correct_option,
        "needs_review": needs_review,
        "review_reason": review_reason,
        "detected_topics": detected_topics,
        "primary_topic": detected_topics[1] if len(detected_topics) > 1 else (detected_topics[0] if detected_topics else ""),
        "chapter_hint": slugify(detected_topics[1] if len(detected_topics) > 1 else chapter["slug"]),
        "has_math": "$" in question_text or any("$" in option["text"] for option in options),
        "has_diagram_dependency": any(term in question_text.lower() for term in ["figure", "diagram", "graph"]),
        "explanation1": None,
        "explanation2": None,
    }


def parse_chapter_output(input_dir: Path, chapter: dict[str, Any]) -> tuple[list[dict[str, Any]], dict[str, Any]]:
    chapter_dir = input_dir / chapter["slug"]
    phase1_path = chapter_dir / "phase1-output.md"
    if not phase1_path.exists():
        return [], {
            "chunk_index": chapter["index"],
            "chunk_slug": chapter["slug"],
            "question_count": 0,
            "missing_output": True,
        }

    blocks = parse_mcq_blocks(phase1_path.read_text(encoding="utf-8"))
    records = [make_record(chapter, block, idx + 1) for idx, block in enumerate(blocks)]
    summary = {
        "chunk_index": chapter["index"],
        "chunk_slug": chapter["slug"],
        "question_count": len(records),
        "unknown_answer_count": sum(1 for record in records if record["correct_option"] == "UNKNOWN"),
        "needs_review_count": sum(1 for record in records if record["needs_review"]),
        "missing_output": False,
    }
    return records, summary


def main() -> int:
    parser = argparse.ArgumentParser(description="Parse Sir Zohaib compact phase-1 markdown into structured JSON.")
    parser.add_argument("--manifest", default=str(DEFAULT_MANIFEST))
    parser.add_argument("--input-dir", default=str(DEFAULT_INPUT_DIR))
    parser.add_argument("--output-dir", default=str(DEFAULT_OUTPUT_DIR))
    parser.add_argument("--chapter-indices", help="Comma-separated list like 1,2,17")
    args = parser.parse_args()

    manifest = load_json(Path(args.manifest))
    input_dir = Path(args.input_dir)
    output_dir = Path(args.output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)

    selected_indices: set[int] | None = None
    if args.chapter_indices:
        selected_indices = {int(item.strip()) for item in args.chapter_indices.split(",") if item.strip()}

    all_records: list[dict[str, Any]] = []
    summaries: list[dict[str, Any]] = []

    for chapter in manifest["chapters"]:
        if selected_indices is not None and chapter["index"] not in selected_indices:
            continue
        records, summary = parse_chapter_output(input_dir, chapter)
        summaries.append(summary)
        all_records.extend(records)

    parsed_output = {
        "book_title": manifest["book_title"],
        "book_slug": manifest["book_slug"],
        "subject": manifest["subject"],
        "exam": manifest["exam"],
        "question_count": len(all_records),
        "records": all_records,
    }
    save_json(output_dir / "all_questions.json", parsed_output)
    save_json(output_dir / "chunk_summaries.json", summaries)

    report = {
        "chunk_count": len(summaries),
        "question_count": len(all_records),
        "unknown_answer_count": sum(1 for record in all_records if record["correct_option"] == "UNKNOWN"),
        "needs_review_count": sum(1 for record in all_records if record["needs_review"]),
        "missing_chunks": [summary["chunk_slug"] for summary in summaries if summary["missing_output"]],
    }
    save_json(output_dir / "parse_report.json", report)

    print(json.dumps(report, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
