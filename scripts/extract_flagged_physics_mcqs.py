#!/usr/bin/env python3
"""
Extract flagged physics MCQs into per-chapter review inputs for targeted QA/fixing.
"""

from __future__ import annotations

import json
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SOURCE_DIR = ROOT / "Books" / "Physics Extraction Output"
OUTPUT_DIR = ROOT / "Books" / "Physics Flagged Review"


FIELD_NAMES = [
    "chunk_id",
    "book_title",
    "chapter_name",
    "chapter_slug",
    "section_type",
    "source_pdf_page_range",
    "question_no",
    "question_text",
    "option_a",
    "option_b",
    "option_c",
    "option_d",
    "correct_option",
    "answer_source",
    "paper_reference",
    "source_label",
    "has_math",
    "has_diagram_dependency",
    "needs_review",
    "review_reason",
]


def parse_phase1_blocks(text: str) -> list[dict[str, str]]:
    blocks: list[dict[str, str]] = []
    for raw in text.split("[MCQ]")[1:]:
        block_text = "[MCQ]" + raw
        entry: dict[str, str] = {}
        for field in FIELD_NAMES:
            match = re.search(rf"^{field}:\s*(.*)$", block_text, re.M)
            entry[field] = match.group(1).strip() if match else ""
        blocks.append(entry)
    return blocks


def build_phase1_lookup(blocks: list[dict[str, str]]) -> dict[str, dict[str, str]]:
    lookup: dict[str, dict[str, str]] = {}
    for idx, block in enumerate(blocks, start=1):
        qno = block.get("question_no", "").strip()
        candidates = {
            f"{block.get('chapter_slug','')}_q{idx}",
            f"{block.get('chapter_slug','')}_Q{idx}",
            f"{block.get('chapter_slug','')}_practice_q{idx}",
            f"{block.get('chapter_slug','')}_practice_exercise_q{idx}",
            f"{block.get('chapter_slug','')}_pe_q{idx}",
            f"{block.get('chapter_slug','')}_sat_q{idx}",
        }
        if qno:
            q_digits = re.sub(r"\D+", "", qno)
            if q_digits:
                num = int(q_digits)
                candidates.update(
                    {
                        f"{block.get('chapter_slug','')}_q{num}",
                        f"{block.get('chapter_slug','')}_Q{num}",
                        f"{block.get('chapter_slug','')}_practice_q{num}",
                        f"{block.get('chapter_slug','')}_practice_exercise_q{num}",
                        f"{block.get('chapter_slug','')}_pe_q{num}",
                        f"{block.get('chapter_slug','')}_sat_q{num}",
                    }
                )
        for candidate in candidates:
            lookup[candidate] = block
    return lookup


def main() -> int:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    summary: dict[str, object] = {"chapters": [], "total_flagged": 0}

    for chapter_dir in sorted(p for p in SOURCE_DIR.iterdir() if p.is_dir()):
        phase1_path = chapter_dir / "phase1-output.md"
        phase2_path = chapter_dir / "phase2-output.json"
        if not (phase1_path.exists() and phase2_path.exists()):
            continue

        phase1_blocks = parse_phase1_blocks(phase1_path.read_text(encoding="utf-8"))
        lookup = build_phase1_lookup(phase1_blocks)
        phase2_data = json.loads(phase2_path.read_text(encoding="utf-8"))

        flagged_items: list[dict[str, object]] = []
        for item in phase2_data:
            if not (item.get("needs_review") or item.get("latex_review_needed")):
                continue
            phase1_block = lookup.get(item["id"], {})
            flagged_items.append(
                {
                    "id": item["id"],
                    "phase1": phase1_block,
                    "phase2": item,
                }
            )

        if not flagged_items:
            continue

        out_dir = OUTPUT_DIR / chapter_dir.name
        out_dir.mkdir(parents=True, exist_ok=True)
        input_path = out_dir / "flagged-input.json"
        input_path.write_text(json.dumps(flagged_items, indent=2), encoding="utf-8")

        chapter_summary = {
            "chapter_slug": chapter_dir.name,
            "flagged_count": len(flagged_items),
            "input_path": str(input_path.relative_to(ROOT)),
        }
        summary["chapters"].append(chapter_summary)
        summary["total_flagged"] = int(summary["total_flagged"]) + len(flagged_items)

    (OUTPUT_DIR / "summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps(summary, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
