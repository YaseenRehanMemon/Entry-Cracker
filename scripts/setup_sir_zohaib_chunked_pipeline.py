#!/usr/bin/env python3
"""
Create per-page chunk PDFs and a compact extraction manifest for Sir Zohaib material.

Outputs:
- Books/sir-zohaib-chunks/*.pdf
- scripts/sir_zohaib_physics_chunked_manifest.json
"""

from __future__ import annotations

import json
import re
import subprocess
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
AUDIT_PATH = ROOT / "prompts" / "response.md"
MATERIAL_DIR = Path("/home/yaseen/projects/Sir Zohaib Materials")
CHUNK_DIR = ROOT / "Books" / "sir-zohaib-chunks"
MANIFEST_PATH = ROOT / "scripts" / "sir_zohaib_physics_chunked_manifest.json"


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


def extract_pdf_range(source: Path, page_range: str, output: Path) -> None:
    output.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        ["qpdf", str(source), "--pages", str(source), page_range, "--", str(output)],
        check=True,
        capture_output=True,
        text=True,
    )


def estimated_mcqs_for_chunk(content_type: str) -> int:
    if content_type == "mixed_notes_mcqs":
        return 12
    return 20


def build_manifest(audit_rows: list[dict]) -> dict:
    chapters: list[dict] = []
    indexed_rows = [
        row
        for row in audit_rows
        if re.fullmatch(r"\d+\.pdf", row.get("file_name", ""))
        and row.get("content_type") in {"mcqs", "mixed_notes_mcqs"}
    ]
    indexed_rows.sort(key=lambda row: int(row["file_name"].replace(".pdf", "")))

    chunk_index = 1
    for row in indexed_rows:
        file_name = row["file_name"]
        pdf_path = MATERIAL_DIR / file_name
        pages = pdf_pages(pdf_path)
        topics = row.get("detected_chapters_or_topics") or []
        topic_slug = slugify("-".join(topics[:2]))
        base_slug = slugify(file_name.replace(".pdf", ""))

        for page_no in range(1, pages + 1):
            chunk_slug = f"{chunk_index:03d}-{base_slug}-p{page_no}-{topic_slug}"
            chunk_name = f"{file_name} page {page_no}"
            chunk_pdf_path = CHUNK_DIR / f"{chunk_slug}.pdf"
            if not chunk_pdf_path.exists():
                extract_pdf_range(pdf_path, str(page_no), chunk_pdf_path)

            chapters.append(
                {
                    "index": chunk_index,
                    "slug": chunk_slug,
                    "name": chunk_name,
                    "pdf_path": str(chunk_pdf_path),
                    "start_pdf_page": page_no,
                    "end_pdf_page": page_no,
                    "estimated_mcqs": estimated_mcqs_for_chunk(row["content_type"]),
                    "source_file": file_name,
                    "source_page": page_no,
                    "content_type": row["content_type"],
                    "likely_exam": row.get("likely_exam"),
                    "detected_topics": topics,
                }
            )
            chunk_index += 1

    return {
        "book_title": "Sir Zohaib Physics MCQ Sheets",
        "book_slug": "sir-zohaib-physics-mcqs",
        "source_pdf": str(MATERIAL_DIR),
        "chapter_dir": str(CHUNK_DIR),
        "model": "gemini-3-flash-preview",
        "subject": "Physics",
        "exam": "MDCAT/ECAT",
        "coverColor": "#2563EB",
        "price": 299,
        "notes": "Chunked per-page manifest for compact phase-1 extraction. Use last page keys.pdf separately for answer reconciliation.",
        "output_dir": "Books/sir-zohaib-phase1-compact-output",
        "chapters": chapters,
    }


def main() -> int:
    if not AUDIT_PATH.exists():
        raise SystemExit(f"Audit file not found: {AUDIT_PATH}")
    if not MATERIAL_DIR.exists():
        raise SystemExit(f"Material directory not found: {MATERIAL_DIR}")

    CHUNK_DIR.mkdir(parents=True, exist_ok=True)
    manifest = build_manifest(read_audit())
    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2, ensure_ascii=True), encoding="utf-8")
    print(f"Wrote chunked manifest: {MANIFEST_PATH}")
    print(f"Chunk PDFs: {len(manifest['chapters'])}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
