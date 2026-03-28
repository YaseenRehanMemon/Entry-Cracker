#!/usr/bin/env python3
from __future__ import annotations

import json
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parents[1]
BOOK_DIR = ROOT / "Books" / "Physics Extraction Output"
FLAGGED_DIR = ROOT / "Books" / "Physics Flagged Review"
REPORT_PATH = BOOK_DIR / "review-apply-report.json"


def load_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def save_json(path: Path, payload: Any) -> None:
    path.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")


def main() -> int:
    chapter_reports: list[dict[str, Any]] = []
    total_flagged = 0
    total_applied = 0
    total_removed = 0

    for chapter_dir in sorted(p for p in BOOK_DIR.iterdir() if p.is_dir()):
        phase2_path = chapter_dir / "phase2-output.json"
        if not phase2_path.exists():
            continue

        flagged_path = FLAGGED_DIR / chapter_dir.name / "flagged-review.json"
        if not flagged_path.exists():
            chapter_reports.append(
                {
                    "chapterSlug": chapter_dir.name,
                    "flaggedCount": 0,
                    "patchedCount": 0,
                    "removedCount": 0,
                    "outputCount": len(load_json(phase2_path)),
                    "status": "no-flagged-review",
                }
            )
            continue

        raw_path = chapter_dir / "phase2-output.raw.json"
        if not raw_path.exists():
            raw_path.write_text(phase2_path.read_text(encoding="utf-8"), encoding="utf-8")

        raw_items = load_json(raw_path)
        review_items = load_json(flagged_path)
        review_map = {item["id"]: item for item in review_items}

        patched_items: list[dict[str, Any]] = []
        chapter_applied = 0
        chapter_removed = 0

        for item in raw_items:
            review = review_map.get(item["id"])
            if not review:
                patched_items.append(item)
                continue

            total_flagged += 1
            status = str(review.get("status", "")).strip().lower()
            action = str(review.get("recommended_action", "")).strip().lower()
            if status == "reject" or action == "remove":
                chapter_removed += 1
                total_removed += 1
                continue

            item = dict(item)
            item["correct_option"] = str(review.get("final_correct_option", item["correct_option"])).strip().upper()
            item["confidence"] = str(review.get("final_confidence", item.get("confidence", "medium"))).strip().lower()
            item["explanation_1"] = str(review.get("final_explanation_1", item.get("explanation_1", "")) or "").strip()
            item["explanation_2"] = str(review.get("final_explanation_2", item.get("explanation_2", "")) or "").strip()
            item["needs_review"] = bool(review.get("final_needs_review", item.get("needs_review", False)))
            item["review_reason"] = str(review.get("final_review_reason") or "").strip()
            item["latex_review_needed"] = bool(
                review.get("final_latex_review_needed", item.get("latex_review_needed", False))
            )
            patched_items.append(item)
            chapter_applied += 1
            total_applied += 1

        save_json(phase2_path, patched_items)
        chapter_reports.append(
            {
                "chapterSlug": chapter_dir.name,
                "flaggedCount": len(review_items),
                "patchedCount": chapter_applied,
                "removedCount": chapter_removed,
                "outputCount": len(patched_items),
                "status": "patched",
            }
        )

    report = {
        "totalFlaggedReviewed": total_flagged,
        "totalApplied": total_applied,
        "totalRemoved": total_removed,
        "chapterReports": chapter_reports,
    }
    save_json(REPORT_PATH, report)
    print(json.dumps(report, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
