import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { syncBuiltinESMExports } from 'node:module';
import { gzipSync } from 'node:zlib';
import { instrument, sha } from './engine-impact.mjs';

const OUT = process.env.VALIDATION_TRACE_DIR;
const TEXTS = process.env.VALIDATION_TEXTS_DIR;
const ROOT = process.cwd();
const ENGINE_FILE = /(?:^|[\\/])js[\\/]((?:unified-(?!main|worker)[\w-]+|stats|mob-element-mods[\w-]*)\.js)$/;
const MOB_OPTIONS = new Set(['mobModsPre', 'mobModsPost']);
const CAPACITY = 4096;

if (OUT) {
  const original = { readFileSync: fs.readFileSync, readdirSync: fs.readdirSync, runInContext: vm.runInContext, runInNewContext: vm.runInNewContext, writeFileSync: fs.writeFileSync };
  const hits = new Uint8Array(2 * CAPACITY);
  const at = new Int32Array(1);
  at[0] = CAPACITY;
  const names = [];
  const bases = new Map();
  const files = new Map();
  const engineReads = new Map();
  const engineTexts = new Map();
  const inputs = new Map();
  const cached = new Set();
  const vocations = new Set();
  let opaque = null;

  const trace = {
    hits,
    at,
    phase(value) { at[0] = value * CAPACITY; },
    register(list) {
      const key = list.join();
      if (!bases.has(key)) { bases.set(key, names.length); names.push(...list); }
      return bases.get(key);
    },
  };

  const relative = file => {
    const rel = path.relative(ROOT, path.resolve(String(file))).split(path.sep).join('/');
    return rel.startsWith('..') || path.isAbsolute(rel) ? null : rel;
  };
  const generated = rel => /^(?:reports|\.git|node_modules)(?:\/|$)/.test(rel);

  const fromCorpus = () => new Error().stack.includes('unified-corpus.mjs');

  fs.readFileSync = function readFileSync(file, ...rest) {
    const value = original.readFileSync.call(this, file, ...rest);
    if (typeof file !== 'string') return value;
    const rel = relative(file);
    const bin = rel && /^reports\/unified-cache\/(.+)\.bin$/.exec(rel);
    if (bin) cached.add(bin[1]);
    if (!rel || generated(rel)) return value;
    if (ENGINE_FILE.test(rel)) {
      if (!fromCorpus()) engineReads.set(rel, (engineReads.get(rel) || 0) + 1);
      engineTexts.set(String(value), rel);
    }
    else if (!files.has(rel)) files.set(rel, sha(original.readFileSync(file)));
    return value;
  };
  fs.readdirSync = function readdirSync(dir, ...rest) {
    const value = original.readdirSync.call(this, dir, ...rest);
    const rel = relative(dir);
    if (rel && !generated(rel)) files.set(`${rel}/`, sha(original.readdirSync(dir).sort().join('\n')));
    return value;
  };
  const noteAsync = file => { try { if (typeof file === 'string') fs.readFileSync(file); } catch { return; } };
  const { readFile } = fs;
  const promised = fs.promises.readFile;
  fs.readFile = function (file, ...rest) { noteAsync(file); return readFile.call(this, file, ...rest); };
  fs.promises.readFile = function (file, ...rest) { noteAsync(file); return promised.call(this, file, ...rest); };
  syncBuiltinESMExports();

  const keepText = text => {
    const key = sha(text);
    const target = path.join(TEXTS, `${key}.gz`);
    if (!fs.existsSync(target)) {
      const temporary = `${target}.${process.pid}.tmp`;
      original.writeFileSync(temporary, gzipSync(text, { level: 1 }));
      try { fs.renameSync(temporary, target); } catch { fs.rmSync(temporary, { force: true }); }
    }
    return key;
  };

  function recordInput(context, server, local, options) {
    const plain = {};
    for (const [key, value] of Object.entries(options || {})) {
      if (MOB_OPTIONS.has(key)) {
        const standard = [context.MOB_ELEMENT_MODS, context.MOB_ELEMENT_MODS_POST_2026_06_16, null, undefined].includes(value);
        if (!standard) opaque = `opção ${key} própria do teste`;
        plain[key] = value ? (value === context.MOB_ELEMENT_MODS ? 'pre' : 'post') : null;
      } else if (typeof value === 'function') opaque = `opção ${key} é função`;
      else plain[key] = value;
    }
    const entry = { server: keepText(String(server)), local: keepText(String(local ?? '')), options: JSON.stringify(plain) };
    inputs.set(`${entry.server} ${entry.local} ${entry.options}`, entry);
  }

  const wrapped = new WeakSet();
  function wrapEngine(context) {
    const engine = context && context.UnifiedClassificationEngine;
    if (!engine || wrapped.has(engine)) return;
    wrapped.add(engine);
    const classify = engine.classifyUnified;
    engine.classifyUnified = function classifyUnified(server, local, options) {
      const phase = at[0];
      recordInput(context, server, local, options);
      at[0] = 0;
      try {
        const result = classify.apply(this, arguments);
        if (result && result.vocation) vocations.add(result.vocation);
        return result;
      } finally { at[0] = phase; }
    };
  }

  function run(method, code, context, options, ...rest) {
    const rel = engineTexts.get(code);
    let source = code;
    if (rel) {
      context.__trace = trace;
      source = instrument(path.basename(rel), code).code;
      if (!fromCorpus()) engineReads.set(rel, (engineReads.get(rel) || 0) - 1);
    }
    const value = method.call(vm, source, context, options, ...rest);
    if (context && typeof context === 'object') wrapEngine(context);
    return value;
  }
  vm.runInContext = (code, context, ...rest) => run(original.runInContext, code, context, ...rest);
  vm.runInNewContext = (code, context, ...rest) => run(original.runInNewContext, code, context || {}, ...rest);
  syncBuiltinESMExports();

  const executed = phase => names.filter((_, index) => hits[phase * CAPACITY + index]);
  const snapshot = () => ({
    setup: executed(0),
    resolution: executed(1),
    inputs: [...inputs.values()],
    files: Object.fromEntries(files),
    cached: [...cached],
    vocations: [...vocations],
    opaque: opaque || ([...engineReads].filter(([, count]) => count > 0).map(([rel]) => `lê o texto de ${rel}`)[0] ?? null),
  });

  process.on('exit', () => original.writeFileSync(path.join(OUT, `${process.pid}-${Date.now()}.json`), JSON.stringify(snapshot())));
}
