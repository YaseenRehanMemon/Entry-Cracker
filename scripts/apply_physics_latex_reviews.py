#!/usr/bin/env python3
from __future__ import annotations

import json
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parents[1]
BOOK_DIR = ROOT / "Books" / "Physics Extraction Output"
LATEX_DIR = ROOT / "Books" / "Physics Latex Review"
REPORT_PATH = BOOK_DIR / "latex-apply-report.json"


def load_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def save_json(path: Path, payload: Any) -> None:
    path.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")


def main() -> int:
    chapter_reports: list[dict[str, Any]] = []
    total_updated = 0

    for chapter_dir in sorted(p for p in BOOK_DIR.iterdir() if p.is_dir()):
        phase2_path = chapter_dir / "phase2-output.json"
        latex_path = LATEX_DIR / chapter_dir.name / "latex-review-output.json"
        if not phase2_path.exists() or not latex_path.exists():
            continue

        items = load_json(phase2_path)
        review_items = load_json(latex_path)
        review_map = {item["id"]: item for item in review_items}

        updated = 0
        for item in items:
            review = review_map.get(item["id"])
            if not review:
                continue
            item["explanation_1"] = str(review.get("final_explanation_1") or "").strip()
            item["explanation_2"] = str(review.get("final_explanation_2") or "").strip()
            item["latex_review_needed"] = bool(review.get("final_latex_review_needed", item.get("latex_review_needed", False)))
            updated += 1

        save_json(phase2_path, items)
        total_updated += updated
        chapter_reports.append(
            {
                "chapterSlug": chapter_dir.name,
                "updatedCount": updated,
                "outputCount": len(items),
            }
        )

    report = {
        "totalUpdated": total_updated,
        "chapterReports": chapter_reports,
    }
    save_json(REPORT_PATH, report)
    print(json.dumps(report, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
