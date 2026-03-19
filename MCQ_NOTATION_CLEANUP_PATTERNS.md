# MCQ Notation Cleanup Patterns (`rg` + `perl`)

This file documents practical search/fix patterns used to normalize LaTeX-ish notation in `mcq_exports/**/book.json`.

## Scope

- Target files:
  - `mcq_exports/**/book.json`
- Common issues:
  - `\\` outside math delimiters
  - scientific notation like `7.31x10^-23`
  - unbraced exponents like `10^15`, `m^-1`
  - broken spacing like `\\times10^{23}`
  - chemistry text like `CH3COOH`, `H2SO4`, `e-`

## 1) Detect `\\` outside `$...$` (and ignore `\\n`, `\\u`)

```bash
rg -nP --glob 'mcq_exports/**/book.json' \
'^(?:[^$]*\$[^$]*\$)*[^$]*\K\\\\(?![nu])'
```

If you want to additionally exclude trivial `$$...$$` same-line segments:

```bash
rg -nP --glob 'mcq_exports/**/book.json' \
'^(?:[^$]*\$[^$]*\$)*[^$]*\K\\\\(?![nu])' \
| rg -v '\$\$[^$]*\\\\[^$]*\$\$'
```

Show full lines with highlight:

```bash
rg -nP --color=always --glob 'mcq_exports/**/book.json' \
'^(?:[^$]*\$[^$]*\$)*[^$]*\K\\\\(?![nu])' \
| rg --color=always -v '\$\$[^$]*\\\\[^$]*\$\$' \
| less -R
```

## 2) Scientific notation normalization

### Detect compact and spaced forms

```bash
rg -n --glob 'mcq_exports/**/book.json' '\b[0-9]+(?:\.[0-9]+)?x10\^-?[0-9]+\b'
rg -n --glob 'mcq_exports/**/book.json' '\b[0-9]+(?:\.[0-9]+)?\s*x\s*10\^-?[0-9]+\b'
```

### Bulk-fix to math form

Converts `a x 10^b` (or `ax10^b`) to `$a \\times 10^{b}$`:

```bash
rg --files mcq_exports -g '**/book.json' \
| xargs perl -pi -e 's{(?<!\$)(\d+(?:\.\d+)?)\s*x\s*10\^(-?\d+)}{\$$1 \\times 10^{$2}\$}g'
```

### Normalize missing space after `\times`

```bash
rg --files mcq_exports -g '**/book.json' \
| xargs perl -pi -e 's/\\times(?=10\^)/\\times /g'
```

## 3) Unbraced exponent scanning

Broad scan:

```bash
rg -soP '.\^[^\{]' mcq_exports/**/book.json | wc -l
```

Outside-math-only count:

```bash
rg --files mcq_exports -g '**/book.json' \
| xargs perl -ne '@p=split(/\$/, $_, -1); for($i=0;$i<=$#p;$i+=2){ while($p[$i]=~/.\^[^\{]/g){$c++} } END{print "$c\n";}'
```

## 4) Generic outside-math exponent bracing

Use cautiously (best after sampling first):

```bash
rg --files mcq_exports -g '**/book.json' \
| xargs perl -pi -e '@p=split(/\$/, $_, -1); for($i=0;$i<=$#p;$i+=2){$p[$i]=~s/\b(\d+(?:\.\d+)?)\^(-?\d+)\b/"\$$1^{".$2."}\$"/ge;} $_=join(chr(36), @p);'
```

## 5) Unit exponents outside math

Fixes `m^-1`, `cm^3`, `mol^-1`, etc.:

```bash
rg --files mcq_exports -g '**/book.json' \
| xargs perl -pi -e '@p=split(/\$/, $_, -1); for($i=0;$i<=$#p;$i+=2){ $p[$i]=~s/\b(kg|mol|ohm|cm|mm|km|ml|Hz|Pa|eV|m|s|g|K|N|J|W|V|L)\^(-?\d+)\b/"\$$1^{".$2."}\$"/ge; } $_=join(chr(36), @p);'
```

Validate remaining outside-math unit exponents:

```bash
rg --files mcq_exports -g '**/book.json' \
| xargs perl -ne '@p=split(/\$/, $_, -1); for($i=0;$i<=$#p;$i+=2){ if($p[$i]=~/\b(?:kg|mol|ohm|cm|mm|km|ml|Hz|Pa|eV|m|s|g|K|N|J|W|V|L)\^-?\d+\b/){ print "$ARGV:$.:$_"; last; } }'
```

## 6) Chemistry text patterns outside math

Examples targeted:

- `3d^3 4s^2`
- `CH3COOH`, `H2SO4`, `C6H12O6`
- `e-`

Typical strategy:

1. Split line by `$` and edit only even segments (outside math).
2. Apply conservative regex fixes.
3. Revalidate JSON + residual scans.

## 7) Physics formula normalization (`sqrt`, `/` to `\frac`)

### Detect likely plain-text formulas

```bash
rg -n --glob 'mcq_exports/**/book.json' \
'V = sqrt\(2gR_e\)|V = sqrt\(gR_e\)|V = sqrt\(2/g R_e\)|mV²/r|mV/r²|mV²/r²'
```

### Preferred normalized forms

- `V = sqrt(2gR_e)` -> `$V = \sqrt{2gR_e}$`
- `V = sqrt(gR_e)` -> `$V = \sqrt{gR_e}$`
- `V = sqrt(2/g R_e)` -> `$V = \sqrt{\frac{2}{gR_e}}$` (or `$V=\sqrt{2R_e/g}$` if intended)
- `mV²/r` -> `$\frac{mV^{2}}{r}$`
- `mV/r²` -> `$\frac{mV}{r^{2}}$`
- `mV²/r²` -> `$\frac{mV^{2}}{r^{2}}$`

### Why use `\frac`

- It removes ambiguity in precedence and grouping.
- It renders consistently across math engines.
- It avoids Unicode superscript mixing (`²`) with LaTeX.

## 8) Validation checklist (always run)

### JSON integrity

```bash
for f in mcq_exports/**/book.json; do jq empty "$f" >/dev/null 2>&1 || echo "BROKEN $f"; done
```

### Re-run key scans

```bash
rg -n --glob 'mcq_exports/**/book.json' '\b[0-9]+(?:\.[0-9]+)?\s*x\s*10\^-?[0-9]+\b'
rg -n --glob 'mcq_exports/**/book.json' '\\\\times10\^'
rg -soP '.\^[^\{]' mcq_exports/**/book.json | wc -l
```

## 9) Safety notes

- Do not run broad substitutions without:
  - sampling first (`head`, frequency tables),
  - restricting scope where possible,
  - validating JSON immediately after.
- If a file loses opening `{`, restore it and re-run `jq empty`.
- Prefer “outside-math-only” edits to avoid damaging already-correct LaTeX.
