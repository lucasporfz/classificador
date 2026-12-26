import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { spawn } from 'node:child_process';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { engineImpact, normalizeSource, sha, unitDecision } from './engine-impact.mjs';
import { ENGINE_FILES, UnifiedCorpus } from './unified-corpus.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const STORE = process.env.VALIDATION_STORE || path.join(ROOT, 'reports', 'validation');
const TEXTS = path.join(STORE, 'texts');
const TRACE = pathToFileURL(path.join(ROOT, 'tools', 'validation-trace.mjs')).href;
const CACHE = path.join(ROOT, 'reports', 'unified-cache');
const SESSION_TOOLS = ['tools/validation-unit.mjs', 'tools/unified-corpus.mjs', 'tools/dump-unified.mjs'];
const DAY = 86400000;

const readJson = (file, fallback) => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; } };
function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(`${file}.tmp`, JSON.stringify(value));
  fs.renameSync(`${file}.tmp`, file);
}

const fileHashes = new Map();
function fileHash(rel) {
  if (!fileHashes.has(rel)) {
    const file = path.join(ROOT, rel);
    let hash = null;
    if (fs.existsSync(file)) hash = rel.endsWith('/') ? sha(fs.readdirSync(file).sort().join('\n')) : sha(fs.readFileSync(file));
    fileHashes.set(rel, hash);
  }
  return fileHashes.get(rel);
}

function importedFiles(entry) {
  const found = new Set();
  const visit = rel => {
    if (found.has(rel) || !fs.existsSync(path.join(ROOT, rel))) return;
    found.add(rel);
    const text = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    for (const match of text.matchAll(/(?:from\s+|import\(\s*|import\s+)['"](\.{1,2}\/[^'"]+)['"]/g)) visit(path.posix.join(path.posix.dirname(rel), match[1]));
  };
  visit(entry);
  return Object.fromEntries([...found].map(rel => [rel, fileHash(rel)]));
}

export const readEngine = root => Object.fromEntries(ENGINE_FILES.map(file => [path.basename(file), fs.readFileSync(path.join(root, file), 'utf8')]));
export const engineKey = files => sha(Object.entries(files).map(([file, text]) => `${file}\0${normalizeSource(text)}`).join('\0'));

function evaluateMobTable(source) {
  const context = {};
  context.globalThis = context;
  context.window = context;
  vm.createContext(context);
  vm.runInContext(source, context);
  return Object.assign({}, ...Object.values(context).filter(value => value && value !== context && typeof value === 'object'));
}

function pageHash() {
  const files = ['index.html', 'index-ranking.html'];
  for (const folder of ['js', 'css']) files.push(...fs.readdirSync(path.join(ROOT, folder)).filter(name => /\.(?:js|css)$/.test(name) && !ENGINE_FILES.includes(`${folder}/${name}`)).map(name => `${folder}/${name}`));
  return sha(files.map(file => `${file}\0${fileHash(file)}`).join('\0'));
}

export function discoverUnits() {
  const units = [];
  const corpus = new UnifiedCorpus({ root: ROOT, cacheEnabled: false, warn() {} });
  for (const pair of corpus.discoverPairs()) {
    for (const session of corpus.sessionsFor(pair.server, pair.local) || []) {
      units.push({
        id: `sessão ${pair.server} S${session.index}`,
        kind: 'session',
        size: session.sv.text.length,
        args: ['tools/validation-unit.mjs', 'session', pair.server, pair.local, String(session.index)],
        pair: session,
        corpus,
        content: { ...Object.fromEntries(SESSION_TOOLS.map(file => [file, fileHash(file)])), sessão: sha(`${session.sv.text}\0${session.lc.text}`) },
      });
    }
  }
  const ranking = path.join(ROOT, 'logs-ranking');
  if (fs.existsSync(ranking)) {
    for (const name of fs.readdirSync(ranking).filter(file => file.endsWith(' server log.txt'))) {
      const local = name.replace(/ server log\.txt$/, ' local chat.txt');
      if (!fs.existsSync(path.join(ranking, local))) continue;
      const id = name.slice(0, -' server log.txt'.length).split(' - ').pop();
      units.push({
        id: `ranking ${id}`,
        kind: 'ranking',
        size: fs.statSync(path.join(ranking, name)).size,
        args: ['tools/check-ranking-logs.mjs', '--one', id],
        content: { ...importedFiles('tools/check-ranking-logs.mjs'), 'js/unified-main.js': fileHash('js/unified-main.js'), log: fileHash(`logs-ranking/${name}`), chat: fileHash(`logs-ranking/${local}`) },
      });
    }
  }
  for (const name of fs.readdirSync(path.join(ROOT, 'tests')).filter(file => file.endsWith('.test.mjs')).sort()) {
    const text = fs.readFileSync(path.join(ROOT, 'tests', name), 'utf8');
    const browser = /playwright/.test(text);
    units.push({
      id: `tests/${name}`,
      kind: 'test',
      size: 0,
      args: [`tests/${name}`],
      always: /child_process/.test(text),
      browser,
      source: text.toLowerCase(),
      content: { ...importedFiles(`tests/${name}`), ...(browser ? { página: pageHash() } : {}) },
    });
  }
  for (const unit of units) unit.content.rastreador = fileHash('tools/validation-trace.mjs');
  return units;
}

function mergeTraces(directory) {
  const merged = { setup: new Set(), resolution: new Set(), inputs: new Map(), files: {}, cached: new Set(), vocations: new Set(), opaque: null };
  for (const file of fs.readdirSync(directory)) {
    const trace = readJson(path.join(directory, file), null);
    if (!trace) { merged.opaque = 'rastro incompleto'; continue; }
    for (const field of ['setup', 'resolution', 'cached', 'vocations']) for (const value of trace[field]) merged[field].add(value);
    for (const input of trace.inputs) merged.inputs.set(`${input.server} ${input.local} ${input.options}`, input);
    Object.assign(merged.files, trace.files);
    merged.opaque = merged.opaque || trace.opaque;
  }
  return {
    setup: [...merged.setup], resolution: [...merged.resolution], inputs: [...merged.inputs.values()],
    files: merged.files, cached: [...merged.cached], vocations: [...merged.vocations], opaque: merged.opaque,
  };
}

function launch(args, { trace = null, heap = 6144 } = {}) {
  return new Promise(resolve => {
    const env = { ...process.env };
    if (trace) Object.assign(env, { VALIDATION_TRACE_DIR: trace, VALIDATION_TEXTS_DIR: TEXTS, NODE_OPTIONS: `${process.env.NODE_OPTIONS || ''} --import ${TRACE}`.trim() });
    const child = spawn(process.execPath, [`--max-old-space-size=${heap}`, ...args], { cwd: ROOT, env });
    let out = '';
    let err = '';
    child.stdout.on('data', data => { out += data; });
    child.stderr.on('data', data => { err += data; });
    child.on('close', status => resolve({ status, out, err }));
  });
}

export const poolSize = () => Number(process.env.VALIDATION_JOBS) || Math.max(1, Math.min(Math.floor(os.cpus().length * 0.75), Math.floor(os.freemem() / 2.2e9)));

async function pool(jobs, size) {
  const queue = [...jobs];
  await Promise.all(Array.from({ length: size }, async () => { for (let job = queue.shift(); job; job = queue.shift()) await job(); }));
}

export class ValidationStore {
  constructor() {
    fs.mkdirSync(TEXTS, { recursive: true });
    this.records = readJson(path.join(STORE, 'units.json'), {});
    this.setups = readJson(path.join(STORE, 'setups.json'), {});
    this.engine = readEngine(ROOT);
    this.engineKey = engineKey(this.engine);
    this.impacts = new Map();
    this.keepEngine(this.engineKey, this.engine);
  }

  enginePath(key) { return path.join(STORE, 'engines', `${key}.json`); }

  keepEngine(key, files) { if (!fs.existsSync(this.enginePath(key))) writeJson(this.enginePath(key), files); }

  impactFrom(key) {
    if (!this.impacts.has(key)) {
      const before = key === this.engineKey ? this.engine : readJson(this.enginePath(key), null);
      this.impacts.set(key, before ? engineImpact(before, this.engine, evaluateMobTable) : { everything: 'motor anterior não guardado' });
    }
    return this.impacts.get(key);
  }

  effectiveTrace(record) {
    const sources = [record, ...record.cached.map(key => this.byCacheKey.get(key))];
    if (sources.includes(undefined)) return null;
    const join = field => [...new Set(sources.flatMap(source => source[field]))];
    return { setup: join('setup'), resolution: join('resolution'), inputs: sources.flatMap(source => source.inputs) };
  }

  mobText(inputs) {
    return inputs.map(input => gunzipSync(fs.readFileSync(path.join(TEXTS, `${input.server}.gz`))).toString('utf8').toLowerCase()).join('\n');
  }

  decide(unit) {
    const record = this.records[unit.id];
    if (!record) return { action: 'run', why: 'nunca rodou' };
    if (unit.always) return { action: 'run', why: 'abre outros programas' };
    if (!record.ok) return { action: 'run', why: 'falhou da última vez' };
    const stale = Object.entries({ ...record.files, ...unit.content }).find(([file, hash]) => (file in unit.content ? record.content[file] !== hash : fileHash(file) !== hash));
    if (stale) return { action: 'run', why: `${stale[0]} mudou` };
    const impact = this.impactFrom(record.engine);
    if (impact.same) return { action: 'reuse' };
    if (unit.browser) return { action: 'run', why: 'abre o navegador, sem rastro do motor' };
    if (record.opaque) return { action: 'run', why: record.opaque };
    const trace = this.effectiveTrace(record);
    if (!trace) return { action: 'run', why: 'sessão do cache sem registro' };
    return { ...unitDecision(impact, { ...trace, mobText: impact.mobs && impact.mobs.length ? `${unit.source || ''}\n${this.mobText(trace.inputs)}` : '' }), inputs: trace.inputs, from: record.engine };
  }

  async compareSetups(candidates, size) {
    const wanted = new Map();
    const inputKey = input => sha(`${input.server} ${input.local} ${input.options}`);
    for (const { decision } of candidates) {
      for (const input of decision.inputs) for (const engine of [decision.from, this.engineKey]) {
        const key = inputKey(input);
        if ((this.setups[engine] ||= {})[key]) continue;
        if (!wanted.has(engine)) wanted.set(engine, new Map());
        wanted.get(engine).set(key, { key, ...input });
      }
    }
    const jobs = [];
    for (const [engine, inputs] of wanted) {
      const list = [...inputs.values()];
      const parts = Math.min(size * 2, list.length);
      for (let part = 0; part < parts; part++) {
        const file = path.join(STORE, 'jobs', `${engine}-${part}.json`);
        writeJson(file, { engine: this.enginePath(engine), texts: TEXTS, inputs: list.filter((_, index) => index % parts === part) });
        jobs.push(async () => {
          const result = await launch(['tools/validation-unit.mjs', 'setups', file]);
          if (result.status !== 0) throw new Error(`setup: ${result.err.slice(-400)}`);
          Object.assign(this.setups[engine], JSON.parse(result.out));
        });
      }
    }
    await pool(jobs, size);
    for (const candidate of candidates) {
      const differs = candidate.decision.inputs.some(input => {
        const before = this.setups[candidate.decision.from][inputKey(input)];
        return !before || before.startsWith('erro') || before !== this.setups[this.engineKey][inputKey(input)];
      });
      candidate.decision = differs
        ? { action: 'run', why: `setup mudou (${candidate.decision.why})` }
        : { action: 'reuse', viaSetup: true, from: candidate.decision.from };
    }
  }

  reuse(unit, decision) {
    const record = this.records[unit.id];
    if (decision.viaSetup) record.setup = [...new Set([...record.setup, ...this.impactFrom(decision.from).functions])];
    record.engine = this.engineKey;
    if (unit.kind === 'session') {
      const key = unit.corpus.cacheKeyFor(unit.pair);
      const target = path.join(CACHE, `${key}.bin`);
      const source = path.join(CACHE, `${record.cacheKey}.bin`);
      if (key !== record.cacheKey && !fs.existsSync(target) && fs.existsSync(source)) fs.linkSync(source, target);
      this.renamed.set(record.cacheKey, key);
      record.cacheKey = key;
    }
    record.cached = record.cached.map(key => this.renamed.get(key) || key);
  }

  async run(unit) {
    const trace = path.join(STORE, 'traces', sha(unit.id));
    fs.rmSync(trace, { recursive: true, force: true });
    fs.mkdirSync(trace, { recursive: true });
    const started = Date.now();
    const result = await launch(unit.args, { trace, heap: unit.kind === 'test' ? 14336 : 6144 });
    const record = { ...mergeTraces(trace), content: unit.content, engine: this.engineKey, seconds: (Date.now() - started) / 1000, ok: result.status === 0, out: result.out + result.err };
    fs.rmSync(trace, { recursive: true, force: true });
    if (unit.kind !== 'test' && record.ok) {
      Object.assign(record, unit.kind === 'session' ? JSON.parse(result.out) : { ranking: JSON.parse(result.out) });
      record.out = '';
    }
    this.records[unit.id] = record;
  }

  save(units) {
    const ids = new Set(units.map(unit => unit.id));
    for (const id of Object.keys(this.records)) if (!ids.has(id)) delete this.records[id];
    const engines = new Set([this.engineKey, ...Object.values(this.records).map(record => record.engine)]);
    for (const key of Object.keys(this.setups)) if (!engines.has(key)) delete this.setups[key];
    for (const file of fs.readdirSync(path.join(STORE, 'engines'))) if (!engines.has(path.basename(file, '.json'))) fs.rmSync(path.join(STORE, 'engines', file));
    writeJson(path.join(STORE, 'units.json'), this.records);
    writeJson(path.join(STORE, 'setups.json'), this.setups);
    fs.rmSync(path.join(STORE, 'jobs'), { recursive: true, force: true });
    fs.rmSync(path.join(STORE, 'traces'), { recursive: true, force: true });
    const live = new Set(Object.values(this.records).map(record => record.cacheKey).filter(Boolean));
    for (const file of fs.existsSync(CACHE) ? fs.readdirSync(CACHE) : []) {
      const full = path.join(CACHE, file);
      if (!live.has(path.basename(file, '.bin')) && Date.now() - fs.statSync(full).mtimeMs > 2 * DAY) fs.rmSync(full, { force: true });
    }
  }

  async execute(units, { vocation = null, onStage = () => {} } = {}) {
    const size = poolSize();
    this.byCacheKey = new Map(Object.values(this.records).filter(record => record.cacheKey).map(record => [record.cacheKey, record]));
    this.renamed = new Map();
    const plan = units.map(unit => ({ unit, decision: this.decide(unit) }));
    const compare = plan.filter(item => item.decision.action === 'compare-setup');
    onStage(`${units.length} itens; ${plan.filter(item => item.decision.action === 'reuse').length} já provados iguais, ${compare.length} a comparar pelo setup, ${plan.filter(item => item.decision.action === 'run').length} a rodar; ${size} processos`);
    if (compare.length) await this.compareSetups(compare, size);
    for (const { unit, decision } of plan) if (decision.action === 'reuse') this.reuse(unit, decision);
    const pending = plan.filter(item => item.decision.action === 'run');
    const cost = ({ unit }) => (this.records[unit.id] ? this.records[unit.id].seconds : unit.size / 1e5);
    const known = ({ unit }) => (this.records[unit.id] ? this.records[unit.id].vocations : []);
    const needsCache = ({ unit }) => unit.kind === 'test' && (!this.records[unit.id] || this.records[unit.id].cached.length > 0);
    const stages = [];
    if (vocation) stages.push([`só ${vocation}`, pending.filter(item => known(item).includes(vocation))]);
    const rest = pending.filter(item => !(stages[0] && stages[0][1].includes(item)));
    stages.push(['o resto', rest]);
    for (const [name, items] of stages) {
      if (!items.length) continue;
      const started = Date.now();
      const order = [...items].sort((a, b) => needsCache(a) - needsCache(b) || cost(b) - cost(a));
      await pool(order.map(({ unit }) => () => this.run(unit)), size);
      onStage(`${name}: ${items.length} itens em ${((Date.now() - started) / 1000).toFixed(0)} s`, name === `só ${vocation}` ? items.map(item => item.unit) : null);
    }
    this.save(units);
    return plan;
  }
}
