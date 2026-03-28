#!/usr/bin/env python3
"""
Merge phase-1 and phase-2 outputs into an importable book.json package.

Outputs:
- Books/final-book/kips-fung-math/book.json
- Books/final-book/kips-fung-math/<chapter-slug>.json
- Books/final-book/kips-fung-math/validation-report.json
"""

from __future__ import annotations

import json
import re
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parents[1]
MANIFEST_PATH = ROOT / "scripts" / "kips_fung_math_manifest.json"
PHASE1_DIR = ROOT / "Books" / "phase1-output"
PHASE2_DIR = ROOT / "Books" / "phase2-output"
OUTPUT_DIR = ROOT / "Books" / "final-book" / "kips-fung-math"

BOOK_META = {
    "name": "KIPS Entry Tests Series - Practice Book Mathematics FUNG",
    "slug": "kips-fung-math",
    "description": "Chapter-wise Mathematics MCQs from the KIPS FUNG practice book for ECAT preparation.",
    "coverColor": "#F97316",
    "price": 399,
    "subject": "Mathematics",
    "exam": "ECAT",
}

VALID_DIFFICULTIES = {"EASY", "MEDIUM", "HARD"}


def load_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def slugify(value: str) -> str:
    text = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    return re.sub(r"-{2,}", "-", text)


def parse_blocks(text: str, block_name: str) -> list[dict[str, str]]:
    start_marker = f"[{block_name}]"
    end_marker = f"[/{block_name}]"
    blocks: list[dict[str, str]] = []
    current_lines: list[str] = []

    for raw_line in text.splitlines():
        line = raw_line.strip()
        if line == start_marker:
            if current_lines:
                blocks.append(parse_block_lines(current_lines))
                current_lines = []
            continue

        if line == end_marker:
            if current_lines:
                blocks.append(parse_block_lines(current_lines))
                current_lines = []
            continue

        # Gemini occasionally drops a new [ENRICH] marker but still starts the next item
        # with a fresh question number. Split defensively so one formatting mistake does not
        # collapse multiple MCQs into a single block.
        if line.startswith("question_no:") and any(item.startswith("question_no:") for item in current_lines):
            blocks.append(parse_block_lines(current_lines))
            current_lines = []

        if line:
            current_lines.append(line)

    if current_lines:
        blocks.append(parse_block_lines(current_lines))

    return [block for block in blocks if block]


def parse_block_lines(lines: list[str]) -> dict[str, str]:
    fields: dict[str, str] = {}
    for line in lines:
        if ":" not in line:
            continue
        key, value = line.split(":", 1)
        fields[key.strip()] = value.strip()
    return fields


def normalize_bool(value: str) -> bool:
    return value.strip().lower() == "true"


def normalize_tags(value: str) -> list[str]:
    tags: list[str] = []
    for chunk in value.split(","):
        tag = chunk.strip().lower().replace(" ", "_").replace("-", "_")
        tag = re.sub(r"[^a-z0-9_]+", "", tag)
        tag = re.sub(r"_+", "_", tag).strip("_")
        if tag:
            tags.append(tag)
    return list(dict.fromkeys(tags))


def parse_exam_history(value: str) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    for item in value.split(";"):
        piece = item.strip()
        if not piece:
            continue
        parts = [part.strip() for part in piece.split("|")]
        if len(parts) != 3:
            continue
        exam_name, year_raw, session_raw = parts
        if not exam_name or not year_raw.isdigit():
            continue
        out.append(
            {
                "examName": exam_name,
                "year": int(year_raw),
                "session": None if session_raw in {"", "UNKNOWN"} else session_raw,
            }
        )
    return out


def make_source_id(chapter_slug: str, section_type: str, question_no: str, occurrence: int) -> str:
    section_slug = slugify(section_type) or "unknown"
    question_slug = slugify(question_no) or "unknown"
    return f"KIPS_FUNG_MATH__{chapter_slug}__{section_slug}__q{question_slug}__{occurrence:03d}"


def main() -> int:
    manifest = load_json(MANIFEST_PATH)
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    chapters_json: list[dict[str, Any]] = []
    review_items: list[dict[str, Any]] = []
    chapter_reports: list[dict[str, Any]] = []

    total_questions = 0
    total_answer_overrides = 0
    total_reviews = 0
    total_unknown_answers = 0

    for chapter in manifest["chapters"]:
        slug = chapter["slug"]
        phase1_path = PHASE1_DIR / slug / "phase1-output.md"
        phase2_path = PHASE2_DIR / slug / "phase2-output.md"
        phase1_blocks = parse_blocks(phase1_path.read_text(encoding="utf-8"), "MCQ")
        phase2_blocks = parse_blocks(phase2_path.read_text(encoding="utf-8"), "ENRICH")

        if len(phase1_blocks) != len(phase2_blocks):
            raise SystemExit(
                f"Block count mismatch for {slug}: phase1={len(phase1_blocks)} phase2={len(phase2_blocks)}"
            )

        occurrence_counter: Counter[tuple[str, str]] = Counter()
        chapter_questions: list[dict[str, Any]] = []
        chapter_review_count = 0
        chapter_unknown_count = 0
        chapter_answer_overrides = 0

        for p1, p2 in zip(phase1_blocks, phase2_blocks):
            if p1.get("question_no") != p2.get("question_no"):
                raise SystemExit(
                    f"Question number mismatch in {slug}: {p1.get('question_no')} != {p2.get('question_no')}"
                )

            key = (p1.get("section_type", "Unknown"), p1.get("question_no", ""))
            occurrence_counter[key] += 1
            occurrence = occurrence_counter[key]

            final_correct = (p2.get("correct_option_final") or p1.get("correct_option") or "UNKNOWN").strip().upper()
            if final_correct == "UNKNOWN":
                chapter_unknown_count += 1

            needs_review = normalize_bool(p2.get("needs_review", p1.get("needs_review", "false")))
            if needs_review:
                chapter_review_count += 1

            phase1_correct = (p1.get("correct_option") or "").strip().upper()
            if phase1_correct and phase1_correct != "UNKNOWN" and final_correct != phase1_correct:
                chapter_answer_overrides += 1

            tags = normalize_tags(p2.get("tags", ""))
            paper_reference = (p1.get("paper_reference") or "").strip()
            source_label = (p1.get("source_label") or "").strip()
            if paper_reference:
                tags.append(slugify(paper_reference).replace("-", "_"))
            exam_history = parse_exam_history(p2.get("exam_history", ""))

            question = {
                "sourceId": make_source_id(slug, p1.get("section_type", "Unknown"), p1.get("question_no", ""), occurrence),
                "questionText": p2.get("question_text_final") or p1.get("question_text") or "",
                "explanation1": p2.get("explanation1") or None,
                "explanation2": p2.get("explanation2") or None,
                "difficulty": (p2.get("difficulty") or "MEDIUM").strip().upper(),
                "options": [
                    {"key": "A", "text": p2.get("option_a_final") or p1.get("option_a") or "", "isCorrect": final_correct == "A"},
                    {"key": "B", "text": p2.get("option_b_final") or p1.get("option_b") or "", "isCorrect": final_correct == "B"},
                    {"key": "C", "text": p2.get("option_c_final") or p1.get("option_c") or "", "isCorrect": final_correct == "C"},
                    {"key": "D", "text": p2.get("option_d_final") or p1.get("option_d") or "", "isCorrect": final_correct == "D"},
                ],
                "tags": list(dict.fromkeys(tags)),
                "examHistory": exam_history,
            }

            if question["difficulty"] not in VALID_DIFFICULTIES:
                question["difficulty"] = "MEDIUM"

            for option in question["options"]:
                option["text"] = option["text"].strip()

            chapter_questions.append(question)

            if needs_review:
                review_items.append(
                    {
                        "chapterSlug": slug,
                        "questionNo": p1.get("question_no"),
                        "sectionType": p1.get("section_type"),
                        "phase1CorrectOption": phase1_correct or None,
                        "finalCorrectOption": final_correct,
                        "paperReference": paper_reference or None,
                        "sourceLabel": source_label or None,
                        "reviewReason": p2.get("review_reason") or p1.get("review_reason") or "",
                    }
                )

        chapter_payload = {
            "name": chapter["name"],
            "slug": slug,
            "sortOrder": chapter["index"],
            "isFreeDemo": False,
            "questions": chapter_questions,
        }
        chapters_json.append(chapter_payload)
        (OUTPUT_DIR / f"{slug}.json").write_text(json.dumps(chapter_payload, indent=2), encoding="utf-8")

        chapter_reports.append(
            {
                "chapterSlug": slug,
                "chapterName": chapter["name"],
                "questionCount": len(chapter_questions),
                "needsReviewCount": chapter_review_count,
                "unknownAnswerCount": chapter_unknown_count,
                "answerOverrideCount": chapter_answer_overrides,
            }
        )

        total_questions += len(chapter_questions)
        total_reviews += chapter_review_count
        total_unknown_answers += chapter_unknown_count
        total_answer_overrides += chapter_answer_overrides

    book_json = {**BOOK_META, "chapters": chapters_json}
    (OUTPUT_DIR / "book.json").write_text(json.dumps(book_json, indent=2), encoding="utf-8")

    validation = {
        "bookSlug": BOOK_META["slug"],
        "chapterCount": len(chapters_json),
        "questionCount": total_questions,
        "needsReviewCount": total_reviews,
        "unknownAnswerCount": total_unknown_answers,
        "answerOverrideCount": total_answer_overrides,
        "chapterReports": chapter_reports,
        "reviewItems": review_items,
    }
    (OUTPUT_DIR / "validation-report.json").write_text(json.dumps(validation, indent=2), encoding="utf-8")

    print(f"[OK] Built book package at {OUTPUT_DIR}")
    print(f"Chapters: {len(chapters_json)}")
    print(f"Questions: {total_questions}")
    print(f"Needs review: {total_reviews}")
    print(f"Unknown answers: {total_unknown_answers}")
    print(f"Answer overrides: {total_answer_overrides}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
