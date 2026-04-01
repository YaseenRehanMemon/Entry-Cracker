#!/usr/bin/env python3
from __future__ import annotations

import argparse
import json
import shutil
from pathlib import Path


DEFAULT_BOOK = Path("/home/yaseen/projects/datacollector/flps_generator/exports/net-engineering-flp-1/book.json")
DEFAULT_OUT_DIR = Path("/tmp/flp_review_packages")
DEFAULT_PART_SIZE = 100


PROMPT_TEMPLATE = """You are reviewing a final FLP (full-length paper) that will be used in a web exam-prep app.

Important context:
- This is an FLP for NET Engineering.
- Students will attempt these MCQs on the web.
- Mathematical expressions must use KaTeX-compatible LaTeX where needed.
- Keep existing question intent unless it is clearly broken.

You will receive a JSON array of MCQs from one FLP part.
Each MCQ should be checked carefully for:
- valid `questionText`
- complete options text
- exactly one actually-correct option
- `explanation1` present and correct
- overall internal consistency
- LaTeX safety/clarity where needed for web rendering

Your job:
1. Review every MCQ in the input.
2. Identify only the MCQs that have issues.
3. For each problematic MCQ, return a fully fixed version of that question.
4. If a question is already healthy, do not include it in the output.

Issue types to detect include:
- missing or weak question text
- missing options
- duplicate options
- malformed options
- no correct option marked
- multiple correct options marked when only one should be correct
- marked correct option is factually wrong
- explanation missing
- explanation factually wrong
- explanation not aligned with the marked correct option
- LaTeX that should be cleaned for web use
- grammar issues severe enough to confuse students

Strict rules:
- Do not remove `sourceId`.
- Keep the same option keys: `A`, `B`, `C`, `D`.
- Preserve the original structure unless a repair is necessary.
- Use KaTeX-compatible LaTeX only where needed.
- Do not use markdown fences.
- Do not return commentary outside JSON.
- Return only questions that need fixing.
- If no issues are found, return an empty JSON array: []

Return format:
Return ONLY a valid JSON array.
Each item must follow exactly this schema:

[
  {{
    "sourceId": "same as input",
    "issues": [
      "short issue description"
    ],
    "fixedQuestion": {{
      "sourceId": "same as input",
      "questionText": "string",
      "explanation1": "string",
      "explanation2": null,
      "difficulty": "EASY | MEDIUM | HARD",
      "options": [
        {{
          "key": "A",
          "text": "string",
          "isCorrect": false
        }},
        {{
          "key": "B",
          "text": "string",
          "isCorrect": true
        }},
        {{
          "key": "C",
          "text": "string",
          "isCorrect": false
        }},
        {{
          "key": "D",
          "text": "string",
          "isCorrect": false
        }}
      ],
      "tags": ["preserve", "existing", "tags"],
      "examHistory": []
    }}
  }}
]

Validation rules for your response:
- `fixedQuestion.sourceId` must exactly match `sourceId`
- every returned `fixedQuestion` must have 4 options
- exactly one option must have `isCorrect=true`
- explanations must support the correct option
- preserve existing tags unless clearly invalid

FLP metadata:
- FLP name: {book_name}
- FLP slug: {book_slug}
- Part label: {part_label}
- MCQ count in this part: {part_count}

Input MCQs JSON:
Use the contents of `input.json`.
"""


def load_book(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def flatten_questions(book: dict) -> list[dict]:
    items: list[dict] = []
    for chapter in book.get("chapters", []):
        chapter_name = chapter.get("name", "")
        for idx, question in enumerate(chapter.get("questions", []), start=1):
            item = {
                "chapterName": chapter_name,
                "chapterQuestionNo": idx,
                **question,
            }
            items.append(item)
    return items


def build_parts(questions: list[dict], part_size: int) -> list[list[dict]]:
    return [questions[i : i + part_size] for i in range(0, len(questions), part_size)]


def main() -> None:
    parser = argparse.ArgumentParser(description="Build Gemini review/fix prompt packages for a final FLP book JSON.")
    parser.add_argument("--book", type=Path, default=DEFAULT_BOOK, help="Path to final FLP book.json")
    parser.add_argument("--out-dir", type=Path, default=DEFAULT_OUT_DIR, help="Output directory for prompt packages")
    parser.add_argument("--part-size", type=int, default=DEFAULT_PART_SIZE, help="Questions per part")
    args = parser.parse_args()

    book = load_book(args.book)
    questions = flatten_questions(book)
    parts = build_parts(questions, args.part_size)

    if args.out_dir.exists():
        shutil.rmtree(args.out_dir)
    args.out_dir.mkdir(parents=True, exist_ok=True)

    manifest: list[dict] = []

    for idx, part in enumerate(parts, start=1):
        part_start = (idx - 1) * args.part_size + 1
        part_end = part_start + len(part) - 1
        part_label = f"Part {idx} ({part_start}-{part_end})"
        folder = args.out_dir / f"part_{idx:02d}"
        folder.mkdir(parents=True, exist_ok=True)

        prompt = PROMPT_TEMPLATE.format(
            book_name=book.get("name", ""),
            book_slug=book.get("slug", ""),
            part_label=part_label,
            part_count=len(part),
        )
        metadata = {
            "book_name": book.get("name", ""),
            "book_slug": book.get("slug", ""),
            "book_path": str(args.book),
            "part_no": idx,
            "part_label": part_label,
            "part_start": part_start,
            "part_end": part_end,
            "question_count": len(part),
            "model": "gemini-3-flash-preview",
        }

        readme = f"""FLP Review Package

Model:
- gemini-3-flash-preview

Goal:
- Review {book.get("name", "")} {part_label}
- Return ONLY problematic MCQs with fixed JSON

Files:
- PROMPT.md: instructions for Gemini
- input.json: the MCQs for this FLP part
- metadata.json: package metadata
"""

        (folder / "PROMPT.md").write_text(prompt, encoding="utf-8")
        (folder / "input.json").write_text(json.dumps(part, ensure_ascii=False, indent=2), encoding="utf-8")
        (folder / "metadata.json").write_text(json.dumps(metadata, ensure_ascii=True, indent=2), encoding="utf-8")
        (folder / "README.md").write_text(readme, encoding="utf-8")

        manifest.append(metadata)

    (args.out_dir / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=True, indent=2), encoding="utf-8")
    print(json.dumps({"output_dir": str(args.out_dir), "parts": len(parts), "question_count": len(questions)}, indent=2))


if __name__ == "__main__":
    main()
