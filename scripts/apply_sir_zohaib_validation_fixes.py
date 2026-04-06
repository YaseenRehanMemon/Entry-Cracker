#!/usr/bin/env python3
from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parents[1]
REPORT_PATH = ROOT / "tmp_reports" / "sir_zohaib_validation" / "full_validation_report.md"
OUTPUT_DIR = ROOT / "Books" / "final-book" / "sir-zohaib-physics-mcqs"
ENRICHED_PATH = OUTPUT_DIR / "enriched_all_questions.json"
BOOK_PATH = OUTPUT_DIR / "book.json"
BUILD_REPORT_PATH = OUTPUT_DIR / "build-report.json"


CATEGORY_LABELS = [
    "Critical: Missing/corrupt options or answer key",
    "Critical: Unit/quantity mismatch",
    "Critical: Missing required figure/circuit",
    "Critical: No valid answer in A-D",
    "Major: 5-option truncation / lost option E",
    "Major: Ambiguous/flawed content",
    "Major: Malformed/reconstructed formulas or options",
    "Minor: False diagram dependency metadata",
    "Minor: Non-blocking diagram reference",
]


def load_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def save_json(path: Path, payload: Any) -> None:
    path.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")


def parse_validation_report(text: str) -> dict[str, list[str]]:
    categories: dict[str, list[str]] = {}
    for idx, label in enumerate(CATEGORY_LABELS):
        start = text.find(label)
        if start == -1:
            categories[label] = []
            continue
        end = len(text)
        for next_label in CATEGORY_LABELS[idx + 1:]:
            next_pos = text.find(next_label, start + 1)
            if next_pos != -1:
                end = min(end, next_pos)
        section = text[start:end]
        ids = re.findall(r"sir-zohaib-\d{3}-\d{3}", section)
        categories[label] = sorted(set(ids))
    return categories


def set_correct_option(question: dict[str, Any], letter: str) -> None:
    for option in question["options"]:
        option["isCorrect"] = option["key"] == letter


def append_reason(existing: str, addition: str) -> str:
    parts = [part.strip() for part in [existing, addition] if part and part.strip()]
    seen: list[str] = []
    for part in parts:
        if part not in seen:
            seen.append(part)
    return " | ".join(seen)


def main() -> int:
    report_text = REPORT_PATH.read_text(encoding="utf-8")
    categories = parse_validation_report(report_text)
    enriched = load_json(ENRICHED_PATH)
    records: list[dict[str, Any]] = enriched["records"]
    book = load_json(BOOK_PATH)
    build_report = load_json(BUILD_REPORT_PATH)

    record_map = {record["id"]: record for record in records}
    book_question_map: dict[str, dict[str, Any]] = {}
    for chapter in book["chapters"]:
        for question in chapter["questions"]:
            book_question_map[question["sourceId"]] = question

    critical_ids = set(
        categories["Critical: Missing/corrupt options or answer key"]
        + categories["Critical: Unit/quantity mismatch"]
        + categories["Critical: Missing required figure/circuit"]
        + categories["Critical: No valid answer in A-D"]
    )
    major_ids = set(
        categories["Major: 5-option truncation / lost option E"]
        + categories["Major: Ambiguous/flawed content"]
        + categories["Major: Malformed/reconstructed formulas or options"]
    )
    minor_ids = set(
        categories["Minor: False diagram dependency metadata"]
        + categories["Minor: Non-blocking diagram reference"]
    )

    patched_ids: list[str] = []

    for question_id in critical_ids | major_ids | minor_ids:
        record = record_map.get(question_id)
        question = book_question_map.get(question_id)
        if not record or not question:
            continue

        severity = "critical" if question_id in critical_ids else "major" if question_id in major_ids else "minor"
        reason = f"validator-flagged-{severity}"

        if question_id in minor_ids and question_id == "sir-zohaib-011-001":
            # Explicitly clear the false diagram dependency metadata.
            record["has_diagram_dependency"] = False
        else:
            record["needs_review"] = True
            record["review_reason"] = append_reason(record.get("review_reason", ""), reason)
            if "needs-review" not in question["tags"]:
                question["tags"].append("needs-review")
            question["tags"].append(reason)

        patched_ids.append(question_id)

    # Fix silent blockers identified by the validator.
    q71002 = record_map["sir-zohaib-071-002"]
    q71002["correct_option"] = "C"
    q71002["needs_review"] = True
    q71002["review_reason"] = append_reason(q71002.get("review_reason", ""), "validator-fixed-correct-option")
    set_correct_option(book_question_map["sir-zohaib-071-002"], "C")
    if "needs-review" not in book_question_map["sir-zohaib-071-002"]["tags"]:
        book_question_map["sir-zohaib-071-002"]["tags"].append("needs-review")
    book_question_map["sir-zohaib-071-002"]["tags"].append("validator-fixed-correct-option")
    patched_ids.append("sir-zohaib-071-002")

    q71003 = record_map["sir-zohaib-071-003"]
    q71003["needs_review"] = True
    q71003["review_reason"] = append_reason(q71003.get("review_reason", ""), "validator-flagged-missing-valid-option")
    if "needs-review" not in book_question_map["sir-zohaib-071-003"]["tags"]:
        book_question_map["sir-zohaib-071-003"]["tags"].append("needs-review")
    book_question_map["sir-zohaib-071-003"]["tags"].append("validator-flagged-missing-valid-option")
    patched_ids.append("sir-zohaib-071-003")

    save_json(ENRICHED_PATH, enriched)
    save_json(BOOK_PATH, book)

    # Build a safer publishable export by excluding validator-critical items.
    publishable_chapters = []
    publishable_question_count = 0
    for chapter in book["chapters"]:
        filtered_questions = [q for q in chapter["questions"] if q["sourceId"] not in critical_ids]
        publishable_chapters.append({**chapter, "questions": filtered_questions})
        publishable_question_count += len(filtered_questions)

    publishable_book = {**book, "chapters": publishable_chapters}
    save_json(OUTPUT_DIR / "book.publishable.json", publishable_book)

    fix_report = {
        "patchedQuestionIds": sorted(set(patched_ids)),
        "criticalCount": len(critical_ids),
        "majorCount": len(major_ids),
        "minorCount": len(minor_ids),
        "publishableQuestionCount": publishable_question_count,
        "publishableExcludedCount": len(critical_ids),
    }
    save_json(OUTPUT_DIR / "validation-fixes-report.json", fix_report)

    build_report["validationFixesApplied"] = True
    build_report["publishableQuestionCount"] = publishable_question_count
    build_report["publishableExcludedCount"] = len(critical_ids)
    save_json(BUILD_REPORT_PATH, build_report)

    print(json.dumps(fix_report, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
