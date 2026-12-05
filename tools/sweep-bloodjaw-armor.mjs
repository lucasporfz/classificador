#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

import { discoverFixturePairs } from './fixture-pairs.mjs';
import { createUnifiedContext, splitSessions, pairSessions, filterExcludedSessions, dateKey } from './unified-corpus.mjs';

const MOB = 'bloodjaw';

function arg(name, fallback = null) {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : fallback;
}

function armorValues() {
  const values = arg('--values');
  if (values) return values.split(',').map(v => +v.trim()).filter(Number.isFinite);
  const from = +arg('--from', 96);
  const to = +arg('--to', 140);
  const step = +arg('--step', 2);
  const out = [];
  for (let a = from; a <= to; a += step) out.push(a);
  return out;
}

const wantedPairs = (arg('--pairs', 'mazzerinbarrage') || '')
  .split(',').map(s => s.trim().toLowerCase()).filter(Boolean);

const context = createUnifiedContext();
const BASE = context.MOB_ELEMENT_MODS_POST_2026_06_16;
const PRE = context.MOB_ELEMENT_MODS;
if (!BASE[MOB]) throw new Error(`${MOB} ausente da tabela pos-cutoff`);

function tableWithArmor(base, armor) {
  return Object.freeze(Object.assign(Object.create(null), base, {
    [MOB]: Object.freeze(Object.assign({}, base[MOB], { armor })),
  }));
}

const pairs = discoverFixturePairs({ warn: () => {} })
  .filter(p => wantedPairs.some(w => p.label.toLowerCase().includes(w) || p.key.toLowerCase().includes(w)));
if (!pairs.length) throw new Error(`nenhum par casou com: ${wantedPairs.join(', ')}`);

const work = [];
for (const pair of pairs) {
  const sv = splitSessions(fs.readFileSync(path.join('logs', pair.server), 'utf8'));
  const lc = splitSessions(fs.readFileSync(path.join('logs', pair.local), 'utf8'));
  const sessions = filterExcludedSessions(pair.server, pairSessions(sv, lc));
  sessions.forEach((session, index) => {
    if (!new RegExp(MOB, 'i').test(session.sv.text)) return;
    work.push({ label: pair.label, index, session });
  });
}
if (!work.length) throw new Error(`nenhuma sessao com hit em ${MOB}`);

console.log(`${MOB}: ${work.length} sessoes elegiveis em ${pairs.length} par(es) — ${[...new Set(work.map(w => w.label))].join(', ')}`);
console.log(`armor atual na tabela: ${BASE[MOB].armor}, mitigation ${BASE[MOB].mitigation}\n`);

const OPTIONS = { strictLeech: true, maxOriginal: 6000, useFloat16Mitigation: true };
const rows = [];
for (const armor of armorValues()) {
  const post = tableWithArmor(BASE, armor);
  const pre = PRE && PRE[MOB] ? tableWithArmor(PRE, armor) : PRE;
  let total = 0;
  let unresolved = 0;
  const perSession = [];
  for (const item of work) {
    let result = null;
    try {
      result = context.UnifiedClassificationEngine.classifyUnified(
        item.session.sv.text, item.session.lc.text,
        { mobModsPre: pre || null, mobModsPost: post, ...OPTIONS },
      );
    } catch (_error) { }
    const turns = (result && result.turns) || [];
    const bad = turns.filter(t => t.status !== 'resolved').length;
    total += turns.length;
    unresolved += bad;
    perSession.push(`${item.label} S${item.index}=${bad}`);
  }
  rows.push({ armor, total, unresolved, perSession });
  console.log(`armor=${String(armor).padStart(3)}  sem classificacao=${String(unresolved).padStart(4)} / ${total}   ${perSession.join(' ')}`);
}

const best = Math.min(...rows.map(r => r.unresolved));
const plateau = rows.filter(r => r.unresolved === best).map(r => r.armor);
console.log(`\nminimo = ${best} turnos sem classificacao; plateau = ${plateau.join(', ')}`);
const current = rows.find(r => r.armor === BASE[MOB].armor);
if (current) console.log(`valor vigente (${BASE[MOB].armor}) = ${current.unresolved}`);
