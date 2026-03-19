const fs = require('fs');
const path = require('path');
const katex = require('katex');

const root = process.cwd();
const exportDir = path.join(root, 'mcq_exports');

function listBookFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listBookFiles(p));
    else if (entry.isFile() && entry.name === 'book.json') out.push(p);
  }
  return out;
}

function extractMathTokens(text) {
  const re = /(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/g;
  const out = [];
  let m;
  while ((m = re.exec(text)) !== null) {
    const token = m[0];
    const displayMode = token.startsWith('$$');
    const expr = displayMode ? token.slice(2, -2).trim() : token.slice(1, -1).trim();
    out.push({ token, expr, displayMode, index: m.index });
  }
  return out;
}

function collectErrors(bookFile) {
  const raw = fs.readFileSync(bookFile, 'utf8');
  const book = JSON.parse(raw);
  const errors = [];

  const pushExprErrors = (text, ctx) => {
    if (typeof text !== 'string' || !text.includes('$')) return;
    const tokens = extractMathTokens(text);
    for (const t of tokens) {
      try {
        katex.renderToString(t.expr, { displayMode: t.displayMode, throwOnError: true });
      } catch (e) {
        errors.push({
          bookFile: path.relative(root, bookFile),
          bookName: book.name,
          chapter: ctx.chapter || null,
          sourceId: ctx.sourceId || null,
          field: ctx.field,
          token: t.token,
          expr: t.expr,
          error: e && e.message ? String(e.message) : String(e),
          fullText: text,
        });
      }
    }
  };

  for (const ch of book.chapters || []) {
    for (const q of ch.questions || []) {
      pushExprErrors(q.questionText, { chapter: ch.name, sourceId: q.sourceId, field: 'questionText' });
      pushExprErrors(q.explanation1, { chapter: ch.name, sourceId: q.sourceId, field: 'explanation1' });
      pushExprErrors(q.explanation2, { chapter: ch.name, sourceId: q.sourceId, field: 'explanation2' });
      for (const [i, opt] of (q.options || []).entries()) {
        pushExprErrors(opt.text, { chapter: ch.name, sourceId: q.sourceId, field: `options[${i}].text` });
      }
    }
  }

  return errors;
}

const files = listBookFiles(exportDir);
const all = [];
for (const f of files) {
  try {
    all.push(...collectErrors(f));
  } catch (e) {
    all.push({
      bookFile: path.relative(root, f),
      field: '__book_parse__',
      error: String(e && e.message ? e.message : e),
      token: '',
      expr: '',
      fullText: '',
      bookName: null,
      chapter: null,
      sourceId: null,
    });
  }
}

const byFile = new Map();
for (const e of all) byFile.set(e.bookFile, (byFile.get(e.bookFile) || 0) + 1);

const reportDir = path.join(root, 'tmp_reports');
fs.mkdirSync(reportDir, { recursive: true });
const jsonPath = path.join(reportDir, 'math_katex_errors.json');
const tsvPath = path.join(reportDir, 'math_katex_errors.tsv');

fs.writeFileSync(jsonPath, JSON.stringify(all, null, 2));

const tsvHeader = ['bookFile', 'bookName', 'chapter', 'sourceId', 'field', 'expr', 'error'];
const tsvRows = [tsvHeader.join('\t')];
for (const e of all) {
  const row = [e.bookFile, e.bookName, e.chapter, e.sourceId, e.field, e.expr, e.error]
    .map((v) => String(v ?? '').replace(/\t/g, ' ').replace(/\n/g, ' '));
  tsvRows.push(row.join('\t'));
}
fs.writeFileSync(tsvPath, tsvRows.join('\n'));

console.log(`books_scanned=${files.length}`);
console.log(`errors=${all.length}`);
for (const [file, count] of [...byFile.entries()].sort((a, b) => b[1] - a[1]).slice(0, 20)) {
  console.log(`${count}\t${file}`);
}
console.log(`report_json=${path.relative(root, jsonPath)}`);
console.log(`report_tsv=${path.relative(root, tsvPath)}`);
