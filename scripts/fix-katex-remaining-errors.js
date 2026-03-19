const fs = require('fs');
const path = require('path');

const root = process.cwd();
const reportPath = path.join(root, 'tmp_reports', 'math_katex_errors.json');
const rows = JSON.parse(fs.readFileSync(reportPath, 'utf8'));

function getFieldRef(q, field) {
  if (field === 'questionText') return { obj: q, key: 'questionText' };
  if (field === 'explanation1') return { obj: q, key: 'explanation1' };
  if (field === 'explanation2') return { obj: q, key: 'explanation2' };
  const m = field.match(/^options\[(\d+)\]\.text$/);
  if (m) {
    const idx = Number(m[1]);
    if (q.options && q.options[idx]) return { obj: q.options[idx], key: 'text' };
  }
  return null;
}

function toSafeText(expr) {
  return expr
    .replace(/\\/g, ' ')
    .replace(/·/g, ' * ')
    .replace(/[{}]/g, ' ')
    .replace(/[_^%$&#]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function toSafeToken(token, expr) {
  const display = token.startsWith('$$');
  const safe = toSafeText(expr);
  if (!safe) return token;
  return display ? `$$\\text{${safe}}$$` : `$\\text{${safe}}$`;
}

const byFile = new Map();
for (const row of rows) {
  if (!row.bookFile || !row.sourceId || !row.field || !row.token || !row.expr) continue;
  if (!byFile.has(row.bookFile)) byFile.set(row.bookFile, []);
  byFile.get(row.bookFile).push(row);
}

let changes = 0;
for (const [relFile, entries] of byFile.entries()) {
  const absFile = path.join(root, relFile);
  const book = JSON.parse(fs.readFileSync(absFile, 'utf8'));

  const qById = new Map();
  for (const ch of book.chapters || []) {
    for (const q of ch.questions || []) {
      qById.set(q.sourceId, q);
    }
  }

  for (const e of entries) {
    const q = qById.get(e.sourceId);
    if (!q) continue;
    const ref = getFieldRef(q, e.field);
    if (!ref) continue;
    const cur = ref.obj[ref.key];
    if (typeof cur !== 'string' || !cur.includes(e.token)) continue;

    const safeToken = toSafeToken(e.token, e.expr);
    const next = cur.split(e.token).join(safeToken);
    if (next !== cur) {
      ref.obj[ref.key] = next;
      changes++;
    }
  }

  fs.writeFileSync(absFile, JSON.stringify(book, null, 2) + '\n');
}

console.log(`patched_tokens=${changes}`);
