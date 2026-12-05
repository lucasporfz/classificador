#!/usr/bin/env node
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import process from 'node:process';
import { exclusionFor } from './unified-corpus.mjs';
const engineRootIndex = process.argv.indexOf('--engine-root');
const ROOT = engineRootIndex >= 0 ? path.resolve(process.argv[engineRootIndex + 1] || '') : process.cwd();
if (!fs.existsSync(path.join(ROOT, 'js', 'unified-classification-engine.js'))) {
  console.error(`--engine-root: ${ROOT} nao contem js/unified-classification-engine.js`); process.exit(1);
}
const read = p => fs.readFileSync(p, 'utf8');
const silent = { log(){}, warn(){}, error(){}, info(){}, debug(){} };
const ctx = { console: silent, Math, JSON, Array, Object, Number, String, Map, Set, isFinite, isNaN, parseInt, parseFloat, Date, Float32Array, Int32Array };
ctx.globalThis = ctx; ctx.window = ctx;
vm.createContext(ctx);
const WANT_MODES = process.argv.includes('--modes');
const WANT_VIRTUALS = process.argv.includes('--virtuals');
const WANT_SCORES = process.argv.includes('--scores');
const scoreCaptures = new Map();
for (const f of ['js/stats.js', 'js/mob-element-mods.js', 'js/mob-element-mods-post-2026-06-16.js', 'js/mob-element-mods-post-2026-08-25.js', 'js/unified-session-context.js', 'js/unified-formulas.js', 'js/unified-parsing.js', 'js/unified-setup-inference.js', 'js/unified-validation.js', 'js/unified-turn-resolution.js', 'js/unified-classification-engine.js']) {
  vm.runInContext(read(path.join(ROOT, f)), ctx, { filename: f });
  if (WANT_SCORES && f === 'js/unified-validation.js') {
    const original = ctx.UnifiedValidation.promotePhysicalAxisSingleBlockByLeech;
    ctx.UnifiedValidation.promotePhysicalAxisSingleBlockByLeech = candidates => {
      const result = original(candidates);
      const firstHit = candidates[0] && candidates[0].candidate.components[0].hits[0];
      if (firstHit) scoreCaptures.set(firstHit, candidates.slice());
      return result;
    };
  }
}

const HEADER_RE = /^Channel .+ saved \w+ (\w+) +(\d+) (\d+:\d+:\d+) (\d{4})/;
const MONTHS = { Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11,Sept:8 };
function splitSessions(text) {
  const sessions = []; let cur = null; const preamble = [];
  for (const line of text.replace(/^﻿/, '').split(/\r?\n/)) {
    const m = line.match(HEADER_RE);
    if (m) {
      if (cur) { cur.text = cur.lines.join('\n'); sessions.push(cur); }
      const [, mon, day, time, year] = m; const [h, mi, s] = time.split(':').map(Number);
      cur = { header: line.trim(), year:+year, month: MONTHS[mon] ?? -1, day:+day, saveSec: h*3600+mi*60+s, lines:[line] };
    } else if (cur) cur.lines.push(line);
    else preamble.push(line);
  }
  if (cur) { cur.text = cur.lines.join('\n'); sessions.push(cur); }
  if (!sessions.length) sessions.push({ header:'', year:0, month:0, day:0, saveSec:0, lines: preamble, text: preamble.join('\n') });
  return sessions;
}

const argv = process.argv.slice(2);
const sessionArgIndex = argv.indexOf('--session');
const sessionIdx = sessionArgIndex >= 0 ? +argv[sessionArgIndex + 1] : null;
const FLAGS_WITH_VALUE = new Set(['--session', '--mob-armor', '--engine-root']);
const positional = argv.filter((a, i) => !a.startsWith('--') && !FLAGS_WITH_VALUE.has(argv[i - 1]));
const [svP, lcP, tsArg, dateArg] = positional;
if (!svP || !lcP || !tsArg) {
  console.error('Uso: node tools/diag-unified-turn.mjs "logs/sv.txt" "logs/lc.txt" HH:MM:SS[,...] [DD/Mon/YYYY] [--session N]');
  process.exit(1);
}
const targets = new Set(tsArg.split(',').map(s => { const m = /^(\d\d):(\d\d):(\d\d)$/.exec(s.trim()); return m ? +m[1]*3600 + +m[2]*60 + +m[3] : null; }).filter(x => x != null));
const fmt = s => `${String(Math.floor(s/3600)).padStart(2,'0')}:${String(Math.floor((s%3600)/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;

function buildPairsByIndex(svAll, lcAll) {
  const pairs = [];
  for (const sv of svAll) {
    if (!sv.header) continue;
    const cands = lcAll.filter(lc => lc.header && lc.year === sv.year && lc.month === sv.month && lc.day === sv.day && Math.abs(lc.saveSec - sv.saveSec) <= 3600);
    if (!cands.length) continue;
    cands.sort((a, b) => Math.abs(a.saveSec - sv.saveSec) - Math.abs(b.saveSec - sv.saveSec));
    pairs.push({ sv, lc: cands[0] });
  }
  return pairs;
}
function applyKnownFixtureExclusions(svPath, pairs) {
  const serverName = path.basename(svPath);
  return pairs.filter(pair => !exclusionFor(serverName, {
    year: pair.sv.year,
    month: pair.sv.month + 1,
    day: pair.sv.day,
    saveSec: pair.sv.saveSec,
  }));
}

let svS = splitSessions(read(svP)), lcS = splitSessions(read(lcP));
let pair = null;
if (sessionIdx != null) {
  if (!Number.isInteger(sessionIdx) || sessionIdx < 0) { console.error('--session precisa ser um inteiro >= 0.'); process.exit(1); }
  let pairs = (svS.length === 1 && lcS.length === 1) ? [{ sv: svS[0], lc: lcS[0] }] : buildPairsByIndex(svS, lcS);
  pairs = applyKnownFixtureExclusions(svP, pairs);
  pair = pairs[sessionIdx] || null;
  if (!pair) {
    console.error(`--session ${sessionIdx} fora do intervalo (${pairs.length} pares encontrados: S0..S${pairs.length - 1}).`);
    process.exit(1);
  }
} else {
  if (dateArg) {
    const dm = /^(\d+)\/(\w+)\/(\d+)$/.exec(dateArg);
    if (!dm) { console.error('Data inválida (esperado DD/Mon/YYYY, ex.: 30/Jun/2026)'); process.exit(1); }
    const want = { day:+dm[1], month: MONTHS[dm[2]], year:+dm[3] };
    svS = svS.filter(s => s.year===want.year && s.month===want.month && s.day===want.day);
    lcS = lcS.filter(s => s.year===want.year && s.month===want.month && s.day===want.day);
  }
  if (svS.length === 1 && lcS.length === 1) pair = { sv: svS[0], lc: lcS[0] };
  else for (const sv of svS) for (const lc of lcS) {
    if (!sv.header || !lc.header) continue;
    if (Math.abs(lc.saveSec - sv.saveSec) > 3600) continue;
    if (!pair || Math.abs(lc.saveSec - sv.saveSec) < Math.abs(pair.lc.saveSec - pair.sv.saveSec)) pair = { sv, lc };
  }
  if (!pair) { console.error('Nenhum par de sessão sv↔lc encontrado (verifique a data, ou use --session N pra mirar por índice).'); process.exit(1); }
}
console.log(`sessão: sv save=${fmt(pair.sv.saveSec)}  lc save=${fmt(pair.lc.saveSec)}${pair.sv.header ? '  (' + pair.sv.header + ')' : ''}`);

function tablesWithArmorOverride(pre, post) {
  const i = process.argv.indexOf('--mob-armor');
  if (i < 0) return [pre, post];
  const overrides = String(process.argv[i + 1] || '').split(',').map(entry => {
    const [name, armor] = entry.split('=');
    return [String(name || '').toLowerCase().trim(), Number(armor)];
  }).filter(([name, armor]) => name && Number.isFinite(armor));
  if (!overrides.length) return [pre, post];
  const seen = new Set();
  const patch = table => {
    if (!table) return table;
    const out = Object.assign(Object.create(null), table);
    for (const [name, armor] of overrides) {
      if (!out[name]) continue;
      seen.add(name);
      out[name] = Object.freeze(Object.assign({}, out[name], { armor }));
    }
    return Object.freeze(out);
  };
  const patched = [patch(pre), patch(post)];
  for (const [name] of overrides) {
    if (!seen.has(name)) { console.error(`[--mob-armor] mob ausente das duas tabelas: ${name}`); process.exit(1); }
  }
  console.log(`--mob-armor: ${overrides.map(([n, a]) => `${n}=${a}`).join(', ')}`);
  return patched;
}

const [MODS_PRE, MODS_POST] = tablesWithArmorOverride(ctx.MOB_ELEMENT_MODS || null, ctx.MOB_ELEMENT_MODS_POST_2026_06_16 || null);

const u = ctx.UnifiedClassificationEngine.classifyUnified(pair.sv.text, pair.lc.text, {
  mobModsPre: MODS_PRE,
  mobModsPost: MODS_POST,
  strictLeech: true, maxOriginal: 6000, useFloat16Mitigation: true,
});
if (u.error) { console.error('ERRO do motor:', u.error); process.exit(1); }

for (const t of (u.turns || [])) {
  if (!targets.has(t.ts)) continue;
  console.log(`\n=== turno ${fmt(t.ts)} status=${t.status} reason=${t.reason || '-'} ===`);
  for (const c of (t.components || [])) {
    console.log(`  comp=${c.comp} label=${c.actionLabel || '-'} hits=${(c.hits || []).length} reason=${c.reason || '-'}`);
    for (const h of (c.hits || [])) {
      const p = h.evidence && h.evidence.physical;
      const flags = [h.realCrit && 'CRIT', h.onslaught && 'ONS', h.lowBlow && 'LB', h.savageBlow && 'SB', h.overkill && 'OK', h.isPrey && 'prey', h.exposeWeakness && 'EW', h.omegaActive && 'omega'].filter(Boolean).join(' ');
      const phys = p && p.interval ? ` O_fis=[${p.interval[0]},${p.interval[1]}] mod=${+(+p.mod).toFixed(4)} mit=${+(+p.mitigation).toFixed(6)} post=${p.post} armor=[${p.armorLow},${p.armorHigh}]` : '';
      console.log(`    ${fmt(h.ts)} seq=${String(h.seq || 0).padStart(5)} ${String(h.mob).padEnd(18)} dmg=${String(h.dmg).padStart(5)} ${flags.padEnd(16)}${phys}`);
    }
  }
  const rej = t.rejected || [];
  if (rej.length) {
    console.log(`  partições rejeitadas: ${rej.length}`);
    for (const r of rej) {
      const shape = r.candidate ? r.candidate.shape.join('>') : '?';
      const cuts = r.candidate ? r.candidate.cuts.join(',') : '?';
      const viols = (r.violations || []).map(v => v.reason).join('; ') || (r.ok ? 'OK(perdeu desempate)' : '?');
      console.log(`    ${shape} [${cuts}] -> ${viols}`);
    }
  }
  if (WANT_MODES) printModes(t);
  if (WANT_VIRTUALS) printVirtuals(t);
  if (WANT_SCORES) printScores(t);
}

function fmtOriginals(det) {
  const inter = det.intersection;
  if (!inter || !inter.length) return '-';
  if (!det.element && inter.length === 2) return `[${inter[0]},${inter[1]}]`;
  const shown = inter.slice(0, 8).join(',');
  return inter.length > 8 ? `${shown},…(${inter.length})` : shown;
}

function printModes(t) {
  console.log('  --modes (utevo grav san por bloco):');
  for (const c of (t.components || [])) {
    const modes = c.gravSanModeCandidates;
    if (!modes || !modes.length) { console.log(`    comp=${c.id} label=${c.actionLabel || '-'}: sem modos testados`); continue; }
    console.log(`    comp=${c.id} label=${c.actionLabel || '-'} vencedor=${c.gravSanActive}`);
    for (const m of modes) {
      const d = m.deterministic || {}; const l = m.leech || {}; const cs = l.consensus || {};
      const det = `det.ok=${!!d.ok}${d.ok ? '' : ` (${d.reason || '?'})`} original=${fmtOriginals(d)}`;
      const leech = l.usable ? `leech ok=${!!l.ok} okCount=${cs.okCount || 0} failed=${cs.failedCount || 0} cappedLow=${cs.cappedLowCount || 0}` : 'leech não usável';
      console.log(`      active=${m.active} ${det} | ${leech}`);
    }
  }
}

function printVirtuals(t) {
  const rows = [];
  for (const c of (t.components || [])) for (const h of (c.hits || [])) {
    if (!h.virtual) continue;
    const m = /^virtual_zero_charm_([^_]+)_/.exec(String(h.id || ''));
    rows.push(`    comp=${c.id} label=${c.actionLabel || '-'} charm seq=${m ? m[1] : '?'} mob=${h.mob} charm=${h.sourceCharmType || '-'} dmg=${h.sourceCharmDamage ?? '-'} id=${h.id}`);
  }
  console.log(`  --virtuals: ${rows.length ? '' : 'nenhum'}`);
  rows.forEach(r => console.log(r));
}

function scoreKeys(demoted) {
  return ['mechanicalOrder', ...(demoted ? [] : ['timing']), 'deterministicHits', 'leechFits',
    'timestampSplitPenalty', 'leechContradictions', 'grenadeRolloverPenalty', 'acausalHits',
    'actionRecencyPenalty', 'unknownHits', 'cappedLowHits', 'virtualZeroHits', 'components',
    ...(demoted ? ['timing'] : [])];
}

function printScores(t) {
  const list = scoreCaptures.get((t.hits || [])[0]);
  if (!list) { console.log('  --scores: nenhuma comparação de partições neste turno (resolvedor sem placar ou candidato único)'); return; }
  const demoted = list.some(v => v.score.timingDemoted);
  const keys = scoreKeys(demoted);
  console.log(`  --scores: ${list.length} partições válidas, ordem final do motor (1ª = vencedora); boundaryLeech par-a-par antes das chaves${demoted ? '; timing rebaixado' : ''}`);
  console.log(`    ordem: ${keys.join(' > ')} > shapeKey > cutKey`);
  list.forEach((v, i) => {
    const s = v.score;
    console.log(`    #${i + 1} ${s.shapeKey} [${s.cutKey}] ${keys.map(k => `${k}=${s[k]}`).join(' ')}`);
  });
  const chosen = t.chosen;
  if (chosen && (chosen.shapeKey !== list[0].score.shapeKey || chosen.cutKey !== list[0].score.cutKey))
    console.log(`    (atenção: vencedor final ${chosen.shapeKey} [${chosen.cutKey}] difere do 1º capturado — desempate pós-ordenação)`);
}
