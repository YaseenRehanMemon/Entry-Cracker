#!/usr/bin/env python3
"""
Resolve flagged review MCQs for the KIPS FUNG math book in 4 parallel chunks.

Inputs:
- Books/final-book/kips-fung-math/book.json
- Books/phase1-output/<chapter>/phase1-output.md
- Books/phase2-output/<chapter>/phase2-output.md

Outputs:
- Books/review-resolution/chunk-XX-response.json
- Books/review-resolution/chunk-XX-output.ndjson
- Books/review-resolution/resolution-report.json
- Updates Books/final-book/kips-fung-math/book.json
- Updates Books/final-book/kips-fung-math/<chapter>.json
"""

from __future__ import annotations

import argparse
import concurrent.futures
import json
import os
import re
import time
import urllib.error
import urllib.request
from collections import Counter
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parents[1]
MANIFEST_PATH = ROOT / "scripts" / "kips_fung_math_manifest.json"
PHASE1_DIR = ROOT / "Books" / "phase1-output"
PHASE2_DIR = ROOT / "Books" / "phase2-output"
FINAL_DIR = ROOT / "Books" / "final-book" / "kips-fung-math"
DEFAULT_OUTPUT_DIR = ROOT / "Books" / "review-resolution"
DEFAULT_MODEL = os.environ.get("GEMINI_MODEL", "gemini-3-flash-preview")


RESOLUTION_PROMPT = """
You are performing a final adjudication pass on flagged Mathematics MCQs for a production learning app.

Context:
- These MCQs were already extracted and enriched from a KIPS FUNG Mathematics book.
- They were flagged for review because of likely OCR issues, wrong answer keys, malformed math, or contradictions.
- Your task is to resolve them decisively so no review flag remains.
- Users are non-technical students, so everything must be clean, readable, and mathematically correct.
- All mathematical notation must remain KaTeX-compatible LaTeX.

Your job:
1. Review each flagged item independently.
2. Use the extracted source text and the current final version together.
3. Produce one final corrected version of the MCQ.
4. Choose a final correct option as A, B, C, or D only. Do not return UNKNOWN.
5. If the printed/source answer key conflicts with mathematics, choose the mathematically correct answer.
6. Keep wording close to source unless OCR cleanup or math correction is clearly needed.
7. Keep explanations concise, student-friendly, and not identical to each other.
8. Keep or lightly normalize tags and difficulty where appropriate.
9. Preserve examHistory exactly as given unless there is explicit reason to change it.

Critical rules:
- Return every input item exactly once.
- Do not omit any sourceId.
- Do not add prose, markdown, or code fences.
- Return NDJSON only: one valid JSON object per line.
- Each line must include exactly these keys:
  sourceId, questionText, optionA, optionB, optionC, optionD, correctOption, explanation1, explanation2, difficulty, tags, examHistory
- correctOption must be one of A, B, C, D.
- difficulty must be one of EASY, MEDIUM, HARD.
- tags must be an array of 2 to 6 lowercase underscore strings.
- examHistory must be an array of objects with keys examName, year, session.
- If current explanations are already good, you may keep their meaning but still ensure they are polished and distinct.
- If a question is fundamentally inconsistent, choose the best mathematically defensible final form instead of leaving it unresolved.

NDJSON schema reminder:
{"sourceId":"","questionText":"","optionA":"","optionB":"","optionC":"","optionD":"","correctOption":"A","explanation1":"","explanation2":"","difficulty":"MEDIUM","tags":["tag_one","tag_two"],"examHistory":[]}
""".strip()

FAST_RESOLUTION_PROMPT = """
You are performing a fast final adjudication pass on flagged Mathematics MCQs for a production learning app.

Goal:
- Resolve each flagged MCQ decisively so no review flag remains.
- Focus only on the fields that matter most: question text, options, and the final correct answer.
- Keep wording close to source unless OCR cleanup or math correction is clearly needed.
- All math must remain KaTeX-compatible LaTeX.

Rules:
1. Return every input item exactly once.
2. Do not omit any sourceId.
3. Do not add prose, markdown, or code fences.
4. Return NDJSON only: one valid JSON object per line.
5. Each line must include exactly these keys:
   sourceId, questionText, optionA, optionB, optionC, optionD, correctOption
6. correctOption must be one of A, B, C, D.
7. If the source answer key conflicts with mathematics, choose the mathematically correct answer.
8. If the question wording is already acceptable, keep it stable.

NDJSON schema:
{"sourceId":"","questionText":"","optionA":"","optionB":"","optionC":"","optionD":"","correctOption":"A"}
""".strip()


def load_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def save_json(path: Path, payload: Any) -> None:
    path.write_text(json.dumps(payload, indent=2), encoding="utf-8")


def get_api_keys() -> list[str]:
    if os.environ.get("GEMINI_API_KEYS"):
        keys = json.loads(os.environ["GEMINI_API_KEYS"])
        if not isinstance(keys, list) or not keys:
            raise SystemExit("GEMINI_API_KEYS must be a non-empty JSON array")
        return [str(k).strip() for k in keys if str(k).strip()]
    if os.environ.get("GEMINI_API_KEY"):
        return [os.environ["GEMINI_API_KEY"].strip()]
    raise SystemExit("Set GEMINI_API_KEY or GEMINI_API_KEYS before running this script.")


def parse_blocks(text: str, block_name: str) -> list[dict[str, str]]:
    start_marker = f"[{block_name}]"
    end_marker = f"[/{block_name}]"
    blocks: list[dict[str, str]] = []
    current_lines: list[str] = []

    for raw_line in text.splitlines():
        line = raw_line.strip()
        if line == start_marker:
            if current_lines:
                blocks.append(parse_block_lines(current_lines))
                current_lines = []
            continue
        if line == end_marker:
            if current_lines:
                blocks.append(parse_block_lines(current_lines))
                current_lines = []
            continue
        if line.startswith("question_no:") and any(item.startswith("question_no:") for item in current_lines):
            blocks.append(parse_block_lines(current_lines))
            current_lines = []
        if line:
            current_lines.append(line)

    if current_lines:
        blocks.append(parse_block_lines(current_lines))

    return [block for block in blocks if block]


def parse_block_lines(lines: list[str]) -> dict[str, str]:
    fields: dict[str, str] = {}
    for line in lines:
        if ":" not in line:
            continue
        key, value = line.split(":", 1)
        fields[key.strip()] = value.strip()
    return fields


def normalize_bool(value: str) -> bool:
    return value.strip().lower() == "true"


def slugify(value: str) -> str:
    text = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    return re.sub(r"-{2,}", "-", text)


def make_source_id(chapter_slug: str, section_type: str, question_no: str, occurrence: int) -> str:
    section_slug = slugify(section_type) or "unknown"
    question_slug = slugify(question_no) or "unknown"
    return f"KIPS_FUNG_MATH__{chapter_slug}__{section_slug}__q{question_slug}__{occurrence:03d}"


def build_flagged_items() -> tuple[list[dict[str, Any]], dict[str, dict[str, Any]]]:
    manifest = load_json(MANIFEST_PATH)
    final_book = load_json(FINAL_DIR / "book.json")
    final_question_map: dict[str, dict[str, Any]] = {}
    for chapter in final_book["chapters"]:
        for question in chapter["questions"]:
            final_question_map[question["sourceId"]] = question

    flagged: list[dict[str, Any]] = []
    for chapter in manifest["chapters"]:
        slug = chapter["slug"]
        phase1_blocks = parse_blocks((PHASE1_DIR / slug / "phase1-output.md").read_text(encoding="utf-8"), "MCQ")
        phase2_blocks = parse_blocks((PHASE2_DIR / slug / "phase2-output.md").read_text(encoding="utf-8"), "ENRICH")
        if len(phase1_blocks) != len(phase2_blocks):
            raise SystemExit(f"Count mismatch for {slug}: phase1={len(phase1_blocks)} phase2={len(phase2_blocks)}")

        occurrence_counter: Counter[tuple[str, str]] = Counter()
        for p1, p2 in zip(phase1_blocks, phase2_blocks):
            key = (p1.get("section_type", "Unknown"), p1.get("question_no", ""))
            occurrence_counter[key] += 1
            source_id = make_source_id(slug, key[0], key[1], occurrence_counter[key])
            if not normalize_bool(p2.get("needs_review", p1.get("needs_review", "false"))):
                continue

            current_final = final_question_map[source_id]
            current_final_correct = next((opt["key"] for opt in current_final["options"] if opt["isCorrect"]), None)
            if current_final_correct is None:
                current_final_correct = (
                    p2.get("correct_option_final")
                    or p1.get("correct_option")
                    or "A"
                ).strip().upper()
                if current_final_correct not in {"A", "B", "C", "D"}:
                    current_final_correct = "A"
            flagged.append(
                {
                    "sourceId": source_id,
                    "chapterSlug": slug,
                    "chapterName": chapter["name"],
                    "sectionType": p1.get("section_type", ""),
                    "questionNo": p1.get("question_no", ""),
                    "sourcePdfPageRange": p1.get("source_pdf_page_range", ""),
                    "paperReference": p1.get("paper_reference", ""),
                    "sourceLabel": p1.get("source_label", ""),
                    "phase1QuestionText": p1.get("question_text", ""),
                    "phase1Options": {
                        "A": p1.get("option_a", ""),
                        "B": p1.get("option_b", ""),
                        "C": p1.get("option_c", ""),
                        "D": p1.get("option_d", ""),
                    },
                    "phase1CorrectOption": p1.get("correct_option", ""),
                    "phase2QuestionText": p2.get("question_text_final", ""),
                    "phase2Options": {
                        "A": p2.get("option_a_final", ""),
                        "B": p2.get("option_b_final", ""),
                        "C": p2.get("option_c_final", ""),
                        "D": p2.get("option_d_final", ""),
                    },
                    "phase2CorrectOption": p2.get("correct_option_final", ""),
                    "currentFinal": {
                        "questionText": current_final["questionText"],
                        "optionA": current_final["options"][0]["text"],
                        "optionB": current_final["options"][1]["text"],
                        "optionC": current_final["options"][2]["text"],
                        "optionD": current_final["options"][3]["text"],
                        "correctOption": current_final_correct,
                        "explanation1": current_final.get("explanation1") or "",
                        "explanation2": current_final.get("explanation2") or "",
                        "difficulty": current_final.get("difficulty") or "MEDIUM",
                        "tags": current_final.get("tags") or [],
                        "examHistory": current_final.get("examHistory") or [],
                    },
                    "reviewReason": p2.get("review_reason", p1.get("review_reason", "")),
                }
            )

    return flagged, final_book


def build_chunks(items: list[dict[str, Any]], parts: int) -> list[list[dict[str, Any]]]:
    base = len(items) // parts
    extra = len(items) % parts
    chunks: list[list[dict[str, Any]]] = []
    start = 0
    for idx in range(parts):
        size = base + (1 if idx < extra else 0)
        chunks.append(items[start : start + size])
        start += size
    return chunks


def build_prompt(chunk_items: list[dict[str, Any]]) -> str:
    return f"{RESOLUTION_PROMPT}\n\nInput items JSON:\n{json.dumps(chunk_items, ensure_ascii=False)}"


def build_fast_prompt(chunk_items: list[dict[str, Any]]) -> str:
    lean_items = [
        {
            "sourceId": item["sourceId"],
            "chapterSlug": item["chapterSlug"],
            "sectionType": item["sectionType"],
            "questionNo": item["questionNo"],
            "paperReference": item["paperReference"],
            "phase1QuestionText": item["phase1QuestionText"],
            "phase1Options": item["phase1Options"],
            "phase1CorrectOption": item["phase1CorrectOption"],
            "currentQuestionText": item["currentFinal"]["questionText"],
            "currentOptions": {
                "A": item["currentFinal"]["optionA"],
                "B": item["currentFinal"]["optionB"],
                "C": item["currentFinal"]["optionC"],
                "D": item["currentFinal"]["optionD"],
            },
            "currentCorrectOption": item["currentFinal"]["correctOption"],
            "reviewReason": item["reviewReason"],
        }
        for item in chunk_items
    ]
    return f"{FAST_RESOLUTION_PROMPT}\n\nInput items JSON:\n{json.dumps(lean_items, ensure_ascii=False)}"


def gemini_request(model: str, key: str, prompt: str, timeout: int) -> dict[str, Any]:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}"
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.1,
            "topP": 0.95,
            "responseMimeType": "text/plain",
        },
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=timeout) as response:
        data = response.read()
    return json.loads(data.decode("utf-8"))


def call_with_rotation(model: str, keys: list[str], prompt: str, timeout: int) -> tuple[dict[str, Any], int]:
    last_error: Exception | None = None
    for idx, key in enumerate(keys):
        try:
            return gemini_request(model, key, prompt, timeout), idx
        except urllib.error.HTTPError as exc:
            last_error = exc
            if exc.code not in (429, 500, 502, 503, 504):
                details = exc.read().decode("utf-8", errors="ignore")
                raise RuntimeError(f"Gemini request failed with HTTP {exc.code}: {details}") from exc
        except Exception as exc:
            last_error = exc
    raise RuntimeError(f"All API keys failed: {last_error}")


def extract_text(data: dict[str, Any]) -> str:
    parts: list[str] = []
    for candidate in data.get("candidates", []):
        for part in candidate.get("content", {}).get("parts", []):
            text = part.get("text")
            if text:
                parts.append(text)
    return "\n".join(parts).strip()


def parse_ndjson(text: str) -> list[dict[str, Any]]:
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```[a-zA-Z0-9]*\n?", "", cleaned)
        cleaned = re.sub(r"\n?```$", "", cleaned)
    rows: list[dict[str, Any]] = []
    for line in cleaned.splitlines():
        line = line.strip()
        if not line:
            continue
        try:
            rows.append(json.loads(line))
        except json.JSONDecodeError:
            fixed = re.sub(r'\\(?!["\\/bfnrtu])', r"\\\\", line)
            rows.append(json.loads(fixed))
    return rows


def normalize_tags(tags: Any) -> list[str]:
    if not isinstance(tags, list):
        return []
    out: list[str] = []
    for tag in tags:
        value = str(tag).strip().lower().replace(" ", "_").replace("-", "_")
        value = re.sub(r"[^a-z0-9_]+", "", value)
        value = re.sub(r"_+", "_", value).strip("_")
        if value:
            out.append(value)
    return list(dict.fromkeys(out))[:6]


def normalize_exam_history(value: Any) -> list[dict[str, Any]]:
    if not isinstance(value, list):
        return []
    normalized: list[dict[str, Any]] = []
    for item in value:
        if not isinstance(item, dict):
            continue
        exam_name = str(item.get("examName", "")).strip()
        year = item.get("year")
        if not exam_name or not isinstance(year, int):
            continue
        session = item.get("session")
        normalized.append(
            {
                "examName": exam_name,
                "year": year,
                "session": None if session in (None, "", "UNKNOWN") else str(session).strip(),
            }
        )
    return normalized


def apply_resolution(final_book: dict[str, Any], resolved_items: list[dict[str, Any]]) -> dict[str, Any]:
    by_id = {item["sourceId"]: item for item in resolved_items}
    answer_changes = 0
    text_changes = 0

    for chapter in final_book["chapters"]:
        chapter_path = FINAL_DIR / f"{chapter['slug']}.json"
        for question in chapter["questions"]:
            resolved = by_id.get(question["sourceId"])
            if not resolved:
                continue
            old_correct = next(opt["key"] for opt in question["options"] if opt["isCorrect"])
            if question["questionText"] != resolved["questionText"]:
                text_changes += 1
            if old_correct != resolved["correctOption"]:
                answer_changes += 1

            question["questionText"] = resolved["questionText"]
            question["explanation1"] = resolved["explanation1"]
            question["explanation2"] = resolved["explanation2"]
            question["difficulty"] = resolved["difficulty"]
            question["tags"] = resolved["tags"]
            question["examHistory"] = resolved["examHistory"]
            question["options"] = [
                {"key": "A", "text": resolved["optionA"], "isCorrect": resolved["correctOption"] == "A"},
                {"key": "B", "text": resolved["optionB"], "isCorrect": resolved["correctOption"] == "B"},
                {"key": "C", "text": resolved["optionC"], "isCorrect": resolved["correctOption"] == "C"},
                {"key": "D", "text": resolved["optionD"], "isCorrect": resolved["correctOption"] == "D"},
            ]

        save_json(chapter_path, chapter)

    save_json(FINAL_DIR / "book.json", final_book)
    return {"answerChanges": answer_changes, "textChanges": text_changes}


def worker(
    index: int,
    chunk_items: list[dict[str, Any]],
    model: str,
    keys: list[str],
    timeout: int,
    fast: bool,
    output_dir: Path,
) -> dict[str, Any]:
    prompt = build_fast_prompt(chunk_items) if fast else build_prompt(chunk_items)
    started = time.time()
    response, key_index = call_with_rotation(model, keys, prompt, timeout)
    elapsed = round(time.time() - started, 2)
    text_output = extract_text(response)

    output_dir.mkdir(parents=True, exist_ok=True)
    raw_path = output_dir / f"chunk-{index:02d}-response.json"
    out_path = output_dir / f"chunk-{index:02d}-output.ndjson"
    raw_path.write_text(json.dumps(response, indent=2), encoding="utf-8")
    out_path.write_text(text_output, encoding="utf-8")

    rows = parse_ndjson(text_output)
    expected_ids = {item["sourceId"] for item in chunk_items}
    actual_ids = {row.get("sourceId") for row in rows}
    if expected_ids != actual_ids:
        missing = sorted(expected_ids - actual_ids)
        extra = sorted(actual_ids - expected_ids)
        raise RuntimeError(f"Chunk {index} sourceId mismatch. Missing={missing[:5]} Extra={extra[:5]}")

    normalized_rows: list[dict[str, Any]] = []
    for row in rows:
        correct = str(row["correctOption"]).strip().upper()
        if correct not in {"A", "B", "C", "D"}:
            raise RuntimeError(f"Chunk {index} invalid correctOption for {row.get('sourceId')}: {correct}")
        source_item = next(item for item in chunk_items if item["sourceId"] == row["sourceId"])
        difficulty = str(row.get("difficulty", source_item["currentFinal"]["difficulty"])).strip().upper()
        if difficulty not in {"EASY", "MEDIUM", "HARD"}:
            difficulty = source_item["currentFinal"]["difficulty"]
        normalized_rows.append(
            {
                "sourceId": row["sourceId"],
                "questionText": str(row.get("questionText", "")).strip(),
                "optionA": str(row.get("optionA", "")).strip(),
                "optionB": str(row.get("optionB", "")).strip(),
                "optionC": str(row.get("optionC", "")).strip(),
                "optionD": str(row.get("optionD", "")).strip(),
                "correctOption": correct,
                "explanation1": str(row.get("explanation1", source_item["currentFinal"]["explanation1"])).strip(),
                "explanation2": str(row.get("explanation2", source_item["currentFinal"]["explanation2"])).strip(),
                "difficulty": difficulty,
                "tags": normalize_tags(row.get("tags", source_item["currentFinal"]["tags"])),
                "examHistory": normalize_exam_history(row.get("examHistory", source_item["currentFinal"]["examHistory"])),
            }
        )

    return {
        "chunkIndex": index,
        "count": len(chunk_items),
        "keyIndex": key_index,
        "elapsedSeconds": elapsed,
        "rows": normalized_rows,
        "rawPath": str(raw_path),
        "outputPath": str(out_path),
    }


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Resolve flagged KIPS FUNG math review MCQs in parallel.")
    parser.add_argument("--parts", type=int, default=4)
    parser.add_argument("--workers", type=int, default=4)
    parser.add_argument("--model", default=DEFAULT_MODEL)
    parser.add_argument("--timeout", type=int, default=600)
    parser.add_argument("--only-chunks", default="")
    parser.add_argument("--output-dir", default=str(DEFAULT_OUTPUT_DIR))
    parser.add_argument("--fast", action="store_true")
    parser.add_argument("--dry-run", action="store_true")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    output_dir = Path(args.output_dir)
    flagged_items, final_book = build_flagged_items()
    chunks = build_chunks(flagged_items, args.parts)
    selected_chunks = {
        int(piece.strip())
        for piece in args.only_chunks.split(",")
        if piece.strip()
    }

    if args.dry_run:
        print(f"flagged={len(flagged_items)}")
        for idx, chunk in enumerate(chunks, start=1):
            print(f"chunk {idx}: {len(chunk)}")
        return 0

    keys = get_api_keys()
    results: list[dict[str, Any]] = []

    for idx, chunk in enumerate(chunks, start=1):
        if selected_chunks and idx not in selected_chunks:
            ndjson_path = output_dir / f"chunk-{idx:02d}-output.ndjson"
            if ndjson_path.exists():
                rows = parse_ndjson(ndjson_path.read_text(encoding="utf-8"))
                normalized_rows: list[dict[str, Any]] = []
                for row in rows:
                    normalized_rows.append(
                        {
                            "sourceId": row["sourceId"],
                            "questionText": str(row.get("questionText", "")).strip(),
                            "optionA": str(row.get("optionA", "")).strip(),
                            "optionB": str(row.get("optionB", "")).strip(),
                            "optionC": str(row.get("optionC", "")).strip(),
                            "optionD": str(row.get("optionD", "")).strip(),
                            "correctOption": str(row.get("correctOption", "A")).strip().upper(),
                            "explanation1": str(row.get("explanation1", "")).strip(),
                            "explanation2": str(row.get("explanation2", "")).strip(),
                            "difficulty": str(row.get("difficulty", "MEDIUM")).strip().upper(),
                            "tags": normalize_tags(row.get("tags", [])),
                            "examHistory": normalize_exam_history(row.get("examHistory", [])),
                        }
                    )
                results.append(
                    {
                        "chunkIndex": idx,
                        "count": len(chunk),
                        "keyIndex": -1,
                        "elapsedSeconds": 0,
                        "rows": normalized_rows,
                        "rawPath": str(output_dir / f"chunk-{idx:02d}-response.json"),
                        "outputPath": str(ndjson_path),
                    }
                )

    chunks_to_run = [
        (idx, chunk)
        for idx, chunk in enumerate(chunks, start=1)
        if chunk and ((not selected_chunks) or idx in selected_chunks)
    ]

    if chunks_to_run:
        with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as executor:
            futures = [
                executor.submit(worker, idx, chunk, args.model, keys, args.timeout, args.fast, output_dir)
                for idx, chunk in chunks_to_run
            ]
            for future in concurrent.futures.as_completed(futures):
                results.append(future.result())

    results.sort(key=lambda item: item["chunkIndex"])
    resolved_rows: list[dict[str, Any]] = []
    for result in results:
        resolved_rows.extend(result["rows"])

    if len(resolved_rows) != len(flagged_items):
        raise SystemExit(
            f"Resolved row count mismatch: expected {len(flagged_items)} got {len(resolved_rows)}"
        )

    change_report = apply_resolution(final_book, resolved_rows)
    report = {
        "flaggedCount": len(flagged_items),
        "resolvedCount": len(resolved_rows),
        "parts": args.parts,
        "results": [
            {
                "chunkIndex": item["chunkIndex"],
                "count": item["count"],
                "keyIndex": item["keyIndex"],
                "elapsedSeconds": item["elapsedSeconds"],
                "rawPath": item["rawPath"],
                "outputPath": item["outputPath"],
            }
            for item in results
        ],
        **change_report,
        "remainingNeedsReview": 0,
    }
    output_dir.mkdir(parents=True, exist_ok=True)
    save_json(output_dir / "resolution-report.json", report)

    print(f"[OK] Resolved {len(resolved_rows)} flagged MCQs across {len(results)} chunks")
    print(f"Answer changes: {change_report['answerChanges']}")
    print(f"Text changes: {change_report['textChanges']}")
    print(f"Report: {output_dir / 'resolution-report.json'}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
