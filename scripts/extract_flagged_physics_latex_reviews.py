#!/usr/bin/env python3
from __future__ import annotations

import json
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parents[1]
SOURCE_DIR = ROOT / "Books" / "Physics Extraction Output"
OUTPUT_DIR = ROOT / "Books" / "Physics Latex Review"


def load_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def save_json(path: Path, payload: Any) -> None:
    path.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")


def main() -> int:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    chapter_reports: list[dict[str, Any]] = []
    total_flagged = 0

    for chapter_dir in sorted(p for p in SOURCE_DIR.iterdir() if p.is_dir()):
        phase2_path = chapter_dir / "phase2-output.json"
        if not phase2_path.exists():
            continue

        phase2_items = load_json(phase2_path)
        flagged = []
        for item in phase2_items:
            if not item.get("latex_review_needed"):
                continue
            flagged.append(
                {
                    "id": item["id"],
                    "correct_option": item.get("correct_option", ""),
                    "confidence": item.get("confidence", ""),
                    "explanation_1": item.get("explanation_1", "") or "",
                    "explanation_2": item.get("explanation_2", "") or "",
                    "needs_review": bool(item.get("needs_review", False)),
                    "review_reason": item.get("review_reason", "") or "",
                    "latex_review_needed": True,
                }
            )

        if not flagged:
            continue

        out_dir = OUTPUT_DIR / chapter_dir.name
        out_dir.mkdir(parents=True, exist_ok=True)
        save_json(out_dir / "latex-flagged-input.json", flagged)
        chapter_reports.append(
            {
                "chapterSlug": chapter_dir.name,
                "flaggedCount": len(flagged),
            }
        )
        total_flagged += len(flagged)

    report = {
        "chapterCount": len(chapter_reports),
        "totalFlagged": total_flagged,
        "chapterReports": chapter_reports,
    }
    save_json(OUTPUT_DIR / "latex-review-report.json", report)
    print(json.dumps(report, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
