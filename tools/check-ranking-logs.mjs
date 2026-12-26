import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), '..');
const LOG_DIR = path.join(ROOT, 'logs-ranking');
const BASELINE = path.join(LOG_DIR, 'baseline.json');
const ENGINE_FILES = [
  'stats.js', 'mob-element-mods.js', 'mob-element-mods-post-2026-06-16.js', 'mob-element-mods-post-2026-08-25.js',
  'unified-session-context.js', 'unified-formulas.js', 'unified-parsing.js', 'unified-setup-inference.js',
  'unified-validation.js', 'unified-turn-resolution.js', 'unified-classification-engine.js', 'unified-main.js',
];
const MONTHS = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
const DAY = 86400000;
const KNOWN_FLAGS = ['--only', '--one', '--engine-dir', '--dates', '--list', '--write', '--results'];

export function dateConflict(text) {
  const header = /^Channel .+ saved \w+ (\w+) +(\d+) \d{2}:\d{2}:\d{2} (\d{4})/m.exec(text);
  if (!header) return null;
  const saved = Date.UTC(+header[3], MONTHS[header[1].slice(0, 3).toLowerCase()], +header[2]);
  for (const m of text.matchAll(/last visit in Tibia: (\d+)\. (\w+) (\d{4})/g)) {
    const visit = Date.UTC(+m[3], MONTHS[m[2].slice(0, 3).toLowerCase()], +m[1]);
    if (visit - saved > DAY) return { header: new Date(saved).toISOString().slice(0, 10), lastVisit: new Date(visit).toISOString().slice(0, 10) };
  }
  return null;
}

export function compareRanking(before, after) {
  const rows = [];
  for (const id of Object.keys(after).sort()) {
    const now = after[id];
    const old = before[id];
    if (!old) { rows.push({ id, isNew: true, now: now.unresolved.length }); continue; }
    const known = new Set(old.unresolved);
    const worse = now.unresolved.filter(clock => !known.has(clock));
    const oldTurns = new Map(old.turns);
    const changed = now.turns.filter(([clock, label]) => oldTurns.get(clock) !== label).length;
    if (worse.length || changed || old.unresolved.length !== now.unresolved.length) rows.push({ id, before: old.unresolved.length, now: now.unresolved.length, worse, changed });
  }
  return rows;
}

export function changedTurns(before, after) {
  const old = new Map(before.turns);
  const now = new Map(after.turns);
  return [...new Set([...old.keys(), ...now.keys()])].filter(clock => old.get(clock) !== now.get(clock)).sort()
    .map(clock => `${clock}  ${describeTurn(old.get(clock))}  →  ${describeTurn(now.get(clock))}`);
}

function describeTurn(value) {
  if (value === undefined) return 'sem turno';
  const [status, hits] = value.split('|');
  if (status !== 'resolved') return 'sem classificação';
  const counts = new Map();
  for (const hit of hits.split(',').filter(Boolean)) {
    const [component, label] = hit.split(':');
    const name = component === 'arrow' ? 'AA' : label;
    counts.set(name, (counts.get(name) || 0) + 1);
  }
  return [...counts].map(([name, count]) => `${name} ${count}`).join(' + ');
}

function pairs() {
  const files = fs.readdirSync(LOG_DIR);
  return files.filter(f => f.endsWith(' server log.txt')).map(server => {
    const stem = server.slice(0, -' server log.txt'.length);
    return { id: stem.split(' - ').pop(), server, local: files.find(f => f === `${stem} local chat.txt`) };
  }).filter(p => p.local);
}

function classifyOne(root, id) {
  const silent = { log() {}, warn() {}, error() {}, info() {}, debug() {} };
  const ctx = { console: silent, Math, JSON, Array, Object, Number, String, Map, Set, isFinite, isNaN, parseInt, parseFloat, Date, Float32Array, Int32Array };
  ctx.globalThis = ctx; ctx.window = ctx; ctx.self = ctx;
  vm.createContext(ctx);
  for (const file of ENGINE_FILES) vm.runInContext(fs.readFileSync(path.join(root, 'js', file), 'utf8'), ctx, { filename: file });
  const pair = pairs().find(p => p.id === id);
  const read = name => fs.readFileSync(path.join(LOG_DIR, name), 'utf8');
  const result = ctx.classifyWithLocalChat(read(pair.server), read(pair.local), { trace: true });
  const seen = new Map();
  const turns = [];
  const unresolved = [];
  for (const turn of result.turnTrace || []) {
    const nth = (seen.get(turn.clock) || 0) + 1;
    seen.set(turn.clock, nth);
    const clock = nth === 1 ? turn.clock : `${turn.clock}#${nth}`;
    const label = turn.lines.map(l => `${l.component}:${l.actionLabel || ''}`).join(',');
    turns.push([clock, `${turn.unifiedStatus}|${label}`]);
    if (turn.unifiedStatus !== 'resolved') unresolved.push(clock);
  }
  process.stdout.write(JSON.stringify({ unresolved, turns }));
}

function spawnOne(root, id) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['--max-old-space-size=6144', SELF, '--one', id, '--engine-dir', root]);
    let out = '';
    let err = '';
    child.stdout.on('data', d => { out += d; });
    child.stderr.on('data', d => { err += d; });
    child.on('close', code => (code === 0 ? resolve(JSON.parse(out)) : reject(new Error(`${id}: ${err.slice(-400)}`))));
  });
}

async function main() {
  const args = process.argv.slice(2);
  const unknown = args.find(arg => arg.startsWith('--') && !KNOWN_FLAGS.includes(arg));
  if (unknown) { console.error(`Flag desconhecida: ${unknown}. Use: ${KNOWN_FLAGS.join(' ')}`); process.exitCode = 2; return; }
  const value = flag => { const i = args.indexOf(flag); return i < 0 ? null : args[i + 1]; };
  const root = path.resolve(value('--engine-dir') || ROOT);
  if (value('--one')) return classifyOne(root, value('--one'));
  if (!fs.existsSync(LOG_DIR)) { console.log('logs-ranking ausente: nada a conferir. ranking ok'); return; }
  const only = value('--only');
  const list = pairs().filter(p => !only || only.split(',').some(part => p.id.includes(part)));
  if (!list.length) { console.error('Nenhum log casa com --only.'); process.exitCode = 2; return; }
  for (const p of list) {
    const conflict = dateConflict(fs.readFileSync(path.join(LOG_DIR, p.server), 'utf8'));
    if (conflict) console.log(`DATA SUSPEITA ${p.id}: cabeçalho ${conflict.header}, última visita ${conflict.lastVisit}`);
  }
  if (args.includes('--dates')) return;
  const jobs = Math.max(1, Math.min(4, Math.floor(os.freemem() / 4e9)));
  const after = value('--results') ? JSON.parse(fs.readFileSync(value('--results'), 'utf8')) : {};
  const queue = list.filter(p => !after[p.id]).sort((a, b) => fs.statSync(path.join(LOG_DIR, b.server)).size - fs.statSync(path.join(LOG_DIR, a.server)).size);
  await Promise.all(Array.from({ length: jobs }, async () => {
    for (let p = queue.shift(); p; p = queue.shift()) after[p.id] = await spawnOne(root, p.id);
  }));
  const total = Object.values(after).reduce((sum, r) => sum + r.unresolved.length, 0);
  console.log(`${list.length} logs do ranking, ${total} turnos sem classificação`);
  const hasBaseline = fs.existsSync(BASELINE);
  const before = hasBaseline ? JSON.parse(fs.readFileSync(BASELINE, 'utf8')) : {};
  if (!hasBaseline && !args.includes('--write')) { console.log('FAIL ranking sem referência: rode com --write no motor do commit aceito'); process.exitCode = 3; return; }
  const rows = compareRanking(before, after);
  for (const r of rows) {
    console.log(r.isNew ? `NOVO ${r.id}: ${r.now} sem classificação` : `MUDOU ${r.id}: ${r.before} → ${r.now} sem classificação, ${r.changed} turnos mudaram${r.worse.length ? `, PIORARAM ${r.worse.join(' ')}` : ''}`);
    if (args.includes('--list') && !r.isNew) for (const line of changedTurns(before[r.id], after[r.id])) console.log(`  ${line}`);
  }
  if (!only) for (const id of Object.keys(before)) if (!after[id]) console.log(`SUMIU ${id}: está na referência e não em logs-ranking`);
  if (args.includes('--write')) { fs.writeFileSync(BASELINE, JSON.stringify({ ...before, ...after })); console.log('baseline gravado'); return; }
  for (const r of rows) for (const clock of r.worse || []) console.log(`FAIL ranking ${r.id} ${clock}`);
  if (rows.some(r => !r.isNew && r.worse.length)) { console.log('ranking PIOROU'); process.exitCode = 3; return; }
  console.log('ranking ok');
}

if (process.argv[1] && path.resolve(process.argv[1]) === SELF) await main();
