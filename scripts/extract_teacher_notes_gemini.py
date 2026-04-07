#!/usr/bin/env python3
from __future__ import annotations

import argparse
import base64
import json
import os
import re
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_MODEL = os.environ.get("GEMINI_MODEL", "gemini-3-flash")
DEFAULT_OUTPUT_DIR = ROOT / "Books" / "notes-json"
REQUEST_LOG_NAME = "request-log.json"


PROMPT_TEMPLATE = """
You are extracting educational physics notes from a teacher PDF for MCQ360, an entry-test preparation platform.

Goal:
Convert the provided chapter notes into clean, structured, app-ready JSON for a digital notes renderer.

Important product rule:
- We are NOT extracting figures, diagrams, graphs, tables-as-images, or decorative visuals.
- We are only digitalizing the text-based educational content.
- If a concept depends on a missing figure/diagram/table, mention that clearly in `sourceIssues`, but do not try to recreate or hallucinate the figure.

Quality bar:
- Preserve the real educational content faithfully.
- Fix obvious OCR mistakes carefully.
- Normalize mathematical and scientific notation into proper LaTeX.
- Structure the notes into clear content blocks.
- Do not write casually or summarize loosely.
- Do not invent missing content.

Return ONLY valid JSON.

Output schema:
{{
  "title": "string",
  "subject": "string",
  "exam": "string",
  "chapter": "string",
  "chapterSlug": "string",
  "teacherName": "string",
  "sourceType": "teacher_pdf_notes",
  "blocks": [
    {{
      "type": "heading",
      "text": "string"
    }},
    {{
      "type": "paragraph",
      "text": "string"
    }},
    {{
      "type": "bullet_list",
      "title": "string or null",
      "items": ["string", "string"]
    }},
    {{
      "type": "definition",
      "title": "string",
      "text": "string"
    }},
    {{
      "type": "formula",
      "title": "string or null",
      "latex": "string",
      "explanation": "string or null"
    }},
    {{
      "type": "example",
      "title": "string or null",
      "problem": "string",
      "solution": "string"
    }},
    {{
      "type": "tip",
      "text": "string"
    }},
    {{
      "type": "warning",
      "text": "string"
    }},
    {{
      "type": "summary",
      "text": "string"
    }}
  ],
  "sourceIssues": [
    "string"
  ]
}}

Strict extraction rules:
1. Keep the original topic order from the source.
2. Split content into logical blocks. Do not dump large text blobs.
3. Every equation, dimensional expression, symbolic relation, vector notation, fraction, exponent, square root, Greek letter, scientific notation, or unit expression should be normalized into proper LaTeX.
4. Use normal prose in plain text, and keep only the mathematical/scientific notation in LaTeX.
5. If a formula appears inside a paragraph or bullet item, embed it using inline math with `$...$`.
6. For `formula` blocks, place the main equation only in the `latex` field.
7. Extract all useful text-based tables as bullet points if they are readable.
8. If a table is unreadable or image-based, mention that in `sourceIssues` and skip it.
9. If a figure/diagram/graph is referenced, do not recreate it. Mention the dependency in `sourceIssues` if it affects understanding.
10. If content is partially unreadable, preserve only what is reliable and mention the uncertainty in `sourceIssues`.
11. If repeated points appear due to OCR duplication, remove duplicates.
12. Do not include markdown, code fences, commentary, or explanation outside the JSON.

LaTeX rules:
- Use `$...$` for inline math in text fields.
- Use pure LaTeX expressions in the `formula.latex` field.
- Normalize examples like:
  - `m/s^2` -> `$\\\\text{{m/s}}^2$`
  - `n1u1 = n2u2` -> `$n_1u_1 = n_2u_2$`
  - vector A -> `$\\\\vec{{A}}$`
  - unit vectors -> `$\\\\hat{{i}}, \\\\hat{{j}}, \\\\hat{{k}}$`
  - fraction -> `$\\\\frac{{a}}{{b}}$`
  - square root -> `$\\\\sqrt{{x}}$`
  - angle theta -> `$\\\\theta$`
  - dimensions -> `$[MLT^{{-2}}]$`
- Do not leave mixed raw notation like `\\\\(...\\\\)` or plain-text `theta_1`.
- Convert malformed notation into consistent LaTeX.

Block guidance:
- `heading`: major section/subsection title
- `paragraph`: explanatory prose
- `bullet_list`: key points, lists, facts, properties
- `definition`: clearly defined term/concept
- `formula`: named formula or relation
- `example`: worked or partially worked example
- `tip`: high-yield shortcut or memory aid
- `warning`: common trap, confusion, or exception
- `summary`: end-of-chapter recap only if the source actually provides one

Important omissions policy:
- Do not create fake examples.
- Do not create fake summaries if the source has none.
- Do not invent missing values from unclear images.
- Do not include figure placeholders as blocks.
- Only mention missing visuals inside `sourceIssues`.

File metadata:
- file_name: {file_name}
- teacher_name: {teacher_name}
- subject_hint: {subject_hint}
- exam_hint: {exam_hint}

Now extract the notes from the provided PDF and return only the JSON object.
""".strip()


def load_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def save_json(path: Path, payload: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")


def save_text(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def slugify(value: str) -> str:
    value = value.lower().strip()
    value = re.sub(r"\.pdf$", "", value, flags=re.IGNORECASE)
    value = re.sub(r"[^a-z0-9]+", "-", value)
    return value.strip("-")


def natural_sort_key(path: Path) -> list[Any]:
    parts = re.split(r"(\d+)", path.name.lower())
    key: list[Any] = []
    for part in parts:
        if part.isdigit():
            key.append(int(part))
        else:
            key.append(part)
    return key


def get_api_keys() -> list[str]:
    if os.environ.get("GEMINI_API_KEYS"):
        keys = json.loads(os.environ["GEMINI_API_KEYS"])
        if isinstance(keys, list) and keys:
            return keys
    if os.environ.get("GEMINI_API_KEY"):
        return [os.environ["GEMINI_API_KEY"]]
    raise SystemExit("Set GEMINI_API_KEY or GEMINI_API_KEYS before running.")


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

    request = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )

    with urllib.request.urlopen(request, timeout=timeout) as response:
        return json.loads(response.read().decode("utf-8"))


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
        except Exception as exc:  # noqa: BLE001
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


def response_finish_reason(response_json: dict[str, Any]) -> str:
    candidates = response_json.get("candidates") or []
    if not candidates:
        return "UNKNOWN"
    return str(candidates[0].get("finishReason") or "UNKNOWN")


def coerce_json_text(raw_text: str) -> str:
    text = raw_text.strip()
    text = re.sub(r"^```(?:json)?\s*", "", text)
    text = re.sub(r"\s*```$", "", text)
    start = text.find("{")
    end = text.rfind("}")
    if start != -1 and end != -1 and end > start:
        text = text[start:end + 1]
    return text.strip()


def parse_json_lenient(raw_text: str) -> Any:
    normalized = coerce_json_text(raw_text)
    try:
        return json.loads(normalized)
    except json.JSONDecodeError:
        repaired = re.sub(r"(?<!\\)\\(?![\\\"/bfnrtu])", r"\\\\", normalized)
        return json.loads(repaired)


def append_log(log_path: Path, entry: dict[str, Any]) -> None:
    if log_path.exists():
        data = load_json(log_path)
    else:
        data = {"total_requests": 0, "total_success": 0, "total_failed": 0, "runs": []}

    data["total_requests"] += 1
    if entry.get("success"):
        data["total_success"] += 1
    else:
        data["total_failed"] += 1
    data["runs"].append(entry)
    save_json(log_path, data)


def find_pdfs(input_path: Path, pattern: str) -> list[Path]:
    if input_path.is_file():
        return [input_path]
    return sorted((p for p in input_path.glob(pattern) if p.is_file()), key=natural_sort_key)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Extract teacher notes from PDFs via Gemini into structured JSON.")
    parser.add_argument("--input", required=True, help="PDF file or directory containing note PDFs")
    parser.add_argument("--pattern", default="unit*.pdf", help="Glob pattern when --input is a directory")
    parser.add_argument("--output-dir", default=str(DEFAULT_OUTPUT_DIR))
    parser.add_argument("--model", default=DEFAULT_MODEL)
    parser.add_argument("--teacher-name", default="Engr. Zuhaib Ahmed Bhatti")
    parser.add_argument("--subject", default="Physics")
    parser.add_argument("--exam", default="MDCAT & ECAT")
    parser.add_argument("--timeout", type=int, default=180)
    parser.add_argument("--limit", type=int, default=0, help="Process only the first N PDFs")
    parser.add_argument("--overwrite", action="store_true")
    parser.add_argument("--dry-run", action="store_true")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    input_path = Path(args.input).expanduser().resolve()
    output_dir = Path(args.output_dir)
    log_path = output_dir / REQUEST_LOG_NAME
    output_dir.mkdir(parents=True, exist_ok=True)

    pdfs = find_pdfs(input_path, args.pattern)
    if args.limit > 0:
        pdfs = pdfs[:args.limit]

    if not pdfs:
      raise SystemExit(f"No PDFs found from {input_path} with pattern {args.pattern}")

    keys = get_api_keys() if not args.dry_run else []

    processed = 0
    for pdf_path in pdfs:
        slug = slugify(pdf_path.stem)
        item_dir = output_dir / slug
        parsed_json_path = item_dir / "output.json"

        if parsed_json_path.exists() and not args.overwrite:
            print(f"[SKIP] {pdf_path.name} -> {parsed_json_path}")
            continue

        prompt = PROMPT_TEMPLATE.format(
            file_name=pdf_path.name,
            teacher_name=args.teacher_name,
            subject_hint=args.subject,
            exam_hint=args.exam,
        )

        save_text(item_dir / "prompt.txt", prompt)
        save_json(
            item_dir / "meta.json",
            {
                "file_name": pdf_path.name,
                "source_pdf": str(pdf_path),
                "teacher_name": args.teacher_name,
                "subject": args.subject,
                "exam": args.exam,
                "model": args.model,
            },
        )

        if args.dry_run:
            print(f"[DRY RUN] {pdf_path.name} -> {item_dir}")
            processed += 1
            continue

        pdf_bytes = pdf_path.read_bytes()
        started = time.time()
        try:
            response_json, key_index = call_with_key_rotation(args.model, keys, prompt, pdf_bytes, args.timeout)
            raw_text = extract_text_from_response(response_json)
            normalized_text = coerce_json_text(raw_text)
            parsed = parse_json_lenient(raw_text)

            save_json(item_dir / "response.json", response_json)
            save_text(item_dir / "output.raw.txt", raw_text)
            save_text(item_dir / "output.normalized.json.txt", normalized_text)
            save_json(parsed_json_path, parsed)

            append_log(
                log_path,
                {
                    "file_name": pdf_path.name,
                    "slug": slug,
                    "success": True,
                    "model": args.model,
                    "key_index": key_index,
                    "elapsed_seconds": round(time.time() - started, 2),
                    "finish_reason": response_finish_reason(response_json),
                    "output_json_path": str(parsed_json_path),
                },
            )
            print(f"[OK] {pdf_path.name} -> {parsed_json_path}")
            processed += 1
        except Exception as exc:  # noqa: BLE001
            save_text(item_dir / "error.txt", str(exc))
            append_log(
                log_path,
                {
                    "file_name": pdf_path.name,
                    "slug": slug,
                    "success": False,
                    "model": args.model,
                    "error": str(exc),
                },
            )
            print(f"[FAIL] {pdf_path.name}: {exc}")
            return 1

    print(f"[DONE] processed {processed} PDF(s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
