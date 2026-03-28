#!/usr/bin/env python3
from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parents[1]
MANIFEST_PATH = ROOT / "scripts" / "kips_fung_physics_manifest.json"
BOOK_DIR = ROOT / "Books" / "Physics Extraction Output"
OUTPUT_DIR = ROOT / "Books" / "final-book" / "kips-fung-physics"

BOOK_META = {
    "name": "KIPS FUNG Physics",
    "slug": "kips-fung-physics",
    "description": "Chapter-wise Physics MCQs from the KIPS FUNG practice book for ECAT preparation.",
    "coverColor": "#0EA5E9",
    "price": 399,
    "subject": "Physics",
    "exam": "ECAT",
}


def load_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def save_json(path: Path, payload: Any) -> None:
    path.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")


def parse_block_lines(lines: list[str]) -> dict[str, str]:
    fields: dict[str, str] = {}
    for line in lines:
        if ":" not in line:
            continue
        key, value = line.split(":", 1)
        fields[key.strip()] = value.strip()
    return fields


def parse_blocks(text: str, block_name: str) -> list[dict[str, str]]:
    pattern = re.compile(rf"\[{re.escape(block_name)}\](.*?)\[/\s*{re.escape(block_name)}\]", re.S)
    blocks: list[dict[str, str]] = []
    for match in pattern.findall(text):
        lines = [line.strip() for line in match.splitlines() if line.strip()]
        block = parse_block_lines(lines)
        if block:
            blocks.append(block)
    return blocks


def slugify(value: str) -> str:
    text = re.sub(r"[^a-z0-9]+", "_", value.lower()).strip("_")
    return re.sub(r"_+", "_", text)


def build_tags(block: dict[str, str]) -> list[str]:
    tags: list[str] = []
    section_type = block.get("section_type", "")
    if section_type:
        tags.append(slugify(section_type))
    paper_reference = block.get("paper_reference", "").strip()
    if paper_reference:
        tags.append(slugify(paper_reference))
    source_label = block.get("source_label", "").strip()
    if source_label:
        tags.append(slugify(source_label))
    return list(dict.fromkeys(tag for tag in tags if tag))


def main() -> int:
    manifest = load_json(MANIFEST_PATH)
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    chapters_json: list[dict[str, Any]] = []
    chapter_reports: list[dict[str, Any]] = []
    excluded_chapters: list[dict[str, Any]] = []
    total_questions = 0
    total_needs_review = 0
    total_latex_review = 0
    total_removed = 0

    for chapter in manifest["chapters"]:
        slug = chapter["slug"]
        chapter_dir = BOOK_DIR / slug
        phase1_path = chapter_dir / "phase1-output.md"
        phase2_path = chapter_dir / "phase2-output.json"
        phase2_raw_path = chapter_dir / "phase2-output.raw.json"

        if not phase1_path.exists() or not phase2_path.exists():
            excluded_chapters.append(
                {
                    "chapterSlug": slug,
                    "chapterName": chapter["name"],
                    "reason": "missing phase1 or phase2 output",
                }
            )
            continue

        phase1_blocks = parse_blocks(phase1_path.read_text(encoding="utf-8"), "MCQ")
        phase2_items = load_json(phase2_path)
        raw_items = load_json(phase2_raw_path) if phase2_raw_path.exists() else phase2_items

        if len(phase1_blocks) != len(raw_items):
            raise SystemExit(
                f"Count mismatch for {slug}: phase1={len(phase1_blocks)} raw_phase2={len(raw_items)}"
            )

        final_by_id = {item["id"]: item for item in phase2_items}
        removed_count = len(raw_items) - len(phase2_items)
        chapter_questions: list[dict[str, Any]] = []
        chapter_review_count = 0
        chapter_latex_count = 0

        for p1, raw in zip(phase1_blocks, raw_items):
            final = final_by_id.get(raw["id"])
            if not final:
                continue

            correct = str(final["correct_option"]).strip().upper()
            if correct not in {"A", "B", "C", "D"}:
                correct = "A"

            needs_review = bool(final.get("needs_review", False))
            latex_review = bool(final.get("latex_review_needed", False))
            if needs_review:
                chapter_review_count += 1
            if latex_review:
                chapter_latex_count += 1

            question = {
                "sourceId": final["id"],
                "questionText": p1.get("question_text", "").strip(),
                "explanation1": str(final.get("explanation_1") or "").strip() or None,
                "explanation2": str(final.get("explanation_2") or "").strip() or None,
                "difficulty": "MEDIUM",
                "options": [
                    {"key": "A", "text": p1.get("option_a", "").strip(), "isCorrect": correct == "A"},
                    {"key": "B", "text": p1.get("option_b", "").strip(), "isCorrect": correct == "B"},
                    {"key": "C", "text": p1.get("option_c", "").strip(), "isCorrect": correct == "C"},
                    {"key": "D", "text": p1.get("option_d", "").strip(), "isCorrect": correct == "D"},
                ],
                "tags": build_tags(p1),
                "examHistory": [],
            }
            chapter_questions.append(question)

        chapter_payload = {
            "name": chapter["name"],
            "slug": slug,
            "sortOrder": chapter["index"],
            "isFreeDemo": False,
            "questions": chapter_questions,
        }
        chapters_json.append(chapter_payload)
        save_json(OUTPUT_DIR / f"{slug}.json", chapter_payload)

        chapter_reports.append(
            {
                "chapterSlug": slug,
                "chapterName": chapter["name"],
                "questionCount": len(chapter_questions),
                "removedCount": removed_count,
                "needsReviewCount": chapter_review_count,
                "latexReviewCount": chapter_latex_count,
            }
        )
        total_questions += len(chapter_questions)
        total_needs_review += chapter_review_count
        total_latex_review += chapter_latex_count
        total_removed += removed_count

    book_json = {**BOOK_META, "chapters": chapters_json}
    save_json(OUTPUT_DIR / "book.json", book_json)
    validation = {
        "bookSlug": BOOK_META["slug"],
        "chapterCount": len(chapters_json),
        "questionCount": total_questions,
        "removedQuestionCount": total_removed,
        "needsReviewCount": total_needs_review,
        "latexReviewCount": total_latex_review,
        "chapterReports": chapter_reports,
        "excludedChapters": excluded_chapters,
    }
    save_json(OUTPUT_DIR / "validation-report.json", validation)

    print(f"[OK] Built book package at {OUTPUT_DIR}")
    print(json.dumps(validation, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
