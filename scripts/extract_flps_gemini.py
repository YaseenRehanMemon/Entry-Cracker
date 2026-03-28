#!/usr/bin/env python3
"""
Standalone Gemini extractor for FLP PDFs.

This script is separate from the chapter extraction pipeline.
It defines FLP-specific Gemini chunk plans for the PDFs in ./flps.

There are two styles of chunking:
- fine-grained chunks used to tune flp_03
- coarse 2-call-per-FLP chunks for wider extraction coverage
"""

from __future__ import annotations

import argparse
import base64
import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any


DEFAULT_MODEL = os.environ.get("GEMINI_MODEL", "gemini-3-flash-preview")
DEFAULT_OUTPUT_DIR = Path("flps/gemini-output")
REQUEST_LOG_NAME = "request-log.json"


PROMPT_TEMPLATE = """
You are extracting MCQs from a scanned NUST/NET full-length paper PDF.

Task:
Extract every MCQ that belongs to the requested target range and return only strict structured blocks.
Do not summarize.
Do not explain.
Do not solve unless an answer key is explicitly visible in the provided PDF.
Do not guess missing text.
If something is unclear, mark it for review.

Target chunk metadata:
- file_name: {file_name}
- expected_printed_title: {printed_title}
- target_section_label: {section_label}
- target_question_range: {question_range}
- target_pdf_page_range: {page_range}
- extraction_notes: {notes}

Core extraction rules:
1. Extract only questions that belong to the target range.
2. Preserve source order exactly.
3. Preserve visible printed question numbers exactly where possible.
4. Extract full question text faithfully.
5. Extract option A, B, C, D faithfully.
6. Convert mathematical notation into clean KaTeX-compatible LaTeX where needed.
7. Preserve normal English as normal text.
8. If a formula is clearly inferable from OCR, normalize it cleanly.
9. If a question depends on a diagram/image and the text is incomplete, still extract best effort and mark needs_review: true.
10. If a correct answer is explicitly visible in the PDF chunk, extract it.
11. If the answer is not explicitly visible or the mapping is ambiguous, set correct_option: UNKNOWN.

Math formatting rules:
- Use `$...$` for inline math.
- Use KaTeX-compatible LaTeX only.
- Use LaTeX for fractions, roots, exponents, subscripts, sigma notation, trig, limits, calculus, inequalities, intervals, coordinates, matrices, determinants, vectors, permutations, and combinations.
- Do not over-format ordinary English into LaTeX.
- Do not leave clearly broken OCR math unnormalized if the intended expression is obvious.

Strict extraction behavior:
- Do not merge two questions into one.
- Do not split one question into multiple questions.
- If numbering is broken or duplicated, preserve visible numbering and mark review.
- If any option is partially unreadable, extract best effort and mark review.
- If this chunk contains multiple adjacent sections, continue extracting in source order.
- If section headers are visible, use them.
- If section headers are not visible, infer section_name only from visible numbering boundaries or obvious context.
- Ignore questions that clearly fall outside the target range.

Answer rules:
- If answer key text is explicitly visible and can be mapped unambiguously, set correct_option and answer_source accordingly.
- Most chunks will not contain an answer key.
- Unless there is an explicit printed answer marker, answer box, solved label, or answer-key table visible in the provided PDF chunk, you MUST set:
  - correct_option: UNKNOWN
  - answer_source: unknown
- Never infer the correct option by solving the question.
- Never infer the correct option from subject knowledge.
- Never infer the correct option from frequency, layout, or elimination.
- If answer mapping is ambiguous, set:
  - correct_option: UNKNOWN
  - needs_review: true
  - review_reason: ambiguous answer key mapping

Return format:
Return only repeated blocks in this exact format.
Do not output any introduction, summary, bullet list, JSON, markdown fences, or prose outside these blocks.

[MCQ]
file_name:
paper_title:
section_name:
target_question_range:
question_no:
question_text:
option_a:
option_b:
option_c:
option_d:
correct_option: A | B | C | D | UNKNOWN
answer_source: inline | answer_key | unknown
has_math: true | false
has_diagram_dependency: true | false
needs_review: true | false
review_reason:
[/MCQ]
""".strip()


@dataclass(frozen=True)
class Chunk:
    chunk_id: str
    file_name: str
    printed_title: str
    section_label: str
    question_range: str
    page_range: str
    allow_answer_extraction: bool
    notes: str

    @property
    def pdf_path(self) -> Path:
        return Path("flps") / self.file_name


CHUNKS: list[Chunk] = [
    Chunk(
        chunk_id="flp_01_math",
        file_name="nust_eng_flp_01.pdf",
        printed_title="MATHEMATICS NUST FULL LENGTH PAPER-2",
        section_label="Mathematics",
        question_range="1-80",
        page_range="1-8",
        allow_answer_extraction=False,
        notes="Math-only partial extract. Extract all visible questions in this file.",
    ),
    Chunk(
        chunk_id="flp_03_math",
        file_name="nust_eng_flp_03.pdf",
        printed_title="NUST ENGINEERING FULL LENGTH PAPER-3",
        section_label="Mathematics",
        question_range="1-80",
        page_range="1-4",
        allow_answer_extraction=False,
        notes="Extract only mathematics questions from these pages.",
    ),
    Chunk(
        chunk_id="flp_03_math_cont",
        file_name="nust_eng_flp_03.pdf",
        printed_title="NUST ENGINEERING FULL LENGTH PAPER-3",
        section_label="Mathematics continuation",
        question_range="64-80",
        page_range="5",
        allow_answer_extraction=False,
        notes="Extract only the remaining mathematics questions from this page. Ignore physics questions; physics starts on later pages.",
    ),
    Chunk(
        chunk_id="flp_03_physics",
        file_name="nust_eng_flp_03.pdf",
        printed_title="NUST ENGINEERING FULL LENGTH PAPER-3",
        section_label="Physics",
        question_range="81-130",
        page_range="6-7",
        allow_answer_extraction=False,
        notes="Extract only physics questions from these pages.",
    ),
    Chunk(
        chunk_id="flp_03_physics_cont",
        file_name="nust_eng_flp_03.pdf",
        printed_title="NUST ENGINEERING FULL LENGTH PAPER-3",
        section_label="Physics continuation",
        question_range="131-140",
        page_range="8",
        allow_answer_extraction=False,
        notes="Extract only the remaining physics questions from this page. Ignore chemistry questions starting at 141.",
    ),
    Chunk(
        chunk_id="flp_03_chemistry",
        file_name="nust_eng_flp_03.pdf",
        printed_title="NUST ENGINEERING FULL LENGTH PAPER-3",
        section_label="Chemistry",
        question_range="141-170",
        page_range="8-10",
        allow_answer_extraction=False,
        notes="Extract only chemistry questions from these pages. Ignore English questions starting at 171.",
    ),
    Chunk(
        chunk_id="flp_03_verbal_iq",
        file_name="nust_eng_flp_03.pdf",
        printed_title="NUST ENGINEERING FULL LENGTH PAPER-3",
        section_label="English + Intelligence",
        question_range="171-210",
        page_range="10-13",
        allow_answer_extraction=False,
        notes="This chunk may contain English followed by Intelligence in sequence. Extract only questions in the target range.",
    ),
    Chunk(
        chunk_id="flp_04_math",
        file_name="nust_eng_flp_04.pdf",
        printed_title="NET-I ENGINEERING FULL LENGTH PAPER-4",
        section_label="Mathematics",
        question_range="1-80",
        page_range="1-6",
        allow_answer_extraction=False,
        notes="Extract only mathematics questions from these pages.",
    ),
    Chunk(
        chunk_id="flp_04_physics",
        file_name="nust_eng_flp_04.pdf",
        printed_title="NET-I ENGINEERING FULL LENGTH PAPER-4",
        section_label="Physics",
        question_range="81-140",
        page_range="7-11",
        allow_answer_extraction=False,
        notes="Extract only physics questions from these pages.",
    ),
    Chunk(
        chunk_id="flp_04_tail",
        file_name="nust_eng_flp_04.pdf",
        printed_title="NET-I ENGINEERING FULL LENGTH PAPER-4",
        section_label="Chemistry + English + Intelligence",
        question_range="141-200",
        page_range="12-18",
        allow_answer_extraction=False,
        notes="This chunk may contain Chemistry, English, and Intelligence in sequence. Interleaved answers may appear after English.",
    ),
    Chunk(
        chunk_id="flp_05_math",
        file_name="nust_eng_flp_05.pdf",
        printed_title="NET-I ENGINEERING FULL LENGTH PAPER-4",
        section_label="Mathematics",
        question_range="1-80",
        page_range="1-5",
        allow_answer_extraction=False,
        notes="Extract only mathematics questions from these pages.",
    ),
    Chunk(
        chunk_id="flp_05_physics",
        file_name="nust_eng_flp_05.pdf",
        printed_title="NET-I ENGINEERING FULL LENGTH PAPER-4",
        section_label="Physics",
        question_range="81-140",
        page_range="6-10",
        allow_answer_extraction=False,
        notes="Extract only physics questions from these pages.",
    ),
    Chunk(
        chunk_id="flp_05_tail",
        file_name="nust_eng_flp_05.pdf",
        printed_title="NET-I ENGINEERING FULL LENGTH PAPER-4",
        section_label="Chemistry + English + Intelligence",
        question_range="141-200",
        page_range="11-14",
        allow_answer_extraction=False,
        notes="This chunk may contain Chemistry, English, and Intelligence in sequence.",
    ),
    Chunk(
        chunk_id="flp_01_full",
        file_name="nust_eng_flp_01.pdf",
        printed_title="MATHEMATICS NUST FULL LENGTH PAPER-2",
        section_label="Full visible file",
        question_range="1-80",
        page_range="1-8",
        allow_answer_extraction=False,
        notes="Single-call math-only partial extract.",
    ),
    Chunk(
        chunk_id="flp_02_part_a",
        file_name="nust_eng_flp_02.pdf",
        printed_title="UNKNOWN",
        section_label="Mathematics + Physics",
        question_range="1-140",
        page_range="1-10",
        allow_answer_extraction=False,
        notes="Two-call mode. Extract only questions 1-140 from this chunk.",
    ),
    Chunk(
        chunk_id="flp_02_part_b",
        file_name="nust_eng_flp_02.pdf",
        printed_title="UNKNOWN",
        section_label="Chemistry + English + Intelligence",
        question_range="141-200",
        page_range="10-15",
        allow_answer_extraction=False,
        notes="Two-call mode. Extract only questions 141-200 from this chunk.",
    ),
    Chunk(
        chunk_id="flp_03_part_a",
        file_name="nust_eng_flp_03.pdf",
        printed_title="NUST ENGINEERING FULL LENGTH PAPER-3",
        section_label="Mathematics + Physics",
        question_range="1-140",
        page_range="1-8",
        allow_answer_extraction=False,
        notes="Two-call mode. Extract only questions 1-140 from this chunk.",
    ),
    Chunk(
        chunk_id="flp_03_part_b",
        file_name="nust_eng_flp_03.pdf",
        printed_title="NUST ENGINEERING FULL LENGTH PAPER-3",
        section_label="Chemistry + English + Intelligence",
        question_range="141-210",
        page_range="8-13",
        allow_answer_extraction=False,
        notes="Two-call mode. Extract only questions 141-210 from this chunk.",
    ),
    Chunk(
        chunk_id="flp_04_part_a",
        file_name="nust_eng_flp_04.pdf",
        printed_title="NET-I ENGINEERING FULL LENGTH PAPER-4",
        section_label="Mathematics + Physics",
        question_range="1-140",
        page_range="1-11",
        allow_answer_extraction=False,
        notes="Two-call mode. Extract only questions 1-140 from this chunk.",
    ),
    Chunk(
        chunk_id="flp_04_math_retry",
        file_name="nust_eng_flp_04.pdf",
        printed_title="NET-I ENGINEERING FULL LENGTH PAPER-4",
        section_label="Mathematics",
        question_range="1-80",
        page_range="1-6",
        allow_answer_extraction=False,
        notes="Retry split for the failed large part_a chunk. Extract only mathematics questions from these pages.",
    ),
    Chunk(
        chunk_id="flp_04_physics_retry",
        file_name="nust_eng_flp_04.pdf",
        printed_title="NET-I ENGINEERING FULL LENGTH PAPER-4",
        section_label="Physics",
        question_range="81-140",
        page_range="7-11",
        allow_answer_extraction=False,
        notes="Retry split for the failed large part_a chunk. Extract only physics questions from these pages.",
    ),
    Chunk(
        chunk_id="flp_04_part_b",
        file_name="nust_eng_flp_04.pdf",
        printed_title="NET-I ENGINEERING FULL LENGTH PAPER-4",
        section_label="Chemistry + English + Intelligence",
        question_range="141-200",
        page_range="11-18",
        allow_answer_extraction=False,
        notes="Two-call mode. Extract only questions 141-200 from this chunk.",
    ),
    Chunk(
        chunk_id="flp_05_part_a",
        file_name="nust_eng_flp_05.pdf",
        printed_title="NET-I ENGINEERING FULL LENGTH PAPER-4",
        section_label="Mathematics + Physics",
        question_range="1-140",
        page_range="1-10",
        allow_answer_extraction=False,
        notes="Two-call mode. Extract only questions 1-140 from this chunk.",
    ),
    Chunk(
        chunk_id="flp_05_part_b",
        file_name="nust_eng_flp_05.pdf",
        printed_title="NET-I ENGINEERING FULL LENGTH PAPER-4",
        section_label="Chemistry + English + Intelligence",
        question_range="141-200",
        page_range="10-14",
        allow_answer_extraction=False,
        notes="Two-call mode. Extract only questions 141-200 from this chunk.",
    ),
    Chunk(
        chunk_id="flp_06_part_a",
        file_name="nust_eng_flp_06.pdf",
        printed_title="NUST ENGINEERING FULL LENGTH PAPER-5",
        section_label="Visible Mathematics + Physics",
        question_range="27-140",
        page_range="1-11",
        allow_answer_extraction=False,
        notes="Two-call mode for incomplete scan. Extract only visible questions 27-140 from this chunk.",
    ),
    Chunk(
        chunk_id="flp_06_part_b",
        file_name="nust_eng_flp_06.pdf",
        printed_title="NUST ENGINEERING FULL LENGTH PAPER-5",
        section_label="Chemistry + English + Intelligence",
        question_range="141-200",
        page_range="11-18",
        allow_answer_extraction=False,
        notes="Two-call mode. Extract only questions 141-200 from this chunk.",
    ),
]


def get_api_keys() -> list[str]:
    if os.environ.get("GEMINI_API_KEYS"):
        try:
            keys = json.loads(os.environ["GEMINI_API_KEYS"])
        except json.JSONDecodeError as exc:
            raise SystemExit(f"GEMINI_API_KEYS must be valid JSON array: {exc}") from exc
        if not isinstance(keys, list) or not keys:
            raise SystemExit("GEMINI_API_KEYS must be a non-empty JSON array")
        return [str(k).strip() for k in keys if str(k).strip()]

    if os.environ.get("GEMINI_API_KEY"):
        return [os.environ["GEMINI_API_KEY"].strip()]

    raise SystemExit("Set GEMINI_API_KEY or GEMINI_API_KEYS before running this script.")


def build_prompt(chunk: Chunk) -> str:
    return PROMPT_TEMPLATE.format(
        file_name=chunk.file_name,
        printed_title=chunk.printed_title,
        section_label=chunk.section_label,
        question_range=chunk.question_range,
        page_range=chunk.page_range,
        notes=chunk.notes,
    )


def split_pdf_for_chunk(chunk: Chunk, split_dir: Path) -> Path:
    ensure_dir(split_dir)
    split_path = split_dir / f"{chunk.chunk_id}.pdf"
    if split_path.exists():
        return split_path

    cmd = [
        "qpdf",
        "--empty",
        "--pages",
        str(chunk.pdf_path),
        chunk.page_range,
        "--",
        str(split_path),
    ]
    subprocess.run(cmd, check=True, capture_output=True, text=True)
    return split_path


def gemini_request(model: str, key: str, prompt: str, pdf_bytes: bytes, timeout: int) -> dict[str, Any]:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}"
    payload = {
        "contents": [
            {
                "parts": [
                    {"text": prompt},
                    {
                        "inline_data": {
                            "mime_type": "application/pdf",
                            "data": base64.b64encode(pdf_bytes).decode("ascii"),
                        }
                    },
                ]
            }
        ],
        "generationConfig": {
            "temperature": 0.1,
            "topP": 0.95,
            "responseMimeType": "text/plain",
        },
    }

    body = json.dumps(payload).encode("utf-8")
    request = urllib.request.Request(
        url,
        data=body,
        headers={"Content-Type": "application/json"},
        method="POST",
    )

    with urllib.request.urlopen(request, timeout=timeout) as response:
        data = response.read()
    return json.loads(data.decode("utf-8"))


def call_with_key_rotation(model: str, keys: list[str], prompt: str, pdf_bytes: bytes, timeout: int) -> tuple[dict[str, Any], int]:
    last_error: Exception | None = None
    for idx, key in enumerate(keys):
        try:
            return gemini_request(model, key, prompt, pdf_bytes, timeout), idx
        except urllib.error.HTTPError as exc:
            last_error = exc
            if exc.code not in (429, 500, 502, 503, 504):
                try:
                    details = exc.read().decode("utf-8", errors="ignore")
                except Exception:
                    details = str(exc)
                raise RuntimeError(f"Gemini request failed with HTTP {exc.code}: {details}") from exc
            continue
        except Exception as exc:
            last_error = exc
            continue
    raise RuntimeError(f"All API keys failed for model {model}: {last_error}")


def extract_text_from_response(data: dict[str, Any]) -> str:
    parts: list[str] = []
    for candidate in data.get("candidates", []):
        content = candidate.get("content", {})
        for part in content.get("parts", []):
            text = part.get("text")
            if text:
                parts.append(text)
    return "\n".join(parts).strip()


def normalize_answer_fields(text: str, allow_answer_extraction: bool) -> str:
    if allow_answer_extraction:
        return text

    lines = text.splitlines()
    normalized: list[str] = []
    for line in lines:
        if line.startswith("correct_option:"):
            normalized.append("correct_option: UNKNOWN")
        elif line.startswith("answer_source:"):
            normalized.append("answer_source: unknown")
        else:
            normalized.append(line)
    return "\n".join(normalized).strip()


def ensure_dir(path: Path) -> None:
    path.mkdir(parents=True, exist_ok=True)


def load_request_log(path: Path) -> dict[str, Any]:
    if not path.exists():
        return {"total_requests": 0, "total_success": 0, "runs": []}
    return json.loads(path.read_text(encoding="utf-8"))


def save_request_log(path: Path, log: dict[str, Any]) -> None:
    path.write_text(json.dumps(log, indent=2), encoding="utf-8")


def append_request_log(path: Path, entry: dict[str, Any]) -> None:
    log = load_request_log(path)
    log["total_requests"] = int(log.get("total_requests", 0)) + 1
    if entry.get("success"):
        log["total_success"] = int(log.get("total_success", 0)) + 1
    log.setdefault("runs", []).append(entry)
    save_request_log(path, log)


def usage_counts(data: dict[str, Any]) -> dict[str, int]:
    usage = data.get("usageMetadata", {}) or {}
    return {
        "prompt_tokens": int(usage.get("promptTokenCount", 0) or 0),
        "candidates_tokens": int(usage.get("candidatesTokenCount", 0) or 0),
        "total_tokens": int(usage.get("totalTokenCount", 0) or 0),
    }


def save_outputs(output_dir: Path, chunk: Chunk, response: dict[str, Any], text_output: str) -> tuple[Path, Path, Path]:
    chunk_dir = output_dir / chunk.chunk_id
    ensure_dir(chunk_dir)
    raw_path = chunk_dir / "response.json"
    text_path = chunk_dir / "output.md"
    meta_path = chunk_dir / "chunk.json"
    raw_path.write_text(json.dumps(response, indent=2), encoding="utf-8")
    text_path.write_text(text_output, encoding="utf-8")
    meta_path.write_text(json.dumps(asdict(chunk), indent=2), encoding="utf-8")
    return raw_path, text_path, meta_path


def process_chunk(
    chunk: Chunk,
    model: str,
    keys: list[str],
    output_dir: Path,
    split_dir: Path,
    timeout: int,
    dry_run: bool = False,
) -> dict[str, Any]:
    if not chunk.pdf_path.exists():
        raise FileNotFoundError(f"Missing FLP PDF: {chunk.pdf_path}")

    prompt = build_prompt(chunk)

    if dry_run:
        return {
            "chunk_id": chunk.chunk_id,
            "success": True,
            "dry_run": True,
            "pdf_path": str(chunk.pdf_path),
            "prompt_preview": prompt[:1800],
        }

    split_pdf_path = split_pdf_for_chunk(chunk, split_dir)
    pdf_bytes = split_pdf_path.read_bytes()
    started_at = time.time()
    response, key_index = call_with_key_rotation(model, keys, prompt, pdf_bytes, timeout)
    elapsed = round(time.time() - started_at, 2)
    text_output = extract_text_from_response(response)
    text_output = normalize_answer_fields(text_output, chunk.allow_answer_extraction)
    raw_path, text_path, meta_path = save_outputs(output_dir, chunk, response, text_output)
    counts = usage_counts(response)

    return {
        "chunk_id": chunk.chunk_id,
        "file_name": chunk.file_name,
        "success": True,
        "model": model,
        "key_index": key_index,
        "pdf_path": str(chunk.pdf_path),
        "split_pdf_path": str(split_pdf_path),
        "raw_response_path": str(raw_path),
        "output_markdown_path": str(text_path),
        "chunk_metadata_path": str(meta_path),
        "elapsed_seconds": elapsed,
        **counts,
    }


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Run Gemini extraction on FLP PDFs using the dedicated FLP prompt.")
    parser.add_argument("--model", default=DEFAULT_MODEL)
    parser.add_argument("--output-dir", default=str(DEFAULT_OUTPUT_DIR))
    parser.add_argument("--timeout", type=int, default=300)
    parser.add_argument("--chunk-id")
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--print-plan", action="store_true")
    return parser.parse_args()


def pick_chunks(args: argparse.Namespace) -> list[Chunk]:
    if args.chunk_id:
        selected = [chunk for chunk in CHUNKS if chunk.chunk_id == args.chunk_id]
        if not selected:
            raise SystemExit(f"Unknown chunk id: {args.chunk_id}")
        return selected
    return CHUNKS


def print_plan(chunks: list[Chunk], model: str) -> None:
    print(f"Model: {model}")
    print(f"Planned requests: {len(chunks)}")
    for chunk in chunks:
        print(
            f"- {chunk.chunk_id}: {chunk.file_name} | "
            f"{chunk.section_label} | q {chunk.question_range} | pages {chunk.page_range}"
        )


def main() -> int:
    args = parse_args()
    chunks = pick_chunks(args)
    output_dir = Path(args.output_dir)
    ensure_dir(output_dir)
    split_dir = output_dir / "_split_pdfs"
    ensure_dir(split_dir)
    request_log_path = output_dir / REQUEST_LOG_NAME

    if args.print_plan or args.dry_run:
        print_plan(chunks, args.model)
        if args.print_plan and not args.dry_run:
            return 0
        if args.dry_run:
            for chunk in chunks:
                preview = process_chunk(
                    chunk=chunk,
                    model=args.model,
                    keys=["DRY_RUN"],
                    output_dir=output_dir,
                    split_dir=split_dir,
                    timeout=args.timeout,
                    dry_run=True,
                )
                print(f"\n--- {chunk.chunk_id} prompt preview ---\n")
                print(preview["prompt_preview"])
            return 0

    keys = get_api_keys()

    for chunk in chunks:
        try:
            result = process_chunk(
                chunk=chunk,
                model=args.model,
                keys=keys,
                output_dir=output_dir,
                split_dir=split_dir,
                timeout=args.timeout,
            )
            append_request_log(request_log_path, result)
            print(
                f"[OK] {chunk.chunk_id} -> {result['output_markdown_path']} "
                f"(tokens={result['total_tokens']}, elapsed={result['elapsed_seconds']}s)"
            )
        except Exception as exc:
            failure = {
                "chunk_id": chunk.chunk_id,
                "file_name": chunk.file_name,
                "success": False,
                "error": str(exc),
                "model": args.model,
            }
            append_request_log(request_log_path, failure)
            print(f"[FAIL] {chunk.chunk_id}: {exc}", file=sys.stderr)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
