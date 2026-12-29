import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compareFailures, failureSignatures, loadKnownFailures } from './known-failures.mjs';
import { currentVersion, expectedVersion } from './engine-version.mjs';
import { ENGINE_FILES } from './unified-corpus.mjs';
import { ValidationStore, discoverUnits } from './validation-units.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HEAP = `--max-old-space-size=${process.env.UNIFIED_CHECKS_HEAP_MB || 14336}`;

const WORKFLOW = {
  name: 'gabarito prioritario + invariantes mecanicas',
  args: ['tools/unified-validation-workflow.mjs', '--gabarito', '--invariants'],
  expect: 'sem violacao de invariante mecanico',
};

const GABARITO = {
  name: 'gabarito curado prioritario',
  args: ['tools/unified-validation-workflow.mjs', '--gabarito'],
  expect: 'gabarito-unified ok',
};

const RULE_INDEX = {
  name: 'indice de regras',
  args: ['tools/rule-index.mjs', '--check'],
  expect: 'indice de regras em dia',
};

const AUDIT_VARIANTS = {
  name: 'variantes da auditoria de folgas',
  args: ['tools/audit-tolerance-residuals.mjs', '--check-variants'],
  expect: 'não casam 0',
};

const INVARIANTS = {
  name: 'invariantes mecanicas (corpus completo, todos os regimes)',
  args: ['tools/unified-validation-workflow.mjs', '--invariants'],
  expect: 'sem violacao de invariante mecanico',
};

const RANKING = {
  name: 'logs do ranking (sem piora turno a turno)',
  args: ['tools/check-ranking-logs.mjs'],
  expect: 'ranking ok',
};

function discoverTests() {
  return fs
    .readdirSync(path.join(ROOT, 'tests'))
    .filter(f => f.endsWith('.test.mjs'))
    .sort()
    .map(f => ({ name: `tests/${f}`, args: [`tests/${f}`] }));
}

const ENGINE_ROOT_ITEMS = ['app', 'brand', 'css', 'docs', 'downloads', 'img', 'js', 'logs', 'logs-ranking', 'scripts', 'tests', 'tools', 'wrapped', 'index.html', 'index-ranking.html', 'package.json'];

function runWithEngineDir(engineDir, forwarded) {
  const source = path.resolve(engineDir, 'js');
  if (!fs.existsSync(path.join(source, 'unified-classification-engine.js'))) {
    console.error(`Uso invalido: ${source} nao tem o motor (unified-classification-engine.js).`);
    process.exit(2);
  }
  const root = path.join(ROOT, 'reports', 'engine-dir-root');
  const cacheLink = path.join(root, 'reports', 'unified-cache');
  if (fs.existsSync(cacheLink) && fs.lstatSync(cacheLink).isSymbolicLink()) fs.unlinkSync(cacheLink);
  fs.rmSync(root, { recursive: true, force: true });
  for (const item of ENGINE_ROOT_ITEMS.filter(name => fs.existsSync(path.join(ROOT, name)))) fs.cpSync(path.join(ROOT, item), path.join(root, item), { recursive: true });
  for (const file of [...ENGINE_FILES, 'js/unified-main.js']) if (fs.existsSync(path.join(engineDir, file))) fs.copyFileSync(path.join(engineDir, file), path.join(root, file));
  fs.mkdirSync(path.join(ROOT, 'reports', 'unified-cache'), { recursive: true });
  fs.mkdirSync(path.join(root, 'reports', 'unified-dump'), { recursive: true });
  fs.symlinkSync(path.join(ROOT, 'reports', 'unified-cache'), cacheLink, 'junction');
  const latest = path.join('reports', 'unified-dump', 'latest');
  if (fs.existsSync(path.join(ROOT, latest))) fs.cpSync(path.join(ROOT, latest), path.join(root, latest), { recursive: true });
  spawnSync(process.execPath, ['tools/engine-version.mjs', '--write'], { cwd: root, stdio: 'inherit' });
  console.log(`Motor de ${source}, em ${root}`);
  const res = spawnSync(process.execPath, ['tools/run-unified-checks.mjs', ...forwarded], { cwd: root, stdio: 'inherit', env: { ...process.env, UNIFIED_CHECKS_ENGINE_DIR: '1', VALIDATION_STORE: path.join(ROOT, 'reports', 'validation') } });
  process.exit(res.status ?? 3);
}

function sessionDrift(store, units) {
  const accepted = path.join(ROOT, 'reports', 'unified-dump', 'latest', 'dump-unified.txt');
  if (!fs.existsSync(accepted)) return null;
  const known = new Set(fs.readFileSync(accepted, 'utf8').split('\n').filter(Boolean));
  const keyOf = line => line.replace(/ st=.*$/, '');
  const before = new Map([...known].map(line => [keyOf(line), line]));
  return units.filter(unit => unit.kind === 'session' && store.records[unit.id].lines)
    .flatMap(unit => store.records[unit.id].lines.filter(line => !known.has(line) && !line.endsWith(' ERR log_too_short')).map(line => ({ before: before.get(keyOf(line)) || 'turno novo', after: line })));
}

function printChangedTurns(changed) {
  if (!changed) { console.log('Sem fotografia aceita: turnos alterados de logs/ não comparados'); return; }
  console.log(`Turnos alterados em logs/: ${changed.length}`);
  for (const turn of changed) console.log(`  - ${turn.before}\n  + ${turn.after}`);
}

async function checkUnits() {
  const units = discoverUnits();
  const store = new ValidationStore();
  if (fromScratch) store.records = {};
  await store.execute(units, {
    vocation,
    onStage(message, first) {
      console.log(`[${elapsed()}] ${message}`);
      if (!first) return;
      printChangedTurns(sessionDrift(store, first));
      for (const unit of first.filter(item => !store.records[item.id].ok)) console.log(`  falhou: ${unit.id}`);
    },
  });
  const outcomes = new Map(units.filter(unit => unit.kind === 'test').map(unit => [unit.id, { ok: store.records[unit.id].ok, out: store.records[unit.id].out }]));
  const broken = units.filter(unit => unit.kind !== 'test' && !store.records[unit.id].ok);
  if (broken.length) {
    console.error(`Classificação interrompida:\n${broken.map(unit => `  ${unit.id}: ${store.records[unit.id].out.slice(-300)}`).join('\n')}`);
    process.exit(3);
  }
  const rankingFile = path.join(ROOT, 'reports', 'ranking-results.json');
  fs.mkdirSync(path.dirname(rankingFile), { recursive: true });
  fs.writeFileSync(rankingFile, JSON.stringify(Object.fromEntries(units.filter(unit => unit.kind === 'ranking').map(unit => [unit.id.slice('ranking '.length), store.records[unit.id].ranking]))));
  return { outcomes, rankingFile, changed: sessionDrift(store, units) };
}

function run(target) {
  const res = spawnSync(process.execPath, [HEAP, ...target.args], {
    cwd: ROOT,
    encoding: 'utf8',
    env: process.env,
  });
  const out = (res.stdout || '') + (res.stderr || '');
  let ok = res.status === 0;
  if (ok && target.expect && !out.includes(target.expect)) {
    ok = false;
    console.error(`  esperava a marca "${target.expect}" na saida, nao encontrada`);
  }
  return { ok, out };
}

const args = process.argv.slice(2);
const engineFlag = args.indexOf('--engine-dir');
if (engineFlag >= 0) {
  const [, engineDir] = args.splice(engineFlag, 2);
  if (!engineDir || engineDir.startsWith('--')) {
    console.error('Uso invalido: --engine-dir exige uma pasta.');
    process.exit(2);
  }
  runWithEngineDir(engineDir, args);
}
const validModes = new Set(['--gabarito', '--invariants', '--tests', '--ranking']);
const modes = new Set();
let match = null;
let vocation = null;
let fromScratch = false;

for (let index = 0; index < args.length; index++) {
  const arg = args[index];
  if (arg === '--match') {
    const value = args[++index];
    if (match !== null || !value || value.startsWith('--')) {
      console.error('Uso invalido: --match exige exatamente um substring.');
      process.exit(2);
    }
    match = value;
  } else if (arg === '--vocation') {
    vocation = args[++index];
    if (!['knight', 'paladin', 'sorcerer', 'druid', 'monk'].includes(vocation)) {
      console.error('Uso invalido: --vocation exige knight, paladin, sorcerer, druid ou monk.');
      process.exit(2);
    }
  } else if (arg === '--from-scratch') {
    fromScratch = true;
  } else if (validModes.has(arg)) {
    modes.add(arg.slice(2));
  } else {
    console.error(`Flag desconhecida: ${arg}`);
    process.exit(2);
  }
}

if (match !== null && modes.size !== 1) {
  console.error('Uso invalido: --match exige exatamente um modo: --gabarito, --invariants, --tests ou --ranking.');
  process.exit(2);
}

if (currentVersion() !== expectedVersion()) {
  console.error('Versao do motor desatualizada, nada foi rodado. Rode: node tools/engine-version.mjs --write');
  process.exit(2);
}

const all = modes.size === 0;
if (!all && (vocation || fromScratch)) {
  console.error('Uso invalido: --vocation e --from-scratch valem só na validação completa, sem modo.');
  process.exit(2);
}
const started = Date.now();
const elapsed = () => `${((Date.now() - started) / 60000).toFixed(1)} min`;
const checked = all ? await checkUnits() : null;
const scoped = target => match === null ? target : { ...target, args: [...target.args, '--only', match] };

const targets = [];
if (all || (modes.has('gabarito') && modes.has('invariants'))) {
  targets.push(scoped(WORKFLOW));
} else if (modes.has('gabarito')) {
  targets.push(scoped(GABARITO));
} else if (modes.has('invariants')) {
  targets.push(scoped(INVARIANTS));
}
if (all) targets.push({ ...RANKING, args: [...RANKING.args, '--list', '--results', checked.rankingFile], show: true });
else if (modes.has('ranking')) targets.push(scoped(RANKING));
if (all || modes.has('tests')) {
  targets.push(...[RULE_INDEX, ...(process.env.UNIFIED_CHECKS_ENGINE_DIR ? [] : [AUDIT_VARIANTS]), ...discoverTests()].filter(target => match === null || target.name.includes(match)));
}

if (!targets.length) {
  console.error(`Nada a rodar${match === null ? '' : ` para o filtro: ${match}`}.`);
  process.exit(2);
}

let failed = 0;
const signaturesByTarget = new Map();
for (const target of targets) {
  process.stdout.write(`▶ ${target.name}\n`);
  const { ok, out } = (checked && checked.outcomes.get(target.name)) || run(target);
  if (target.show) console.log(out.split('\n').filter(line => /MUDOU|^ {2}\d|NOVO|logs do ranking/.test(line)).join('\n'));
  const signatures = failureSignatures(target.name, out, ok);
  if (signatures.length) signaturesByTarget.set(target.name, signatures);
  if (ok) {
    console.log(`  OK`);
  } else {
    failed += 1;
    console.error(`  FALHOU`);
    console.error(out.split('\n').map(l => `    ${l}`).join('\n'));
  }
}

console.log(`\n${targets.length - failed}/${targets.length} alvos OK${all ? ` em ${elapsed()}` : ''}`);
if (checked) printChangedTurns(checked.changed);

const { fresh, stillKnown, gone } = compareFailures({
  signaturesByTarget,
  known: loadKnownFailures(ROOT),
  ran: new Set(targets.map(target => target.name)),
  complete: match === null,
});
console.log(`Falhas conhecidas presentes: ${stillKnown.length}`);
console.log(`FALHAS NOVAS: ${fresh.length}`);
for (const item of fresh) console.log(`  - ${item.signature}`);
if (gone.length) {
  console.log(`CONHECIDAS QUE SUMIRAM: ${gone.length} (atualizar tools/known-failures.json)`);
  for (const entry of gone) console.log(`  - ${entry.signature}`);
}
process.exit(fresh.length ? 3 : failed ? 1 : 0);
