import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const BASELINE_FILE = 'tools/no-comments-baseline.json';

const EXPRESSION_KEYWORDS = new Set(['return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'throw', 'case', 'do', 'else', 'yield', 'await', 'extends']);
const ID_START = /[\p{ID_Start}$_]/u;
const ID_PART = /[\p{ID_Continue}$‌‍]/u;
const SPACE = /\s/;

function skipLine(src, i, end) {
  while (i < end && src[i] !== '\n' && src[i] !== '\r') i++;
  return i;
}

function skipBlock(src, i, end, close) {
  const at = src.indexOf(close, i + 2);
  return at < 0 || at + close.length > end ? end : at + close.length;
}

function skipQuoted(src, i, end, quote, { escapes = true, multiline = false } = {}) {
  for (i++; i < end; i++) {
    if (escapes && src[i] === '\\') i++;
    else if (src[i] === quote) return i + 1;
    else if (src[i] === '\n' && !multiline) return i;
  }
  return end;
}

function skipRegex(src, i, end) {
  let inClass = false;
  for (let j = i + 1; j < end; j++) {
    const ch = src[j];
    if (ch === '\\') j++;
    else if (ch === '\n' || ch === '\r') return -1;
    else if (inClass) inClass = ch !== ']';
    else if (ch === '[') inClass = true;
    else if (ch === '/') {
      for (j++; j < end && ID_PART.test(src[j]); j++);
      return j;
    }
  }
  return -1;
}

function scanJs(src, start = 0, end = src.length) {
  const comments = [];
  const braces = [];
  let i = src.startsWith('#!', start) ? skipLine(src, start, end) : start;
  let regexAllowed = true;
  const template = () => {
    while (i < end) {
      if (src[i] === '\\') i += 2;
      else if (src[i] === '`') { i++; regexAllowed = false; return; }
      else if (src[i] === '$' && src[i + 1] === '{') { i += 2; braces.push(true); regexAllowed = true; return; }
      else i++;
    }
  };
  while (i < end) {
    const ch = src[i];
    const next = src[i + 1];
    if (ch === '/' && next === '/') {
      const e = skipLine(src, i, end);
      comments.push({ start: i, end: e });
      i = e;
    } else if (ch === '/' && next === '*') {
      const e = skipBlock(src, i, end, '*/');
      comments.push({ start: i, end: e });
      i = e;
    } else if (SPACE.test(ch)) {
      i++;
    } else if (ch === '"' || ch === "'") {
      i = skipQuoted(src, i, end, ch);
      regexAllowed = false;
    } else if (ch === '`') {
      i++;
      template();
    } else if (ch === '/') {
      const e = regexAllowed ? skipRegex(src, i, end) : -1;
      regexAllowed = e < 0;
      i = e < 0 ? i + 1 : e;
    } else if (ch === '{') {
      braces.push(false);
      i++;
      regexAllowed = true;
    } else if (ch === '}') {
      i++;
      if (braces.pop()) template();
      else regexAllowed = true;
    } else if (ch === ')' || ch === ']') {
      i++;
      regexAllowed = false;
    } else if (ID_START.test(ch)) {
      let j = i + 1;
      while (j < end && ID_PART.test(src[j])) j++;
      regexAllowed = EXPRESSION_KEYWORDS.has(src.slice(i, j));
      i = j;
    } else if ((ch >= '0' && ch <= '9') || (ch === '.' && next >= '0' && next <= '9')) {
      for (i++; i < end && /[\w.]/.test(src[i]); i++);
      regexAllowed = false;
    } else {
      i++;
      regexAllowed = true;
    }
  }
  return comments;
}

function scanCss(src, start = 0, end = src.length) {
  const comments = [];
  for (let i = start; i < end;) {
    const ch = src[i];
    if (ch === '/' && src[i + 1] === '*') {
      const e = skipBlock(src, i, end, '*/');
      comments.push({ start: i, end: e });
      i = e;
    } else if (ch === '"' || ch === "'") i = skipQuoted(src, i, end, ch);
    else i++;
  }
  return comments;
}

function scanSql(src) {
  const comments = [];
  const end = src.length;
  for (let i = 0; i < end;) {
    const ch = src[i];
    const next = src[i + 1];
    if (ch === '-' && next === '-') {
      const e = skipLine(src, i, end);
      comments.push({ start: i, end: e });
      i = e;
    } else if (ch === '/' && next === '*') {
      const e = skipBlock(src, i, end, '*/');
      comments.push({ start: i, end: e });
      i = e;
    } else if (ch === "'" || ch === '"') i = skipQuoted(src, i, end, ch, { escapes: false, multiline: true });
    else i++;
  }
  return comments;
}

function scanHtml(src) {
  const comments = [];
  const tags = /<!--|<(script|style)\b/gi;
  for (let m; (m = tags.exec(src));) {
    if (m[0] === '<!--') {
      const e = skipBlock(src, m.index + 2, src.length, '-->');
      comments.push({ start: m.index, end: e, html: true });
      tags.lastIndex = e;
      continue;
    }
    const tag = m[1].toLowerCase();
    const bodyStart = src.indexOf('>', m.index) + 1;
    const closing = new RegExp(`</${tag}\\s*>`, 'gi');
    closing.lastIndex = bodyStart;
    const close = closing.exec(src);
    const bodyEnd = close ? close.index : src.length;
    comments.push(...(tag === 'script' ? scanJs(src, bodyStart, bodyEnd) : scanCss(src, bodyStart, bodyEnd)));
    tags.lastIndex = close ? close.index + close[0].length : src.length;
  }
  return comments;
}

function scanLines(src, isComment) {
  const comments = [];
  let start = 0;
  for (const line of src.split('\n')) {
    const body = line.replace(/\r$/, '');
    const lead = body.length - body.trimStart().length;
    if (isComment(body.trimStart(), start)) comments.push({ start: start + lead, end: start + body.length });
    start += line.length + 1;
  }
  return comments;
}

const hashComment = (text, offset) => text.startsWith('#') && !(offset === 0 && text.startsWith('#!'));

function scanPowerShell(src) {
  const blocks = [];
  for (const m of src.matchAll(/<#[\s\S]*?#>/g)) blocks.push({ start: m.index, end: m.index + m[0].length });
  const inBlock = offset => blocks.some(b => offset >= b.start && offset < b.end);
  return [...blocks, ...scanLines(src, (text, offset) => hashComment(text, offset) && !inBlock(offset))].sort((a, b) => a.start - b.start);
}

const SCANNERS = [
  [/\.(m|c)?js$/i, scanJs],
  [/\.html?$/i, scanHtml],
  [/\.css$/i, src => scanCss(src)],
  [/\.sql$/i, scanSql],
  [/\.ps1$/i, scanPowerShell],
  [/\.(cmd|bat)$/i, src => scanLines(src, text => /^(rem\b|::)/i.test(text))],
  [/(\.(sh|ya?ml)$|^\.githooks\/[^/.]+$)/i, src => scanLines(src, hashComment)],
];

export function isLintable(file) {
  return SCANNERS.some(([pattern]) => pattern.test(file));
}

export function findComments(file, src) {
  const scanner = SCANNERS.find(([pattern]) => pattern.test(file));
  return scanner ? scanner[1](src) : [];
}

function lineStarts(src) {
  const starts = [0];
  for (let i = 0; i < src.length; i++) if (src[i] === '\n') starts.push(i + 1);
  return starts;
}

function lineOf(starts, offset) {
  let lo = 0;
  let hi = starts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (starts[mid] <= offset) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

export function commentLines(src, comments) {
  const starts = lineStarts(src);
  const lines = new Set();
  for (const c of comments) {
    const last = lineOf(starts, Math.max(c.start, c.end - 1));
    for (let k = lineOf(starts, c.start); k <= last; k++) lines.add(k);
  }
  return lines;
}

export function countCommentLines(file, src) {
  return commentLines(src, findComments(file, src)).size;
}

function signature(src, comments) {
  let out = '';
  let at = 0;
  for (const c of comments) {
    out += src.slice(at, c.start) + (c.html ? '' : /[\n\r]/.test(src.slice(c.start, c.end)) ? '\n' : ' ');
    at = c.end;
  }
  return (out + src.slice(at)).replace(/\s+/g, ws => (/[\n\r]/.test(ws) ? '\n' : ' ')).trim();
}

export function stripComments(file, src) {
  const comments = findComments(file, src);
  if (!comments.length) return src;
  const mask = new Uint8Array(src.length);
  const html = new Uint8Array(src.length);
  for (const c of comments) {
    mask.fill(1, c.start, c.end);
    if (c.html) html.fill(1, c.start, c.end);
  }
  const starts = lineStarts(src);
  const kept = [];
  const removedRun = [];
  for (let k = 0; k < starts.length; k++) {
    const from = starts[k];
    const to = k + 1 < starts.length ? starts[k + 1] : src.length;
    if (from === to) continue;
    const raw = src.slice(from, to);
    const eol = raw.match(/\r?\n$/)?.[0] ?? '';
    let hasComment = false;
    let hasCode = false;
    for (let i = from; i < to - eol.length; i++) {
      if (mask[i]) hasComment = true;
      else if (!SPACE.test(src[i])) hasCode = true;
    }
    if (hasComment && !hasCode) {
      removedRun.push(kept.length);
      continue;
    }
    if (!hasComment) {
      kept.push({ text: raw, blank: !hasCode, afterRemoval: removedRun.length > 0 });
      removedRun.length = 0;
      continue;
    }
    let text = '';
    for (let i = from; i < to - eol.length; i++) {
      if (!mask[i]) {
        text += src[i];
        continue;
      }
      const isHtml = html[i];
      const lineEnd = to - eol.length;
      while (i + 1 < lineEnd && mask[i + 1]) i++;
      const before = text.at(-1);
      if (before && SPACE.test(before)) while (i + 1 < lineEnd && (src[i + 1] === ' ' || src[i + 1] === '\t')) i++;
      const after = i + 1 < lineEnd ? src[i + 1] : undefined;
      if (!isHtml && before && !SPACE.test(before) && after && !SPACE.test(after)) text += ' ';
    }
    kept.push({ text: text.replace(/[ \t]+$/, '') + eol, blank: false, afterRemoval: removedRun.length > 0 });
    removedRun.length = 0;
  }
  const lines = [];
  for (const line of kept) {
    const previous = lines.at(-1);
    if (line.blank && line.afterRemoval && (!previous || previous.blank)) continue;
    lines.push(line);
  }
  if (removedRun.length) while (lines.length && lines.at(-1).blank) lines.pop();
  const out = lines.map(l => l.text).join('');
  const after = findComments(file, out);
  if (after.length || signature(src, comments) !== signature(out, after)) {
    throw new Error(`${file}: remover os comentários mudaria o código; edite à mão`);
  }
  return out;
}

function git(args, input) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 256 << 20, input, stdio: ['pipe', 'pipe', 'ignore'] });
}

function trackedFiles() {
  return git(['ls-files', '-z']).split('\0').filter(f => f && isLintable(f));
}

function readIndex() {
  const entries = git(['ls-files', '-s', '-z']).split('\0').filter(Boolean)
    .map(line => { const [meta, file] = line.split('\t'); return { file, blob: meta.split(' ')[1] }; })
    .filter(e => isLintable(e.file));
  const batch = execFileSync('git', ['cat-file', '--batch'], { cwd: ROOT, maxBuffer: 256 << 20, input: entries.map(e => e.blob).join('\n') + '\n' });
  const out = new Map();
  let at = 0;
  for (const { file } of entries) {
    const headerEnd = batch.indexOf(10, at);
    const size = Number(batch.toString('utf8', at, headerEnd).split(' ')[2]);
    out.set(file, batch.toString('utf8', headerEnd + 1, headerEnd + 1 + size));
    at = headerEnd + 1 + size + 1;
  }
  return out;
}

function readSources(staged) {
  if (staged) return readIndex();
  const files = trackedFiles();
  return new Map(files.filter(f => fs.existsSync(path.join(ROOT, f))).map(f => [f, fs.readFileSync(path.join(ROOT, f), 'utf8')]));
}

function readBaseline(staged) {
  try {
    return JSON.parse(staged ? git(['show', `:${BASELINE_FILE}`]) : fs.readFileSync(path.join(ROOT, BASELINE_FILE), 'utf8'));
  } catch {
    return null;
  }
}

function measure(sources) {
  const counts = {};
  for (const [file, src] of sources) {
    const n = countCommentLines(file, src);
    if (n) counts[file] = n;
  }
  return counts;
}

function compare(counts, baseline) {
  const files = [...new Set([...Object.keys(counts), ...Object.keys(baseline)])].sort();
  const added = files.filter(f => (counts[f] || 0) > (baseline[f] || 0));
  const removed = files.filter(f => (counts[f] || 0) < (baseline[f] || 0));
  return { added, removed };
}

function writeBaseline(next) {
  const sorted = Object.fromEntries(Object.entries(next).filter(([, n]) => n > 0).sort(([a], [b]) => a.localeCompare(b)));
  fs.writeFileSync(path.join(ROOT, BASELINE_FILE), JSON.stringify(sorted, null, 2) + '\n');
}

function listComments(files) {
  for (const file of files) {
    const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
    const lines = src.split('\n').map(l => l.replace(/\r$/, ''));
    const commentLineSet = commentLines(src, findComments(file, src));
    const sorted = [...commentLineSet].sort((a, b) => a - b);
    for (let k = 0; k < sorted.length;) {
      let j = k;
      while (j + 1 < sorted.length && sorted[j + 1] === sorted[j] + 1) j++;
      const first = sorted[k];
      const last = sorted[j];
      console.log(`${file}:${first + 1}${last > first ? `-${last + 1}` : ''}`);
      for (let n = first; n <= last; n++) console.log(`  | ${lines[n]}`);
      const following = lines.slice(last + 1).find(l => l.trim());
      if (following !== undefined) console.log(`  > ${following.trim().slice(0, 160)}`);
      k = j + 1;
    }
  }
}

function report(counts, baseline, { added, removed }) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  for (const f of added) console.error(`${f}: ${counts[f] || 0} linhas de comentário (limite ${baseline[f] || 0}). Comentários são proibidos: apague-os (decisão vai para docs/adr/, gambiarra vira issue).`);
  for (const f of removed) console.error(`${f}: ${counts[f] || 0} linhas de comentário, abaixo do limite ${baseline[f]}. Trave o progresso: node tools/no-comments.mjs --write`);
  console.log(`${total} linhas de comentário em ${Object.keys(counts).length} arquivos`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const staged = args.includes('--staged');
  const paths = args.filter(a => !a.startsWith('--'));
  if (args.includes('--list')) {
    listComments(paths.length ? paths : Object.keys(measure(readSources(false))));
  } else if (args.includes('--strip')) {
    for (const file of paths) {
      const full = path.join(ROOT, file);
      const bytes = fs.readFileSync(full);
      const src = bytes.toString('utf8');
      if (!Buffer.from(src, 'utf8').equals(bytes)) throw new Error(`${file}: não é UTF-8 válido`);
      const out = stripComments(file, src);
      if (out !== src) fs.writeFileSync(full, out);
      console.log(`${file}: -${src.split('\n').length - out.split('\n').length} linhas`);
    }
  } else {
    const counts = measure(readSources(staged));
    const baseline = readBaseline(staged);
    const result = compare(counts, baseline || {});
    if (args.includes('--write')) {
      const next = { ...baseline };
      for (const f of result.removed) next[f] = counts[f] || 0;
      for (const f of Object.keys(next)) if (!(f in counts) && !result.added.includes(f)) delete next[f];
      if (!fs.existsSync(path.join(ROOT, BASELINE_FILE))) Object.assign(next, counts);
      writeBaseline(next);
      report(counts, next, { added: compare(counts, next).added, removed: [] });
      if (compare(counts, next).added.length) process.exit(1);
    } else if (!baseline) {
      console.log(`${BASELINE_FILE} ausente${staged ? ' do índice' : ''}: nada a conferir`);
      if (!staged) process.exit(1);
    } else {
      report(counts, baseline, result);
      if (result.added.length || result.removed.length) process.exit(1);
    }
  }
}
