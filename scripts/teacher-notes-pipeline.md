# Teacher Notes Gemini Pipeline

This pipeline extracts chapter notes from teacher PDFs into app-ready JSON.

Primary script:

- [extract_teacher_notes_gemini.py](/home/yaseen/projects/Entry-Cracker/scripts/extract_teacher_notes_gemini.py)

## Output

Default output directory:

- `Books/notes-json/`

For each PDF, the script writes:

- `prompt.txt`
- `meta.json`
- `response.json`
- `output.raw.txt`
- `output.json`
- `error.txt` on failure

Request log:

- `Books/notes-json/request-log.json`

## Model

Default model:

- `gemini-3-flash`

Override if needed:

```bash
GEMINI_MODEL=gemini-3-flash-preview
```

## Environment

One of these must exist:

- `GEMINI_API_KEY`
- `GEMINI_API_KEYS` as a JSON array

Examples:

```bash
export GEMINI_API_KEY="your-key"
```

or

```bash
export GEMINI_API_KEYS='["key1","key2","key3"]'
```

## Sir Zohaib Usage

Run against the notes directory:

```bash
cd /home/yaseen/projects/Entry-Cracker
python3 scripts/extract_teacher_notes_gemini.py \
  --input "/home/yaseen/projects/Sir Zohaib Materials" \
  --pattern "unit*.pdf" \
  --output-dir "Books/notes-json" \
  --teacher-name "Engr. Zuhaib Ahmed Bhatti" \
  --subject "Physics" \
  --exam "MDCAT & ECAT"
```

## First Validation Run

Run only the first unit:

```bash
cd /home/yaseen/projects/Entry-Cracker
python3 scripts/extract_teacher_notes_gemini.py \
  --input "/home/yaseen/projects/Sir Zohaib Materials" \
  --pattern "unit*.pdf" \
  --output-dir "Books/notes-json" \
  --teacher-name "Engr. Zuhaib Ahmed Bhatti" \
  --subject "Physics" \
  --exam "MDCAT & ECAT" \
  --limit 1
```

## Dry Run

```bash
cd /home/yaseen/projects/Entry-Cracker
python3 scripts/extract_teacher_notes_gemini.py \
  --input "/home/yaseen/projects/Sir Zohaib Materials" \
  --pattern "unit*.pdf" \
  --dry-run
```

## Overwrite Existing Outputs

```bash
cd /home/yaseen/projects/Entry-Cracker
python3 scripts/extract_teacher_notes_gemini.py \
  --input "/home/yaseen/projects/Sir Zohaib Materials" \
  --pattern "unit*.pdf" \
  --output-dir "Books/notes-json" \
  --overwrite
```
