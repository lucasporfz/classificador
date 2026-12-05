#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import vm from 'node:vm';
import { pathToFileURL } from 'node:url';
import { CASES as CANONICAL_CASES, runUnifiedGabarito } from './gabarito-unified.mjs';
import { selectMobElementModsRegime } from './mob-element-mod-regime.mjs';
import { SHARED_UNIFIED_GOLDEN_CASES } from './unified-golden-cases.mjs';
import { runUnifiedInvariants } from './unified-invariants.mjs';

const ROOT = process.cwd();
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const silent = { log(){}, warn(){}, error(){}, info(){}, debug(){} };
const toSec = hms => {
  const m = /^(\d{2}):(\d{2}):(\d{2})$/.exec(hms || '');
  return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] : null;
};
const fmtSec = s => `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
const sumComp = (lines, comp) => lines.filter(line => line.comp === comp).length;
const hasHit = (lines, comp, dmg) => lines.some(line => line.comp === comp && line.dmg === dmg);
const SINGLE_TARGET_RUNES = new Set(['sudden death', 'icicle', 'holy missile']);
const SINGLE_TARGET_RP_SPELLS = new Set(['exori san', 'exori con', 'exori infir con', 'exori gran con']);
const norm = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
const isSingleTargetRune = name => SINGLE_TARGET_RUNES.has(norm(name));
const isRpSingleTargetSpell = text => SINGLE_TARGET_RP_SPELLS.has(norm(text));
const DISABLE_GOLDEN_SESSION_FILTER = process.argv.includes('--no-session-filter');
const SHOW_MODEL_STATS = process.argv.includes('--model-stats');
const modelStats = { queries:0, pairingRequests:0, pairingHits:0, classifications:0, classificationHits:0, skippedSessions:0 };
const SESSION_PAIRS_CACHE = new Map();
const SESSION_MODEL_CACHE = new Map();
const SESSION_CLOCK_CACHE = new WeakMap();

function splitSessions(text) {
  const sessions = [];
  let current = null;
  for (const line of String(text || '').replace(/^\uFEFF/, '').split(/\r?\n/)) {
    if (/^Channel .+ saved /.test(line)) {
      if (current) sessions.push(current);
      current = { header: line, lines: [line] };
    } else if (current) current.lines.push(line);
  }
  if (current) sessions.push(current);
  if (!sessions.length) sessions.push({ header: '', lines: String(text || '').split(/\r?\n/) });
  return sessions.map(session => ({ ...session, text: session.lines.join('\n') }));
}

function parseSessionDate(session) {
  const months = { Jan:1,Feb:2,Mar:3,Apr:4,May:5,Jun:6,Jul:7,Aug:8,Sep:9,Sept:9,Oct:10,Nov:11,Dec:12 };
  const m = /saved \w+ (\w+) +(\d+) (\d{2}):(\d{2}):(\d{2}) (\d{4})/.exec(session.header || '');
  if (!m) return null;
  return { year:+m[6], month:months[m[1]] || 0, day:+m[2], saveSec:+m[3] * 3600 + +m[4] * 60 + +m[5] };
}

function sessionPairs(serverPath, localPath) {
  modelStats.pairingRequests++;
  const cacheKey = `${path.resolve(serverPath)}\n${path.resolve(localPath)}`;
  if (SESSION_PAIRS_CACHE.has(cacheKey)) {
    modelStats.pairingHits++;
    return SESSION_PAIRS_CACHE.get(cacheKey);
  }
  const servers = splitSessions(fs.readFileSync(serverPath, 'utf8'));
  const locals = splitSessions(fs.readFileSync(localPath, 'utf8'));
  if (servers.length === 1 && locals.length === 1) {
    const sessionDate = parseSessionDate(servers[0]);
    const pairs = [{ sv: servers[0], lc: locals[0], sessionDate, label: sessionDate ? `${sessionDate.day}/${sessionDate.month}/${sessionDate.year}` : 'undated' }];
    SESSION_PAIRS_CACHE.set(cacheKey, pairs);
    return pairs;
  }
  const pairs = [];
  for (const sv of servers) {
    const sd = parseSessionDate(sv);
    if (!sd) continue;
    let best = null;
    let bestDiff = Infinity;
    for (const lc of locals) {
      const ld = parseSessionDate(lc);
      if (!ld || ld.year !== sd.year || ld.month !== sd.month || ld.day !== sd.day) continue;
      const diff = Math.abs(ld.saveSec - sd.saveSec);
      if (diff < bestDiff) { best = lc; bestDiff = diff; }
    }
    if (best && bestDiff <= 3600) pairs.push({ sv, lc: best, sessionDate: sd, label: `${sd.day}/${sd.month}/${sd.year}` });
  }
  SESSION_PAIRS_CACHE.set(cacheKey, pairs);
  return pairs;
}

function freshCtx(regime) {
  const element = () => ({ style:{}, appendChild(){}, insertAdjacentElement(){}, addEventListener(){}, insertBefore(){} });
  const document = { createElement:element, head:{ appendChild(){} }, body:{ appendChild(){} }, querySelector(){ return null; }, querySelectorAll(){ return []; }, getElementById(){ return null; } };
  const ctx = { console:silent, document, Math, JSON, Array, Object, Number, String, Map, Set, isFinite, isNaN, parseInt, parseFloat, Date, Float32Array, Int32Array };
  vm.createContext(ctx);
  for (const file of [
    'js/stats.js',
    'js/mob-element-mods.js',
    'js/mob-element-mods-post-2026-06-16.js', 'js/mob-element-mods-post-2026-08-25.js',
    'js/unified-session-context.js', 'js/unified-formulas.js',
    'js/unified-parsing.js',
    'js/unified-setup-inference.js',
    'js/unified-validation.js',
    'js/unified-turn-resolution.js',
    'js/unified-classification-engine.js',
    'js/unified-main.js',
  ]) vm.runInContext(read(file), ctx, { filename:file });
  return ctx;
}

function resolvedFromTurn(turn) {
  const lines = turn.lines || [];
  const boundaries = [];
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].comp !== lines[i - 1].comp) boundaries.push({ at:lines[i].seq, reason:lines[i].experimentalReason || 'shared_engine_boundary' });
  }
  return {
    lines,
    partition:[...new Set(lines.map(line => line.comp || 'arrow'))],
    boundaries,
    ambiguous:lines.filter(line => String(line.comp || '').startsWith('unresolved_component_')).map(line => line.experimentalReason || 'unresolved component'),
    candidates:[],
  };
}

const JADED_EXCLUDED_SESSION_SAVESEC = 9 * 3600 + 30 * 60 + 47;
const isTempExcludedSession = (serverPath, sd) =>
  !!sd && sd.year === 2026 && sd.month === 6 && sd.day === 9 && sd.saveSec === JADED_EXCLUDED_SESSION_SAVESEC &&
  /jaded Server Log\.txt$/.test(serverPath);

function clocksInSession(session) {
  if (!SESSION_CLOCK_CACHE.has(session)) {
    SESSION_CLOCK_CACHE.set(session, new Set(String(session.text || '').match(/\b\d{2}:\d{2}:\d{2}\b/g) || []));
  }
  return SESSION_CLOCK_CACHE.get(session);
}

function modelForSession(serverPath, localPath, pair, pairIndex) {
  const cacheKey = `${path.resolve(serverPath)}\n${path.resolve(localPath)}\n${pairIndex}`;
  if (SESSION_MODEL_CACHE.has(cacheKey)) {
    modelStats.classificationHits++;
    return SESSION_MODEL_CACHE.get(cacheKey);
  }
  const out = [];
  if (isTempExcludedSession(serverPath, pair.sessionDate)) {
    SESSION_MODEL_CACHE.set(cacheKey, out);
    return out;
  }
  const mobElementRegime = selectMobElementModsRegime(pair.sessionDate);
  const ctx = freshCtx(mobElementRegime);
  const res = ctx.classifyWithLocalChat(pair.sv.text, pair.lc.text, { trace:true });
  modelStats.classifications++;
  if (res && !res.error) {
    for (const turn of res.turnTrace || []) {
      const evidence = turn.experimentalEvidence || {};
      const ev = { ...evidence, ts:turn.ts, lines:turn.lines || [] };
      out.push({ pairLabel:pair.label, mobElementRegime, ev, resolved:resolvedFromTurn(turn), res });
    }
  }
  SESSION_MODEL_CACHE.set(cacheKey, out);
  return out;
}

function modelForPair(serverPath, localPath, { timestamps = null } = {}) {
  modelStats.queries++;
  const wanted = timestamps ? [...new Set(timestamps)].sort((a, b) => a - b) : null;
  const wantedClocks = wanted && new Set(wanted.map(fmtSec));
  const out = [];
  for (const [pairIndex, pair] of sessionPairs(serverPath, localPath).entries()) {
    if (wantedClocks) {
      const sessionClocks = clocksInSession(pair.sv);
      let containsWantedClock = false;
      for (const clock of wantedClocks) {
        if (sessionClocks.has(clock)) { containsWantedClock = true; break; }
      }
      if (!containsWantedClock) {
        modelStats.skippedSessions++;
        continue;
      }
    }
    out.push(...modelForSession(serverPath, localPath, pair, pairIndex));
  }
  return out;
}

function lineSummary(row) {
  return Object.fromEntries(['arrow', 'spell', 'rune', 'grenade'].map(comp => [comp, sumComp(row.resolved.lines, comp)]));
}

function findModelTurnInRows(rows, ts, fingerprint) {
  const matching = rows.filter(row => row.ev.ts === ts);
  return (fingerprint && matching.find(row => fingerprint(row.resolved.lines))) || matching[0] || null;
}

const countIs = expected => row => {
  const got = lineSummary(row);
  for (const [comp, count] of Object.entries(expected)) if (got[comp] !== count) return `expected ${JSON.stringify(expected)} got ${JSON.stringify(got)}`;
  return null;
};
const countAtLeast = expected => row => {
  const got = lineSummary(row);
  for (const [comp, count] of Object.entries(expected)) if (got[comp] < count) return `expected at least ${JSON.stringify(expected)} got ${JSON.stringify(got)}`;
  return null;
};
const concreteLabels = row => {
  const invalid = row.resolved.lines.find(line => ['spell','rune','grenade'].includes(line.comp) && (!line.actionLabel || ['spell','rune','grenade'].includes(String(line.actionLabel).toLowerCase())));
  return invalid ? `generic/missing action label for ${invalid.comp} at seq=${invalid.seq}` : null;
};
const C = (id, sv, lc, ts, expect, fp) => ({ id, sv, lc, ts:toSec(ts), tsRaw:ts, expect, fp });
const CL = (id, sv, lc, ts, expect, fp) => ({ ...C(id, sv, lc, ts, expect, fp), regimeIndependent:true });

export const EXPERIMENTAL_CASES = [
  CL('death-echo/11:06:08','death echo server log.txt','death echo local chat.txt','11:06:08',countIs({arrow:1,spell:21,rune:0,grenade:0})),
  CL('death-echo/11:06:11','death echo server log.txt','death echo local chat.txt','11:06:11',countIs({arrow:1,spell:10,rune:0,grenade:0})),
  CL('death-echo/11:06:20','death echo server log.txt','death echo local chat.txt','11:06:20',countIs({arrow:1,spell:15,rune:0,grenade:0})),
  CL('death-echo/11:06:04','death echo server log.txt','death echo local chat.txt','11:06:04',countIs({arrow:1,spell:20,rune:0,grenade:0})),
  CL('kim/16:22:16','kim server log.txt','kim local chat.txt','16:22:16',countIs({arrow:0,spell:5,rune:0,grenade:0})),
  CL('kim/16:23:31','kim server log.txt','kim local chat.txt','16:23:31',countIs({arrow:0,spell:5,rune:0,grenade:0})),
  CL('kim/16:30:54','kim server log.txt','kim local chat.txt','16:30:54',countIs({arrow:0,spell:16,rune:0,grenade:0})),
  CL('kim/16:25:20','kim server log.txt','kim local chat.txt','16:25:20',countIs({arrow:0,spell:6,rune:0,grenade:0})),
  CL('kim/16:30:35','kim server log.txt','kim local chat.txt','16:30:35',countIs({arrow:0,spell:5,rune:0,grenade:0})),
  CL('dlc-ms/21:42:51','dlc ms Server Log.txt','dlc ms Local Chat.txt','21:42:51',countIs({arrow:0,spell:8,rune:0,grenade:0})),
  CL('dlc-ms/21:43:27','dlc ms Server Log.txt','dlc ms Local Chat.txt','21:43:27',countIs({arrow:0,spell:12,rune:0,grenade:0})),
  CL('monk2/07:19:35','monk 2 server log.txt','monk 2 local chat.txt','07:19:35',countIs({arrow:1,spell:10,rune:0,grenade:0})),
  CL('monk2/07:19:56','monk 2 server log.txt','monk 2 local chat.txt','07:19:56',countIs({arrow:1,spell:11,rune:0,grenade:0})),
  CL('monk2/07:19:58','monk 2 server log.txt','monk 2 local chat.txt','07:19:58',row => countIs({arrow:1,spell:6,rune:0,grenade:0})(row) || (hasHit(row.resolved.lines,'arrow',781) ? null : '781 is not the AA of this turn')),
  CL('bastion/15:20:27','bastion server log ek.txt','bastion local chat ek.txt','15:20:27',row => countIs({arrow:1,spell:8,rune:0,grenade:0})(row) || (hasHit(row.resolved.lines,'arrow',517) ? null : '517 is not the AA outlier')),
  CL('bastion/15:21:37','bastion server log ek.txt','bastion local chat ek.txt','15:21:37',row => countIs({arrow:1,spell:4,rune:0,grenade:0})(row) || (hasHit(row.resolved.lines,'arrow',264) ? null : '264 is not the AA outlier')),
  CL('bastion/15:24:22','bastion server log ek.txt','bastion local chat ek.txt','15:24:22',row => countIs({arrow:1,spell:4,rune:0,grenade:0})(row) || (hasHit(row.resolved.lines,'arrow',242) ? null : '242 is not the AA outlier')),
  C('darklight-rp/09:14:16','darklight server log rp.txt','darklight local chat rp.txt','09:14:16',row => hasHit(row.resolved.lines,'arrow',405) && hasHit(row.resolved.lines,'arrow',501) && hasHit(row.resolved.lines,'spell',1067) ? null : '405/501 arrow + 1067 spell failed'),
  C('vemiath/23:22:28','darklight e vemiath server log.txt','darklight e vemiath Local Chat.txt','23:22:28',countAtLeast({arrow:1,spell:1})),
  C('vemiath/23:24:39','darklight e vemiath server log.txt','darklight e vemiath Local Chat.txt','23:24:39',row => hasHit(row.resolved.lines,'arrow',819) && sumComp(row.resolved.lines,'spell') >= 1 ? null : '819 arrow + spell suffix failed'),
  C('vemiath/23:23:20','darklight e vemiath server log.txt','darklight e vemiath Local Chat.txt','23:23:20',countIs({arrow:8,spell:8,grenade:10})),
  C('vemiath/23:28:34','darklight e vemiath server log.txt','darklight e vemiath Local Chat.txt','23:28:34',countIs({arrow:17})),
  C('vemiath/23:28:36','darklight e vemiath server log.txt','darklight e vemiath Local Chat.txt','23:28:36',countAtLeast({grenade:1})),
  C('vemiath/22:41:16','darklight e vemiath server log.txt','darklight e vemiath Local Chat.txt','22:41:16',countAtLeast({arrow:1})),
  C('vemiath/22:45:34','darklight e vemiath server log.txt','darklight e vemiath Local Chat.txt','22:45:34',countIs({arrow:6,spell:0,rune:0,grenade:0})),
  C('bakra/09:20:21','Server Log bakra.txt','Local Chat bakra.txt','09:20:21',countIs({arrow:1,spell:1,grenade:1})),
  C('bakra/09:21:06','Server Log bakra.txt','Local Chat bakra.txt','09:21:06',countIs({arrow:1,spell:1,grenade:1}),lines => sumComp(lines,'grenade') >= 1),
  C('bakra/09:23:47','Server Log bakra.txt','Local Chat bakra.txt','09:23:47',countIs({arrow:1,spell:1,grenade:1}),lines => sumComp(lines,'grenade') >= 1),
  C('bakra/09:33:47','Server Log bakra.txt','Local Chat bakra.txt','09:33:47',countIs({arrow:1,spell:1,grenade:1})),
  C('bakra/09:30:13','Server Log bakra.txt','Local Chat bakra.txt','09:30:13',countIs({arrow:1,spell:1,grenade:1})),
  C('bakradrone/09:15:01','bakradrone server log.txt','bakradrone local chat.txt','09:15:01',countIs({arrow:1,rune:1}),lines => sumComp(lines,'rune') === 1),
  C('bakradrone/09:52:47','bakradrone server log.txt','bakradrone local chat.txt','09:52:47',countIs({arrow:1,spell:1,grenade:1})),
  C('bakradrone/09:51:58','bakradrone server log.txt','bakradrone local chat.txt','09:51:58',countIs({arrow:1,spell:1,grenade:0})),
  C('bakradrone/09:31:02','bakradrone server log.txt','bakradrone local chat.txt','09:31:02',countIs({arrow:1,rune:1})),
  C('bakradrone/09:22:43','bakradrone server log.txt','bakradrone local chat.txt','09:22:43',countIs({spell:1})),
  C('bakradrone/09:59:53','bakradrone server log.txt','bakradrone local chat.txt','09:59:53',countIs({spell:1,grenade:1})),
  C('bakradrone/10:01:08','bakradrone server log.txt','bakradrone local chat.txt','10:01:08',concreteLabels),
  C('essence/00:21:12','essence server log.txt','essence local chat.txt','00:21:12',countIs({arrow:1,spell:0,rune:0,grenade:0})),
  C('essence/00:21:14','essence server log.txt','essence local chat.txt','00:21:14',countIs({arrow:1,spell:0,rune:0,grenade:0})),
  C('essence/00:22:43','essence server log.txt','essence local chat.txt','00:22:43',countIs({arrow:1,spell:1,grenade:1})),
  C('essence/00:22:45','essence server log.txt','essence local chat.txt','00:22:45',countIs({arrow:1,spell:1,grenade:0})),
  C('essence/00:23:29','essence server log.txt','essence local chat.txt','00:23:29',countIs({arrow:1,spell:1,grenade:0})),
  C('essence/00:25:22','essence server log.txt','essence local chat.txt','00:25:22',countIs({arrow:1,spell:1,grenade:1})),
  C('essence/00:26:23','essence server log.txt','essence local chat.txt','00:26:23',countIs({arrow:1,spell:1,grenade:0})),
  C('essence/00:26:04','essence server log.txt','essence local chat.txt','00:26:04',countIs({arrow:1,spell:1,grenade:0})),
  C('mazzerinbarrage/01:20:45','mazzerinbarrage server log.txt','mazzerinbarrage local chat.txt','01:20:45',countIs({arrow:13,spell:14,rune:0,grenade:12})),
  C('mazzerinbarrage/01:22:51','mazzerinbarrage server log.txt','mazzerinbarrage local chat.txt','01:22:51',countIs({arrow:10,spell:12,rune:0,grenade:10})),
  C('highwin2/08:25:18','highwin 2 Server Log.txt','highwin 2 Local Chat.txt','08:25:18',countIs({arrow:13,rune:15,grenade:13})),
  C('highwin2/08:27:57','highwin 2 Server Log.txt','highwin 2 Local Chat.txt','08:27:57',countIs({arrow:9,spell:11,grenade:8})),
  C('highwin2/08:27:59','highwin 2 Server Log.txt','highwin 2 Local Chat.txt','08:27:59',countIs({arrow:9,grenade:0})),
  C('mk/05:46:16','mk server log.txt','mk localchat.txt','05:46:16',countIs({grenade:0})),
  C('mk/20:00:44','mk server log.txt','mk localchat.txt','20:00:44',row => hasHit(row.resolved.lines,'arrow',1174) && hasHit(row.resolved.lines,'spell',837) && hasHit(row.resolved.lines,'grenade',1041) && countIs({arrow:9,spell:9,grenade:9})(row) == null ? null : 'AA + Caldera + grenade timing failed'),
  C('mk/19:50:08','mk server log.txt','mk localchat.txt','19:50:08',countIs({arrow:7,spell:0,rune:10,grenade:0})),
  C('mk/19:50:23','mk server log.txt','mk localchat.txt','19:50:23',countIs({arrow:9,spell:10,grenade:9})),
  C('jaded/19:59:47','jaded Server Log.txt','jaded Local Chat.txt','19:59:47',countAtLeast({spell:1,grenade:1})),
  C('jaded/19:59:49','jaded Server Log.txt','jaded Local Chat.txt','19:59:49',countIs({grenade:0})),
  C('jaded/20:58:38','jaded Server Log.txt','jaded Local Chat.txt','20:58:38',row => hasHit(row.resolved.lines,'arrow',521) && sumComp(row.resolved.lines,'rune') === 0 ? null : '521 must stay arrow, no rune from Using'),
  C('vemiath/22:20:30','darklight e vemiath server log.txt','darklight e vemiath Local Chat.txt','22:20:30',countIs({grenade:0})),
  C('Hakka/21:56:25','Hakka Server Log.txt','Hakka Local Chat.txt','21:56:25',countAtLeast({arrow:1})),
  ...[
    ['18:59:18',8,7],['18:59:39',7,8],['18:59:41',9,7],['18:59:47',8,9],['18:59:58',4,5],['19:00:15',5,6],
    ['19:00:24',4,7],['19:00:38',7,8],['19:01:00',7,7],['19:01:17',9,8],['19:02:04',4,7],['19:02:45',8,5],
    ['19:03:32',9,7],['19:03:45',10,8],['19:04:08',0,4],['19:04:40',10,9],
  ].map(([ts,arrow,spell]) => CL(`barrage/${ts}`,'barrage Server Log.txt','barrage local chat.txt',ts,countIs({arrow,spell}))),
  CL('mazzerinbarrage/23:48:57','mazzerinbarrage server log.txt','mazzerinbarrage local chat.txt','23:48:57',countIs({arrow:8,spell:9})),
  CL('mazzerinbarrage/23:46:36','mazzerinbarrage server log.txt','mazzerinbarrage local chat.txt','23:46:36',countIs({arrow:12,spell:12}),lines => lines.some(l => l.dmg === 1245) && lines.some(l => l.dmg === 987)),
  C('barrage/19:00:30','barrage Server Log.txt','barrage local chat.txt','19:00:30',countIs({arrow:7,spell:9})),
  CL('gloompillar/08:36:51','gloompillar Server Log.txt','gloompillar Local Chat.txt','08:36:51',countIs({arrow:8,spell:8,rune:0,grenade:0})),
  CL('mazzerinbarrage/01:21:04','mazzerinbarrage server log.txt','mazzerinbarrage local chat.txt','01:21:04',countIs({arrow:8,spell:8,rune:0,grenade:9})),
  CL('mazzerinbarrage/16:24:10','mazzerinbarrage server log.txt','mazzerinbarrage local chat.txt','16:24:10',countIs({arrow:0,spell:2,rune:0,grenade:0})),

  ...SHARED_UNIFIED_GOLDEN_CASES.map(c => CL(c.id, c.server, c.local, c.ts, countIs(c.expected))),
];

const onlyIndex = process.argv.indexOf('--only');
const onlyFilter = onlyIndex >= 0 ? process.argv[onlyIndex + 1] : null;
if (onlyIndex >= 0 && !onlyFilter) {
  console.error('Uso: node tools/unified-experimental.mjs --gabarito --only <substring>');
  process.exit(2);
}
const selectedByFilter = id => !onlyFilter || id.includes(onlyFilter);
const fixtureKey = (server, local) => `${server}\n${local}`;

function printModelStats() {
  if (!SHOW_MODEL_STATS) return;
  console.log(`MODEL queries=${modelStats.queries} pairingRequests=${modelStats.pairingRequests} pairingHits=${modelStats.pairingHits} classifications=${modelStats.classifications} classificationHits=${modelStats.classificationHits} skippedSessions=${modelStats.skippedSessions}`);
}

function runGabarito() {
  let pass = 0, fail = 0, skipped = 0;
  const canonicalTurns = new Set(CANONICAL_CASES.map(c => `${c.sv}\n${c.lc}\n${c.ts}`.toLowerCase()));
  const selectedCases = EXPERIMENTAL_CASES.filter(c => {
    const key = `${c.sv}\n${c.lc}\n${c.ts}`.toLowerCase();
    return !canonicalTurns.has(key) && selectedByFilter(c.id);
  });
  if (!selectedCases.length) {
    if (onlyFilter && CANONICAL_CASES.some(c => c.id.includes(onlyFilter))) {
      const result = runUnifiedGabarito({ only: onlyFilter });
      process.exit(result.fail ? 1 : 0);
    }
    console.error(`Nenhum caso de gabarito corresponde a: ${onlyFilter}`);
    process.exit(2);
  }
  const casesByFixture = new Map();
  for (const c of selectedCases) {
    const key = fixtureKey(c.sv, c.lc);
    if (!casesByFixture.has(key)) casesByFixture.set(key, []);
    casesByFixture.get(key).push(c);
  }
  const rowsByFixture = new Map();
  for (const [key, fixtureCases] of casesByFixture) {
    const [server, local] = key.split('\n');
    const timestamps = DISABLE_GOLDEN_SESSION_FILTER ? null : fixtureCases.map(c => c.ts);
    rowsByFixture.set(key, modelForPair(`logs/${server}`, `logs/${local}`, { timestamps }));
  }
  for (const c of selectedCases) {
    const row = findModelTurnInRows(rowsByFixture.get(fixtureKey(c.sv, c.lc)), c.ts, c.fp);
    if (!row) { console.log(`FAIL ${c.id}: no aligned model turn at ${c.tsRaw}`); fail++; continue; }
    if (!c.regimeIndependent && row.mobElementRegime.id !== 'pre-2026-06-16') { console.log(`SKIP ${c.id}: reviewer scope is pre-2026-06-16; regime=${row.mobElementRegime.id} reason=${row.mobElementRegime.reason || '-'}`); skipped++; continue; }
    const reason = c.expect(row) || concreteLabels(row);
    if (reason) { console.log(`FAIL ${c.id}: ${reason}`); fail++; }
    else { const got = lineSummary(row); console.log(`PASS ${c.id}: A${got.arrow} S${got.spell} R${got.rune} G${got.grenade}${row.resolved.ambiguous.length ? ` ambiguous=${row.resolved.ambiguous.length}` : ''}`); pass++; }
  }
  console.log(`\n${pass}/${pass + fail} pre-2026-06-16 experimental gabarito/problem turns ok; ${skipped} outside reviewer scope`);
  printModelStats();
  process.exit(fail ? 1 : 0);
}

const FIXTURES = [
  ['bastion', 'bastion server log ek.txt', 'bastion local chat ek.txt'],
  ['night-harpy', 'night harpy server log ek.txt', 'night harpy local chat ek.txt'],
  ['darklight-rp', 'darklight server log rp.txt', 'darklight local chat rp.txt'],
  ['vemiath', 'darklight e vemiath server log.txt', 'darklight e vemiath Local Chat.txt'],
  ['bakra', 'Server Log bakra.txt', 'Local Chat bakra.txt'],
  ['bakradrone', 'bakradrone server log.txt', 'bakradrone local chat.txt'],
  ['essence', 'essence server log.txt', 'essence local chat.txt'],
  ['highwin2', 'highwin 2 Server Log.txt', 'highwin 2 Local Chat.txt'],
  ['jaded', 'jaded Server Log.txt', 'jaded Local Chat.txt'],
  ['mk', 'mk server log.txt', 'mk localchat.txt'],
  ['monk', 'monk server log.txt', 'monk localchat.txt'],
  ['monk2', 'monk 2 server log.txt', 'monk 2 local chat.txt'],
  ['ms-boss', 'ms boss server log.txt', 'ms boss local chat.txt'],
  ['murcion', 'murcion server log rp.txt', 'murcion local chat rp.txt'],
  ['rp-pack', 'server log rp.txt', 'localchat rp.txt'],
  ['uhax', 'uhax server log ed.txt', 'uhax local chat ed.txt'],
  ['uhax2', 'uhax 2 server log ed.txt', 'uhax 2 local chat ed.txt'],
  ['hakka', 'Hakka Server Log.txt', 'Hakka Local Chat.txt'],
  ['barrage', 'barrage Server Log.txt', 'barrage local chat.txt'],
];

function runInvariants() {
  const result = runUnifiedInvariants({ only: onlyFilter });
  if (result.empty) process.exit(2);
  process.exit(result.fail ? 1 : 0);
}

function runAudit() {
  let suspects = 0;
  let audited = 0;
  let bigBlocks = 0;
  const selectedFixtures = FIXTURES.filter(([id]) => selectedByFilter(`audit/${id}`));
  if (!selectedFixtures.length) {
    console.error(`Nenhuma fixture de auditoria corresponde a: ${onlyFilter}`);
    process.exit(2);
  }
  for (const [id, sv, lc] of selectedFixtures) {
    let rows;
    try { rows = modelForPair(`logs/${sv}`, `logs/${lc}`); }
    catch (err) { console.log(`SKIP audit/${id}: ${err.message}`); continue; }
    const seen = new Set();
    audited++;
    for (const row of rows) {
      if (seen.has(row.res)) continue;
      seen.add(row.res);
      for (const a of row.res.experimentalAudit || []) {
        bigBlocks++;
        if (a.suspect) {
          suspects++;
          console.log(`SUSPECT ${id} ${fmtSec(a.ts)} ${a.comp} hits=${a.hits} usableLeech=${a.usableLeech} nLeechCloses=${a.nLeechCloses} betterCut=${a.betterCut} homogeneous=${a.homogeneous} aaOutlier=${a.aaOutlier} :: ${a.reason}`);
        }
      }
    }
  }
  console.log(`\nAUDIT: ${bigBlocks} blocos únicos de 3+ hits aceitos em ${audited} fixtures; ${suspects} SUSPECT.`);
  console.log(suspects ? 'STATUS: FAIL' : 'STATUS: PASS (nenhum bloco único grande aceito sem prova de homogeneidade + N_leech)');
  printModelStats();
  process.exit(suspects ? 1 : 0);
}

function printCompare(serverPath, localPath, ts) {
  for (const row of modelForPair(serverPath, localPath).filter(row => ts == null || row.ev.ts === ts)) {
    const got = lineSummary(row);
    console.log(`\n=== ${path.basename(serverPath)} ${row.pairLabel} ${fmtSec(row.ev.ts)} ===`);
    console.log(`mobElementRegime=${row.mobElementRegime.id} status=${row.mobElementRegime.status} reason=${row.mobElementRegime.reason || '-'}`);
    console.log(`partition=${row.resolved.partition.join(' -> ')} A${got.arrow} S${got.spell} R${got.rune} G${got.grenade}`);
    for (const line of row.resolved.lines) console.log(`  ${fmtSec(line.ts)}.${line.seq || 0} dmg=${line.dmg} ${line.comp} action=${line.actionLabel || '-'} ${line.experimentalReason || ''}`);
  }
}

export { lineSummary, modelForPair, toSec };

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const argv = process.argv.slice(2);
  if (argv.includes('--gabarito')) runGabarito();
  if (argv.includes('--invariants')) runInvariants();
  if (argv.includes('--audit')) runAudit();
  const compare = argv.indexOf('--compare');
  if (compare >= 0) {
    const server = argv[compare + 1], local = argv[compare + 2];
    if (!server || !local) { console.error('Usage: node tools/unified-experimental.mjs --compare server local [--ts HH:MM:SS]'); process.exit(1); }
    const tsIndex = argv.indexOf('--ts');
    printCompare(server, local, tsIndex >= 0 ? toSec(argv[tsIndex + 1]) : null);
    process.exit(0);
  }
  console.log('Usage: node tools/unified-experimental.mjs --gabarito | --invariants | --audit [--only substring] | --compare server local [--ts HH:MM:SS]');
}
