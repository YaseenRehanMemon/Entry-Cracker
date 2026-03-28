#!/usr/bin/env python3
"""
Prepare the KIPS FUNG Physics PDF for chapter-wise extraction.

Creates:
- scripts/kips_fung_physics_manifest.json
- Books/physics-chapters/<slug>.pdf

Each PDF is a full chapter unit containing:
- practice exercise
- answer key
- explanatory notes
- self assessment test
- answer key
- explanatory notes

Plus one final unit for the post-assessment test.
"""

from __future__ import annotations

import json
import subprocess
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
PDF_PATH = ROOT / "Books" / "physics.pdf"
OUTPUT_DIR = ROOT / "Books" / "physics-chapters"
MANIFEST_PATH = ROOT / "scripts" / "kips_fung_physics_manifest.json"


BOOK_META = {
    "book_title": "Practice Book KIPS SATs Physics FUNG",
    "book_slug": "kips-fung-physics",
    "source_pdf": "Books/physics.pdf",
    "chapter_dir": "Books/physics-chapters",
    "model": "gemini-3-flash-preview",
    "subject": "Physics",
    "exam": "ECAT",
    "coverColor": "#38BDF8",
    "price": 399,
    "notes": "Scanned 2-page spread PDF. Split chapter-wise. Each chapter PDF contains practice, keys, explanations, and self assessment sections.",
}


CHAPTERS = [
    (1, "ch_01_measurements", "Chapter 1: Measurements", 3, 11, 110),
    (2, "ch_02_vectors_equilibrium", "Chapter 2: Vectors and Equilibrium", 12, 22, 110),
    (3, "ch_03_motion_force", "Chapter 3: Motion and Force", 23, 33, 110),
    (4, "ch_04_work_energy", "Chapter 4: Work and Energy", 34, 44, 110),
    (5, "ch_05_circular_motion", "Chapter 5: Circular Motion", 45, 56, 105),
    (6, "ch_06_fluid_dynamics", "Chapter 6: Fluid Dynamics", 57, 64, 100),
    (7, "ch_07_oscillations", "Chapter 7: Oscillations", 65, 77, 100),
    (8, "ch_08_waves", "Chapter 8: Waves", 78, 89, 110),
    (9, "ch_09_physical_optics", "Chapter 9: Physical Optics", 90, 98, 100),
    (10, "ch_10_optical_instruments", "Chapter 10: Optical Instruments", 99, 109, 110),
    (11, "ch_11_heat_thermodynamics", "Chapter 11: Heat and Thermodynamics", 110, 121, 110),
    (12, "ch_12_electrostatics", "Chapter 12: Electrostatics", 123, 134, 110),
    (13, "ch_13_current_electricity", "Chapter 13: Current Electricity", 135, 147, 120),
    (14, "ch_14_electromagnetism", "Chapter 14: Electromagnetism", 148, 159, 110),
    (15, "ch_15_electromagnetic_induction", "Chapter 15: Electromagnetic Induction", 160, 173, 110),
    (16, "ch_16_alternating_current", "Chapter 16: Alternating Current", 174, 184, 110),
    (17, "ch_17_physics_of_solids", "Chapter 17: Physics of Solids", 185, 195, 100),
    (18, "ch_18_electronics", "Chapter 18: Electronics", 196, 204, 110),
    (19, "ch_19_dawn_of_modern_physics", "Chapter 19: Dawn of Modern Physics", 205, 214, 110),
    (20, "ch_20_atomic_spectra", "Chapter 20: Atomic Spectra", 215, 224, 110),
    (21, "ch_21_nuclear_physics", "Chapter 21: Nuclear Physics", 225, 236, 110),
    (22, "post_assessment_test", "Post-Assessment Test", 237, 247, 60),
]


def qpdf_extract(input_pdf: Path, page_range: str, output_pdf: Path) -> None:
    output_pdf.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        ["qpdf", str(input_pdf), "--pages", str(input_pdf), page_range, "--", str(output_pdf)],
        check=True,
    )


def main() -> int:
    manifest = {**BOOK_META, "chapters": []}
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    for index, slug, name, start_pdf_page, end_pdf_page, estimated_mcqs in CHAPTERS:
        chapter_pdf = OUTPUT_DIR / f"{index:02d}-{slug}.pdf"
        qpdf_extract(PDF_PATH, f"{start_pdf_page}-{end_pdf_page}", chapter_pdf)
        manifest["chapters"].append(
            {
                "index": index,
                "slug": slug,
                "name": name,
                "pdf_path": str(chapter_pdf.relative_to(ROOT)),
                "start_pdf_page": start_pdf_page,
                "end_pdf_page": end_pdf_page,
                "estimated_mcqs": estimated_mcqs,
            }
        )

    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"[OK] Wrote manifest: {MANIFEST_PATH}")
    print(f"[OK] Wrote {len(CHAPTERS)} chapter PDFs to {OUTPUT_DIR}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
