#!/usr/bin/env python3
from __future__ import annotations

import json
from pathlib import Path


INPUT_DIR = Path("/home/yaseen/projects/datacollector/flp_agent_inputs")
SOURCE_FILE = Path("/home/yaseen/projects/datacollector/flps_json/all_flps_combined.json")
OUT_DIR = Path("/home/yaseen/projects/datacollector/flp_enriched_clean")

REQUIRED_KEYS = {
    "id",
    "correct_option",
    "confidence",
    "explanation_1",
    "explanation_2",
    "needs_review",
    "review_reason",
    "latex_review_needed",
}


def load_json(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def validate_and_normalize_batch(file_no: str) -> tuple[list[dict], dict]:
    inp_path = INPUT_DIR / f"{file_no}.json"
    resp_path = INPUT_DIR / f"{file_no}.response.json"
    inp = load_json(inp_path)
    out = load_json(resp_path)

    issues: list[str] = []
    repaired = False

    if len(inp) != len(out):
        issues.append(f"count_mismatch:{len(inp)}!={len(out)}")

    schema_bad = [idx for idx, item in enumerate(out) if set(item.keys()) != REQUIRED_KEYS]
    if schema_bad:
        issues.append(f"schema_bad:{schema_bad[:5]}")

    bad_opts = [item["id"] for item in out if item.get("correct_option") not in {"A", "B", "C", "D"}]
    if bad_opts:
        issues.append(f"bad_correct_option:{bad_opts[:5]}")

    ids_in = [x["id"] for x in inp]
    ids_out = [x.get("id") for x in out]
    missing = sorted(set(ids_in) - set(ids_out))
    extra = sorted(set(ids_out) - set(ids_in))
    dups = sorted({x for x in ids_out if ids_out.count(x) > 1})

    if dups:
        issues.append(f"duplicate_ids:{dups[:5]}")

    # Safe auto-repair: exactly one missing, one extra, same length, and only one positional mismatch.
    if len(missing) == 1 and len(extra) == 1 and len(inp) == len(out):
        mismatch_positions = [idx for idx, (a, b) in enumerate(zip(ids_in, ids_out)) if a != b]
        if len(mismatch_positions) == 1:
            idx = mismatch_positions[0]
            out[idx]["id"] = ids_in[idx]
            repaired = True
            ids_out[idx] = ids_in[idx]
            missing = sorted(set(ids_in) - set(ids_out))
            extra = sorted(set(ids_out) - set(ids_in))

    if missing:
        issues.append(f"missing_ids:{missing[:5]}")
    if extra:
        issues.append(f"extra_ids:{extra[:5]}")

    ok = not issues
    return out, {
        "file_no": file_no,
        "input_count": len(inp),
        "response_count": len(out),
        "ok": ok,
        "repaired": repaired,
        "issues": issues,
    }


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    reports: list[dict] = []
    enriched_map: dict[str, dict] = {}

    for i in range(1, 20):
        file_no = f"{i:02d}"
        out, report = validate_and_normalize_batch(file_no)
        reports.append(report)
        if report["ok"]:
            clean_resp = OUT_DIR / f"{file_no}.response.clean.json"
            clean_resp.write_text(json.dumps(out, ensure_ascii=True, indent=2), encoding="utf-8")
            for item in out:
                enriched_map[item["id"]] = item

    source_records = load_json(SOURCE_FILE)

    enriched_records = []
    missing_enrichment_ids = []
    for record in source_records:
        extra = enriched_map.get(record["id"])
        if not extra:
            missing_enrichment_ids.append(record["id"])
            continue
        merged = dict(record)
        merged.update(
            {
                "correct_option": extra["correct_option"],
                "correct_option_source": "ai_enriched",
                "confidence": extra["confidence"],
                "explanation_1": extra["explanation_1"],
                "explanation_2": extra["explanation_2"],
                "needs_review": extra["needs_review"],
                "review_reason": extra["review_reason"],
                "latex_review_needed": extra["latex_review_needed"],
            }
        )
        enriched_records.append(merged)

    (OUT_DIR / "validation_report.json").write_text(json.dumps(reports, ensure_ascii=True, indent=2), encoding="utf-8")
    (OUT_DIR / "all_enriched_flps.json").write_text(json.dumps(enriched_records, ensure_ascii=True, indent=2), encoding="utf-8")

    by_subject: dict[str, list[dict]] = {}
    for record in enriched_records:
        by_subject.setdefault(record["subject"], []).append(record)

    for subject, items in by_subject.items():
        out_path = OUT_DIR / f"{subject}_enriched.json"
        out_path.write_text(json.dumps(items, ensure_ascii=True, indent=2), encoding="utf-8")

    summary = {
        "validated_batches": len(reports),
        "ok_batches": sum(1 for r in reports if r["ok"]),
        "repaired_batches": [r["file_no"] for r in reports if r["repaired"]],
        "missing_enrichment_count": len(missing_enrichment_ids),
        "subject_counts": {k: len(v) for k, v in sorted(by_subject.items())},
        "output_dir": str(OUT_DIR),
    }
    (OUT_DIR / "summary.json").write_text(json.dumps(summary, ensure_ascii=True, indent=2), encoding="utf-8")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
