#!/usr/bin/env python3
"""
Split the remaining blocked KIPS FUNG Physics chapters into two smaller PDFs each.

Creates:
- scripts/kips_fung_physics_failed_halves_manifest.json
- Books/physics-chapter-halves/<slug>__part1.pdf
- Books/physics-chapter-halves/<slug>__part2.pdf
"""

from __future__ import annotations

import json
import subprocess
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SOURCE_MANIFEST = ROOT / "scripts" / "kips_fung_physics_manifest.json"
OUTPUT_DIR = ROOT / "Books" / "physics-chapter-halves"
OUTPUT_MANIFEST = ROOT / "scripts" / "kips_fung_physics_failed_halves_manifest.json"

FAILED_SLUGS = [
    "ch_02_vectors_equilibrium",
    "ch_12_electrostatics",
    "ch_16_alternating_current",
    "ch_19_dawn_of_modern_physics",
    "ch_20_atomic_spectra",
]


def qpdf_extract(input_pdf: Path, page_range: str, output_pdf: Path) -> None:
    output_pdf.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        ["qpdf", str(input_pdf), "--pages", str(input_pdf), page_range, "--", str(output_pdf)],
        check=True,
    )


def main() -> int:
    manifest = json.loads(SOURCE_MANIFEST.read_text(encoding="utf-8"))
    chapters_by_slug = {chapter["slug"]: chapter for chapter in manifest["chapters"]}

    half_manifest = {
        **manifest,
        "chapter_dir": "Books/physics-chapter-halves",
        "notes": "Temporary manifest for blocked physics phase-1 chapters split into two smaller page ranges each.",
        "chapters": [],
    }

    half_index = 1
    for slug in FAILED_SLUGS:
        chapter = chapters_by_slug[slug]
        start_page = int(chapter["start_pdf_page"])
        end_page = int(chapter["end_pdf_page"])
        total_pages = end_page - start_page + 1
        first_len = total_pages // 2
        second_len = total_pages - first_len
        first_end = start_page + first_len - 1
        second_start = first_end + 1

        parts = [
            ("part1", start_page, first_end, first_len),
            ("part2", second_start, end_page, second_len),
        ]

        for part_name, part_start, part_end, part_pages in parts:
            part_slug = f"{slug}__{part_name}"
            part_pdf = OUTPUT_DIR / f"{half_index:02d}-{part_slug}.pdf"
            relative_start = part_start - start_page + 1
            relative_end = part_end - start_page + 1
            qpdf_extract(ROOT / chapter["pdf_path"], f"{relative_start}-{relative_end}", part_pdf)
            estimated_mcqs = max(1, round(int(chapter["estimated_mcqs"]) * (part_pages / total_pages)))
            half_manifest["chapters"].append(
                {
                    "index": half_index,
                    "slug": part_slug,
                    "name": f"{chapter['name']} ({part_name.upper()})",
                    "pdf_path": str(part_pdf.relative_to(ROOT)),
                    "start_pdf_page": part_start,
                    "end_pdf_page": part_end,
                    "estimated_mcqs": estimated_mcqs,
                    "parent_slug": slug,
                }
            )
            half_index += 1

    OUTPUT_MANIFEST.write_text(json.dumps(half_manifest, indent=2), encoding="utf-8")
    print(f"[OK] Wrote manifest: {OUTPUT_MANIFEST}")
    print(f"[OK] Wrote {len(half_manifest['chapters'])} half PDFs to {OUTPUT_DIR}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
