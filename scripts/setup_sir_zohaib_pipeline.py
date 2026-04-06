#!/usr/bin/env python3
"""
Build a phase-1 extraction manifest for Sir Zohaib Physics material.

Inputs:
- prompts/response.md (JSON audit output)
- /home/yaseen/projects/Sir Zohaib Materials/*.pdf

Outputs:
- scripts/sir_zohaib_physics_manifest.json

The generated manifest is compatible with scripts/extract_phase1_gemini_physics.py.
"""

from __future__ import annotations

import json
import re
import subprocess
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
AUDIT_PATH = ROOT / "prompts" / "response.md"
OUTPUT_PATH = ROOT / "scripts" / "sir_zohaib_physics_manifest.json"
MATERIAL_DIR = Path("/home/yaseen/projects/Sir Zohaib Materials")
OUTPUT_DIR = "Books/sir-zohaib-phase1-output"


def slugify(value: str) -> str:
    value = value.lower().strip()
    value = re.sub(r"[^a-z0-9]+", "-", value)
    value = re.sub(r"-+", "-", value).strip("-")
    return value or "untitled"


def read_audit() -> list[dict]:
    return json.loads(AUDIT_PATH.read_text(encoding="utf-8"))


def pdf_pages(path: Path) -> int:
    result = subprocess.run(
        ["pdfinfo", str(path)],
        check=True,
        capture_output=True,
        text=True,
    )
    for line in result.stdout.splitlines():
        if line.startswith("Pages:"):
            return int(line.split(":", 1)[1].strip())
    raise RuntimeError(f"Could not find page count for {path}")


def estimate_mcqs(pages: int, content_type: str) -> int:
    if content_type == "mixed_notes_mcqs":
        return max(10, pages * 12)
    return max(15, pages * 20)


def build_chapter_name(file_name: str, topics: list[str]) -> str:
    if topics:
      primary = ", ".join(topics[:2])
      return f"{file_name} - {primary}"
    return file_name


def build_manifest(audit_rows: list[dict]) -> dict:
    chapters: list[dict] = []
    indexed_rows = [
        row
        for row in audit_rows
        if re.fullmatch(r"\d+\.pdf", row.get("file_name", ""))
        and row.get("content_type") in {"mcqs", "mixed_notes_mcqs"}
    ]
    indexed_rows.sort(key=lambda row: int(row["file_name"].replace(".pdf", "")))

    for index, row in enumerate(indexed_rows, start=1):
        file_name = row["file_name"]
        pdf_path = MATERIAL_DIR / file_name
        pages = pdf_pages(pdf_path)
        topics = row.get("detected_chapters_or_topics") or []
        chapter_slug = f"{index:02d}-{slugify(file_name.replace('.pdf', ''))}-{slugify('-'.join(topics[:2]))}"
        chapter_name = build_chapter_name(file_name, topics)
        chapters.append(
            {
                "index": index,
                "slug": chapter_slug,
                "name": chapter_name,
                "pdf_path": str(pdf_path),
                "start_pdf_page": 1,
                "end_pdf_page": pages,
                "estimated_mcqs": estimate_mcqs(pages, row["content_type"]),
                "source_file": file_name,
                "content_type": row["content_type"],
                "likely_exam": row.get("likely_exam"),
                "detected_topics": topics,
            }
        )

    return {
        "book_title": "Sir Zohaib Physics MCQ Sheets",
        "book_slug": "sir-zohaib-physics-mcqs",
        "source_pdf": str(MATERIAL_DIR),
        "chapter_dir": str(MATERIAL_DIR),
        "model": "gemini-3-flash-preview",
        "subject": "Physics",
        "exam": "MDCAT/ECAT",
        "coverColor": "#2563EB",
        "price": 299,
        "notes": "Manifest generated from AI audit and local PDFs. Numbered files are MCQ or mixed MCQ sheets. Use last page keys.pdf separately for answer reconciliation.",
        "output_dir": OUTPUT_DIR,
        "chapters": chapters,
    }


def main() -> int:
    if not AUDIT_PATH.exists():
        raise SystemExit(f"Audit file not found: {AUDIT_PATH}")
    if not MATERIAL_DIR.exists():
        raise SystemExit(f"Material directory not found: {MATERIAL_DIR}")

    audit_rows = read_audit()
    manifest = build_manifest(audit_rows)
    OUTPUT_PATH.write_text(json.dumps(manifest, indent=2, ensure_ascii=True), encoding="utf-8")
    print(f"Wrote manifest: {OUTPUT_PATH}")
    print(f"Chapters/files: {len(manifest['chapters'])}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
