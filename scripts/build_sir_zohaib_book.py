#!/usr/bin/env python3
from __future__ import annotations

import json
import re
from collections import defaultdict
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parents[1]
PARSED_PATH = ROOT / "Books" / "sir-zohaib-phase2-parsed" / "all_questions.json"
GEMINI_DIR = ROOT / "Books" / "sir-zohaib-explanations"
MANUAL_DIR = ROOT / "Books" / "sir-zohaib-explanations-manual"
OUTPUT_DIR = ROOT / "Books" / "final-book" / "sir-zohaib-physics-mcqs"

BOOK_META = {
    "name": "Sir Zohaib Physics MCQs",
    "slug": "sir-zohaib-physics-mcqs",
    "description": "Teacher-curated Physics MCQs for MDCAT and ECAT preparation, enriched with dual explanations and review flags.",
    "coverColor": "#2563EB",
    "price": 299,
    "subject": "Physics",
    "exam": "MDCAT",
}


def load_json(path: Path) -> Any:
    text = path.read_text(encoding="utf-8")
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        # Some generated files may contain bare LaTeX backslashes like \sqrt or \rho.
        # Normalize any lone backslash to a doubled backslash for JSON parsing.
        repaired = re.sub(r"(?<!\\)\\(?!\\)", r"\\\\", text)
        return json.loads(repaired)


def save_json(path: Path, payload: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")


def titleize_slug(slug: str) -> str:
    return " ".join(part.upper() if part.isupper() else part.capitalize() for part in slug.split("-"))


def scan_output_dir(base_dir: Path, source_name: str) -> tuple[dict[str, dict[str, Any]], list[dict[str, Any]]]:
    explanation_map: dict[str, dict[str, Any]] = {}
    batches: list[dict[str, Any]] = []
    if not base_dir.exists():
        return explanation_map, batches

    for output_path in sorted(base_dir.glob("*/output.json")):
        batch_name = output_path.parent.name
        items = load_json(output_path)
        m = re.match(r"^(\d+)_(\d+)$", batch_name)
        start = end = None
        if m:
            start, end = map(int, m.groups())
        batches.append(
            {
                "source": source_name,
                "batch": batch_name,
                "path": str(output_path),
                "count": len(items),
                "start": start,
                "end": end,
            }
        )
        for item in items:
            explanation_map[item["id"]] = item
    return explanation_map, batches


def numeric_question_no(value: str) -> tuple[int, str]:
    text = (value or "").strip()
    try:
        return int(text), text
    except Exception:  # noqa: BLE001
        return 10**9, text


def build_tags(record: dict[str, Any], review_reason: str) -> list[str]:
    tags = [record["chapter_hint"], record["primary_topic"].lower().replace(" ", "-"), f"src-{record['source_file'].replace('.pdf','')}"]
    if record.get("has_math"):
        tags.append("has-math")
    if record.get("has_diagram_dependency"):
        tags.append("diagram-dependent")
    if review_reason:
        tags.append("needs-review")
    deduped: list[str] = []
    seen = set()
    for tag in tags:
        clean = tag.strip("-").strip()
        if clean and clean not in seen:
            seen.add(clean)
            deduped.append(clean)
    return deduped


def main() -> int:
    parsed = load_json(PARSED_PATH)
    records: list[dict[str, Any]] = parsed["records"]

    gemini_map, gemini_batches = scan_output_dir(GEMINI_DIR, "gemini")
    manual_map, manual_batches = scan_output_dir(MANUAL_DIR, "manual")

    chapter_order: list[str] = []
    chapter_meta: dict[str, dict[str, Any]] = {}
    chapter_questions: dict[str, list[dict[str, Any]]] = defaultdict(list)
    enriched_records: list[dict[str, Any]] = []
    missing_ids: list[str] = []
    manual_override_count = 0
    review_count = 0
    unknown_correct_count = 0

    for record in records:
        chapter_slug = record["chapter_hint"]
        if chapter_slug not in chapter_meta:
            chapter_meta[chapter_slug] = {
                "name": record["primary_topic"] or titleize_slug(chapter_slug),
                "slug": chapter_slug,
                "sortOrder": len(chapter_order) + 1,
                "isFreeDemo": False,
            }
            chapter_order.append(chapter_slug)

        enrich = manual_map.get(record["id"])
        enrichment_source = "manual" if enrich else "gemini"
        if enrich:
            manual_override_count += 1
        if not enrich:
            enrich = gemini_map.get(record["id"])
        if not enrich:
            missing_ids.append(record["id"])
            continue

        correct_option = str(enrich.get("correct_option") or "UNKNOWN").strip().upper()
        if correct_option not in {"A", "B", "C", "D"}:
            correct_option = "UNKNOWN"
            unknown_correct_count += 1

        needs_review = bool(record.get("needs_review")) or bool(enrich.get("needs_review"))
        review_reason_parts = [str(record.get("review_reason") or "").strip(), str(enrich.get("review_reason") or "").strip()]
        review_reason = " | ".join(part for part in review_reason_parts if part)
        if needs_review:
            review_count += 1

        question_payload = {
            "sourceId": record["id"],
            "questionText": record["question_text"],
            "explanation1": str(enrich.get("explanation_1") or "").strip() or None,
            "explanation2": str(enrich.get("explanation_2") or "").strip() or None,
            "difficulty": "MEDIUM",
            "options": [
                {
                    "key": option["key"],
                    "text": option["text"],
                    "isCorrect": option["key"] == correct_option,
                }
                for option in record["options"]
            ],
            "tags": build_tags(record, review_reason),
            "examHistory": [],
        }
        chapter_questions[chapter_slug].append(
            {
                "_sort": (
                    record["chunk_index"],
                    record["source_page"],
                    numeric_question_no(record.get("question_no", "")),
                    record["id"],
                ),
                "payload": question_payload,
            }
        )
        enriched_records.append(
            {
                **record,
                "correct_option": correct_option,
                "confidence": enrich.get("confidence"),
                "explanation1": question_payload["explanation1"],
                "explanation2": question_payload["explanation2"],
                "needs_review": needs_review,
                "review_reason": review_reason,
                "latex_review_needed": bool(enrich.get("latex_review_needed")),
                "enrichment_source": enrichment_source,
            }
        )

    chapters = []
    for slug in chapter_order:
        items = sorted(chapter_questions[slug], key=lambda item: item["_sort"])
        chapters.append({**chapter_meta[slug], "questions": [item["payload"] for item in items]})

    book_json = {**BOOK_META, "chapters": chapters}
    save_json(OUTPUT_DIR / "book.json", book_json)
    save_json(OUTPUT_DIR / "enriched_all_questions.json", {"records": enriched_records})
    report = {
        "bookSlug": BOOK_META["slug"],
        "questionCount": len(enriched_records),
        "chapterCount": len(chapters),
        "missingExplanationCount": len(missing_ids),
        "missingExplanationIds": missing_ids[:100],
        "manualOverrideCount": manual_override_count,
        "needsReviewCount": review_count,
        "unknownCorrectOptionCount": unknown_correct_count,
        "geminiBatchCount": len(gemini_batches),
        "manualBatchCount": len(manual_batches),
        "geminiBatches": gemini_batches,
        "manualBatches": manual_batches,
    }
    save_json(OUTPUT_DIR / "build-report.json", report)

    print(json.dumps(report, indent=2))
    return 0 if not missing_ids else 1


if __name__ == "__main__":
    raise SystemExit(main())
