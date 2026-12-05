import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const argv = process.argv.slice(2);
const baseAt = argv.indexOf('--base');
const base = baseAt >= 0 ? argv.splice(baseAt, 2)[1] : 'HEAD';
const [acornDir, ...requested] = argv;
if (!acornDir) {
  console.error('uso: node verify-strip.mjs <pasta onde rodou npm i acorn> [--base <rev>] [arquivos...]');
  process.exit(2);
}
const acorn = await import(pathToFileURL(path.join(path.resolve(acornDir), 'node_modules', 'acorn', 'dist', 'acorn.mjs')).href);
const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const git = args => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] });
const files = requested.length ? requested : git(['diff', '--name-only', base]).split('\n').filter(Boolean);

function parse(src, onComment) {
  const opts = { ecmaVersion: 'latest', allowHashBang: true, allowReturnOutsideFunction: true, allowAwaitOutsideFunction: true, onComment };
  try { return acorn.parse(src, { ...opts, sourceType: 'module' }); } catch { return acorn.parse(src, { ...opts, sourceType: 'script' }); }
}
function shape(node) {
  if (Array.isArray(node)) return node.map(shape);
  if (!node || typeof node !== 'object') return node;
  const out = {};
  for (const [k, v] of Object.entries(node)) if (!['start', 'end', 'loc', 'range', 'raw'].includes(k)) out[k] = shape(v);
  if (node.type === 'Literal' && (node.regex || typeof node.value === 'bigint')) out.value = String(node.value);
  return out;
}
const ast = src => JSON.stringify(shape(parse(src)));
const leftover = src => { const found = []; parse(src, (block, text, start) => { if (!(start === 0 && src.startsWith('#!'))) found.push(text); }); return found.length; };
const scripts = src => [...src.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi)].map(m => m[1]);
const markup = src => src.replace(/<!--[\s\S]*?-->/g, '').replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, '')
  .replace(/<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi, (m, css) => `<style>${css.replace(/\/\*[\s\S]*?\*\//g, '')}</style>`).replace(/\s+/g, '');

let failed = 0;
const review = [];
for (const file of files) {
  let before;
  try { before = git(['show', `${base}:${file}`]); } catch { console.log(`NOVO   ${file} (sem versão em ${base})`); continue; }
  const after = readFileSync(path.join(root, file), 'utf8');
  let problem = '';
  if (/\.(m|c)?js$/i.test(file)) {
    if (ast(before) !== ast(after)) problem = 'AST diferente';
    else if (leftover(after)) problem = `${leftover(after)} comentário(s) sobrando`;
  } else if (/\.html?$/i.test(file)) {
    if (JSON.stringify(scripts(before).map(ast)) !== JSON.stringify(scripts(after).map(ast))) problem = 'AST de <script> diferente';
    else if (markup(before) !== markup(after)) problem = 'marcação diferente';
    else if (scripts(after).some(leftover)) problem = 'comentário sobrando em <script>';
  } else {
    review.push(file);
    continue;
  }
  if (problem) failed++;
  console.log(`${problem ? 'FALHA' : 'OK   '}  ${file}${problem ? `: ${problem}` : ''}`);
}
if (review.length) console.log(`\nLeia o git diff destes (só linha de comentário e linha em branco podem sumir):\n${review.join('\n')}`);
process.exit(failed ? 1 : 0);
