import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOC = path.join(ROOT, 'docs', 'CLASSIFICATION_RULES.md');

const ID = '[A-Z]-\\d+[a-z0-9-]*';
const ROW = new RegExp(`^\\| (${ID}) \\| (.*) \\| (\\d+(?:, ?\\d+)*) \\|$`);
const DEFINITION = new RegExp(`^(?:[-*] |\\d+\\. |> )?\\*\\*(${ID})(?: —|:\\*\\*| \\()`);
const DEFINITION_NESTED = new RegExp(`^\\s*(?:[-*] |\\d+\\. |> )?\\*\\*(${ID})(?: —|:\\*\\*| \\()`);
const inheritsFrom = id => (/^H-005[a-d]$/.test(id) ? 'H-005' : null);

function indexBounds(lines) {
  const start = lines.findIndex(l => l.includes('rule-index:start'));
  const end = lines.findIndex(l => l.includes('rule-index:end'));
  if (start < 0 || end < start) throw new Error('marcadores rule-index não encontrados');
  return { start, end };
}

function definitionLines(lines, end) {
  const byId = new Map();
  const add = (id, k) => { if (!byId.has(id)) byId.set(id, []); byId.get(id).push(k + 1); };
  lines.forEach((line, k) => {
    if (k <= end) return;
    for (const m of line.matchAll(new RegExp(`\\*\\*(${ID})(?: —|:\\*\\*| \\()`, 'g'))) add(m[1], k);
  });
  return byId;
}

function linesFor(id, byId) {
  return byId.get(id) || byId.get(inheritsFrom(id)) || [];
}

export function analyzeIndex(text) {
  const lines = text.split('\n');
  const { start, end } = indexBounds(lines);
  const byId = definitionLines(lines, end);
  const rows = new Map();
  const stale = [];
  const undefinedRows = [];
  for (let k = start; k < end; k++) {
    const m = ROW.exec(lines[k]);
    if (!m) continue;
    rows.set(m[1], k);
    const found = linesFor(m[1], byId);
    if (!found.length) { undefinedRows.push(m[1]); continue; }
    const wanted = found.join(', ');
    if (wanted !== m[3]) stale.push({ id: m[1], k, listed: m[3], wanted, head: m[2] });
  }
  const missingRows = [];
  lines.forEach((line, k) => {
    if (k <= end) return;
    const m = DEFINITION_NESTED.exec(line);
    if (m && !rows.has(m[1]) && !missingRows.includes(m[1])) missingRows.push(m[1]);
  });
  return { lines, rowCount: rows.size, rows, stale, undefinedRows, missingRows, end, byId };
}

const idKey = id => { const m = /^([A-Z])-(\d+)(.*)$/.exec(id); return [m[1], +m[2], m[3]]; };
const idBefore = (a, b) => { const x = idKey(a), y = idKey(b); return x[1] - y[1] || (x[2] < y[2] ? -1 : x[2] > y[2] ? 1 : 0); };
const slug = s => s.trim().toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s/g, '-');

function newRow(lines, id, defLine) {
  const line = lines[defLine - 1].replace(/\r$/, '');
  const after = line.slice(line.indexOf(`**${id}`) + id.length + 2);
  let head;
  if (after.startsWith(' —')) head = after.slice(2).split(/ \(|:\*\*|\*\*/)[0];
  else head = after.replace(/^:\*\*\s*|^ \([^)]*\)[^*]*\*\*\s*/, '').split(/\.(?: |$)/)[0];
  head = head.replace(/\*\*/g, '').replace(/\|/g, '\\|').trim();
  let k = defLine - 1;
  while (k >= 0 && !/^#{2,6} /.test(lines[k])) k--;
  const title = lines[k].replace(/^#+ /, '').replace(/\r$/, '');
  return `| ${id} | ${head} | [${title}](#${slug(title)}) | ${defLine} |`;
}

export function refreshIndex(text) {
  const { lines, stale, missingRows, rows, byId } = analyzeIndex(text);
  for (const s of stale) lines[s.k] = `| ${s.id} | ${s.head} | ${s.wanted} |`;
  const added = [];
  for (const id of missingRows) {
    const same = [...rows.entries()].filter(([r]) => r[0] === id[0]).sort((a, b) => a[1] - b[1]);
    if (!same.length) continue;
    const prev = same.filter(([r]) => idBefore(r, id) < 0).pop();
    const at = prev ? prev[1] + 1 : same[0][1];
    added.push({ id, at, row: newRow(lines, id, byId.get(id)[0]) });
  }
  added.sort((a, b) => b.at - a.at || idBefore(b.id, a.id));
  for (const a of added) lines.splice(a.at, 0, a.row);
  let next = lines.join('\n');
  if (added.length) next = refreshIndex(next).text;
  return { text: next, moved: stale.length, added: added.map(a => a.id) };
}

export function findRefs(text, id) {
  const { lines, end, byId } = analyzeIndex(text);
  const own = new Set(byId.get(id) || []);
  const esc = id.replace(/[-]/g, '\\-');
  const cite = new RegExp(`(?<![A-Za-z0-9-])${esc}(?![a-z0-9]|-[a-z0-9])`);
  const out = [];
  let owner = null;
  lines.forEach((raw, k) => {
    if (k <= end) return;
    const line = raw.replace(/\r$/, '');
    const d = DEFINITION_NESTED.exec(line);
    if (d) owner = d[1];
    else if (/^#{1,6} /.test(line)) owner = null;
    if (own.has(k + 1)) return;
    const m = cite.exec(line);
    if (!m) return;
    const from = Math.max(0, m.index - 120);
    const snip = (from ? '…' : '') + line.slice(from, m.index + id.length + 120) + (m.index + id.length + 120 < line.length ? '…' : '');
    out.push({ line: k + 1, owner, snip });
  });
  return out;
}

export function lookupRule(text, id) {
  const { lines, rows, byId } = analyzeIndex(text);
  const out = [];
  if (rows.has(id)) out.push(lines[rows.get(id)]);
  for (const line of byId.get(id) || []) {
    let k = line;
    while (k < lines.length && !/^#{1,6} /.test(lines[k]) && !DEFINITION.test(lines[k])) k++;
    out.push(`\n--- linha ${line}\n${lines.slice(line - 1, k).join('\n').trimEnd()}`);
  }
  return { text: out.join('\n'), known: out.length > 0 };
}

function main() {
  const args = process.argv.slice(2);
  if (!args.length) {
    console.error('Uso: node tools/rule-index.mjs --check | --write | --refs <ID>... | <ID> [<ID>...]');
    return 2;
  }
  const text = fs.readFileSync(DOC, 'utf8');
  if (args[0] === '--write') {
    const { text: next, moved, added } = refreshIndex(text);
    if (moved || added.length) fs.writeFileSync(DOC, next);
    console.log(`índice de regras: ${moved} linhas atualizadas, ${added.length} criadas${added.length ? ': ' + added.join(' ') : ''}`);
    const after = analyzeIndex(next);
    if (after.undefinedRows.length) console.log(`no índice, sem definição: ${after.undefinedRows.join(' ')}`);
    if (after.missingRows.length) console.log(`definidas, fora do índice: ${after.missingRows.join(' ')}`);
    return 0;
  }
  if (args[0] === '--check') {
    const { rowCount, stale, undefinedRows, missingRows } = analyzeIndex(text);
    for (const s of stale) console.log(`FAIL índice de regras: ${s.id} aponta para ${s.listed}, definição em ${s.wanted}`);
    for (const id of undefinedRows) console.log(`FAIL índice de regras: ${id} sem definição`);
    for (const id of missingRows) console.log(`FAIL índice de regras: ${id} definida e fora do índice`);
    if (stale.length || undefinedRows.length || missingRows.length) {
      console.log(`índice de regras: ${stale.length} linhas velhas, ${undefinedRows.length} sem definição, ${missingRows.length} fora do índice. Linha velha: node tools/rule-index.mjs --write`);
      return 1;
    }
    console.log(`indice de regras em dia (${rowCount} regras)`);
    return 0;
  }
  if (args[0] === '--refs') {
    let code = 0;
    for (const id of args.slice(1)) {
      const refs = findRefs(text, id);
      const owners = [...new Set(refs.map(r => r.owner).filter(o => o && o !== id))];
      console.log(`${id}: ${refs.length} citações${owners.length ? `; regras que citam: ${owners.join(' ')}` : ''}`);
      for (const r of refs) console.log(`  linha ${r.line}${r.owner ? ` [${r.owner}]` : ''}: ${r.snip}`);
      if (!lookupRule(text, id).known) { console.log(`${id}: não encontrada`); code = 1; }
    }
    return code;
  }
  let code = 0;
  for (const id of args) {
    const { known, text: shown } = lookupRule(text, id);
    if (!known) { console.log(`${id}: não encontrada`); code = 1; continue; }
    console.log(shown);
  }
  return code;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(main());
}
