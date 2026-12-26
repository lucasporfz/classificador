import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compareFailures, failureSignatures, loadKnownFailures } from './known-failures.mjs';
import { currentVersion, expectedVersion } from './engine-version.mjs';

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

const ENGINE_ROOT_ITEMS = ['app', 'brand', 'css', 'docs', 'downloads', 'img', 'js', 'logs', 'logs-ranking', 'scripts', 'tests', 'tools', 'index.html', 'index-ranking.html', 'package.json'];

function runWithEngineDir(engineDir, forwarded) {
  const source = path.resolve(engineDir, 'js');
  if (!fs.existsSync(path.join(source, 'unified-classification-engine.js'))) {
    console.error(`Uso invalido: ${source} nao tem o motor (unified-classification-engine.js).`);
    process.exit(2);
  }
  const root = path.join(ROOT, 'reports', 'engine-dir-root');
  fs.rmSync(root, { recursive: true, force: true });
  for (const item of ENGINE_ROOT_ITEMS.filter(name => fs.existsSync(path.join(ROOT, name)))) fs.cpSync(path.join(ROOT, item), path.join(root, item), { recursive: true });
  fs.cpSync(source, path.join(root, 'js'), { recursive: true });
  spawnSync(process.execPath, ['tools/engine-version.mjs', '--write'], { cwd: root, stdio: 'inherit' });
  console.log(`Motor de ${source}, em ${root}`);
  const res = spawnSync(process.execPath, ['tools/run-unified-checks.mjs', ...forwarded], { cwd: root, stdio: 'inherit', env: { ...process.env, UNIFIED_CHECKS_ENGINE_DIR: '1' } });
  process.exit(res.status ?? 3);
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

for (let index = 0; index < args.length; index++) {
  const arg = args[index];
  if (arg === '--match') {
    const value = args[++index];
    if (match !== null || !value || value.startsWith('--')) {
      console.error('Uso invalido: --match exige exatamente um substring.');
      process.exit(2);
    }
    match = value;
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
const scoped = target => match === null ? target : { ...target, args: [...target.args, '--only', match] };

const targets = [];
if (all || (modes.has('gabarito') && modes.has('invariants'))) {
  targets.push(scoped(WORKFLOW));
} else if (modes.has('gabarito')) {
  targets.push(scoped(GABARITO));
} else if (modes.has('invariants')) {
  targets.push(scoped(INVARIANTS));
}
if ((all && !process.env.UNIFIED_CHECKS_ENGINE_DIR) || modes.has('ranking')) targets.push(scoped(RANKING));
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
  const { ok, out } = run(target);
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

console.log(`\n${targets.length - failed}/${targets.length} alvos OK`);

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
