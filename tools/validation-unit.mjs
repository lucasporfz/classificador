import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { UnifiedCorpus } from './unified-corpus.mjs';
import { turnLine } from './dump-unified.mjs';

function hashGraph(roots) {
  const hash = createHash('sha256');
  const ids = new Map();
  let buffer = '';
  const put = text => { buffer += text; if (buffer.length > 65536) { hash.update(buffer); buffer = ''; } };
  const visit = value => {
    if (value === null || typeof value !== 'object') { put(typeof value === 'function' ? 'f;' : `${typeof value}${Object.is(value, -0) ? '-0' : String(value)};`); return; }
    if (ids.has(value)) { put(`#${ids.get(value)};`); return; }
    ids.set(value, ids.size);
    const tag = Object.prototype.toString.call(value);
    if (tag === '[object Map]' || tag === '[object Set]') { put(`${tag}${value.size}{`); for (const item of value) { if (tag === '[object Map]') { visit(item[0]); visit(item[1]); } else visit(item); } put('}'); return; }
    if (tag === '[object Date]') { put(`d${+value};`); return; }
    put(Array.isArray(value) ? `[${value.length}` : '{');
    for (const key of Object.keys(value)) {
      if (key === 'mobModsPre' || key === 'mobModsPost' || key === 'version') continue;
      put(`${key}:`);
      visit(value[key]);
    }
    put('}');
  };
  roots.forEach(visit);
  hash.update(buffer);
  return hash.digest('hex').slice(0, 24);
}

function loadEngine(files) {
  const quiet = { log() {}, warn() {}, error() {}, info() {}, debug() {} };
  const context = { console: quiet, Math, JSON, Array, Object, Number, String, Map, Set, WeakMap, isFinite, isNaN, parseInt, parseFloat, Date, Float32Array, Int32Array };
  context.globalThis = context;
  context.window = context;
  vm.createContext(context);
  for (const [file, text] of Object.entries(files)) vm.runInContext(text, context, { filename: file });
  return context;
}

export function setupFingerprint(context, server, local, options) {
  const engine = context.UnifiedClassificationEngine;
  const mobs = { pre: context.MOB_ELEMENT_MODS, post: context.MOB_ELEMENT_MODS_POST_2026_06_16 };
  const base = { ...options, stopAfterSetup: true };
  for (const key of ['mobModsPre', 'mobModsPost']) if (key in base) base[key] = mobs[base[key]] || null;
  const variants = base.bmPierce === undefined ? [base, { ...base, bmPierce: 0.04 }] : [base];
  const facts = engine.parseServerFacts(server);
  const roots = [facts, engine.parseLocalChat(local, { ...base, serverFacts: facts })];
  for (const variant of variants) {
    const stopped = engine.classifyUnified(server, local, variant);
    roots.push(stopped, stopped && stopped._context);
  }
  return hashGraph(roots);
}

const [mode, ...args] = process.argv.slice(2);
if (mode === 'session') {
  const [server, local, index] = args;
  const corpus = new UnifiedCorpus({ persistentCacheDir: 'reports/unified-cache' });
  const pair = corpus.sessionsFor(server, local)[+index];
  const cacheKey = corpus.cacheKeyFor(pair);
  fs.rmSync(path.join(corpus.persistentCacheDir, `${cacheKey}.bin`), { force: true });
  const result = corpus.classify(server, local, pair, { profile: 'dump', throwOnError: true });
  const lines = result && !result.error ? (result.turns || []).map(turn => turnLine(server, pair.index, turn)) : [`${server} S${pair.index} ERR ${result ? result.error : 'sem resultado'}`];
  process.stdout.write(JSON.stringify({ cacheKey, lines }));
} else if (mode === 'setups') {
  const job = JSON.parse(fs.readFileSync(args[0], 'utf8'));
  const context = loadEngine(JSON.parse(fs.readFileSync(job.engine, 'utf8')));
  const read = key => gunzipSync(fs.readFileSync(path.join(job.texts, `${key}.gz`))).toString('utf8');
  const result = {};
  for (const input of job.inputs) {
    try { result[input.key] = setupFingerprint(context, read(input.server), read(input.local), JSON.parse(input.options)); }
    catch (error) { result[input.key] = `erro ${error.message}`; }
  }
  process.stdout.write(JSON.stringify(result));
}
