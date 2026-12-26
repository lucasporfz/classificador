import { createHash } from 'node:crypto';

const STATEMENT_START = /^ {0,2}[A-Za-z_$(['"!;]/;
const CONTINUATION = /^ {0,2}(?:else|catch|finally)\b/;
const DECLARATION = /^\s*(?:async )?(?:function\*?|const|let|var|class)\s+([A-Za-z_$][\w$]*|\{[^}]*\}|\[[^\]]*\])/;
const FUNCTION_HEADER = /^\s*(?:async )?function\*?\s+[A-Za-z_$][\w$]*\([^{}]*\)\s*\{/;
const VERSION_LINE = /^\s*const VERSION = '.*$/m;
const MOB_TABLE = /mob-element-mods/;
const PARSED = 'classifyUnifiedParsed';
const STOP = '    if (options && options.stopAfterSetup) {';

export const sha = value => createHash('sha256').update(value).digest('hex').slice(0, 24);
export const normalizeSource = text => String(text).replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(VERSION_LINE, '');
const identifiers = text => new Set(text.match(/[A-Za-z_$][\w$]*/g) || []);

export function splitChunks(file, text) {
  const chunks = [];
  let current = null;
  let offset = 0;
  for (const line of text.split('\n')) {
    if (!current || (STATEMENT_START.test(line) && !CONTINUATION.test(line))) {
      current = { file, start: offset, text: line };
      chunks.push(current);
    } else {
      current.text += `\n${line}`;
    }
    offset += line.length + 1;
  }
  for (const chunk of chunks) {
    const declaration = DECLARATION.exec(chunk.text);
    chunk.names = declaration ? [...identifiers(declaration[1])] : [];
    chunk.destructured = Boolean(declaration && /^[{[]/.test(declaration[1]));
    chunk.traceable = FUNCTION_HEADER.test(chunk.text);
    const collection = /^\s*const [\w$]+ = new (?:Weak)?(?:Map|Set)\(/.test(chunk.text) && new RegExp(`(?<![\\w$])${chunk.names[0].replace(/\$/g, '\\$')}\\.(?:set|add|delete|clear)\\(`).test(text);
    chunk.mutable = /^\s*let\b/.test(chunk.text) || collection;
  }
  return chunks;
}

export function instrument(file, text) {
  const source = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  if (MOB_TABLE.test(file)) return { code: source, names: [] };
  const names = [];
  const code = splitChunks(file, source).map(chunk => {
    if (!chunk.traceable) return chunk.text;
    const name = `${file}:${chunk.names[0]}`;
    names.push(name);
    const body = chunk.names[0] === PARSED ? chunk.text.replace(STOP, () => `    globalThis.__trace.phase(1);\n${STOP}`) : chunk.text;
    const begin = chunk.names[0] === PARSED ? 'globalThis.__trace.phase(0);' : '';
    return body.replace(FUNCTION_HEADER, header => `${header}${begin}__hits[__at[0] + __base + ${names.length - 1}] = 1;`);
  }).join('\n').replace("'use strict';", () => `'use strict'; const { hits: __hits, at: __at } = globalThis.__trace, __base = globalThis.__trace.register(${JSON.stringify(names)});`);
  return { code, names };
}

function changedMobs(before, after, evaluate) {
  const old = evaluate(before);
  const now = evaluate(after);
  const names = new Set([...Object.keys(old), ...Object.keys(now)]);
  return [...names].filter(name => JSON.stringify(old[name]) !== JSON.stringify(now[name]));
}

export function engineImpact(before, after, evaluateMobTable) {
  const files = [...new Set([...Object.keys(before), ...Object.keys(after)])];
  const impact = { same: true, everything: null, functions: new Set(), setupUnsafe: new Set(), mobs: [] };
  const oldChunks = [];
  const newChunks = [];
  for (const file of files) {
    const old = normalizeSource(before[file] || '');
    const now = normalizeSource(after[file] || '');
    if (MOB_TABLE.test(file)) {
      if (old === now) continue;
      impact.same = false;
      try { impact.mobs.push(...changedMobs(old, now, evaluateMobTable)); } catch (error) { impact.everything = `${file}: ${error.message}`; }
      continue;
    }
    oldChunks.push(...splitChunks(file, old));
    newChunks.push(...splitChunks(file, now));
  }
  const id = chunk => `${chunk.file}\0${chunk.text.trimEnd()}`;
  const oldIds = new Set(oldChunks.map(id));
  const newIds = new Set(newChunks.map(id));
  const changed = [...oldChunks.filter(c => !newIds.has(id(c))), ...newChunks.filter(c => !oldIds.has(id(c)))].filter(c => c.text.trim());
  if (!changed.length) return impact;
  impact.same = false;

  const pending = [];
  const wiring = changed.filter(c => !c.names.length || c.destructured || c.names[0] === 'API');
  const oldWiring = new Set(wiring.filter(c => oldChunks.includes(c)).flatMap(c => [...identifiers(c.text)]));
  const newWiring = new Set(wiring.filter(c => newChunks.includes(c)).flatMap(c => [...identifiers(c.text)]));
  const declared = new Set([...oldChunks, ...newChunks].filter(c => !c.destructured).flatMap(c => c.names));
  for (const name of new Set([...oldWiring, ...newWiring])) {
    if (oldWiring.has(name) !== newWiring.has(name) && !declared.has(name)) impact.everything = `ligação entre arquivos: ${name}`;
  }
  for (const chunk of changed) if (!wiring.includes(chunk)) pending.push(chunk);

  const all = [...oldChunks, ...newChunks];
  const uses = new Map(all.map(chunk => [chunk, identifiers(chunk.text)]));
  const mutable = new Set(all.filter(c => c.mutable).flatMap(c => c.names.map(name => `${c.file}:${name}`)));
  const seen = new Set();
  while (pending.length) {
    const chunk = pending.pop();
    if (seen.has(chunk)) continue;
    seen.add(chunk);
    if (chunk.traceable) {
      const name = `${chunk.file}:${chunk.names[0]}`;
      impact.functions.add(name);
      if ([...uses.get(chunk)].some(word => mutable.has(`${chunk.file}:${word}`))) impact.setupUnsafe.add(name);
      continue;
    }
    if (!chunk.names.length) { impact.everything = `trecho sem nome em ${chunk.file}`; continue; }
    for (const other of all) {
      if (other === chunk || other.destructured || !other.names.length || other.names[0] === 'API') continue;
      if (chunk.names.some(name => uses.get(other).has(name))) pending.push(other);
    }
  }
  if ([...impact.functions].some(name => name.endsWith(`:${PARSED}`) || name.endsWith(':classifyUnified'))) impact.everything = 'a própria sequência de classificação mudou';
  return impact;
}

export function unitDecision(impact, unit) {
  if (impact.same) return { action: 'reuse' };
  if (impact.everything) return { action: 'run', why: impact.everything };
  const text = unit.mobText || '';
  const mob = impact.mobs.find(name => text.includes(name.toLowerCase()));
  if (mob) return { action: 'run', why: `mob ${mob}` };
  const resolution = new Set(unit.resolution);
  const setup = new Set(unit.setup);
  const direct = [...impact.functions].find(name => resolution.has(name) || (setup.has(name) && impact.setupUnsafe.has(name)));
  if (direct) return { action: 'run', why: direct };
  const viaSetup = [...impact.functions].find(name => setup.has(name));
  return viaSetup ? { action: 'compare-setup', why: viaSetup } : { action: 'reuse' };
}
