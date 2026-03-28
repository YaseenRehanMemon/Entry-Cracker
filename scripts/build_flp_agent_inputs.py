#!/usr/bin/env python3
from __future__ import annotations

import json
import shutil
from pathlib import Path


PROMPT_LIBRARY_DIR = Path("/home/yaseen/projects/datacollector/flp_prompt_library")
OUT_DIR = Path("/home/yaseen/projects/datacollector/flp_agent_inputs")


def main() -> None:
    if OUT_DIR.exists():
        shutil.rmtree(OUT_DIR)
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    manifest_path = PROMPT_LIBRARY_DIR / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))

    simple_manifest: list[dict] = []

    for item in manifest:
        prompt_no = int(item["prompt_no"])
        src_dir = PROMPT_LIBRARY_DIR / f"prompt_{prompt_no:03d}"
        input_data = json.loads((src_dir / "input.json").read_text(encoding="utf-8"))

        file_no = f"{prompt_no:02d}"
        out_json = OUT_DIR / f"{file_no}.json"
        out_meta = OUT_DIR / f"{file_no}.meta.json"

        out_json.write_text(json.dumps(input_data, ensure_ascii=True, indent=2), encoding="utf-8")

        meta = {
            "file_no": file_no,
            "source_prompt_folder": src_dir.name,
            "subject": item["subject"],
            "batch_no_within_subject": item["batch_no_within_subject"],
            "batch_size": item["batch_size"],
            "start_index_within_subject": item["start_index_within_subject"],
            "end_index_within_subject": item["end_index_within_subject"],
            "id_range": item["id_range"],
        }
        out_meta.write_text(json.dumps(meta, ensure_ascii=True, indent=2), encoding="utf-8")
        simple_manifest.append(meta)

    readme = """FLP Agent Inputs

Usage:
- Give one numbered JSON file at a time to the opencode agent `flp-explanation-enricher`.
- Example files: `01.json`, `02.json`, `03.json`
- Matching metadata is in `01.meta.json`, `02.meta.json`, etc.

Recommended:
- Save the agent response as `01.response.json`, `02.response.json`, etc.
- Keep the file number aligned with the input number.
"""
    (OUT_DIR / "README.md").write_text(readme, encoding="utf-8")
    (OUT_DIR / "manifest.json").write_text(json.dumps(simple_manifest, ensure_ascii=True, indent=2), encoding="utf-8")

    print(json.dumps({"output_dir": str(OUT_DIR), "file_count": len(simple_manifest)}, indent=2))


if __name__ == "__main__":
    main()
