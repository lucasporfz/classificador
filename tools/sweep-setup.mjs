#!/usr/bin/env node
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { UnifiedCorpus, createUnifiedContext } from './unified-corpus.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const pairs = [];
let picks = null;
let includeExcluded = false;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--pick' && args[i + 1]) picks = args[++i].split(',').map(s => s.trim()).filter(Boolean);
  else if (args[i] === '--pair' && args[i + 1]) pairs.push(args[++i]);
  else if (args[i] === '--include-excluded') includeExcluded = true;
  else { console.error(`argumento inválido: ${args[i]}`); process.exit(2); }
}
if (!picks || !picks.length) { console.error('Uso: node tools/sweep-setup.mjs --pick a.b,c [--pair <rótulo>] [--include-excluded]'); process.exit(2); }

const get = (obj, p) => p.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
const plain = v => JSON.parse(JSON.stringify(v, (k, x) => (x instanceof Map ? Object.fromEntries(x) : x instanceof Set ? [...x] : x)) ?? 'null');

const corpus = new UnifiedCorpus({ root: ROOT, cacheEnabled: false, persistentCacheDir: null });
const ctx = createUnifiedContext(ROOT);
for (const pair of corpus.discoverPairs()) {
  if (pairs.length && !pairs.includes(pair.label)) continue;
  for (const s of corpus.sessionsFor(pair.server, pair.local, { includeExcluded }) || []) {
    const r = ctx.UnifiedClassificationEngine.classifyUnified(s.sv.text, s.lc.text, {
      mobModsPre: ctx.MOB_ELEMENT_MODS || null,
      mobModsPost: ctx.MOB_ELEMENT_MODS_POST_2026_06_16 || null,
      strictLeech: true, maxOriginal: 6000, useFloat16Mitigation: true,
      stopAfterSetup: true,
    });
    const line = { pair: pair.label, s: s.sourceIndex, header: s.sv.header || null };
    if (r.error) line.error = r.error;
    else line.values = Object.fromEntries(picks.map(p => [p, plain(get(r._context, p))]));
    console.log(JSON.stringify(line));
  }
}
