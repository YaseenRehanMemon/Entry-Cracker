#!/usr/bin/env python3
from __future__ import annotations

import json
import re
import uuid
from dataclasses import dataclass
from pathlib import Path


DATA_DIR = Path("/home/yaseen/projects/datacollector")
FLP_MD_DIR = DATA_DIR / "flps_gemini"
FLP_JSON_DIR = DATA_DIR / "flps_json"
COMBINED_DIR = DATA_DIR / "combined_subjects"


BLOCK_RE = re.compile(r"\[MCQ\]\n(.*?)\n\[/MCQ\]", re.DOTALL)
LINE_RE = re.compile(r"^([a-z_]+):\s?(.*)$")


@dataclass(frozen=True)
class SubjectConfig:
    key: str
    mcq360_file: str


SUBJECTS = [
    SubjectConfig("mathematics", "mcq360-maths-mcqs.json"),
    SubjectConfig("physics", "mcq360-physics-mcqs.json"),
    SubjectConfig("chemistry", "mcq360-chemistry-mcqs.json"),
    SubjectConfig("english", "mcq360-english-mcqs.json"),
]


def parse_bool(value: str) -> bool:
    return value.strip().lower() == "true"


def parse_md_blocks(path: Path) -> list[dict]:
    text = path.read_text(encoding="utf-8")
    records: list[dict] = []
    for block in BLOCK_RE.findall(text):
        item: dict[str, str] = {}
        current_key: str | None = None
        for raw_line in block.splitlines():
            line = raw_line.rstrip()
            match = LINE_RE.match(line)
            if match:
                current_key = match.group(1)
                item[current_key] = match.group(2)
            elif current_key is not None:
                item[current_key] = f"{item[current_key]}\n{line}".strip()
        records.append(item)
    return records


def infer_subject(question_no: int, record: dict) -> str | None:
    section_name = record.get("section_name", "").strip().lower()
    file_name = record.get("file_name", "").strip().lower()

    if "mathematics" in section_name:
        return "mathematics"
    if "physics" in section_name:
        return "physics"
    if "chemistry" in section_name:
        return "chemistry"
    if "english" in section_name:
        return "english"
    if "intelligence" in section_name:
        return "intelligence"

    if file_name == "nust_eng_flp_01.pdf":
        return "mathematics"

    if 1 <= question_no <= 80:
        return "mathematics"
    if 81 <= question_no <= 140:
        return "physics"
    if 141 <= question_no <= 170:
        return "chemistry"
    if 171 <= question_no <= 190:
        return "english"
    if 191 <= question_no <= 210:
        return "intelligence"
    return None


def normalize_flp_record(record: dict, source_path: Path) -> dict | None:
    question_no_raw = record.get("question_no", "").strip()
    match = re.search(r"\d+", question_no_raw)
    if not match:
        return None

    question_no = int(match.group(0))
    subject = infer_subject(question_no, record)
    if subject is None:
        return None

    mcq_id = f"flp-{uuid.uuid4()}"
    option_a = record.get("option_a", "").strip()
    option_b = record.get("option_b", "").strip()
    option_c = record.get("option_c", "").strip()
    option_d = record.get("option_d", "").strip()
    correct = record.get("correct_option", "UNKNOWN").strip().upper()

    def option(letter: str, text: str) -> dict:
        is_correct = correct == letter
        return {
            "id": str(uuid.uuid4()),
            "text": text,
            "is_correct": is_correct,
            "isCorrect": is_correct,
            "mcq_id": mcq_id,
        }

    return {
        "id": mcq_id,
        "question": record.get("question_text", "").strip(),
        "explanation": None,
        "difficulty": None,
        "subject": subject,
        "subject_id": None,
        "chapter_id": None,
        "is_verified": False,
        "source_type": "flp_gemini",
        "source_file": record.get("file_name", "").strip(),
        "source_chunk_file": source_path.name,
        "paper_title": record.get("paper_title", "").strip(),
        "section_name": record.get("section_name", "").strip(),
        "target_question_range": record.get("target_question_range", "").strip(),
        "question_no": question_no,
        "has_math": parse_bool(record.get("has_math", "false")),
        "has_diagram_dependency": parse_bool(record.get("has_diagram_dependency", "false")),
        "needs_review": parse_bool(record.get("needs_review", "false")),
        "review_reason": record.get("review_reason", "").strip(),
        "correct_option": correct if correct in {"A", "B", "C", "D"} else "UNKNOWN",
        "answer_source": record.get("answer_source", "unknown").strip() or "unknown",
        "options": [
            option("A", option_a),
            option("B", option_b),
            option("C", option_c),
            option("D", option_d),
        ],
    }


def convert_flp_md_files() -> list[dict]:
    FLP_JSON_DIR.mkdir(parents=True, exist_ok=True)
    all_records: list[dict] = []

    for md_path in sorted(FLP_MD_DIR.glob("*.md")):
        parsed = parse_md_blocks(md_path)
        normalized = [x for x in (normalize_flp_record(r, md_path) for r in parsed) if x is not None]
        json_path = FLP_JSON_DIR / f"{md_path.stem}.json"
        json_path.write_text(json.dumps(normalized, ensure_ascii=True, indent=2), encoding="utf-8")
        all_records.extend(normalized)

    combined_all_path = FLP_JSON_DIR / "all_flps_combined.json"
    combined_all_path.write_text(json.dumps(all_records, ensure_ascii=True, indent=2), encoding="utf-8")
    return all_records


def load_json(path: Path) -> list[dict]:
    return json.loads(path.read_text(encoding="utf-8"))


def build_subject_merges(flp_records: list[dict]) -> None:
    COMBINED_DIR.mkdir(parents=True, exist_ok=True)

    for subject in SUBJECTS:
        flp_subject = [r for r in flp_records if r.get("subject") == subject.key]
        mcq360_path = DATA_DIR / subject.mcq360_file
        mcq360_subject = load_json(mcq360_path)
        merged = flp_subject + mcq360_subject

        out_path = COMBINED_DIR / f"{subject.key}_all_sources.json"
        out_path.write_text(json.dumps(merged, ensure_ascii=True, indent=2), encoding="utf-8")

        meta = {
            "subject": subject.key,
            "flp_count": len(flp_subject),
            "mcq360_count": len(mcq360_subject),
            "total_count": len(merged),
            "output_file": str(out_path),
        }
        meta_path = COMBINED_DIR / f"{subject.key}_all_sources.meta.json"
        meta_path.write_text(json.dumps(meta, ensure_ascii=True, indent=2), encoding="utf-8")


def main() -> None:
    flp_records = convert_flp_md_files()
    build_subject_merges(flp_records)
    print(json.dumps({
        "flp_json_dir": str(FLP_JSON_DIR),
        "combined_dir": str(COMBINED_DIR),
        "flp_total_records": len(flp_records),
    }, indent=2))


if __name__ == "__main__":
    main()
