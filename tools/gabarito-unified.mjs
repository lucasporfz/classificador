#!/usr/bin/env node
import process from 'node:process';
import { pathToFileURL } from 'node:url';

import { classificationFingerprint } from './unified-classification-fingerprint.mjs';
import { UnifiedCorpus, toSec as parseClock } from './unified-corpus.mjs';
import { SHARED_UNIFIED_GOLDEN_CASES } from './unified-golden-cases.mjs';

const counts = turn => {
  const c = { arrow:0, spell:0, rune:0, grenade:0 };
  for (const comp of turn.components || []) { const k = comp.comp || comp.kind; if (k in c) c[k] += (comp.hits || []).length; }
  return c;
};

const C = (id, sv, lc, ts, check, date) => ({ id, sv, lc, ts: parseClock(ts), tsRaw: ts, check, date });
const CN = (id, sv, lc, ts, date) => ({ id, sv, lc, ts: parseClock(ts), tsRaw: ts, noTurn: true, date });
const W = (why, c) => Array.isArray(c) ? c.map(x => W(why, x)) : { ...c, why: c.why ? `${why} ${c.why}` : why };
const sharedCountCheck = expected => turn => {
  const got = counts(turn);
  for (const [component, count] of Object.entries(expected)) {
    if (got[component] !== count) {
      return `esperado ${JSON.stringify(expected)}; got A${got.arrow} S${got.spell} R${got.rune} G${got.grenade}`;
    }
  }
  return null;
};
const seqOverkillCheck = (expected, seqs, labelPart = null) => turn => {
  const count = sharedCountCheck(expected)(turn);
  if (count) return count;
  if (labelPart) {
    const named = (turn.components || []).some(comp => String(comp.actionLabel || '').includes(labelPart));
    if (!named) return `esperado ${labelPart}; got ${(turn.components || []).map(comp => comp.actionLabel || comp.comp).join(' + ')}`;
  }
  for (const { seq, comp, overkill = false } of seqs) {
    const owner = (turn.components || []).find(c => (c.hits || []).some(h => h.seq === seq));
    if (!owner) return `seq ${seq} fora dos componentes do turno`;
    if (comp && owner.comp !== comp) return `seq ${seq} esperado em ${comp}; got ${owner.comp}`;
    const hit = owner.hits.find(h => h.seq === seq);
    if (hit.overkill !== overkill) return `seq ${seq} esperado overkill=${overkill}; got ${hit.overkill}`;
  }
  return null;
};
const beamNoAaCheck = (expectedSpellHits, labelPart) => turn => {
  const c = counts(turn);
  if (!(c.arrow === 0 && c.spell === expectedSpellHits && c.rune === 0 && c.grenade === 0)) {
    return `esperado A0 S${expectedSpellHits}; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
  }
  const spell = (turn.components || []).find(comp => comp.comp === 'spell');
  if (!spell || !String(spell.actionLabel || '').includes(labelPart)) {
    return `esperado ${labelPart}; got ${spell && spell.actionLabel || '-'}`;
  }
  const hits = (spell.hits || []).filter(h => !h.overkill && h.dmg > 0);
  const side = hits.filter(h => h.beamSide === 'side').length;
  const central = hits.filter(h => h.beamSide === 'central').length;
  return side > 0 && central > 0 ? null : `esperado beamSide side+central; got side=${side} central=${central}`;
};
const beamFinalBlockValidatedCheck = turn => {
  const spell = (turn.components || []).find(comp => comp.comp === 'spell');
  const det = spell && spell.deterministic;
  return det && det.ok && /^beam_subline_/.test(String(det.reason || ''))
    ? null
    : `esperado bloco final validado como beam; got ${det ? `${det.ok}/${det.reason}` : '-'}`;
};
const beamLinesCheck = (central, side) => turn => {
  const hits = (turn.components || []).filter(comp => comp.comp === 'spell').flatMap(comp => comp.hits || []).filter(h => !h.virtual);
  const token = h => `${h.dmg}${h.overkill ? ' OK' : ''}${h.omegaActive ? '+' : ''}`;
  const line = list => list.slice().sort().join(', ');
  const lineOf = name => line(hits.filter(h => (h.beamSide || null) === name).map(token));
  const lines = (c, s, none) => `central [${c}] lateral [${s}] sem lado [${none}]`;
  const want = lines(line(central), line(side), '');
  const got = lines(lineOf('central'), lineOf('side'), lineOf(null));
  return got === want ? null : `esperado ${want}; got ${got}`;
};
const spellNoAaCheck = (expectedSpellHits, labelPart) => turn => {
  const c = counts(turn);
  if (!(c.arrow === 0 && c.spell === expectedSpellHits && c.rune === 0 && c.grenade === 0)) {
    return `esperado A0 S${expectedSpellHits}; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
  }
  const spell = (turn.components || []).find(comp => comp.comp === 'spell');
  return spell && String(spell.actionLabel || '').includes(labelPart)
    ? null
    : `esperado ${labelPart}; got ${spell && spell.actionLabel || '-'}`;
};
const energyWaveWithoutHealingRuneCheck = turn => {
  const c = counts(turn);
  if (!(c.arrow === 0 && c.spell === 1 && c.rune === 0 && c.grenade === 0)) {
    return `esperado A0 S1; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
  }
  const spell = (turn.components || []).find(comp => comp.comp === 'spell');
  if (!spell || !String(spell.actionLabel || '').includes('Energy Wave (exevo vis hur)')) {
    return `esperado Energy Wave (exevo vis hur); got ${spell && spell.actionLabel || '-'}`;
  }
  const healingRune = (turn.components || []).find(comp =>
    comp.comp === 'rune' && /ultimate healing/i.test(String(comp.actionLabel || '')));
  return healingRune ? 'Ultimate Healing não pode nomear componente de dano' : null;
};
const componentActionAtCheck = (expected, comp, expectedActionClock) => turn => {
  const c = counts(turn);
  for (const [component, count] of Object.entries(expected)) {
    if (c[component] !== count) {
      return `esperado ${JSON.stringify(expected)}; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
    }
  }
  const block = (turn.components || []).find(x => (x.comp || x.kind) === comp);
  if (!block) return `esperado componente ${comp} presente; ausente`;
  const clock = block.action && block.action.clock || null;
  return clock === expectedActionClock
    ? null
    : `esperado acao de ${comp} em ${expectedActionClock}; got ${clock || '-'}`;
};
const deathEchoStagesCheck = (primary, echo, omegaSeqs = null) => turn => {
  const spell = (turn.components || []).find(comp => comp.comp === 'spell');
  const hits = (spell && spell.hits) || [];
  const gotPrimary = hits.filter(h => h.multiStageStage === 'primary').length;
  const gotEcho = hits.filter(h => h.multiStageStage === 'echo').length;
  if (gotPrimary !== primary || gotEcho !== echo) return `esperado blast/eco ${primary}/${echo}; got ${gotPrimary}/${gotEcho}`;
  return omegaSeqs ? omegaSeqsCheck(omegaSeqs)(turn) : null;
};
const omegaSeqsCheck = seqs => turn => {
  const got = (turn.components || []).flatMap(comp => comp.hits || []).filter(h => h.omegaActive).map(h => h.seq).sort((a, b) => a - b);
  return got.join(',') === seqs.slice().sort((a, b) => a - b).join(',') ? null : `esperado omega em ${seqs.join(',')}; got ${got.join(',') || '-'}`;
};
const arrowSeqCheck = seqs => turn => {
  const arrow = (turn.components || []).find(comp => comp.comp === 'arrow');
  const got = ((arrow && arrow.hits) || []).map(h => h.seq);
  return got.join(',') === seqs.join(',') ? null : `esperado AA seq ${seqs.join(',')}; got ${got.join(',') || '-'}`;
};
const spellWithAaCheck = (expectedArrowHits, expectedSpellHits, labelPart, expectedBeam = null) => turn => {
  const c = counts(turn);
  if (!(c.arrow === expectedArrowHits && c.spell === expectedSpellHits && c.rune === 0 && c.grenade === 0)) {
    return `esperado A${expectedArrowHits} S${expectedSpellHits}; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
  }
  const spell = (turn.components || []).find(comp => comp.comp === 'spell');
  if (!spell || !String(spell.actionLabel || '').includes(labelPart)) {
    return `esperado ${labelPart}; got ${spell && spell.actionLabel || '-'}`;
  }
  if (expectedBeam) {
    const central = (spell.hits || []).filter(h => h.beamSide === 'central').length;
    const side = (spell.hits || []).filter(h => h.beamSide === 'side').length;
    if (central !== expectedBeam.central || side !== expectedBeam.side) {
      return `esperado beam central=${expectedBeam.central} side=${expectedBeam.side}; got central=${central} side=${side}`;
    }
  }
  return null;
};
const grenadeWithAaSpellCheck = (expectedArrowHits, expectedSpellHits, expectedGrenadeHits, spellLabelPart, expectedGrenadeTimestamps, requiredGrenadeSeqs) => turn => {
  const c = counts(turn);
  if (!(c.arrow === expectedArrowHits && c.spell === expectedSpellHits && c.rune === 0 && c.grenade === expectedGrenadeHits)) {
    return `esperado A${expectedArrowHits} S${expectedSpellHits} G${expectedGrenadeHits}; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
  }
  const spell = (turn.components || []).find(comp => comp.comp === 'spell');
  if (!spell || !String(spell.actionLabel || '').includes(spellLabelPart)) {
    return `esperado ${spellLabelPart}; got ${spell && spell.actionLabel || '-'}`;
  }
  const grenade = (turn.components || []).find(comp => comp.comp === 'grenade');
  if (!grenade || !String(grenade.actionLabel || '').includes('Divine Grenade')) {
    return `esperado Divine Grenade; got ${grenade && grenade.actionLabel || '-'}`;
  }
  const timestamps = [...new Set((grenade.hits || []).filter(h => !h.virtual).map(h => h.ts))].sort((a, b) => a - b);
  if (timestamps.join(',') !== expectedGrenadeTimestamps.join(',')) {
    return `esperado timestamps de granada ${expectedGrenadeTimestamps.join(',')}; got ${timestamps.join(',')}`;
  }
  const seqs = new Set((grenade.hits || []).map(h => h.seq));
  const missingSeqs = requiredGrenadeSeqs.filter(seq => !seqs.has(seq));
  return missingSeqs.length ? `hits de rollover ausentes da granada: seq=${missingSeqs.join(',')}` : null;
};
const componentOrderCheck = expected => turn => {
  const order = (turn.components || []).filter(comp => (comp.hits || []).length).map(comp => comp.comp).join('>');
  return order === expected ? null : `esperado ${expected}; got ${order}`;
};
const savageBlowIdentityCheck = turn => {
  const base = spellWithAaCheck(1, 14, 'Death Echo')(turn);
  if (base) return base;
  const hits = (turn.components || []).flatMap(comp => comp.hits || []);
  const savage = hits.filter(h => h.savageBlow);
  if (savage.length !== 2) return `esperado 2 hits savageBlow; got ${savage.length}`;
  const mislabeled = savage.filter(h => h.lowBlow);
  return mislabeled.length ? `savageBlow marcado tambem como lowBlow em ${mislabeled.length} hits` : null;
};
export const CASES = [
  W('M-036/M-039/S-007: eight observed physical hits, no offensive action; the unobserved '
    + 'midpoint of normal/Omega charm damage cannot add slime +3%.',
  C('15 sept/03:31:24-bestiary-omega-witness', '15 sept Server Log.txt', '15 sept Local Chat.txt', '03:31:24',
    sharedCountCheck({ arrow: 8, spell: 0, rune: 0, grenade: 0 }), '15/Sep/2026')),
  ...W('M-040: testemunhas de AA físico selecionadas por leech passam a resolver sob o tier único de '
    + '0,09% nas quatro sessões do mesmo log.', [
  C('15 sept/S0/03:24:34-physical-pierce-witness', '15 sept Server Log.txt', '15 sept Local Chat.txt', '03:24:34',
    sharedCountCheck({ arrow: 6, spell: 5, rune: 0, grenade: 0 }), '15/Sep/2026'),
  C('15 sept/S1/03:31:31-physical-pierce-witness', '15 sept Server Log.txt', '15 sept Local Chat.txt', '03:31:31',
    sharedCountCheck({ arrow: 7, spell: 11, rune: 0, grenade: 0 }), '15/Sep/2026'),
  C('15 sept/S2/03:38:03-physical-pierce-witness', '15 sept Server Log.txt', '15 sept Local Chat.txt', '03:38:03',
    sharedCountCheck({ arrow: 9, spell: 9, rune: 0, grenade: 10 }), '15/Sep/2026'),
  C('15 sept/S3/04:54:33-physical-pierce-witness', '15 sept Server Log.txt', '15 sept Local Chat.txt', '04:54:33',
    sharedCountCheck({ arrow: 12, spell: 11, rune: 0, grenade: 13 }), '15/Sep/2026')]),
  W('ms boss S25: Ultimate Healing é tentativa observada, não ação ofensiva. O cast concreto de '
    + 'Energy Wave no mesmo segundo explica o único hit.',
  C('ms boss/22:19:01-energy-wave', 'ms boss server log.txt', 'ms boss local chat.txt', '22:19:01',
    energyWaveWithoutHealingRuneCheck, '13/Jun/2026')),
  W('ms boss S25: boss unitario no mesmo segundo de Energy Wave. O boss nao pode receber dois '
    + 'hits da mesma acao concreta; o primeiro hit fica como AA e o segundo como Energy Wave.',
  C('ms boss/22:20:35-aa-energy-wave', 'ms boss server log.txt', 'ms boss local chat.txt', '22:20:35',
    spellWithAaCheck(1, 1, 'Energy Wave (exevo vis hur)'), '13/Jun/2026')),
  W('D-011g: ms boss S25 não tem linha de XP. O elder bloodjaw 2130 rouba 592 de vida e 363 de mana, mais que o máximo '
    + 'de 1 alvo, e o chat tem exevo gran vis lux no mesmo segundo.',
  C('ms boss/22:18:47-beam-que-mata-sem-xp', 'ms boss server log.txt', 'ms boss local chat.txt', '22:18:47',
    spellNoAaCheck(1, 'Great Energy Beam'), '13/Jun/2026')),
  W('ms boss S4: pack multi-mob com Using concreto de Great Fireball. O primeiro cyclursus 1267 '
    + 'ONS é mecanicamente igual a outros hits da runa; posição isolada não prova AA '
    + '(H-005/V-017/V-018).',
  C('ms boss/21:37:09-great-fireball-no-aa', 'ms boss server log.txt', 'ms boss local chat.txt', '21:37:09',
    t => {
      const c = counts(t);
      if (!(c.arrow === 0 && c.spell === 0 && c.rune === 13 && c.grenade === 0)) {
        return `esperado A0 R13; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
      }
      const rune = (t.components || []).find(component => component.comp === 'rune');
      return rune && String(rune.actionLabel || '').includes('Great Fireball')
        ? null
        : `esperado Great Fireball; got ${rune && rune.actionLabel || '-'}`;
    }, '10/Jun/2026')),
  W('D-022a: o +2% de Mana Leech dos hits com EW fecha o bloco inteiro em N_leech=8; o primeiro '
    + 'hit sem EW nao deve virar AA por score parcial.',
  C('ms boss/17:10:31-great-fireball-ew-mana-leech', 'ms boss server log.txt', 'ms boss local chat.txt', '17:10:31',
    t => {
      const c = counts(t);
      const rune = (t.components || []).find(component => component.comp === 'rune');
      return c.arrow === 0 && c.spell === 0 && c.rune === 8 && c.grenade === 0
        && rune && String(rune.actionLabel || '').includes('Great Fireball')
        ? null
        : `esperado A0 R8 Great Fireball; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
    }, '11/Jun/2026')),
  W('S-014e/C-008/M-031/M-032: com AA visivel, o AA single-target esta saturado e o charm-kill '
    + 'real pertence a acao de area, mesmo quando o leech do bloco nao fecha nenhum N. Sao 7 hits '
    + 'visiveis + 1 virtual = 8.',
  C('mrowdy 2/18:26:55-energy-wave-virtual-charm-kill', 'Mrowdy Server Log 2.txt', 'Mrowdy Local Chat 2.txt', '18:26:55',
    t => {
      const c = counts(t);
      const spell = (t.components || []).find(component => component.comp === 'spell');
      const virtuals = ((spell && spell.hits) || []).filter(hit => hit.virtual).length;
      if (!(c.arrow === 1 && c.spell === 8 && c.rune === 0 && c.grenade === 0)) {
        return `esperado A1 S8; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
      }
      if (virtuals !== 1) return `esperado 1 hit virtual na spell; got ${virtuals}`;
      return String(spell.actionLabel || '').includes('Energy Wave')
        ? null
        : `esperado Energy Wave; got ${spell.actionLabel || '-'}`;
    }, '11/Jun/2026')),
  W('Controle positivo: o primeiro hit sem EW confirma N=1 por mana e rejeita N=8; D-022a nao '
    + 'apaga um AA realmente sustentado.',
  C('ms boss/17:10:33-aa-great-fireball-ew-mana-leech', 'ms boss server log.txt', 'ms boss local chat.txt', '17:10:33',
    t => {
      const c = counts(t);
      return c.arrow === 1 && c.spell === 0 && c.rune === 7 && c.grenade === 0
        ? null
        : `esperado A1 R7; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
    }, '11/Jun/2026')),
  W('Segundo caso real em que o bonus pre-cutoff de EW remove o AA fantasma.',
  C('ms boss/19:00:26-great-fireball-ew-mana-leech', 'ms boss server log.txt', 'ms boss local chat.txt', '19:00:26',
    t => {
      const c = counts(t);
      const rune = (t.components || []).find(component => component.comp === 'rune');
      return c.arrow === 0 && c.spell === 0 && c.rune === 6 && c.grenade === 0
        && rune && String(rune.actionLabel || '').includes('Great Fireball')
        ? null
        : `esperado A0 R6 Great Fireball; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
    }, '11/Jun/2026')),
  W('H-005/V-018a: D-022a melhora um hit EW do sufixo, mas o primeiro hit continua capped_low e a '
    + 'particao A1 S5 ainda possui quatro contradicoes. Reducao parcial de contradicoes nao e '
    + 'evidencia positiva de AA.',
  C('ms boss/18:12:59-energy-wave-ew-mana-no-aa', 'ms boss server log.txt', 'ms boss local chat.txt', '18:12:59',
    t => {
      const c = counts(t);
      const spell = (t.components || []).find(component => component.comp === 'spell');
      return c.arrow === 0 && c.spell === 6 && c.rune === 0 && c.grenade === 0
        && spell && String(spell.actionLabel || '').includes('Energy Wave')
        ? null
        : `esperado A0 S6 Energy Wave; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
    }, '11/Jun/2026')),
  ...W('Uma acao nomeia no maximo um componente, em no maximo um turno. Nos casos abaixo o motor '
    + 'dava a MESMA acao a dois turnos vizinhos, deixando sem dono a acao causalmente correta que '
    + 'existe no log. Ver reports/fase2-m015-diagnostico.md. ms boss S25: `Using one of 914 sudden '
    + 'death runes` em 22:19:21 (seq 574) explica o hit 1258 de 22:19:22; `Using one of 913` em '
    + '22:19:23 (seq 579) explica o 1075 de 22:19:24. M-017/M-018a: a linha Using imediatamente '
    + 'anterior ao primeiro hit DO COMPONENTE.', [
  C('ms boss/22:19:21-rune-using-anterior', 'ms boss server log.txt', 'ms boss local chat.txt', '22:19:21',
    componentActionAtCheck({ arrow: 1, spell: 0, rune: 1, grenade: 0 }, 'rune', '22:19:21'), '13/Jun/2026'),
  C('ms boss/22:19:24-rune-nao-compartilhada', 'ms boss server log.txt', 'ms boss local chat.txt', '22:19:24',
    componentActionAtCheck({ arrow: 0, spell: 0, rune: 1, grenade: 0 }, 'rune', '22:19:23'), '13/Jun/2026')]),
  ...W('uhax 4 ed S0 (08/Dez/2026): rod com ice pierce de 4% (M-040b) sob o bonus de classe Human '
    + '+5,5%. O 1o hit pequeno (118-131) e o AA da rod; o resto e a acao lancada no segundo (spell no '
    + 'Local Chat ou `Using ... avalanche` no Server Log). Sem o pierce, os pares de omega do mesmo mob '
    + 'nao fecham num original unico e o turno fica sem classificacao.', [
  C('uhax 4 ed/00:14:38-aa-strong-ice-wave', 'uhax 4 server log ed.txt', 'uhax 4 local chat ed.txt', '00:14:38',
    componentActionAtCheck({ arrow: 1, spell: 9, rune: 0, grenade: 0 }, 'spell', '00:14:39'), '08/Dec/2026'),
  C('uhax 4 ed/00:14:41-aa-avalanche', 'uhax 4 server log ed.txt', 'uhax 4 local chat ed.txt', '00:14:41',
    componentActionAtCheck({ arrow: 1, spell: 0, rune: 7, grenade: 0 }, 'rune', '00:14:41'), '08/Dec/2026'),
  C('uhax 4 ed/00:15:02-avalanche', 'uhax 4 server log ed.txt', 'uhax 4 local chat ed.txt', '00:15:02',
    componentActionAtCheck({ arrow: 0, spell: 0, rune: 16, grenade: 0 }, 'rune', '00:15:02'), '08/Dec/2026'),
  C('uhax 4 ed/00:16:43-strong-ice-wave', 'uhax 4 server log ed.txt', 'uhax 4 local chat ed.txt', '00:16:43',
    componentActionAtCheck({ arrow: 0, spell: 6, rune: 0, grenade: 0 }, 'spell', '00:16:43'), '08/Dec/2026'),
  C('uhax 4 ed/00:17:09-aa-forked-glacier', 'uhax 4 server log ed.txt', 'uhax 4 local chat ed.txt', '00:17:09',
    componentActionAtCheck({ arrow: 1, spell: 8, rune: 0, grenade: 0 }, 'spell', '00:17:09'), '08/Dec/2026'),
  C('uhax 4 ed/00:24:01-aa-eternal-winter', 'uhax 4 server log ed.txt', 'uhax 4 local chat ed.txt', '00:24:01',
    componentActionAtCheck({ arrow: 1, spell: 16, rune: 0, grenade: 0 }, 'spell', '00:24:01'), '08/Dec/2026')]),
  ...W('Marca de mana do AA e teto do Forked Glacier (V-018b, M-046; 11/Dez/2026). O AA de varinha de '
    + 'sorcerer/druid gera uma segunda linha `You gained 10 mana.` depois do leech; hit com a marca e AA. '
    + 'O Forked Glacier acerta no maximo 8 alvos, sem o + 1 de swap.', [
  C('uhax 4 ed/00:23:36-forked-glacier-teto-8', 'uhax 4 server log ed.txt', 'uhax 4 local chat ed.txt', '00:23:36',
    spellWithAaCheck(1, 8, 'Forked Glacier'), '08/Dec/2026'),
  C('uhax 4 ed/00:40:35-aa-marcado-strong-ice-wave', 'uhax 4 server log ed.txt', 'uhax 4 local chat ed.txt', '00:40:35',
    spellWithAaCheck(1, 2, 'Strong Ice Wave'), '08/Dec/2026'),
  C('kim/16:14:26-aa-marcado-sem-runa', 'kim server log.txt', 'kim local chat.txt', '16:14:26',
    sharedCountCheck({ arrow: 1, spell: 0, rune: 0, grenade: 0 }), '14/Jul/2026')]),
  ...W('V-018b: a marca de mana do AA vale tambem no golpe que mata (24/Dez/2026). dez20 21:16:39: omega bastion '
    + '118, 23 de mana, experiencia e 10 de mana. uhax 4 00:28:04: templar 135 com a marca antes da experiencia. '
    + 'abzythomas 19:03:03: o roaming dread 49 estava no eco do Death Echo anterior. nov23 a 22:47:28: o AA mata o '
    + 'unico alvo e o Great Energy Beam falado nao acerta ninguem.', [
    C('ranking sorcerer dez20/21:16:39-aa-que-mata', 'ranking sorcerer dez20 server log.txt', 'ranking sorcerer dez20 local chat.txt', '21:16:39',
      spellWithAaCheck(1, 5, 'Great Death Beam'), '20/Dec/2026'),
    C('uhax 4 ed/00:28:04-aa-que-mata', 'uhax 4 server log ed.txt', 'uhax 4 local chat ed.txt', '00:28:04',
      spellWithAaCheck(1, 12, 'Eternal Winter'), '08/Dec/2026'),
    C('abzythomas/19:03:03-aa-que-mata', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '19:03:03',
      spellWithAaCheck(1, 5, 'Energy Wave'), '20/Dec/2026'),
    C('ranking sorcerer nov23 a/22:47:28-aa-que-mata', 'ranking sorcerer nov23 a server log.txt', 'ranking sorcerer nov23 a local chat.txt', '22:47:28',
      sharedCountCheck({ arrow: 1, spell: 0, rune: 0, grenade: 0 }), '23/Nov/2026')]),
  ...W('M-017a: runa cuja contagem nao baixou e so tentativa (24/Dez/2026). 16:12:36 e 16:13:20 mostram 62 sudden '
    + 'death: a de 16:12:36 nao saiu, e o golpe 106 com a marca de mana e AA. 16:26:03 mostra 57 tres vezes e o uso '
    + 'seguinte ainda mostra 57: o golpe esquivado e AA. 16:31:09 mostra 56, o golpe 1238 e 55: a runa saiu.', [
    C('kim/16:12:36-tentativa-de-runa', 'kim server log.txt', 'kim local chat.txt', '16:12:36',
      sharedCountCheck({ arrow: 1, spell: 0, rune: 0, grenade: 0 }), '14/Jul/2026'),
    C('kim/16:26:03-tentativa-de-runa', 'kim server log.txt', 'kim local chat.txt', '16:26:03',
      sharedCountCheck({ arrow: 1, spell: 0, rune: 0, grenade: 0 }), '14/Jul/2026'),
    C('kim/16:31:09-runa-usada', 'kim server log.txt', 'kim local chat.txt', '16:31:09',
      sharedCountCheck({ arrow: 1, spell: 0, rune: 1, grenade: 0 }), '14/Jul/2026')]),
  ...W('ranking rp dez02 a S0 (02/Dez/2026): regime novo do tapete sem charm nenhum (D-030a). O tier '
    + 'sai do voto de resolucao da janela: 10% resolve 48 dos 48 turnos da janela, contra 34 com 0%. Com 0%, a '
    + 'mesma flecha de fogo da um original diferente em ripper spectre e arachnophobica (ex.: 10:28:59, 420 e '
    + '348 dao 362 e 360; com 10%, 328 e 328) e o turno fica sem classificacao.', [
  C('ranking rp dez02 a/10:28:59-tapete-10', 'ranking rp dez02 a server log.txt', 'ranking rp dez02 a local chat.txt', '10:28:59',
    sharedCountCheck({ arrow: 3, spell: 5, rune: 0, grenade: 7 }), '02/Dec/2026'),
  C('ranking rp dez02 a/10:29:27-tapete-10', 'ranking rp dez02 a server log.txt', 'ranking rp dez02 a local chat.txt', '10:29:27',
    sharedCountCheck({ arrow: 3, spell: 5, rune: 0, grenade: 5 }), '02/Dec/2026'),
  C('ranking rp dez02 a/10:29:30-tapete-10', 'ranking rp dez02 a server log.txt', 'ranking rp dez02 a local chat.txt', '10:29:30',
    sharedCountCheck({ arrow: 3, spell: 4, rune: 0, grenade: 0 }), '02/Dec/2026'),
  C('ranking rp dez02 a/10:29:32-tapete-10', 'ranking rp dez02 a server log.txt', 'ranking rp dez02 a local chat.txt', '10:29:32',
    sharedCountCheck({ arrow: 4, spell: 3, rune: 0, grenade: 0 }), '02/Dec/2026'),
  C('ranking rp dez02 a/10:30:32-tapete-10', 'ranking rp dez02 a server log.txt', 'ranking rp dez02 a local chat.txt', '10:30:32',
    sharedCountCheck({ arrow: 6, spell: 6, rune: 0, grenade: 0 }), '02/Dec/2026'),
  C('ranking rp dez02 a/10:31:33-tapete-10', 'ranking rp dez02 a server log.txt', 'ranking rp dez02 a local chat.txt', '10:31:33',
    sharedCountCheck({ arrow: 5, spell: 9, rune: 0, grenade: 0 }), '02/Dec/2026'),
  C('ranking rp dez02 a/10:32:04-tapete-10', 'ranking rp dez02 a server log.txt', 'ranking rp dez02 a local chat.txt', '10:32:04',
    sharedCountCheck({ arrow: 6, spell: 0, rune: 0, grenade: 0 }), '02/Dec/2026'),
  C('ranking rp dez02 a/10:32:06-tapete-10', 'ranking rp dez02 a server log.txt', 'ranking rp dez02 a local chat.txt', '10:32:06',
    sharedCountCheck({ arrow: 7, spell: 9, rune: 0, grenade: 9 }), '02/Dec/2026'),
  C('ranking rp dez02 a/10:33:17-tapete-10', 'ranking rp dez02 a server log.txt', 'ranking rp dez02 a local chat.txt', '10:33:17',
    sharedCountCheck({ arrow: 6, spell: 0, rune: 0, grenade: 10 }), '02/Dec/2026'),
  C('ranking rp dez02 a/10:33:19-tapete-10', 'ranking rp dez02 a server log.txt', 'ranking rp dez02 a local chat.txt', '10:33:19',
    sharedCountCheck({ arrow: 6, spell: 6, rune: 0, grenade: 0 }), '02/Dec/2026'),
  C('ranking rp dez02 a/10:33:52-tapete-10', 'ranking rp dez02 a server log.txt', 'ranking rp dez02 a local chat.txt', '10:33:52',
    sharedCountCheck({ arrow: 4, spell: 4, rune: 0, grenade: 0 }), '02/Dec/2026'),
  C('ranking rp dez02 a/10:36:21-tapete-10', 'ranking rp dez02 a server log.txt', 'ranking rp dez02 a local chat.txt', '10:36:21',
    sharedCountCheck({ arrow: 7, spell: 9, rune: 0, grenade: 0 }), '02/Dec/2026'),
  C('ranking rp dez02 a/10:36:53-tapete-10', 'ranking rp dez02 a server log.txt', 'ranking rp dez02 a local chat.txt', '10:36:53',
    sharedCountCheck({ arrow: 6, spell: 7, rune: 0, grenade: 8 }), '02/Dec/2026'),
  C('ranking rp dez02 a/10:37:57-tapete-10', 'ranking rp dez02 a server log.txt', 'ranking rp dez02 a local chat.txt', '10:37:57',
    sharedCountCheck({ arrow: 6, spell: 9, rune: 0, grenade: 0 }), '02/Dec/2026')]),
  ...W('ranking rp dez02 a S0 10:35:18: cast de utevo grav san no mesmo segundo da flecha (D-030a). A flecha '
    + '370/308 so fecha sem tapete (O = 318 nos dois mobs): saiu antes do tapete existir. Com o tier 10% da '
    + 'sessao, o segundo do cast precisa aceitar o tapete desligado.', [
  C('ranking rp dez02 a/10:35:18-segundo-do-cast', 'ranking rp dez02 a server log.txt', 'ranking rp dez02 a local chat.txt', '10:35:18',
    sharedCountCheck({ arrow: 6, spell: 11, rune: 0, grenade: 9 }), '02/Dec/2026')]),
  ...W('uhax 3 ed S1: Great Fireball em 13:44:06 e 13:44:08 — uma explosao cada.', [
  C('uhax 3 ed/13:44:07-gfb-using-anterior', 'uhax 3 server log ed.txt', 'uhax 3 local chat ed.txt', '13:44:07',
    componentActionAtCheck({ arrow: 0, spell: 0, rune: 9, grenade: 0 }, 'rune', '13:44:06'), '03/Jul/2026'),
  C('uhax 3 ed/13:44:09-gfb-nao-compartilhada', 'uhax 3 server log ed.txt', 'uhax 3 local chat ed.txt', '13:44:09',
    componentActionAtCheck({ arrow: 0, spell: 0, rune: 8, grenade: 0 }, 'rune', '13:44:08'), '03/Jul/2026')]),
  ...W('uhax 3 ed S1: existe UM so `exevo ulus tera` (13:43:54) para dois blocos. O bloco de '
    + '13:43:56 e a runa Great Fireball de 13:43:56, nao um segundo Terra Burst: normalizada por '
    + 'darklight matter, sua assinatura por-mob e 1 : 1,0033 : 0,923 : 0,803, igual a dos blocos '
    + 'GFB de :58 e :07 e distinta da do Terra Burst de :53 (1 : 1,047 : 1,001). Corrige junto a '
    + 'violacao M-012/M-013 (cast de :54 a 2s dos hits de :56).', [
  C('uhax 3 ed/13:43:53-terra-burst-nao-compartilhado', 'uhax 3 server log ed.txt', 'uhax 3 local chat ed.txt', '13:43:53',
    componentActionAtCheck({ arrow: 1, spell: 9, rune: 0, grenade: 0 }, 'spell', '13:43:54'), '03/Jul/2026'),
  C('uhax 3 ed/13:43:55-bloco-e-great-fireball', 'uhax 3 server log ed.txt', 'uhax 3 local chat ed.txt', '13:43:55',
    componentActionAtCheck({ arrow: 1, spell: 0, rune: 11, grenade: 0 }, 'rune', '13:43:56'), '03/Jul/2026')]),
  ...W('rpboss S2: `exevo tempo mas san` castada em 09:40:29 tem janela de impacto [09:40:31, '
    + '09:40:33] (M-023/M-024) e cobre o hit de 09:40:32. O `exori gran con` de 09:40:33 explica o '
    + 'hit de 09:40:33 — a resposta direta do proprio cast.', [
  C('rpboss/09:40:31-aa-granada', 'RPBOSS Server Log.txt', 'RPBOSS Local Chat.txt', '09:40:31',
    componentActionAtCheck({ arrow: 1, spell: 0, rune: 0, grenade: 1 }, 'grenade', '09:40:29'), '17/Jun/2026'),
  C('rpboss/09:40:33-spell-do-proprio-cast', 'RPBOSS Server Log.txt', 'RPBOSS Local Chat.txt', '09:40:33',
    componentActionAtCheck({ arrow: 0, spell: 1, rune: 0, grenade: 0 }, 'spell', '09:40:33'), '17/Jun/2026')]),
  ...W('bakra/jaded S5 (mesmo log): Divine Caldera e de area e atinge cada mob UMA vez por cast, '
    + 'entao o cast de 09:29:23 nao pode explicar 733 e 565 no mesmo bakragore. O hit de 09:29:24 e '
    + 'auto-ataque.', [
  C('bakra/09:29:22-caldera-nao-compartilhada', 'Server Log bakra.txt', 'Local Chat bakra.txt', '09:29:22',
    componentActionAtCheck({ arrow: 1, spell: 1, rune: 0, grenade: 0 }, 'spell', '09:29:23'), '10/Jun/2026'),
  C('bakra/09:29:24-aa', 'Server Log bakra.txt', 'Local Chat bakra.txt', '09:29:24',
    sharedCountCheck({ arrow: 1, spell: 0, rune: 0, grenade: 0 }), '10/Jun/2026'),
  C('jaded/09:29:24-aa', 'jaded Server Log.txt', 'jaded Local Chat.txt', '09:29:24',
    sharedCountCheck({ arrow: 1, spell: 0, rune: 0, grenade: 0 }), '10/Jun/2026')]),
  ...W('kim S0: M-016d — blast (889 em 16:24:29) e estagio atrasado (172 OK em 16:24:30) do MESMO '
    + 'cast 16:24:29 ficam no MESMO turno. O segundo do eco so tem overkill, entao o gate guloso de '
    + 'M-016d-1 o pulava e o eco virava turno separado com o mesmo cast.', [
  C('kim/16:24:28-death-echo-blast-e-eco', 'kim server log.txt', 'kim local chat.txt', '16:24:28',
    componentActionAtCheck({ arrow: 1, spell: 2, rune: 0, grenade: 0 }, 'spell', '16:24:29'), '14/Jul/2026'),
  CN('kim/16:24:30-eco-nao-e-turno-proprio', 'kim server log.txt', 'kim local chat.txt', '16:24:30', '14/Jul/2026')]),
  ...W('essence/Echo of Ichgahal: boss unitario, sem cast ofensivo e sem Using de runa no turno; o '
    + 'unico hit observado so pode ser AA.', [
  C('essence/00:21:12', 'essence server log.txt', 'essence local chat.txt', '00:21:12',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 0 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; }),
  C('essence/00:21:14', 'essence server log.txt', 'essence local chat.txt', '00:21:14',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 0 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })]),
  W('essence/Bakragore: a granada do cast 00:22:41 ja impactou em 00:22:43. Em 00:22:45 restam AA '
    + 'e spell do cast ofensivo do proprio timestamp.',
  C('essence/00:22:45', 'essence server log.txt', 'essence local chat.txt', '00:22:45',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 1 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S1; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('barrage: Eixo 2-físico AA × Ethereal Barrage. AA (7) cai no segundo anterior ao cast `exori '
    + 'dir moe` (:39); a Barrage (8) cai no segundo do cast. O timestamp separa os blocos (leech só '
    + 'seria necessário no mesmo segundo).',
  C('barrage/19:00:38', 'barrage Server Log.txt', 'barrage local chat.txt', '19:00:38',
    t => { const c = counts(t); return (c.arrow === 7 && c.spell === 8) ? null : `esperado A7 S8; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('barrage: cast ofensivo `exevo mas san` com bloco de 4 hits; a cardinalidade por mana leech '
    + 'confirma N_leech=4 para o componente de spell.',
  C('barrage/19:04:08', 'barrage Server Log.txt', 'barrage local chat.txt', '19:04:08',
    t => { const c = counts(t); return (c.arrow === 0 && c.spell === 4 && c.rune === 0 && c.grenade === 0) ? null : `esperado S4; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('barrage: `exevo mas san` com AA no mesmo turno. 4 AA + Caldera de 5 hits visiveis + 1 '
    + 'virtual: o `overpower charm` (544 -> XP) mata um cyclursus dentro da Caldera (S-014e, emenda '
    + 'de 25/Out/2026; era A4 S5, corrigido pelo usuario).',
  C('barrage/18:59:58', 'barrage Server Log.txt', 'barrage local chat.txt', '18:59:58',
    t => { const c = counts(t); return (c.arrow === 4 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A4 S6(5+1 virtual); got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('barrage: AA e Ethereal Barrage têm dano físico muito próximo; a fronteira correta é '
    + 'confirmada pela cardinalidade por leech, A10 antes de S9.',
  C('barrage/19:04:40', 'barrage Server Log.txt', 'barrage local chat.txt', '19:04:40',
    t => { const c = counts(t); return (c.arrow === 10 && c.spell === 9 && c.rune === 0 && c.grenade === 0) ? null : `esperado A10 S9; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('barrage: M-024/M-025 cross-turno. O cast `exevo tempo mas san` 19:00:05 explode de fato em '
    + '19:00:07 (6 hits). A janela [c+2,c+4] alcança 19:00:09 (c+4), mas o mesmo cast NÃO pode '
    + 'semear uma granada fantasma de 1 hit lá: as 9 linhas de mana provam 4 AA + 5 Ethereal '
    + 'Barrage, todos visíveis (sem hit virtual por charm).',
  C('barrage/19:00:09', 'barrage Server Log.txt', 'barrage local chat.txt', '19:00:09',
    t => { const c = counts(t); return (c.arrow === 4 && c.spell === 5 && c.rune === 0 && c.grenade === 0) ? null : `esperado A4 S5; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('barrage: guarda da explosão real do cast 19:00:05 — permanece inteira em 19:00:07 (um único '
    + 'timestamp de impacto): AA 5 + Divine Caldera 4 + Grenade 6.',
  C('barrage/19:00:07', 'barrage Server Log.txt', 'barrage local chat.txt', '19:00:07',
    t => { const c = counts(t); return (c.arrow === 5 && c.spell === 4 && c.rune === 0 && c.grenade === 6) ? null : `esperado A5 S4 G6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('gloompillar 08:34:44: o hit 681 OK em wandering pillar tem timestamp e leech (life=118, '
    + 'mana=39) do bloco de AA, nao do bloco Divine Caldera em :45. A fronteira correta respeita o '
    + 'timestamp e fecha leech limpo: A8 S8.',
  C('gloompillar/08:34:44', 'gloompillar Server Log.txt', 'gloompillar Local Chat.txt', '08:34:44',
    t => {
      const c = counts(t);
      if (!(c.arrow === 8 && c.spell === 8 && c.rune === 0 && c.grenade === 0)) return `esperado A8 S8; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
      const arrow = (t.components || []).find(comp => comp.comp === 'arrow');
      const has681 = !!(arrow && (arrow.hits || []).some(h => h.seq === 3377 && h.dmg === 681));
      return has681 ? null : 'esperado hit seq=3377 dmg=681 no componente arrow';
    })),
  ...W('fix-leech-base-vote-exact-fit (C-006): crit misto em RP. O crit e por ataque (D-007/S-008), '
    + 'entao a fronteira de crit e o corte. A partição era vetada so pela mana dos hits criticos, '
    + '+2 acima do esperado com a taxa 16%; a vida fecha exata no mesmo N, e com 16,25% (16% de '
    + 'imbuement + 1 stack de Conviction, grade de D-020) todos os hits fecham.', [
  C('gloompillar/08:35:28', 'gloompillar Server Log.txt', 'gloompillar Local Chat.txt', '08:35:28',
    t => { const c = counts(t); return (c.arrow === 3 && c.spell === 4 && c.rune === 0 && c.grenade === 0) ? null : `esperado A3 S4 (Ethereal Barrage critica); got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; }),
  C('gloompillar/08:35:50', 'gloompillar Server Log.txt', 'gloompillar Local Chat.txt', '08:35:50',
    t => { const c = counts(t); return (c.arrow === 4 && c.spell === 4 && c.rune === 0 && c.grenade === 0) ? null : `esperado A4 S4 (Ethereal Barrage critica); got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })]),
  W('mk 14/Jun: o overkill critico 245 (darklight matter) herda o bloco critico (D-012).',
  C('mk/05:47:24', 'mk server log.txt', 'mk localchat.txt', '05:47:24',
    t => { const c = counts(t); return (c.arrow === 3 && c.spell === 5 && c.rune === 0 && c.grenade === 0) ? null : `esperado A3 S5 (Divine Caldera critica); got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; }, '14/Jun/2026')),
  W('barrage: AA critico (roaming dread 1200-1243) e Caldera critica (1367) no mesmo segundo, '
    + 'niveis distintos no mesmo mob; a mana fecha com 16,25% + Void\'s Call em roaming dread.',
  C('barrage/19:04:38', 'barrage Server Log.txt', 'barrage local chat.txt', '19:04:38',
    t => { const c = counts(t); return (c.arrow === 10 && c.spell === 8 && c.rune === 0 && c.grenade === 0) ? null : `esperado A10 S8; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  C('mazzerinbarrage/01:24:44', 'mazzerinbarrage server log.txt', 'mazzerinbarrage local chat.txt', '01:24:44',
    t => { const c = counts(t); return (c.arrow === 2 && c.spell === 4 && c.rune === 0 && c.grenade === 0) ? null : `esperado A2 S4 (Divine Caldera critica); got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; }, '09/Jul/2026'),
  W('AA critico 4 (com o overkill critico 315 no prefixo) antes do Using de Great Fireball.',
  C('mazzerinbarrage/23:30:02', 'mazzerinbarrage server log.txt', 'mazzerinbarrage local chat.txt', '23:30:02',
    t => { const c = counts(t); return (c.arrow === 4 && c.spell === 0 && c.rune === 6 && c.grenade === 0) ? null : `esperado A4 R6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; }, '07/Jun/2026')),
  ...W('MECANICA LEGADA DECLARADA (Drain Body, pre-cutoff; decisao do usuario em 06/Out/2026: nao '
    + 'corrigir). A classificacao certa e A11 S13 G11 em 22:22:18 (cast `exevo tempo mas san` '
    + '22:22:16, granada ~1028 acima da Caldera ~864) e A12 R13 em 22:22:20. Mas 7 dos 11 hits da '
    + 'granada estao em criatura com Sap Strength, e Drain Body II soma +4 pp de life leech nelas '
    + '(0,5075 -> 0,5475, mana identica), o que nenhuma taxa unica de sessao fecha. Com a mana '
    + 'certa (16,25%) o bloco perde a confirmacao que a mana a 16% dava por acaso. Estes casos '
    + 'fixam o estado ACEITO, nao o correto: - 22:22:18 fica sem classificacao; - 22:22:20 herda a '
    + 'granada: os 2 hits 652 sao Great Fireball, erro conhecido. Se Drain Body vier a ser '
    + 'modelado, voltam a A11 S13 G11 e A12 R13. Ver '
    + 'reports/fix-leech-base-vote-exact-fit/3.2-patamares-de-vida.md.', [
  C('mazzerinbarrage-drain-body-legacy/22:22:18', 'mazzerinbarrage server log.txt', 'mazzerinbarrage local chat.txt', '22:22:18',
    t => { const c = counts(t); return (t.status === 'unresolved' && t.reason === 'no_valid_partition' && c.arrow === 0 && c.spell === 0 && c.rune === 0 && c.grenade === 0) ? null : `esperado unresolved/no_valid_partition (Drain Body, legado); status=${t.status} reason=${t.reason} A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; }, '07/Jun/2026'),
  C('mazzerinbarrage-drain-body-legacy/22:22:20', 'mazzerinbarrage server log.txt', 'mazzerinbarrage local chat.txt', '22:22:20',
    t => { const c = counts(t); return (c.arrow === 12 && c.spell === 0 && c.rune === 11 && c.grenade === 2) ? null : `esperado A12 R11 G2 (erro conhecido por Drain Body; correto seria A12 R13); got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; }, '07/Jun/2026')]),
  W('mazzerinbarrage S2 (grupo F, 4.1 de fix-leech-base-vote-exact-fit): no mesmo segundo, tres '
    + 'ataques com estado de crit distinto. AA critico 5, Divine Caldera nao critica 11 (`exevo mas '
    + 'san` 23:23:03) e Divine Grenade critica 8 (`exevo tempo mas san` 23:23:01, explode em c+2). '
    + 'Os niveis holy confirmam: granada acima da Caldera. Com N 5/11/8, o leech fecha nos '
    + 'patamares de vida da sessao (janela de grav san 23:23:00).',
  C('mazzerinbarrage/23:23:03', 'mazzerinbarrage server log.txt', 'mazzerinbarrage local chat.txt', '23:23:03',
    t => { const c = counts(t); return (c.arrow === 5 && c.spell === 11 && c.rune === 0 && c.grenade === 8) ? null : `esperado A5 S11 G8; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; }, '07/Jun/2026')),
  W('essence/Bakragore: boss unitario com cast `exori gran con` no timestamp. Cada componente '
    + 'fica com um hit: primeiro AA, segundo spell.',
  C('essence/00:23:29', 'essence server log.txt', 'essence local chat.txt', '00:23:29',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 1 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S1; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('essence/Bakragore: mesmo eixo boss unitario + cast ofensivo no timestamp. O bloco S2 e '
    + 'invalido por M-009; a particao valida e AA seguido de spell.',
  C('essence/00:26:23', 'essence server log.txt', 'essence local chat.txt', '00:26:23',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 1 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S1; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('mk 10/Jun/2026 19:49-19:55: sem cast ofensivo; `Using great fireball` fixa a fronteira. '
    + 'Antes da linha de runa: AA critado; depois: runa nao critada compativel, confirmada por '
    + 'N_leech=10.',
  C('mk/19:50:08', 'mk server log.txt', 'mk localchat.txt', '19:50:08',
    t => { const c = counts(t); return (c.arrow === 7 && c.spell === 0 && c.rune === 10 && c.grenade === 0) ? null : `esperado A7 R10; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('mk 10/Jun/2026 19:49-19:55: cast ofensivo `exevo mas san` no timestamp e nenhuma linha '
    + '`Using` de runa no turno. Originais fisico e holy separam AA e Caldera em dois blocos '
    + 'contiguos.',
  C('mk/19:49:46', 'mk server log.txt', 'mk localchat.txt', '19:49:46',
    t => { const c = counts(t); return (c.arrow === 8 && c.spell === 10 && c.rune === 0 && c.grenade === 0) ? null : `esperado A8 S10; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('darklight e vemiath 07/Jun/2026 23:19-23:25: a linha `Using great fireball` cai dentro do '
    + 'timestamp e fixa a fronteira depois dos 6 hits de AA. O leech com/sem `utevo grav san` nao '
    + 'pode podar o corte mecanico A6 R9.',
  C('darklight-vemiath/23:21:01', 'darklight e vemiath server log.txt', 'darklight e vemiath Local Chat.txt', '23:21:01',
    t => { const c = counts(t); return (c.arrow === 6 && c.spell === 0 && c.rune === 9 && c.grenade === 0) ? null : `esperado A6 R9; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('darklight e vemiath 07/Jun/2026 22:18-22:24: prefixo de AA com enflame charm matando um alvo '
    + 'antes do dano principal visivel. O AA fecha como A6 visivel + A0 virtual por N_leech=7; o '
    + 'sufixo e Divine Caldera S5.',
  C('darklight-vemiath/22:20:24', 'darklight e vemiath server log.txt', 'darklight e vemiath Local Chat.txt', '22:20:24',
    t => { const c = counts(t); return (c.arrow === 7 && c.spell === 5 && c.rune === 0 && c.grenade === 0) ? null : `esperado A7 S5; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('bastion 15:23:16 (S-014e/C-008): o overpower charm mata um skirmisher (charm+XP, '
    + 'killedTarget) que a Fierce Berserk de área também varreu. O hit dessa spell no alvo já morto '
    + 'tem dano 0 e não aparece — hit principal virtual reconhecido leech-free no resolver das 4 '
    + 'vocações single-target (hits.length>=2). => S5 (4 visíveis + 1 virtual).',
  C('bastion/15:23:16', 'bastion server log ek.txt', 'bastion local chat ek.txt', '15:23:16',
    t => { const c = counts(t); return (c.arrow === 0 && c.spell === 5 && c.rune === 0 && c.grenade === 0) ? null : `esperado A0 S5; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('M-004/H-005/D-019: com duas hipoteses igualmente compativeis, a acao fisica declarada '
    + 'preserva a ordem mecanica AA -> spell. O overkill impede usar proporcao de leech, mas nao '
    + 'apaga o desempate fisico canonico.',
  C('bastion/15:19:17-aa-before-executioners-throw', 'bastion server log ek.txt', 'bastion local chat ek.txt', '15:19:17',
    spellWithAaCheck(1, 1, "Executioner's Throw"), '13/Jun/2026')),
  W('monk 2 07:20:18 (S-014e/C-008): o enflame charm mata um skirmisher (killedTarget) que a '
    + 'Flurry of Blows de área varreu; o AA single-target (707) já gastou seu hit visível no '
    + 'marksman, então o alvo varrido a mais pertence à Flurry. => A1 S2 (612 + 1 virtual).',
  C('monk2/07:20:18', 'monk 2 server log.txt', 'monk 2 local chat.txt', '07:20:18',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 2 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S2; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('M-037: a diferença entre os originais do primeiro hit e do sufixo não prova AA em Chained '
    + 'Penance, pois a própria ação declara decay por salto.',
  C('monk2/07:19:24', 'monk 2 server log.txt', 'monk 2 local chat.txt', '07:19:24',
    t => { const c = counts(t); return (c.arrow === 0 && c.spell === 4 && c.rune === 0 && c.grenade === 0) ? null : `esperado A0 S4; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('D-023/S-014: os hits 624 e 711 fecham separadamente em N=1, enquanto o bloco fundido em N=2 '
    + 'é contradito. Área unitária continua válida (M-008).',
  C('monk2/07:19:31', 'monk 2 server log.txt', 'monk 2 local chat.txt', '07:19:31',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 1 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S1; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  ...W('Spiritual Outburst (exori gran mas nia, M-016e): estágio atrasado multiestágio com '
    + 'confirmação por cluster de leech (atribuição tardia). Isento do veto same-mob pela change '
    + 'exempt-late-stage-multistage-from-samemob-veto: o mesmo raubritter leva blast (:35) e eco '
    + '(:36) com dano distinto no mesmo cast, e isso é o comportamento declarado.', [
  C('monk2/07:19:35', 'monk 2 server log.txt', 'monk 2 local chat.txt', '07:19:35',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 10 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S10; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; }),
  C('monk2/07:19:56', 'monk 2 server log.txt', 'monk 2 local chat.txt', '07:19:56',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 11 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S11; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })]),
  W('M-016f: Sweeping Takedown bate duas vezes, a segunda com 3/4 do dano. O raubritter marksman 485 nao e '
    + 'golpe dela: a mesma criatura leva 1610 na primeira batida e 1198 na segunda.',
  C('monk2/07:20:11-aa-sweeping-takedown', 'monk 2 server log.txt', 'monk 2 local chat.txt', '07:20:11',
    spellWithAaCheck(1, 9, 'Sweeping Takedown'))),
  W('D-030a: de 30/Nov a 14/Dez/2026 o bonus de classe fica na base do leech. Com 25% e 16,25%, os quatro golpes da '
    + 'Strong Ice Wave fecham em 4 alvos (2756 da 146 de mana), e a criatura morta pelo charm logo antes e do AA.',
  C('uhax 4 ed/00:41:04-aa-morto-por-charm', 'uhax 4 server log ed.txt', 'uhax 4 local chat ed.txt', '00:41:04',
    spellWithAaCheck(1, 4, 'Strong Ice Wave'), '08/Dec/2026')),
  W('darklight e vemiath 04/Jun (pré-cutoff): sem os mods do regime, o AA físico que varia '
    + '(911/883/869) colapsava no Divine Caldera determinístico (815), violando H-001. Com os mods '
    + 'PRE expostos, a borda fica correta: AA 5 + Caldera 9. O cast `exevo mas san` vem em :27; os '
    + 'hits de :26 que variam são AA, não spell.',
  C('darklight-vemiath/22:41:26', 'darklight e vemiath server log.txt', 'darklight e vemiath Local Chat.txt', '22:41:26',
    t => { const c = counts(t); return (c.arrow === 5 && c.spell === 9 && c.rune === 0 && c.grenade === 0) ? null : `esperado A5 S9; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('darklight e vemiath 07/Jun 23:19-23:25 (crit-per-component): três componentes AoE no MESMO '
    + 'segundo — 8 AA crit (físico) + 8 Divine Caldera (holy) + 10 granada (holy). O AA crit só '
    + 'reverte (interseção não-vazia cross-mob) com o crit do AA (~1.83) inferido por buckets '
    + 'por-componente; com crit global/1 o bloco AA dava physical_intersection_empty.',
  C('darklight-vemiath/23:23:20', 'darklight e vemiath server log.txt', 'darklight e vemiath Local Chat.txt', '23:23:20',
    t => { const c = counts(t); return (c.arrow === 8 && c.spell === 8 && c.rune === 0 && c.grenade === 10) ? null : `esperado A8 S8 G10; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('mk 05:42:01 (M-031): a Divine Caldera crit (O_holy 1390) atravessa :01->:02 e é UM '
    + 'componente; não pode ser fatiada em spell+granada só porque há cast de granada na janela (a '
    + 'granada real, nível distinto, está em 05:42:03). O antigo N=13 contava o hit virtual da '
    + 'granada rejeitada; os hits reais são AA 9 + Caldera 12.',
  C('mk/05:42:01', 'mk server log.txt', 'mk localchat.txt', '05:42:01',
    t => { const c = counts(t); return (c.arrow === 9 && c.spell === 12 && c.rune === 0 && c.grenade === 0) ? null : `esperado A9 S12; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('mk 05:43:59 (S-014e): granada de 8 hits visíveis; curse/wound charm NÃO matam (seguidos de '
    + 'hit visível), então não geram hit virtual. N_leech=8, um só timestamp de impacto (05:44:00). '
    + '=> AA 12 + Caldera 13 + granada 8, sem virtual.',
  C('mk/05:43:59', 'mk server log.txt', 'mk localchat.txt', '05:43:59',
    t => { const c = counts(t); return (c.arrow === 12 && c.spell === 13 && c.rune === 0 && c.grenade === 8) ? null : `esperado A12 S13 G8; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  ...W('fix-thunder-arrow-perfect-shot-state: Perfect Shot é parte do estado determinístico de '
    + 'S-004a. Os cinco turnos deixam de misturar hits com/sem a marca, preservando a spell '
    + 'concreta e o eixo energy da munição desta sessão.', [
  C('thunder-arrow-perfect-shot-state/18:51:21', 'thunder arrow Server Log.txt', 'thunder arrow Local Chat.txt', '18:51:21',
    spellWithAaCheck(4, 5, 'Divine Caldera'), '21/Jul/2026'),
  C('thunder-arrow-perfect-shot-state/18:53:38', 'thunder arrow Server Log.txt', 'thunder arrow Local Chat.txt', '18:53:38',
    spellWithAaCheck(5, 12, 'Divine Caldera'), '21/Jul/2026')]),
  ...W('M-024/M-025/T-002: os dois hits de :51 são o rollover cronologicamente contíguo da granada '
    + 'do cast :47. O vizinho resolve A8 S12 sem reutilizar o cast.', [
  C('thunder-arrow-perfect-shot-state/18:55:49', 'thunder arrow Server Log.txt', 'thunder arrow Local Chat.txt', '18:55:49',
    grenadeWithAaSpellCheck(7, 15, 13, 'Divine Caldera', [68150, 68151], [5510, 5513]), '21/Jul/2026'),
  C('thunder-arrow-perfect-shot-state/18:55:51', 'thunder arrow Server Log.txt', 'thunder arrow Local Chat.txt', '18:55:51',
    spellWithAaCheck(8, 12, 'Divine Barrage'), '21/Jul/2026')]),
  C('thunder-arrow-perfect-shot-state/18:56:11', 'thunder arrow Server Log.txt', 'thunder arrow Local Chat.txt', '18:56:11',
    spellWithAaCheck(3, 4, 'Divine Barrage'), '21/Jul/2026'),
  C('thunder-arrow-perfect-shot-state/18:56:35', 'thunder arrow Server Log.txt', 'thunder arrow Local Chat.txt', '18:56:35',
    spellWithAaCheck(3, 4, 'Divine Caldera'), '21/Jul/2026'),
  ...W('Segundo rollover: G9 continua um único evento mecânico em :44/:45; o turno :46 perde apenas '
    + 'o prefixo da granada e fecha A7 S12 Divine Barrage, G0: 11 visiveis + 1 virtual de um oozing '
    + 'corpus morto por charm dentro da Barrage (S-014e, emenda de 25/Out/2026; era S11).', [
  C('thunder-arrow-perfect-shot-state/18:56:44', 'thunder arrow Server Log.txt', 'thunder arrow Local Chat.txt', '18:56:44',
    grenadeWithAaSpellCheck(6, 9, 9, 'Divine Caldera', [68204, 68205], [6483, 6487]), '21/Jul/2026'),
  C('thunder-arrow-perfect-shot-state/18:56:46', 'thunder arrow Server Log.txt', 'thunder arrow Local Chat.txt', '18:56:46',
    spellWithAaCheck(7, 12, 'Divine Barrage'), '21/Jul/2026')]),
  C('thunder-arrow-perfect-shot-state/18:57:33', 'thunder arrow Server Log.txt', 'thunder arrow Local Chat.txt', '18:57:33',
    spellWithAaCheck(5, 5, 'Divine Barrage'), '21/Jul/2026'),
  W('D-030/D-011a: com Grav San global em 10%, a divisão aprovada é A8 S7 G7. O hit seq 3894 '
    + 'permanece no bloco Caldera e NÃO é overkill: há poção e dano recebido antes do XP posterior. '
    + 'A granada é o nível holy distinto de sete hits em :53.',
  C('grav-san-damage-leech/jaded-21:01:52', 'jaded Server Log.txt', 'jaded Local Chat.txt', '21:01:52',
    t => {
      const baseReason = grenadeWithAaSpellCheck(8, 7, 7, 'Divine Caldera', [75713], [])(t);
      if (baseReason) return baseReason;
      const caldera = (t.components || []).find(comp =>
        comp.comp === 'spell' && String(comp.actionLabel || '').includes('Divine Caldera'));
      const hit = caldera && (caldera.hits || []).find(item => item.seq === 3894);
      if (!hit) return 'esperado seq 3894 dentro da Divine Caldera';
      return hit.overkill ? 'seq 3894 não pode ser overkill (D-011a)' : null;
    }, '10/Jun/2026')),
  ...W('Colaterais sem leech_cardinality_failed pré-cutoff, aprovados na mesma revisão humana: '
    + 'fronteiras finais sob o tier global de 10%.', [
  C('grav-san-damage-leech/jaded-21:02:30', 'jaded Server Log.txt', 'jaded Local Chat.txt', '21:02:30',
    grenadeWithAaSpellCheck(9, 11, 10, 'Divine Caldera', [75751], []), '10/Jun/2026'),
  C('grav-san-damage-leech/jaded-21:04:40', 'jaded Server Log.txt', 'jaded Local Chat.txt', '21:04:40',
    t => {
      const c = counts(t);
      if (!(c.arrow === 8 && c.spell === 0 && c.rune === 9 && c.grenade === 0)) {
        return `esperado A8 R9; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
      }
      const rune = (t.components || []).find(comp => comp.comp === 'rune');
      return rune && String(rune.actionLabel || '').includes('Thunderstorm')
        ? null
        : `esperado Thunderstorm; got ${rune && rune.actionLabel || '-'}`;
    }, '10/Jun/2026')]),
  ...W('mazzerinbarrage 09/Jul/2026: granada do cast anterior cai no prefixo do turno seguinte. '
    + 'M-023/M-025 exigem comparar a janela inteira antes de consumir o cast.', [
  C('mazzerinbarrage/01:20:45', 'mazzerinbarrage server log.txt', 'mazzerinbarrage local chat.txt', '01:20:45',
    t => { const c = counts(t); return (c.arrow === 13 && c.spell === 14 && c.rune === 0 && c.grenade === 12) ? null : `esperado G12 A13 S14; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; }, '09/Jul/2026'),
  C('mazzerinbarrage/01:22:51', 'mazzerinbarrage server log.txt', 'mazzerinbarrage local chat.txt', '01:22:51',
    t => { const c = counts(t); return (c.arrow === 10 && c.spell === 12 && c.rune === 0 && c.grenade === 10) ? null : `esperado G10 A10 S12; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; }, '09/Jul/2026')]),
  W('openspec/changes/fix-grenade-cast-turn-assignment (caso-prova): dois turnos candidatos '
    + '(cast+2 e cast+4) resolviam independentemente com o mesmo cast de granada `01:21:19`. Antes '
    + 'desta correção, `buildGrenadeCastAssignments` escolhia por hitCount do bloco granada (14 em '
    + ':23 > 12 em :21), deixando :21 sem classificação e criando uma Divine Caldera órfã de 1 hit '
    + 'em :23 (holy 1262, não bate com nenhum Caldera real da sessão). O teste comparativo de leech '
    + '(D1, estilo S-020/S-020a) mostra que o hit órfão bate muito melhor com a hipótese "fundido '
    + 'no bloco arrow contíguo" (N=13, esperado life≈111/mana≈33) do que "sozinho" (N=1, esperado '
    + 'life≈654/mana≈197; observado 99/30) — :21 é o candidato sem resíduo e vence. Ver design.md '
    + 'do change pra prova detalhada. Corte AA × Ethereal Barrage CORRIGIDO para A11 S11 G12 em '
    + '17/Set/2026 (openspec/changes/fix-physical-axis-timing-family, decisão do usuário). O '
    + 'esperado antigo (A10 S12 G12) foi gravado pela prova da POSSE da granada, não do corte, e só '
    + 'vencia pelo alinhamento cast↔bloco degenerado (V-024): cast `exori dir moe` e os 22 hits de '
    + 'AA+Barrage em `:21`, granada em `:22`. A10 tem 3 capped-low e B12 carrega 1 contradição de '
    + 'leech com folga física 4; A11/B11 fecham leech 22/22 com folga 0 (V-020, S-014/S-014e). A '
    + 'granada (G12) é a mesma nas duas leituras.',
  C('mazzerinbarrage/01:21:21', 'mazzerinbarrage server log.txt', 'mazzerinbarrage local chat.txt', '01:21:21',
    t => { const c = counts(t); return (c.arrow === 11 && c.spell === 11 && c.rune === 0 && c.grenade === 12) ? null : `esperado A11 S11 G12; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; }, '09/Jul/2026')),
  W('Guarda: o turno vizinho (:23, cast+4) continua resolvido, agora sem a granada (que pertence '
    + 'a :21) e sem o hit órfão — os 13+14=27 hits fecham como AA+Caldera puro, sem resíduo.',
  C('mazzerinbarrage/01:21:23', 'mazzerinbarrage server log.txt', 'mazzerinbarrage local chat.txt', '01:21:23',
    t => { const c = counts(t); return (c.arrow === 13 && c.spell === 14 && c.rune === 0 && c.grenade === 0) ? null : `esperado A13 S14 G0; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; }, '09/Jul/2026')),
  W('jaded 10/Jun/2026 20:00-20:01: mesmo padrão do caso-prova acima, em log e cast diferentes — '
    + 'prova que a correção não é específica de mazzerinbarrage.',
  C('jaded/20:00:29', 'jaded Server Log.txt', 'jaded Local Chat.txt', '20:00:29',
    t => { const c = counts(t); return (c.arrow === 10 && c.spell === 12 && c.rune === 0 && c.grenade === 12) ? null : `esperado A10 S12 G12; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; }, '10/Jun/2026')),
  ...W('mazzerinbarrage 30/Jun/2026 23:45-23:51 (D-007/S-008 + calibração bloodjaw armor=128): uma '
    + 'única transição não-crit→crit crava a fronteira AA×Ethereal Barrage. Com o armor manual '
    + 'antigo (100), o intervalo de original físico do bloodjaw ficava disjunto dos blockmates '
    + '(~7-12 de O) e physical_intersection_empty vetava a única partição crit-consistente => '
    + 'no_valid_partition. Corte correto = a transição de crit.', [
  C('mazzerinbarrage/23:48:31', 'mazzerinbarrage server log.txt', 'mazzerinbarrage local chat.txt', '23:48:31',
    t => { const c = counts(t); return (c.arrow === 4 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A4 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; }),
  C('mazzerinbarrage/23:49:35', 'mazzerinbarrage server log.txt', 'mazzerinbarrage local chat.txt', '23:49:35',
    t => { const c = counts(t); return (c.arrow === 3 && c.spell === 3 && c.rune === 0 && c.grenade === 0) ? null : `esperado A3 S3; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; }),
  C('mazzerinbarrage/23:50:01', 'mazzerinbarrage server log.txt', 'mazzerinbarrage local chat.txt', '23:50:01',
    t => { const c = counts(t); return (c.arrow === 4 && c.spell === 4 && c.rune === 0 && c.grenade === 0) ? null : `esperado A4 S4; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })]),
  W('jaded 10/Jun/2026 21:01:38 (D-007/S-008 em overkill): o hit 348 é overkill NÃO-crit; o flag '
    + 'de crit é legível no overkill, então ele não pode ficar no bloco crit da Divine Caldera. AA '
    + '4 (386, 266, 288, 348-OK) + Caldera 5 (crits).',
  C('jaded/21:01:38', 'jaded Server Log.txt', 'jaded Local Chat.txt', '21:01:38',
    t => { const c = counts(t); return (c.arrow === 4 && c.spell === 5 && c.rune === 0 && c.grenade === 0) ? null : `esperado A4 S5; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('mazzerinbarrage 30/Jun/2026 23:47:21 (S-014e/V12 com divine wrath): AA 2 (970 + 1091-OK '
    + 'não-crit) + Ethereal Barrage crit com 5 hits visíveis + 1 virtual — o `divine wrath charm` '
    + '(1251 -> XP) matou o 6º darklight source antes da linha da Barrage; o mana leech dos hits '
    + 'limpos fecha exato-ceil em N_leech=6. O hit `1782` logo após o charm é OUTRA instância de '
    + 'source (killedTarget tem precedência sobre o pareamento por nome). Espera S6 contando o hit '
    + 'virtual (mesma convenção do caso darklight-vemiath/22:20:24, A7 = 6 visíveis + 1 virtual).',
  C('mazzerinbarrage/23:47:21', 'mazzerinbarrage server log.txt', 'mazzerinbarrage local chat.txt', '23:47:21',
    t => { const c = counts(t); return (c.arrow === 2 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A2 S6(5+1 virtual); got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('mazzerinbarrage 17/Jun/2026 16:23-16:35 (spec unified-scorer-evidence-combination, '
    + '"Componente único do eixo físico compete com cortes AA+Barrage por leech"): 6 hits físicos '
    + 'críticos no mesmo segundo do cast `exori dir moe`. O bloco único de Ethereal Barrage '
    + '(spell[6]) fecha N_leech=6 exato (delta 0 em vida e mana, com o bônus de +10% vida da '
    + 'própria Barrage), enquanto todo corte AA+Barrage mecanicamente válido ([2,6]/[3,6]/[4,6]) e '
    + 'sistematicamente capped_low. mechanicalOrder nao pode mais descartar o componente unico '
    + 'contra cortes leech-piores. Esperado A0 S6.',
  C('mazzerinbarrage/16:23:53', 'mazzerinbarrage server log.txt', 'mazzerinbarrage local chat.txt', '16:23:53',
    t => { const c = counts(t); return (c.arrow === 0 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A0 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('mazzerinbarrage 28/Jun/2026 22:07:44 (V-025, mesmo padrao do 16:23:53): 7 hits de Ethereal '
    + 'Barrage com Expose Weakness misto, mesmo segundo do cast. Componente unico fecha leech '
    + 'limpo; cortes AA+Barrage nao. Esperado A0 S7.',
  C('mazzerinbarrage/22:07:44', 'mazzerinbarrage server log.txt', 'mazzerinbarrage local chat.txt', '22:07:44',
    t => { const c = counts(t); return (c.arrow === 0 && c.spell === 7 && c.rune === 0 && c.grenade === 0) ? null : `esperado A0 S7; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('mazzerinbarrage 28/Jun/2026 22:09:57 (S-020a): ambiguous_equal_best_partitions entre '
    + 'cuts=[2,5] e [3,5]. O hit em disputa (darklight source 772, life=157, mana=51) fica no '
    + 'nucleo baixo de leech do prefixo (147/163 vida, 48/58 mana), nao no nucleo alto dos '
    + 'overkills finais (227/246 vida, 61/66 mana). O corte fica [3,5]; desde 25/Out/2026 (emenda '
    + 'de S-014e) a Barrage tem 2 visiveis + 1 virtual: o `wound charm` (134 -> XP) mata um '
    + 'darklight matter dentro dela. Esperado A3 S3.',
  C('mazzerinbarrage/22:09:57', 'mazzerinbarrage server log.txt', 'mazzerinbarrage local chat.txt', '22:09:57',
    t => { const c = counts(t); return (c.arrow === 3 && c.spell === 3 && c.rune === 0 && c.grenade === 0) ? null : `esperado A3 S3(2+1 virtual); got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('monk 11:55:23 (V-025, prova que a regra nao e especifica de paladin/Ethereal Barrage): '
    + 'Greater Flurry of Blows (exori gran mas pug) e physical/area, mesmo gate. 4 hits '
    + '(830,712,830,830); corte antigo isolava o 712 como AA (n=1, leech previsto ~0.5, muito acima '
    + 'do observado ~0.1627); componente unico (n=4) preve 0.5*areaFactor(4) =0.1625, quase exato. '
    + 'Esperado A0 S4.',
  C('monk/11:55:23', 'monk server log.txt', 'monk localchat.txt', '11:55:23',
    t => { const c = counts(t); return (c.arrow === 0 && c.spell === 4 && c.rune === 0 && c.grenade === 0) ? null : `esperado A0 S4; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('uhax 3 30/Jun/2026 20:49:26: primeiro turno parcial, sem spell ofensiva concreta e sem Using '
    + 'de runa no recorte. A unica hipotese e arrow[7], invalida para druid por M-031/M-032; deve '
    + 'ser diagnosticavel, mas nao virar falha operacional nem classificacao inventada.',
  C('uhax3/20:49:26', 'uhax 3 server log ed.txt', 'uhax 3 local chat ed.txt', '20:49:26',
    t => (t.partialEdge === true && t.partialEdgeMissingEvidence === true && t.reason === 'partial_edge_missing_evidence')
      ? null
      : `esperado partial_edge_missing_evidence; status=${t.status} reason=${t.reason} partialEdge=${t.partialEdge} partialEdgeMissingEvidence=${t.partialEdgeMissingEvidence}`)),
  W('mazzerinbarrage 09/Jun/2026 23:21:27: mesmo fenomeno de borda do uhax3 acima, mas em Royal '
    + 'Paladin -- a unica vocacao com AA de area (M-031), onde arrow[n] nunca viola '
    + 'multiple_arrow_hits_not_allowed e a hipotese remanescente cai por '
    + 'physical_intersection_empty. O gate de A-009 deixou de exigir vocacao/razao especifica '
    + '(extend-partial-edge-missing-evidence-to-area-aa). Este caso tambem tranca a ordenacao '
    + 'cronologica (order-hits-chronologically-across-midnight): a sessao vai de 23:21:27 a '
    + '00:00:50, e ordenar por segundos-do-dia colocava os turnos pos-meia-noite primeiro, fazendo '
    + 'turns[0].partialEdge cair em 00:00:00 -- o ultimo turno cronologico. Se a ordenacao '
    + 'regredir, este caso falha antes do gate de borda. Confirmacao independente de que a borda '
    + 'levou hits: o leech dos 6 hits visiveis fecha EXATO em N_leech=9 nos dois canais e nos '
    + 'quatro mobs (darklight source 1042 -> 106/34, walking pillar 1047 -> 107/35, darklight '
    + 'matter 1131 -> 115/41 com Void\'s Call, darklight striker 1133 -> 123/37 com Vampiric '
    + 'Embrace); N=10 e contradito.',
  C('mazzerinbarrage/23:21:27', 'mazzerinbarrage server log.txt', 'mazzerinbarrage local chat.txt', '23:21:27',
    t => (t.partialEdge === true && t.partialEdgeMissingEvidence === true && t.reason === 'partial_edge_missing_evidence')
      ? null
      : `esperado partial_edge_missing_evidence; status=${t.status} reason=${t.reason} partialEdge=${t.partialEdge} partialEdgeMissingEvidence=${t.partialEdgeMissingEvidence}`,
    '09/Jun/2026')),
  W('T-007/A-009: primeiro turno do Server Log começa depois do blast inicial de Death Echo. O '
    + 'estágio atrasado não pode ser confirmado sem contraparte por M-016d-1a, e o cast de Energy '
    + 'Wave em :02 explica apenas o sufixo crítico. Não inventar componente: excluir '
    + 'operacionalmente como informação perdida de borda.',
  C('death-echo-partial-edge/11:06:01', 'death echo server log.txt', 'death echo local chat.txt', '11:06:01',
    t => {
      const c = counts(t);
      return (t.partialEdge === true
        && t.partialEdgeMissingEvidence === true
        && t.reason === 'partial_edge_missing_evidence'
        && c.arrow === 0 && c.spell === 0 && c.rune === 0 && c.grenade === 0)
        ? null
        : `esperado partial_edge_missing_evidence sem componentes nomeados; status=${t.status} reason=${t.reason} partialEdge=${t.partialEdge} partialEdgeMissingEvidence=${t.partialEdgeMissingEvidence} A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
    }, '10/Jul/2026')),
  W('T-007a: o chat foi salvo às 19:52:10 e o turno tem golpe em 19:52:11; a fala da ação não está no '
    + 'arquivo. Informação perdida de borda, sem componente inventado.',
  C('jaded-chat-end/19:52:11', 'jaded Server Log.txt', 'jaded Local Chat.txt', '19:52:11',
    t => (t.partialEdge === true && t.partialEdgeMissingEvidence === true && t.reason === 'partial_edge_missing_evidence')
      ? null
      : `esperado partial_edge_missing_evidence; status=${t.status} reason=${t.reason} partialEdge=${t.partialEdge}`,
    '31/Mar/2026')),
  W('T-007a: o chat foi salvo às 18:56:12, mesmo segundo do golpe. O auto ataque continua classificado e o '
    + 'turno é parcial, fora da rotação e do uptime (A-009).',
  C('italian-chat-end/18:56:12', 'italian Server Log.txt', 'italian Local Chat.txt', '18:56:12',
    t => { const c = counts(t); return (t.partialEdge === true && t.status === 'resolved' && c.arrow === 1 && c.spell + c.rune + c.grenade === 0) ? null : `esperado A1 parcial; status=${t.status} partialEdge=${t.partialEdge} A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('D-021a: Void\'s Call +1,6% no converter, com 627 golpes exatos contra 537 de +1,2%. A mana fecha exata '
    + 'com 8 no auto ataque (1830 -> 69) e 8 na Divine Caldera (400 -> 16).',
  C('dez07-exact-charm-level/19:17:03', 'ranking rp dez07 server log.txt', 'ranking rp dez07 local chat.txt', '19:17:03',
    spellWithAaCheck(8, 8, 'Divine Caldera (exevo mas san)'))),
  W('Escolha da partição, granada em bloco próprio: a vida fecha exata com 12, 15 e 12 (darklight matter 719 -> 64, '
    + '706 -> 58, 1672 -> 149) e o darklight matter 99 que morreu tem vida 61, do auto ataque.',
  C('highwin2-aa-boundary-with-grenade/08:25:35', 'highwin 2 Server Log.txt', 'highwin 2 Local Chat.txt', '08:25:35',
    t => { const c = counts(t); return (c.arrow === 12 && c.spell === 15 && c.rune === 0 && c.grenade === 12) ? null : `esperado A12 S15 G12; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('M-024: a granada lançada às 09:22:26 caiu às 09:22:29 (1599 -> vida 320, mana 103, exato com 3); os dois '
    + 'golpes de 09:22:30 são auto ataque.',
  C('jaded-grenade-already-landed/09:22:30', 'jaded Server Log.txt', 'jaded Local Chat.txt', '09:22:30',
    t => { const c = counts(t); return (c.arrow === 2 && c.spell + c.rune + c.grenade === 0) ? null : `esperado A2; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; }, '09/Jun/2026')),
  W('R-001/R-003/M-017: início de sessão interna colada no mega-log; sem cast ofensivo e sem '
    + 'linha Using preservados. O motor continua unresolved e não inventa a runa que o conhecimento '
    + 'externo diz ter sido usada; só o relatório aceita esta chave.',
  C('mrowdy2-accepted-unresolved/17:19:16', 'Mrowdy Server Log 2.txt', 'Mrowdy Local Chat 2.txt', '17:19:16',
    t => {
      const c = counts(t);
      return (t.status === 'unresolved'
        && t.reason === 'no_valid_partition'
        && !t.partialEdgeMissingEvidence
        && c.arrow === 0 && c.spell === 0 && c.rune === 0 && c.grenade === 0)
        ? null
        : `esperado unresolved/no_valid_partition sem runa inventada; status=${t.status} reason=${t.reason} partialEdgeMissingEvidence=${t.partialEdgeMissingEvidence} A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
    }, '11/Jun/2026')),
  W('uhax 3 30/Jun/2026 20:51:47 (M-016c): server log tem `Using one of 3558 great fireball '
    + 'runes...` no mesmo segundo dos 8 hits (darklight matter, darklight source x2, bloodjaw x2, '
    + 'walking pillar x3), todos revertendo exatamente contra o perfil fogo de Great Fireball. O '
    + 'local chat tem `adori mas frigo` do mesmo jogador em 20:51:48 (1s depois) — incantacao nao '
    + 'catalogada que antes vencia a particao por um artefato de score (mechanicalOrder); `adori` e '
    + 'ignorada e o resultado correto e R8. Este caso tambem preserva o controle de Using de runa '
    + 'observado: uma acao ofensiva concreta deve impedir o filtro de missing evidence.',
  C('uhax3/20:51:47', 'uhax 3 server log ed.txt', 'uhax 3 local chat ed.txt', '20:51:47',
    t => { const c = counts(t); return (c.arrow === 0 && c.spell === 0 && c.rune === 8 && c.grenade === 0 && !t.partialEdgeMissingEvidence) ? null : `esperado R8 (Great Fireball), sem filtro de borda; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade} partialEdgeMissingEvidence=${t.partialEdgeMissingEvidence}`; })),
  W('S-014e/M-004/M-031/M-032: Poison Charm mata um walking pillar antes dos 12 hits visíveis de '
    + 'Wrath. Wrath fecha N=12 e contradiz N=13; portanto o virtual pertence ao único AA '
    + 'single-target do ciclo, não a Wrath.',
  C('uhax3/20:54:20-virtual-aa-before-wrath', 'uhax 3 server log ed.txt', 'uhax 3 local chat ed.txt', '20:54:20',
    t => {
      const c = counts(t);
      if (!(c.arrow === 1 && c.spell === 12 && c.rune === 0 && c.grenade === 0)) {
        return `esperado A1 S12; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
      }
      const arrow = (t.components || []).find(comp => comp.comp === 'arrow');
      const spell = (t.components || []).find(comp => comp.comp === 'spell');
      const virtualArrow = arrow && (arrow.hits || []).length === 1
        && arrow.hits[0].virtual === true && arrow.hits[0].dmg === 0;
      const spellHasVirtual = spell && (spell.hits || []).some(hit => hit.virtual);
      if (!virtualArrow || spellHasVirtual) {
        return `esperado AA virtual de dano zero e Wrath sem virtual; virtualArrow=${virtualArrow} spellHasVirtual=${spellHasVirtual}`;
      }
      const virtual = arrow.hits[0];
      const firstSpellSeq = Math.min(...spell.hits.map(hit => hit.seq));
      if (virtual.clock !== '20:54:20' || !(virtual.seq < firstSpellSeq)) {
        return `esperado virtual em 20:54:20 antes de Wrath; clock=${virtual.clock} seq=${virtual.seq} firstSpellSeq=${firstSpellSeq}`;
      }
      return spell && String(spell.actionLabel || '').includes('Wrath of Nature')
        ? null
        : `esperado Wrath of Nature; got ${spell && spell.actionLabel || '-'}`;
    }, '30/Jun/2026')),
  W('M-017/M-018a/M-031/M-032: o hit 110 ocorre antes da linha observada `Using ... great '
    + 'fireball runes`; os nove hits visiveis posteriores formam a runa e o overflux kill confirma '
    + 'o decimo hit virtual. Using e a borda positiva AA -> runa, antes do pruning de leech. '
    + 'M-036/D-010c: com o bonus fantasma de classe, `darklight matter` recebia postMultiplier 1,06 '
    + 'e revertia para 709 enquanto os demais mobs do mesmo cast revertiam para 750-753, esvaziando '
    + 'a homogeneidade do bloco. A checagem do `post`/originais por hit vive em '
    + '`tests/unified-charm-witness-pierce-state.test.mjs` (o `evidence` do hit nao sobrevive a '
    + 'projecao de cache que este runner usa); aqui fica o efeito observavel no componente.',
  C('uhax3/13:33:17-using-boundary-aa-rune-virtual', 'uhax 3 server log ed.txt', 'uhax 3 local chat ed.txt', '13:33:17',
    t => {
      const c = counts(t);
      if (!(c.arrow === 1 && c.spell === 0 && c.rune === 10 && c.grenade === 0)) {
        return `esperado A1 R10; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
      }
      const arrow = (t.components || []).find(comp => comp.comp === 'arrow');
      const rune = (t.components || []).find(comp => comp.comp === 'rune');
      const arrowHits = arrow && arrow.hits || [];
      const runeHits = rune && rune.hits || [];
      const visibleRuneHits = runeHits.filter(hit => !hit.virtual);
      const virtualRuneHits = runeHits.filter(hit => hit.virtual);
      if (!(arrowHits.length === 1 && !arrowHits[0].virtual && arrowHits[0].dmg === 110)) {
        return `esperado AA visivel unico de 110; got ${arrowHits.map(hit => `${hit.dmg}${hit.virtual ? 'v' : ''}`).join(',')}`;
      }
      if (!(visibleRuneHits.length === 9
        && virtualRuneHits.length === 1
        && virtualRuneHits[0].dmg === 0)) {
        return `esperado runa com 9 hits visiveis + 1 virtual; visible=${visibleRuneHits.length} virtual=${virtualRuneHits.length}`;
      }
      const firstRuneSeq = Math.min(...visibleRuneHits.map(hit => hit.seq));
      const usingSeq = rune && rune.action && rune.action.seq;
      if (!(arrowHits[0].seq < usingSeq && usingSeq < firstRuneSeq)) {
        return `esperado ordem AA -> Using -> runa; aaSeq=${arrowHits[0].seq} usingSeq=${usingSeq} firstRuneSeq=${firstRuneSeq}`;
      }
      if (rune.deterministic && rune.deterministic.reason === 'elemental_cluster_span_too_wide') {
        return 'bloco de Great Fireball nao deveria falhar por elemental_cluster_span_too_wide';
      }
      return rune && String(rune.actionLabel || '').includes('Great Fireball')
        ? null
        : `esperado Great Fireball; got ${rune && rune.actionLabel || '-'}`;
    }, '03/Jul/2026')),
  W('M-017/M-018a/S-014e: o enflame kill seguido de XP ocorre antes do `Using ... great fireball '
    + 'runes` e ocupa o único AA virtual do ciclo. Os sete hits visíveis e o overflux kill '
    + 'posteriores pertencem à runa.',
  C('uhax3/13:33:44-using-boundary-virtual-aa-rune-virtual', 'uhax 3 server log ed.txt', 'uhax 3 local chat ed.txt', '13:33:44',
    t => {
      const c = counts(t);
      if (!(c.arrow === 1 && c.spell === 0 && c.rune === 8 && c.grenade === 0)) {
        return `esperado A1 R8; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
      }
      const arrow = (t.components || []).find(comp => comp.comp === 'arrow');
      const rune = (t.components || []).find(comp => comp.comp === 'rune');
      const arrowHits = arrow && arrow.hits || [];
      const runeHits = rune && rune.hits || [];
      const visibleRuneHits = runeHits.filter(hit => !hit.virtual);
      const virtualRuneHits = runeHits.filter(hit => hit.virtual);
      if (!(arrowHits.length === 1 && arrowHits[0].virtual && arrowHits[0].dmg === 0)) {
        return `esperado AA virtual único; hits=${arrowHits.length} virtual=${arrowHits[0] && arrowHits[0].virtual} dmg=${arrowHits[0] && arrowHits[0].dmg}`;
      }
      if (!(visibleRuneHits.length === 7 && virtualRuneHits.length === 1)) {
        return `esperado runa com 7 visíveis + 1 virtual; visíveis=${visibleRuneHits.length} virtuais=${virtualRuneHits.length}`;
      }
      const usingSeq = rune && rune.action && rune.action.seq;
      const arrowSourceSeq = arrowHits[0].sourceCharm && arrowHits[0].sourceCharm.seq;
      const runeSourceSeq = virtualRuneHits[0].sourceCharm && virtualRuneHits[0].sourceCharm.seq;
      if (!(arrowSourceSeq < usingSeq && runeSourceSeq > usingSeq)) {
        return `esperado virtual AA antes e virtual da runa depois do Using; aaSourceSeq=${arrowSourceSeq} usingSeq=${usingSeq} runeSourceSeq=${runeSourceSeq}`;
      }
      return rune && String(rune.actionLabel || '').includes('Great Fireball')
        ? null
        : `esperado Great Fireball; got ${rune && rune.actionLabel || '-'}`;
    }, '03/Jul/2026')),
  W('D-010g/D-022b/S-014e: Bounty Talisman e inferido por sessao em dois eixos independentes '
    + '(dano nivel 26, Life Leech nivel 15). Com esse setup, os 11 hits visiveis de Great Fireball '
    + 'exigem N_leech=12 e o Overflux kill do mesmo bloco explica exatamente um hit virtual.',
  C('uhax3/13:34:21-bounty-rune-virtual', 'uhax 3 server log ed.txt', 'uhax 3 local chat ed.txt', '13:34:21',
    t => {
      const c = counts(t);
      if (!(c.arrow === 0 && c.spell === 0 && c.rune === 12 && c.grenade === 0)) {
        return `esperado A0 S0 R12 G0; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
      }
      const rune = (t.components || []).find(comp => comp.comp === 'rune');
      const runeHits = rune && rune.hits || [];
      const visible = runeHits.filter(hit => !hit.virtual);
      const virtual = runeHits.filter(hit => hit.virtual);
      if (!(visible.length === 11 && virtual.length === 1 && virtual[0].dmg === 0)) {
        return `esperado Great Fireball com 11 hits visiveis + 1 virtual; visible=${visible.length} virtual=${virtual.length} virtualDmg=${virtual[0] && virtual[0].dmg}`;
      }
      return rune && String(rune.actionLabel || '').includes('Great Fireball')
        ? null
        : `esperado Great Fireball; got ${rune && rune.actionLabel || '-'}`;
    }, '03/Jul/2026')),
  W('exempt-burst-and-chain-from-samemob-veto: Terra Burst (exevo ulus tera) tem bonus '
    + 'condicional por-alvo (x1.6), mecanica declarada -> isenta do veto same-mob. O turno 13:33:14 '
    + '(darklight striker 3760/2351, razao 1.60) resolve A1 S7.',
  C('uhax3/13:33:14', 'uhax 3 server log ed.txt', 'uhax 3 local chat ed.txt', '13:33:14',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 7 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S7; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('S-014e/M-025/D-021a: o turno tem DOIS charm-kills reais — enflame mata um darklight matter '
    + 'antes do bloco visivel, e poison charm mata um walking pillar dentro dele. Wrath aceita N=10 '
    + '(k=8 + 2), entao os dois virtuais pertencem a acao e NAO existe auto ataque. Contrasta com '
    + '20:54:20 (S0), onde ha UM kill e Wrath contradiz N=13: la o virtual vira o AA unico do '
    + 'ciclo. Testar apenas `k+1`, como o codigo fazia, criava aqui um AA virtual espurio que '
    + 'contava o kill do darklight matter duas vezes (uma no AA, outra na acao). Depende tambem do '
    + 'Vampiric Embrace +3,2% em darklight matter ser inferido em S1.',
  C('uhax3/13:33:46-two-charm-kills-belong-to-action', 'uhax 3 server log ed.txt', 'uhax 3 local chat ed.txt', '13:33:46',
    t => {
      const c = counts(t);
      if (!(c.arrow === 0 && c.spell === 10 && c.rune === 0 && c.grenade === 0)) {
        return `esperado A0 S10; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
      }
      const spell = (t.components || []).find(comp => comp.comp === 'spell');
      if (!spell || !String(spell.actionLabel || '').includes('Wrath of Nature')) {
        return `esperado Wrath of Nature; got ${spell && spell.actionLabel || '-'}`;
      }
      const hits = spell.hits || [];
      const virtuals = hits.filter(hit => hit.virtual);
      const visible = hits.filter(hit => !hit.virtual);
      if (visible.length !== 8 || virtuals.length !== 2) {
        return `esperado 8 hits visiveis + 2 virtuais; got ${visible.length} + ${virtuals.length}`;
      }
      if (virtuals.some(hit => hit.dmg !== 0)) {
        return `hits virtuais devem ter dano 0; got ${virtuals.map(h => h.dmg).join(',')}`;
      }
      const virtualMobs = virtuals.map(hit => String(hit.mob)).sort().join('|');
      if (virtualMobs !== 'darklight matter|walking pillar') {
        return `esperado virtuais em darklight matter e walking pillar; got ${virtualMobs}`;
      }
      return null;
    }, '03/Jul/2026')),
  W('Chained Penance (M-037): caso representativo com fronteira de timestamp AA->spell.',
  C('monk/11:54:44', 'monk server log.txt', 'monk localchat.txt', '11:54:44',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 4 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S4; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),

  W('generalize-single-target-aa-resolver: 58 turnos de Monk (serverlog6..9.txt + '
    + 'localchat6..9.txt) que eram unresolved (multiple_arrow_hits_not_allowed + '
    + 'physical_intersection_empty/same_mob_state_exact_original_mismatch/ '
    + 'elemental_cluster_span_too_wide) antes de generalizar resolveEkTurn para '
    + 'knight/sorcerer/druid/monk, mais o contra-exemplo 07:10:57 (já resolvia pelo caminho '
    + 'genérico; veredito congelado para provar que a generalização não o muda). Chained Penance '
    + '(exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, entao a '
    + 'divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog6/07:10:55', 'serverlog6.txt', 'localchat6.txt', '07:10:55',
    t => { const c = counts(t); return (c.arrow === 0 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A0 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('serverlog6/localchat6 07:10:57: contra-exemplo: já resolvia pelo caminho genérico, veredito '
    + 'congelado.',
  C('serverlog6/07:10:57', 'serverlog6.txt', 'localchat6.txt', '07:10:57',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 9 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S9 R0 G0; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog6/07:11:00', 'serverlog6.txt', 'localchat6.txt', '07:11:00',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('serverlog6/localchat6 07:11:02: o primeiro hit é apenas capped_low em N=1 e o sufixo mantém '
    + 'oito contradições; redução parcial não prova AA (H-005).',
  C('serverlog6/07:11:02', 'serverlog6.txt', 'localchat6.txt', '07:11:02',
    t => { const c = counts(t); return (c.arrow === 0 && c.spell === 9 && c.rune === 0 && c.grenade === 0) ? null : `esperado A0 S9 R0 G0; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog6/07:11:06', 'serverlog6.txt', 'localchat6.txt', '07:11:06',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog6/07:11:10', 'serverlog6.txt', 'localchat6.txt', '07:11:10',
    t => { const c = counts(t); return (c.arrow === 0 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A0 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Spiritual Outburst (exori gran mas nia, M-016e): estagio atrasado multiestagio, isento do '
    + 'veto same-mob pela change exempt-late-stage-multistage-from-samemob-veto (nao por esta '
    + 'change). Ja resolvia antes; caso atualizado aqui so para refletir a realidade do motor.',
  C('serverlog6/07:11:12', 'serverlog6.txt', 'localchat6.txt', '07:11:12',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 16 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S16; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Controle M-037/H-005: dois hits do Chained Penance sem evidência positiva independente de AA '
    + 'permanecem no mesmo componente.',
  C('serverlog6/07:11:37', 'serverlog6.txt', 'localchat6.txt', '07:11:37',
    t => { const c = counts(t); return (c.arrow === 0 && c.spell === 2 && c.rune === 0 && c.grenade === 0) ? null : `esperado A0 S2; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('serverlog6/localchat6 07:11:14: era unresolved antes de '
    + 'generalize-single-target-aa-resolver.',
  C('serverlog6/07:11:14', 'serverlog6.txt', 'localchat6.txt', '07:11:14',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S6 R0 G0; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog6/07:11:16', 'serverlog6.txt', 'localchat6.txt', '07:11:16',
    t => { const c = counts(t); return (c.arrow === 0 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A0 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog6/07:11:20', 'serverlog6.txt', 'localchat6.txt', '07:11:20',
    t => { const c = counts(t); return (c.arrow === 0 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A0 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('serverlog6/localchat6 07:11:22: era unresolved antes de '
    + 'generalize-single-target-aa-resolver.',
  C('serverlog6/07:11:22', 'serverlog6.txt', 'localchat6.txt', '07:11:22',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 8 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S8 R0 G0; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog6/07:11:27', 'serverlog6.txt', 'localchat6.txt', '07:11:27',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog6/07:11:31', 'serverlog6.txt', 'localchat6.txt', '07:11:31',
    t => { const c = counts(t); return (c.arrow === 0 && c.spell === 5 && c.rune === 0 && c.grenade === 0) ? null : `esperado A0 S5; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('serverlog7/localchat7 07:14:51: era unresolved antes de '
    + 'generalize-single-target-aa-resolver.',
  C('serverlog7/07:14:51', 'serverlog7.txt', 'localchat7.txt', '07:14:51',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 3 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S3 R0 G0; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog7/07:14:55', 'serverlog7.txt', 'localchat7.txt', '07:14:55',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('serverlog7/localchat7 07:14:57: era unresolved antes de '
    + 'generalize-single-target-aa-resolver.',
  C('serverlog7/07:14:57', 'serverlog7.txt', 'localchat7.txt', '07:14:57',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S6 R0 G0; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog7/07:15:02', 'serverlog7.txt', 'localchat7.txt', '07:15:02',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog7/07:15:06', 'serverlog7.txt', 'localchat7.txt', '07:15:06',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Spiritual Outburst (exori gran mas nia, M-016e): estagio atrasado multiestagio, isento do '
    + 'veto same-mob pela change exempt-late-stage-multistage-from-samemob-veto (nao por esta '
    + 'change). Ja resolvia antes; caso atualizado aqui so para refletir a realidade do motor.',
  C('serverlog7/07:15:09', 'serverlog7.txt', 'localchat7.txt', '07:15:09',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 16 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S16; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog7/07:15:13', 'serverlog7.txt', 'localchat7.txt', '07:15:13',
    t => { const c = counts(t); return (c.arrow === 0 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A0 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog7/07:15:17', 'serverlog7.txt', 'localchat7.txt', '07:15:17',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('serverlog7/localchat7 07:15:20: era unresolved antes de '
    + 'generalize-single-target-aa-resolver.',
  C('serverlog7/07:15:20', 'serverlog7.txt', 'localchat7.txt', '07:15:20',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 12 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S12 R0 G0; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('serverlog7/localchat7 07:15:22: era unresolved antes de '
    + 'generalize-single-target-aa-resolver.',
  C('serverlog7/07:15:22', 'serverlog7.txt', 'localchat7.txt', '07:15:22',
    t => { const c = counts(t); return (c.arrow === 0 && c.spell === 8 && c.rune === 0 && c.grenade === 0) ? null : `esperado A0 S8 R0 G0; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog7/07:15:24', 'serverlog7.txt', 'localchat7.txt', '07:15:24',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog7/07:15:29', 'serverlog7.txt', 'localchat7.txt', '07:15:29',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Spiritual Outburst (exori gran mas nia, M-016e): estagio atrasado multiestagio, isento do '
    + 'veto same-mob pela change exempt-late-stage-multistage-from-samemob-veto (nao por esta '
    + 'change). Ja resolvia antes; caso atualizado aqui so para refletir a realidade do motor.',
  C('serverlog7/07:15:31', 'serverlog7.txt', 'localchat7.txt', '07:15:31',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 12 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S12; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog7/07:15:35', 'serverlog7.txt', 'localchat7.txt', '07:15:35',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog7/07:15:40', 'serverlog7.txt', 'localchat7.txt', '07:15:40',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 3 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S3; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog8/07:22:34', 'serverlog8.txt', 'localchat8.txt', '07:22:34',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog8/07:22:39', 'serverlog8.txt', 'localchat8.txt', '07:22:39',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 5 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S5; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('serverlog8/localchat8 07:22:41: era unresolved antes de '
    + 'generalize-single-target-aa-resolver.',
  C('serverlog8/07:22:41', 'serverlog8.txt', 'localchat8.txt', '07:22:41',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 7 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S7 R0 G0; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog8/07:22:45', 'serverlog8.txt', 'localchat8.txt', '07:22:45',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog8/07:22:50', 'serverlog8.txt', 'localchat8.txt', '07:22:50',
    t => { const c = counts(t); return (c.arrow === 0 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A0 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Spiritual Outburst (exori gran mas nia, M-016e): estagio atrasado multiestagio, isento do '
    + 'veto same-mob pela change exempt-late-stage-multistage-from-samemob-veto (nao por esta '
    + 'change). Ja resolvia antes; caso atualizado aqui so para refletir a realidade do motor.',
  C('serverlog8/07:22:52', 'serverlog8.txt', 'localchat8.txt', '07:22:52',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 16 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S16; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog8/07:22:57', 'serverlog8.txt', 'localchat8.txt', '07:22:57',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog8/07:23:01', 'serverlog8.txt', 'localchat8.txt', '07:23:01',
    t => { const c = counts(t); return (c.arrow === 0 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A0 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('serverlog8/localchat8 07:23:03: era unresolved antes de '
    + 'generalize-single-target-aa-resolver.',
  C('serverlog8/07:23:03', 'serverlog8.txt', 'localchat8.txt', '07:23:03',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 8 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S8 R0 G0; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog8/07:23:08', 'serverlog8.txt', 'localchat8.txt', '07:23:08',
    t => { const c = counts(t); return (c.arrow === 0 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A0 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog8/07:23:12', 'serverlog8.txt', 'localchat8.txt', '07:23:12',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Spiritual Outburst (exori gran mas nia, M-016e): estagio atrasado multiestagio, isento do '
    + 'veto same-mob pela change exempt-late-stage-multistage-from-samemob-veto (nao por esta '
    + 'change). Ja resolvia antes; caso atualizado aqui so para refletir a realidade do motor.',
  C('serverlog8/07:23:15', 'serverlog8.txt', 'localchat8.txt', '07:23:15',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 10 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S10; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog8/07:23:19', 'serverlog8.txt', 'localchat8.txt', '07:23:19',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 4 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S4; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog8/07:23:24', 'serverlog8.txt', 'localchat8.txt', '07:23:24',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 3 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S3; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('M-037/H-005: os três hits de Chained Penance estão no mesmo segundo e crit-state; o leech é '
    + 'apenas capped_low. A diferença same-mob entre os originais é explicada pelo decay da ação e '
    + 'não constitui prova de AA.',
  C('serverlog9/07:48:35', 'serverlog9.txt', 'localchat9.txt', '07:48:35',
    t => { const c = counts(t); return (c.arrow === 0 && c.spell === 3 && c.rune === 0 && c.grenade === 0) ? null : `esperado A0 S3 R0 G0; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('serverlog9/localchat9 07:48:37: era unresolved antes de '
    + 'generalize-single-target-aa-resolver.',
  C('serverlog9/07:48:37', 'serverlog9.txt', 'localchat9.txt', '07:48:37',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 7 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S7 R0 G0; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog9/07:48:41', 'serverlog9.txt', 'localchat9.txt', '07:48:41',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog9/07:48:45', 'serverlog9.txt', 'localchat9.txt', '07:48:45',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Spiritual Outburst (exori gran mas nia, M-016e): estagio atrasado multiestagio, isento do '
    + 'veto same-mob pela change exempt-late-stage-multistage-from-samemob-veto (nao por esta '
    + 'change). Ja resolvia antes; caso atualizado aqui so para refletir a realidade do motor.',
  C('serverlog9/07:48:48', 'serverlog9.txt', 'localchat9.txt', '07:48:48',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 15 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S15; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('serverlog9/localchat9 07:48:50: era unresolved antes de '
    + 'generalize-single-target-aa-resolver.',
  C('serverlog9/07:48:50', 'serverlog9.txt', 'localchat9.txt', '07:48:50',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S6 R0 G0; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog9/07:48:53', 'serverlog9.txt', 'localchat9.txt', '07:48:53',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog9/07:48:57', 'serverlog9.txt', 'localchat9.txt', '07:48:57',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('serverlog9/localchat9 07:49:00: era unresolved antes de '
    + 'generalize-single-target-aa-resolver.',
  C('serverlog9/07:49:00', 'serverlog9.txt', 'localchat9.txt', '07:49:00',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 11 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S11 R0 G0; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog9/07:49:04', 'serverlog9.txt', 'localchat9.txt', '07:49:04',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog9/07:49:09', 'serverlog9.txt', 'localchat9.txt', '07:49:09',
    t => { const c = counts(t); return (c.arrow === 0 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A0 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Spiritual Outburst (exori gran mas nia, M-016e): estagio atrasado multiestagio, isento do '
    + 'veto same-mob pela change exempt-late-stage-multistage-from-samemob-veto (nao por esta '
    + 'change). Ja resolvia antes; caso atualizado aqui so para refletir a realidade do motor.',
  C('serverlog9/07:49:11', 'serverlog9.txt', 'localchat9.txt', '07:49:11',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 13 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S13; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Greater Flurry of Blows (exori gran mas pug): spell fisica de area do monge; resolve por '
    + 'posicao do primeiro hit + cardinalidade de leech (V-025), independente do veto same-mob. Ja '
    + 'resolvia antes desta change; caso atualizado so para refletir o motor.',
  C('serverlog9/07:49:13', 'serverlog9.txt', 'localchat9.txt', '07:49:13',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog9/07:49:16', 'serverlog9.txt', 'localchat9.txt', '07:49:16',
    t => { const c = counts(t); return (c.arrow === 0 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A0 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('Chained Penance (exori med pug, M-037): o decay de cadeia (~5%/pulo) e mecanica DECLARADA, '
    + 'entao a divergencia same-mob nao e contradicao -- a acao e isenta do veto '
    + 'same_mob_state_exact_original_mismatch (exempt-burst-and-chain-from-samemob-veto). O turno '
    + 'RESOLVE; o motor nao reverte o decay, entao o dano base fica enviesado para baixo (limitacao '
    + 'aceita, ver memoria chained-penance-chain-decay-unmodeled).',
  C('serverlog9/07:49:20', 'serverlog9.txt', 'localchat9.txt', '07:49:20',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 6 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S6; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('serverlog9/localchat9 07:49:22: era unresolved antes de '
    + 'generalize-single-target-aa-resolver.',
  C('serverlog9/07:49:22', 'serverlog9.txt', 'localchat9.txt', '07:49:22',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 7 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S7 R0 G0; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('serverlog9/localchat9 07:49:27: era unresolved antes de '
    + 'generalize-single-target-aa-resolver.',
  C('serverlog9/07:49:27', 'serverlog9.txt', 'localchat9.txt', '07:49:27',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 2 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S2 R0 G0; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('kim 14/Jul/2026 (sorcerer Ritual): Great Energy Beam sem AA fantasma; dodge Hazard conta '
    + 'como hit principal observado de dano 0 no componente do beam.',
  C('kim/16:12:30', 'kim server log.txt', 'kim local chat.txt', '16:12:30',
    t => { const c = counts(t); return (c.arrow === 0 && c.spell === 4 && c.rune === 0 && c.grenade === 0) ? null : `esperado A0 S4; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('kim 16:13:26: dois hits de Great Energy Beam no MESMO mob e mesmo estado (stalking stalk '
    + '1650 e 1155; razao 0,70 = o F central/side de M-035). EXPECTATIVA ATUALIZADA em 21/Jul/2026: '
    + 'antes esperava `unresolved`, com a justificativa de que sem o detector de tier de M-035 o '
    + 'motor nao conseguiria confirmar homogeneidade. Essa premissa foi superada: '
    + '`docs/CLASSIFICATION_RULES.md` passou a declarar a familia de isencao do veto same-mob por '
    + 'MECANICA DECLARADA (M-016e-gate, que cita nominalmente M-035 para beams e M-037 para o decay '
    + 'de Chained Penance). E a declaracao da mecanica, nao o detector de tier, que legitima dois '
    + 'niveis do mesmo mob no mesmo bloco. O detector de M-035 continua NAO implementado (beamSide '
    + 'so existe como campo de passagem em js/unified-main.js), e isso segue sendo limitacao de '
    + 'METRICA (sub-linhas central/side), nao de classificacao.',
  C('kim/16:13:26', 'kim server log.txt', 'kim local chat.txt', '16:13:26',
    t => { const c = counts(t); return (c.arrow === 0 && c.spell === 2 && c.rune === 0 && c.grenade === 0) ? null : `esperado A0 S2 (Great Energy Beam); got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  ...W('kim 14/Jul/2026: blocos pequenos de Great Energy Beam. A cardinalidade de leech primeiro-hit '
    + 'N=1 + sufixo N-1 e compativel com sub-linhas de beam (M-035) e, sem fronteira independente, '
    + 'nao e prova positiva de AA.', [
  C('kim-ms-beam-small/16:15:13', 'kim server log.txt', 'kim local chat.txt', '16:15:13',
    spellNoAaCheck(3, 'Great Energy Beam')),
  C('kim-ms-beam-small/16:15:20', 'kim server log.txt', 'kim local chat.txt', '16:15:20',
    spellNoAaCheck(3, 'Great Energy Beam')),
  C('kim-ms-beam-small/16:18:06', 'kim server log.txt', 'kim local chat.txt', '16:18:06',
    spellNoAaCheck(4, 'Great Energy Beam')),
  C('kim-ms-beam-small/16:24:54', 'kim server log.txt', 'kim local chat.txt', '16:24:54',
    spellNoAaCheck(3, 'Great Energy Beam')),
  C('kim-ms-beam-small/16:25:23', 'kim server log.txt', 'kim local chat.txt', '16:25:23',
    spellNoAaCheck(4, 'Great Energy Beam')),
  C('kim-ms-beam-small/16:29:53', 'kim server log.txt', 'kim local chat.txt', '16:29:53',
    spellNoAaCheck(4, 'Great Energy Beam'))]),
  W('kim 16:17:14: AA baixo real de sorcerer antes de Sudden Death single-target.',
  C('kim/16:17:14', 'kim server log.txt', 'kim local chat.txt', '16:17:14',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 0 && c.rune === 1 && c.grenade === 0) ? null : `esperado A1 R1; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  ...W('kim 16:22:02: Death Echo (exevo mort ora) com delay +2 porque :03 nao tem hit ofensivo. NAO '
    + 'e turno de beam. EXPECTATIVA ATUALIZADA em 21/Jul/2026: antes esperava `unresolved`. Blast e '
    + 'eco do MESMO mob em dois niveis (integral e 1/2) so colidiam no veto same-mob enquanto o '
    + 'estagio atrasado nao era marcado; `fix-death-echo-delayed-stage-absent-evidence` '
    + '(M-016d-1a/1b) passou a confirmar o estagio quando ha ao menos um par casado e nenhuma '
    + 'contradicao, e a marcacao de estagio estratifica a comparacao.', [
  C('kim/16:22:02', 'kim server log.txt', 'kim local chat.txt', '16:22:02',
    t => { const c = counts(t); return (c.arrow === 0 && c.spell === 9 && c.rune === 0 && c.grenade === 0) ? null : `esperado A0 S9 (Death Echo); got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; }),
  CN('kim/16:22:04-no-turn', 'kim server log.txt', 'kim local chat.txt', '16:22:04')]),
  W('kim 16:22:05: depois de consumir o echo de :04, o beam real do cast :05 fica Great Energy '
    + 'Beam (M-035, sub-linhas central/side) tem um mesmo mob podendo ser atingido pelos dois '
    + 'segmentos do feixe em niveis distintos legitimos, mas essa deteccao NUNCA foi implementada '
    + 'no motor Unified (so existe como campo de passagem em js/unified-main.js). Antes de '
    + 'fix-mage-druid-aa-evidence-gold-leech, o atalho sem validacao elemental (bug corrigido nessa '
    + 'mudanca) mascarava a quebra de exatidao same-mob; com a validacao real, o motor honestamente '
    + 'nao consegue confirmar homogeneidade sem o validador de tier de M-035 (que nao existe). '
    + 'unresolved e o resultado correto ate M-035 ser implementado. EXPECTATIVA ATUALIZADA em '
    + '21/Jul/2026 (mesma razao de kim/16:13:26): o mesmo mob em dois niveis (stalking stalk 2059 e '
    + '1599) e a mecanica de beam declarada em M-035, e a familia de isencao do veto same-mob por '
    + 'mecanica declarada (M-016e-gate) e o que legitima o bloco unico. O detector de tier continua '
    + 'nao implementado.',
  C('kim/16:22:05', 'kim server log.txt', 'kim local chat.txt', '16:22:05',
    t => { const c = counts(t); return (c.arrow === 0 && c.spell === 7 && c.rune === 0 && c.grenade === 0) ? null : `esperado A0 S7 (Great Energy Beam); got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('kim 16:22:09: Death Echo de área sem evidência positiva de AA; o hit 993 não é Great Energy '
    + 'Beam (M-035, sub-linhas central/side) tem um mesmo mob podendo ser atingido pelos dois '
    + 'segmentos do feixe em niveis distintos legitimos, mas essa deteccao NUNCA foi implementada '
    + 'no motor Unified (so existe como campo de passagem em js/unified-main.js). Antes de '
    + 'fix-mage-druid-aa-evidence-gold-leech, o atalho sem validacao elemental (bug corrigido nessa '
    + 'mudanca) mascarava a quebra de exatidao same-mob; com a validacao real, o motor honestamente '
    + 'nao consegue confirmar homogeneidade sem o validador de tier de M-035 (que nao existe). '
    + 'unresolved e o resultado correto ate M-035 ser implementado. EXPECTATIVA ATUALIZADA em '
    + '21/Jul/2026 (mesma razao de kim/16:22:02): e Death Echo, nao beam. Blast + eco consolidados '
    + 'no mesmo componente depois de `fix-death-echo-delayed-stage-absent-evidence` (M-016d-1a/1b).',
  C('kim/16:22:09', 'kim server log.txt', 'kim local chat.txt', '16:22:09',
    t => { const c = counts(t); return (c.arrow === 0 && c.spell === 17 && c.rune === 0 && c.grenade === 0) ? null : `esperado A0 S17 (Death Echo); got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('kim 16:23:25: Energy Wave com dois hits observados identicos em sulphider (1307 + 58 mana) '
    + 'no mesmo estado; a duplicata bloqueia AA posicional fantasma.',
  C('kim/16:23:25', 'kim server log.txt', 'kim local chat.txt', '16:23:25',
    t => { const c = counts(t); return (c.arrow === 0 && c.spell === 5 && c.rune === 0 && c.grenade === 0) ? null : `esperado A0 S5; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('kim 16:29:58: atalho de charm-kill/zero-damage nao pode criar AA alto de sorcerer quando a '
    + 'Energy Wave de area pode explicar o hit visivel.',
  C('kim/16:29:58', 'kim server log.txt', 'kim local chat.txt', '16:29:58',
    t => { const c = counts(t); return (c.arrow === 0 && c.spell === 2 && c.rune === 0 && c.grenade === 0) ? null : `esperado A0 S2; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('kim 16:20:51: empate de distancia entre `exevo mort ora` (:51) e beam (:53) deve escolher o '
    + 'cast anterior (M-014), nao o posterior.',
  C('kim/16:20:51', 'kim server log.txt', 'kim local chat.txt', '16:20:51',
    t => {
      const c = counts(t);
      if (!(c.arrow === 0 && c.spell === 2 && c.rune === 0 && c.grenade === 0)) return `esperado A0 S2; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
      const spell = (t.components || []).find(comp => comp.comp === 'spell');
      return spell && spell.actionLabel === 'Death Echo (exevo mort ora)' ? null : `esperado Death Echo (exevo mort ora); got ${spell && spell.actionLabel || '-'}`;
    })),
  W('kim 16:30:47: Death Echo confirmado por M-016d-1a (`undertaker 566 -> 282`). O `sulphider '
    + '378` acompanha como sem contraparte, entao o primeiro hit nao e evidência independente de AA '
    + 'apesar da cardinalidade N=1 parecer plausivel.',
  C('kim-ms-death-echo-aa/16:30:47', 'kim server log.txt', 'kim local chat.txt', '16:30:47',
    spellNoAaCheck(3, 'Death Echo'))),
  W('kim 16:30:54: empate de distancia entre `exevo mort ora` (:54) e beam (:56) Death Echo '
    + '(exevo mort ora, M-016d) tem blast + eco a 1/2 potencia -- mesmo mob pode legitimamente '
    + 'aparecer em 2 niveis (blast e eco). A checagem crua same-mob (usada pela evidencia de '
    + 'separacao de AA e pela validacao final) nao conhece essa relacao 1/2 do jeito que '
    + 'validateTerraBurstBonusBlock conhece o bonus de Terra/Ice Burst -- '
    + 'fix-mage-druid-aa-evidence-gold-leech resolveu o caso geral (kim 16:20:51) mas essa sessao '
    + 'especifica (blast+eco maior, 16 hits) ainda cai no veto duro. unresolved e o resultado '
    + 'correto ate a checagem de exatidao same-mob ganhar a mesma consciencia de tier que ja tem '
    + 'para Terra Burst. EXPECTATIVA ATUALIZADA em 21/Jul/2026: a condicao de bloqueio ("ate a '
    + 'checagem de exatidao same-mob ganhar consciencia de tier") foi removida por '
    + '`fix-death-echo-delayed-stage-absent-evidence` — com o estagio atrasado marcado, blast e eco '
    + 'deixam de colidir no veto same-mob. Este mesmo turno ja e afirmado como `spell:16` em '
    + 'tools/unified-experimental.mjs (que roda no runner obrigatorio); as duas expectativas eram '
    + 'contraditorias.',
  C('kim/16:30:54', 'kim server log.txt', 'kim local chat.txt', '16:30:54',
    t => { const c = counts(t); return (c.arrow === 0 && c.spell === 16 && c.rune === 0 && c.grenade === 0) ? null : `esperado A0 S16 (Death Echo); got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('dlc ms 17/Jul/2026: M-035 implementado para Great Death Beam. Os subníveis central/side '
    + 'explicam os degraus de razão por Beam Mastery nível 3; um cluster central de 1 hit com '
    + 'N_leech=1 não é AA. death echo 10/Jul/2026: Low Blow e crit por mob/hit, nao crit-state '
    + 'global. O roaming dread com Low Blow nao torna o crypt mage sem Low Blow uma contradicao de '
    + 'componente; o turno resolve como AA + Great Death Beam.',
  C('death-echo-low-blow-mob-scoped/11:06:15', 'death echo server log.txt', 'death echo local chat.txt', '11:06:15',
    spellWithAaCheck(1, 7, 'Great Death Beam', { central: 2, side: 5 }), '10/Jul/2026')),
  ...W('H-005d/M-035: o primeiro hit fecha N=1 e o sufixo fecha Great Death Beam pelas '
    + 'cardinalidades independentes das sub-linhas central/side.', [
  C('death-echo-aa-before-beam/11:06:22', 'death echo server log.txt', 'death echo local chat.txt', '11:06:22',
    spellWithAaCheck(1, 8, 'Great Death Beam', { central: 3, side: 5 }), '10/Jul/2026'),
  C('death-echo-aa-before-beam/11:06:31', 'death echo server log.txt', 'death echo local chat.txt', '11:06:31',
    spellWithAaCheck(1, 9, 'Great Death Beam'), '10/Jul/2026'),
  C('death-echo-aa-before-beam/11:06:38', 'death echo server log.txt', 'death echo local chat.txt', '11:06:38',
    spellWithAaCheck(1, 6, 'Great Death Beam'), '10/Jul/2026')]),
  W('death echo 10/Jul/2026: Savage Blow e modificador de dano critico por mob/hit, nao Low Blow. '
    + 'Os dois cyclursus com `(savage blow charm)` precisam sair como savageBlow sem lowBlow.',
  C('death-echo-savage-blow-not-low-blow/11:06:35', 'death echo server log.txt', 'death echo local chat.txt', '11:06:35',
    savageBlowIdentityCheck, '10/Jul/2026')),
  C('dlc-ms-beam/21:41:16-ratio-0562', 'dlc ms Server Log.txt', 'dlc ms Local Chat.txt', '21:41:16',
    beamNoAaCheck(5, 'Great Death Beam'), '17/Jul/2026'),
  C('dlc-ms-beam/21:56:38-ratio-0631', 'dlc ms Server Log.txt', 'dlc ms Local Chat.txt', '21:56:38',
    beamNoAaCheck(5, 'Great Death Beam'), '17/Jul/2026'),
  C('dlc-ms-beam/21:35:10-ratio-0700', 'dlc ms Server Log.txt', 'dlc ms Local Chat.txt', '21:35:10',
    beamNoAaCheck(13, 'Great Death Beam'), '17/Jul/2026'),
  C('dlc-ms-beam/21:36:49-ratio-0777', 'dlc ms Server Log.txt', 'dlc ms Local Chat.txt', '21:36:49',
    beamNoAaCheck(7, 'Great Death Beam'), '17/Jul/2026'),
  W('M-035, leech esparso na sub-linha (change B): o lateral de 5 hits tem 1 confirmacao de leech '
    + 'e 0 contradicao. O bloco final tem de fechar como beam, nao so carregar carimbo de outra '
    + 'passada.',
  C('dlc-ms-beam/21:44:27-ratio-0872', 'dlc ms Server Log.txt', 'dlc ms Local Chat.txt', '21:44:27',
    t => beamNoAaCheck(6, 'Great Death Beam')(t) || beamFinalBlockValidatedCheck(t), '17/Jul/2026')),
  W('M-035/C-007/S-014e: as sub-linhas de beam tem cardinalidades independentes. A ausencia de '
    + 'tres ancoras nao transforma o primeiro hit em AA; o charm-kill observado continua como hit '
    + 'virtual do Great Death Beam.',
  C('dlc-ms-beam/21:56:30-virtual-no-aa', 'dlc ms Server Log.txt', 'dlc ms Local Chat.txt', '21:56:30',
    t => {
      const base = spellNoAaCheck(4, 'Great Death Beam')(t);
      if (base) return base;
      const spell = (t.components || []).find(comp => comp.comp === 'spell');
      const virtuals = (spell && spell.hits || []).filter(hit => hit.virtual || hit.type === 'virtual');
      return virtuals.length === 1 && virtuals[0].dmg === 0
        ? null
        : `esperado 1 hit virtual de dano 0 no Great Death Beam; got ${virtuals.length}`;
    }, '17/Jul/2026')),
  W('dlc ms 17/Jul/2026 21:41:33: o blast primario de Death Echo atravessa a borda :33 -> :34 '
    + '(M-005) e o eco em :35 confirma M-016d-1a; a fronteira de timestamp nao e evidência '
    + 'independente de AA.',
  C('dlc-ms-death-echo-aa/21:41:33', 'dlc ms Server Log.txt', 'dlc ms Local Chat.txt', '21:41:33',
    spellNoAaCheck(15, 'Death Echo'), '17/Jul/2026')),
  ...W('RPBOSS 17/Jun/2026 (detect-boss-by-articleless-mob): Royal Paladin contra Murcion (boss, sem '
    + 'artigo) com adds. bossNameSet antigo ("sessão tem 1 mob") não detectava boss em sessão '
    + 'multi-boss/com adds, então a leech-cardinalidade fundia 2 hits de casts distintos num '
    + 'componente de área no mesmo boss (viola M-009/S-016). Com detecção por-artigo, cada hit no '
    + 'boss casa 1 cast concreto: AA→spell→granada (M-004).', [
  C('rpboss/09:00:51', 'RPBOSS Server Log.txt', 'RPBOSS Local Chat.txt', '09:00:51',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 1 && c.rune === 0 && c.grenade === 1) ? null : `esperado A1 S1 G1; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; }, '17/Jun/2026'),
  C('rpboss/09:01:14', 'RPBOSS Server Log.txt', 'RPBOSS Local Chat.txt', '09:01:14',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 1 && c.rune === 0 && c.grenade === 1) ? null : `esperado A1 S1 G1; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; }, '17/Jun/2026'),
  C('rpboss/09:01:48', 'RPBOSS Server Log.txt', 'RPBOSS Local Chat.txt', '09:01:48',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 1 && c.rune === 0 && c.grenade === 1) ? null : `esperado A1 S1 G1; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; }, '17/Jun/2026')]),
  W('09:03:05: ordem AA(1096) -> Strong Ethereal Spear(1574) -> Divine Grenade(1048, explosão por '
    + 'último). Contagem A1 S1 G1 (o spell é o Spear, não a Caldera).',
  C('rpboss/09:03:05', 'RPBOSS Server Log.txt', 'RPBOSS Local Chat.txt', '09:03:05',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 1 && c.rune === 0 && c.grenade === 1) ? null : `esperado A1 S1 G1; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; }, '17/Jun/2026')),
  ...W('Guarda de não-regressão: AoE atingindo criaturas DISTINTAS (Murcion + an elder bloodjaw) NÃO '
    + 'é boss-turn (bloodjaw tem artigo -> isBoss=false); o spell mantém 2 hits legítimos.', [
  C('rpboss/08:59:25', 'RPBOSS Server Log.txt', 'RPBOSS Local Chat.txt', '08:59:25',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 2 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S2 (multi-criatura); got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; }, '17/Jun/2026'),
  C('rpboss/08:59:28', 'RPBOSS Server Log.txt', 'RPBOSS Local Chat.txt', '08:59:28',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 2 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1 S2 (multi-criatura); got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; }, '17/Jun/2026')]),
  W('essence/Bakragore 00:22:43 (caso 13d): a mesma detecção por-artigo resolve sessões '
    + 'multi-boss (Echo of Ichgahal + Bakragore) — antes bossMobs ficava vazio. AA(2581 crit) + '
    + 'Strong Ethereal Spear(1040) + Divine Grenade(761).',
  C('essence/00:22:43', 'essence server log.txt', 'essence local chat.txt', '00:22:43',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 1 && c.rune === 0 && c.grenade === 1) ? null : `esperado A1 S1 G1; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; })),
  W('mazzerinbarrage 14/Jun/2026 21:08:57: era o único turno já-resolvido que mudou — Divine '
    + 'Caldera com 2 hits no bakragore (viola M-009) corrigido para Caldera(1) + Granada(1).',
  C('mazzerinbarrage/21:08:57', 'mazzerinbarrage server log.txt', 'mazzerinbarrage local chat.txt', '21:08:57',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 1 && c.rune === 0 && c.grenade === 1) ? null : `esperado A1 S1 G1; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; }, '14/Jun/2026')),
  ...W('M-038 (change exclude-field-and-dot-damage-from-main-hits): o dano dos fields deixados pelas '
    + '5 `fire bomb runes` de 19:39:09-24 entrava como hit principal. Sao 47 hits, niveis '
    + '{7,8,9,15,18,19} contra referencia 680, contaminando 38 dos 229 turnos da sessao. `ek boss` '
    + 'nao tem cabecalho `Channel ... saved`: sessao unica, sem filtro de data. Boss `Maior Domus` '
    + '(sem artigo, M-009a): cada acao produz no maximo 1 hit (M-009). O tick de 7 fazia 3 hits no '
    + 'boss unitario -> 3 quebras da invariante M-009.', [
  C('ek-boss/19:42:24', 'ek boss server log.txt', 'ek boss local chat.txt', '19:42:24',
    spellWithAaCheck(1, 1, 'Fierce Berserk (exori gran)')),
  C('ek-boss/19:42:41', 'ek boss server log.txt', 'ek boss local chat.txt', '19:42:41',
    spellWithAaCheck(1, 1, 'Front Sweep (exori min)')),
  C('ek-boss/19:43:08', 'ek boss server log.txt', 'ek boss local chat.txt', '19:43:08',
    spellWithAaCheck(1, 1, 'Front Sweep (exori min)'))]),
  ...W('Turnos que existem SO por causa do tick: sem hit principal, nao ha turno.', [
  CN('ek-boss/19:40:40-so-field', 'ek boss server log.txt', 'ek boss local chat.txt', '19:40:40'),
  CN('ek-boss/19:41:26-so-field', 'ek boss server log.txt', 'ek boss local chat.txt', '19:41:26'),
  CN('ek-boss/19:42:14-so-field', 'ek boss server log.txt', 'ek boss local chat.txt', '19:42:14')]),
  ...W('O tick roubava o slot de AA (M-032: knight tem 0 ou 1 AA por turno).', [
  C('ek-boss/19:41:28', 'ek boss server log.txt', 'ek boss local chat.txt', '19:41:28',
    t => { const c = counts(t); return (c.arrow === 1 && c.spell === 0 && c.rune === 0 && c.grenade === 0) ? null : `esperado A1; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; }),
  C('ek-boss/19:41:45', 'ek boss server log.txt', 'ek boss local chat.txt', '19:41:45',
    spellWithAaCheck(1, 2, 'Front Sweep (exori min)'))]),
  ...W('`exori scu` (Shield Slam) e de AREA; a entrada `single` do catalogo estava errada e M-006 '
    + 'proibia bloco multi-hit, empurrando o motor para `A1 R2 Great Fireball`. 19:39:54: com o '
    + 'tick de 8 fora, a fronteira e o estado de crit (D-007/S-008, crit e por-ataque e uniforme na '
    + 'area) — 671 CRIT e o AA, 496/506/496 sao o Shield Slam. Leech confirma: 671 -> 135 mana ~ '
    + '20% ~ N=1; cada 496 -> 40 mana ~ 8% ~ N=3.', [
  C('ek-boss/19:39:54', 'ek boss server log.txt', 'ek boss local chat.txt', '19:39:54',
    spellWithAaCheck(1, 3, 'Shield Slam (exori scu)')),
  C('ek-boss/19:40:14', 'ek boss server log.txt', 'ek boss local chat.txt', '19:40:14',
    spellNoAaCheck(3, 'Shield Slam (exori scu)'))]),
  W('M-038a (23/Ago/2026, `rescue-field-hits-with-impossible-leech`, issue #11): a hunt `Tue Jun '
    + '09 09:30:47 2026` saiu de CORPUS_EXCLUSIONS e passa a ser gabaritada. M-038 ja tirava 4.386 '
    + 'ticks de campo dela, mas sobravam 216 nos mesmos niveis provados {9,10,19,21} porque o '
    + 'restauro da ultimate spirit potion chega DEPOIS do tick e era associado a ele como mana '
    + 'leech (`19` com `mana 152`). Os 5 turnos abaixo eram as 5 quebras `M-012/M-013: spell fora '
    + 'da janela de +/-1s` da sessao. 09:18:52: com os dois ticks de 19 fora, a fronteira e o '
    + 'estado de crit (D-007/S-008, crit e por-ataque e uniforme na area): 913/820/835/890 CRIT sao '
    + 'o AA, 785/785/785/790 sao o Divine Caldera.',
  C('drome/09:18:52', 'Server Log drome.txt', 'Local Chat drome.txt', '09:18:52',
    spellWithAaCheck(4, 4, 'Divine Caldera (exevo mas san)'), '09/Jun/2026')),
  W('09:24:47: o unico hit do segundo era um tick de 19 em `scissorion` — turno fantasma.',
  CN('drome/09:24:47-so-field', 'Server Log drome.txt', 'Local Chat drome.txt', '09:24:47', '09/Jun/2026')),
  ...W('Os quatro abaixo tinham um componente inteiro (ou o AA) feito de ticks. Sem eles o turno e '
    + 'AA-only: o cast do segundo continua contando como execucao, mas nao tem dano visivel.', [
  C('drome/09:20:31', 'Server Log drome.txt', 'Local Chat drome.txt', '09:20:31',
    t => { const c = counts(t); return (c.arrow === 3 && c.spell === 0 && c.rune === 0 && c.grenade === 0) ? null : `esperado A3; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; }, '09/Jun/2026'),
  C('drome/09:23:17', 'Server Log drome.txt', 'Local Chat drome.txt', '09:23:17',
    t => { const c = counts(t); return (c.arrow === 4 && c.spell === 0 && c.rune === 0 && c.grenade === 0) ? null : `esperado A4; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; }, '09/Jun/2026'),
  W('09:24:39 mantem os dois componentes: os ticks eram o 19 do inicio do AA e o 19 de 09:24:40; '
    + 'sobram 777/777 como AA e o 554 como spell. O rotulo e `Divine Missile (exori san)`, castado '
    + 'em 09:24:39 — o MESMO segundo do hit. Era justamente aqui que o tick de 09:24:40 esticava o '
    + 'bloco e fazia o motor alcancar o `exevo mas san` de 09:24:41, fora da janela de +/-1s: a '
    + 'quebra M-012/M-013 desta sessao.',
  C('drome/09:24:39', 'Server Log drome.txt', 'Local Chat drome.txt', '09:24:39',
    spellWithAaCheck(2, 1, 'Divine Missile (exori san)'), '09/Jun/2026')),
  C('drome/09:25:55', 'Server Log drome.txt', 'Local Chat drome.txt', '09:25:55',
    t => { const c = counts(t); return (c.arrow === 4 && c.spell === 0 && c.rune === 0 && c.grenade === 0) ? null : `esperado A4; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`; }, '09/Jun/2026')]),
  W('M-039 (perk omega, +6% contra alvo com vida baixa). `crypt` e o unico fixture do corpus onde '
    + 'a testemunha de charm exibe o degrau x1,06 (medido nos 36 pares de logs/). Derivacao do '
    + 'turno 07:30:10 pela EVIDENCIA do log, nao pela saida do motor (23 hits principais em dois '
    + 'segundos, T-002): :10, 8 hits CRIT (864 rd, 908 cyc, 893 rd, 836 rd, 968 cyc, 874 cm, 912 '
    + 'cyc, 854 rd) => AA fisico. O `968 cyclursus` e o `912 cyclursus` estao em razao 1,0614: e o '
    + 'hit omega do bloco (D3 fecha a intersecao com UM marcado). :10, 8 hits nao-crit (752 rd, 749 '
    + 'cm, 752 rd, 815 cyc, 768 cyc, 752 rd, 752 rd, 768 cyc) => `exevo mas san` castado em '
    + '07:30:10 = Divine Caldera. O `815 cyclursus` contra os dois `768 cyclursus` do MESMO mob e '
    + 'MESMO estado esta em razao 1,0612 — e a prova direta de omega, e o que hoje mata a particao '
    + 'por `same_mob_state_exact_original_mismatch` (S-004a). :11, 7 hits => `exevo tempo mas san` '
    + 'castado em 07:30:08, explodindo em cast+3 (janela [cast+2, cast+4], M-023) = Divine Grenade. '
    + 'Seis normalizam para o mesmo nivel holy 883 (crypt mage 840, roaming dread 844 x4, cyclursus '
    + '863) e o setimo, `780 cyclursus`, e OVERKILL: dano truncado, sem nivel a respeitar, herda o '
    + 'bloco contiguo por D-012 — logo o componente tem 7 hits, nao 6. Ordem AA -> spell -> granada '
    + '(M-004) e combinacao permitida por T-005/U-004. M-039/D1: o rotulo omega e derivado do nivel '
    + 'do bloco, entao no Caldera ele cai em exatamente um hit — o `815 cyclursus`, e em nenhum dos '
    + 'outros sete. M-039: omega fica DENTRO da base de leech — o dano exibido e a base, nada e '
    + 'descontado. Este assert discrimina as duas leituras sem precisar da taxa da sessao: '
    + '`CEIL(dano x taxa x areaFactor)` (D-023) e monotonico no dano e os tres hits abaixo sao do '
    + 'MESMO mob no MESMO bloco (mesma taxa, mesmo N_leech), entao - com omega na base => o leech '
    + 'do 815 fica ~6% acima do leech dos 768; - com omega descontado => os tres teriam a MESMA '
    + 'base e o MESMO leech. Observado no log: 82 no 815 contra 77 nos dois 768 — razao 1,065 '
    + 'contra a razao de dano 1,061. So a primeira leitura reproduz isso.',
  C('crypt/07:30:10-omega', 'Crypt Server Log.txt', 'Crypt Local Chat.txt', '07:30:10',
    turn => {
      const c = counts(turn);
      if (!(c.arrow === 8 && c.spell === 8 && c.rune === 0 && c.grenade === 7)) {
        return `esperado A8 S8 G7; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
      }
      const spell = (turn.components || []).find(comp => comp.comp === 'spell');
      if (!spell || !String(spell.actionLabel || '').includes('Divine Caldera (exevo mas san)')) {
        return `esperado Divine Caldera (exevo mas san); got ${spell && spell.actionLabel || '-'}`;
      }
      const grenade = (turn.components || []).find(comp => comp.comp === 'grenade');
      if (!grenade || !String(grenade.actionLabel || '').includes('Divine Grenade')) {
        return `esperado Divine Grenade; got ${grenade && grenade.actionLabel || '-'}`;
      }
      const omega = (spell.hits || []).filter(h => h.omegaActive);
      if (omega.length !== 1) return `esperado 1 hit omegaActive no Caldera; got ${omega.length}`;
      if (!(omega[0].dmg === 815 && String(omega[0].mob).toLowerCase().includes('cyclursus'))) {
        return `esperado omegaActive no cyclursus 815; got ${omega[0].mob} ${omega[0].dmg}`;
      }
      const cyc = (spell.hits || []).filter(h => String(h.mob).toLowerCase().includes('cyclursus'));
      const omegaLife = cyc.filter(h => h.omegaActive).map(h => h.lifeLeech);
      const plainLife = cyc.filter(h => !h.omegaActive).map(h => h.lifeLeech);
      if (!(omegaLife.length === 1 && plainLife.length === 2)) {
        return `esperado 1 cyclursus omega + 2 sem omega no Caldera; got ${omegaLife.length}+${plainLife.length}`;
      }
      if (!plainLife.every(v => v === 77) || omegaLife[0] !== 82) {
        return `esperado life leech 82 (omega) e 77/77 (sem omega); got ${omegaLife[0]} e ${plainLife.join('/')}`;
      }
      return null;
    })),
  W('wayfinder #20 (mapa #12) — ancoras de nao-regressao da familia "bloco homogeneo sem AA" no '
    + 'fixture `tom` (EK, raubritter, log sem cabecalho). Os 30 turnos `a=0` de `tom` fora do '
    + 'motivo-alvo foram julgados corretos pelo usuario em 26/Ago/2026; ancoramos UMA por classe de '
    + 'evidencia, nao os 30 — qualquer regressao que quebre um dos 30 quebra tambem uma destas '
    + 'seis. A regra que os sustenta e `H-005e` (D-023): a razao leech observado/esperado a N=1 E o '
    + 'areaFactor(N) e inverte, N = 0,9/(razao - 0,1). Nenhum destes da N=1 — logo nenhum tem AA. '
    + 'Nao confundir com precisao: em k alto o degrau entre N vizinhos cai abaixo do perk alpha, '
    + 'entao `N` so e confiavel para "e ou nao e 1" (ver `12:38:42`). crit uniforme + N=k, com o '
    + 'veto `h005` operando legitimamente.',
  C('tom/12:32:31-berserk-no-aa', 'tom server log.txt', 'tom local chat.txt', '12:32:31',
    spellNoAaCheck(6, 'Berserk (exori)'))),
  W('desempate `ek_all_spell_stronger_leech_cardinality` com k=8 limpo; N=8,05.',
  C('tom/12:26:16-berserk-k8-no-aa', 'tom server log.txt', 'tom local chat.txt', '12:26:16',
    spellNoAaCheck(8, 'Berserk (exori)'))),
  W('k=8 em que `H-005e` estima N=9,28: FORA da resolucao da regra, nao divergencia. Em N=8 o '
    + 'degrau ate N=9 e 5,9%, abaixo do alpha (8-11%). O que a regra afirma aqui e apenas "nao e 1" '
    + '— e isso basta para o turno.',
  C('tom/12:38:42-fierce-berserk-k8-no-aa', 'tom server log.txt', 'tom local chat.txt', '12:38:42',
    spellNoAaCheck(8, 'Fierce Berserk (exori gran)'))),
  W('menor k da familia: em k=2 o degrau de areaFactor e 45% e N=1,99 e discriminante de verdade. '
    + 'Ancora a ponta afiada da regra.',
  C('tom/12:30:20-front-sweep-k2-no-aa', 'tom server log.txt', 'tom local chat.txt', '12:30:20',
    spellNoAaCheck(2, 'Front Sweep (exori min)'))),
  W('hit unico com N~6: o turno nunca chega a escada (hits.length === 1), mas o leech prova que o '
    + 'hit e a area — o AA e que faltou, e `a=0` esta certo.',
  C('tom/12:34:34-whirlwind-single-hit-is-area', 'tom server log.txt', 'tom local chat.txt', '12:34:34',
    spellNoAaCheck(1, 'Whirlwind Throw (exori hur)'))),
  W('hit unico com N~1: indecidivel por leech (uma spell single-target tambem da N=1) e sem '
    + 'sufixo com que contrastar. Deve permanecer `a=0`.',
  C('tom/12:32:09-front-sweep-single-hit-no-aa', 'tom server log.txt', 'tom local chat.txt', '12:32:09',
    spellNoAaCheck(1, 'Front Sweep (exori min)'))),
  W('H-005g — Low Blow misto no MESMO mob e fronteira de componente, consultada quando a inversao '
    + 'do leech nao DECIDE o corte (nao quando ela e silenciosa sobre o 1o hit). O esperado NAO vem '
    + 'de rodar o motor. Vem de duas provas independentes sobre os hits: [0] raubritter marksman '
    + '1579 CRIT+low blow charm life=825 mana=135 [1] raubritter marksman 1168 life=185 mana= 59 '
    + '[2] raubritter skirmisher 1627 OK life= 0 mana=131 [3] raubritter skirmisher 2186 OK life= 0 '
    + 'mana= 35 [4] raubritter skirmisher 1094 life= 0 mana= 0 1) H-005e/D-023 no canal de vida, '
    + 'taxa efetiva 53,2% (50% + 3,2% vampiric embrace no marksman): hit [0] da 825/1579 = 52,2% => '
    + 'areaFactor ~0,98 => N=1; hit [1], MESMO mob, da 185/1168 = 15,8% => areaFactor 0,298 => N~4. '
    + 'N=1 e N=4 no mesmo mob e no mesmo turno nao sao o mesmo componente. 2) H-005g: o Low Blow '
    + 'procou no marksman do hit [0] e nao no marksman do hit [1]. O charm e por criatura e a proc '
    + 'e decidida uma vez por ataque, logo os dois hits sao de componentes diferentes. A particao '
    + 'fundida e rejeitada por si mesma (N_leech aceito 5, leech.ok false). Logo: A1 (o hit 1579) + '
    + 'Executioner\'s Throw com os 4 restantes. O CANAL do corte (reason '
    + '`ek_positional_aa_confirmed_by_low_blow_same_mob_boundary`) nao pode ser checado aqui: '
    + '`compactComponent` em tools/unified-corpus.mjs nao projeta `reason`, entao ele chega '
    + '`undefined` no runner completo (embora apareca no `--only`, que nao compacta). O assert do '
    + 'canal vive em tests/unified-low-blow-same-mob-boundary.test.mjs, que roda o motor direto.',
  C('tom 2/12:58:06-low-blow-same-mob-boundary', 'tom 2 server log.txt', 'tom 2 local chat.txt', '12:58:06',
    turn => {
      const c = counts(turn);
      if (!(c.arrow === 1 && c.spell === 4 && c.rune === 0 && c.grenade === 0)) {
        return `esperado A1 S4; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
      }
      const arrow = (turn.components || []).find(comp => comp.comp === 'arrow');
      const aa = arrow && (arrow.hits || [])[0];
      if (!aa || +aa.dmg !== 1579) return `esperado AA de 1579; got ${aa && aa.dmg || '-'}`;
      const spell = (turn.components || []).find(comp => comp.comp === 'spell');
      return spell && String(spell.actionLabel || '').includes("Executioner's Throw")
        ? null
        : `esperado Executioner's Throw; got ${spell && spell.actionLabel || '-'}`;
    })),
  W('S-014e: A1 S4 com o virtual legítimo do skirmisher. O overpower que matou fica com a XP '
    + '(D-011b), então o chastener 1260 não é overkill e não é promovido a amped (M-034).',
  C('tom 2/13:04:16-overkill-other-mob', 'tom 2 server log.txt', 'tom 2 local chat.txt', '13:04:16',
    turn => {
      const c = counts(turn);
      if (!(c.arrow === 1 && c.spell === 4 && c.rune === 0 && c.grenade === 0)) return 'esperado A1 S4';
      const spell = turn.components.find(comp => comp.comp === 'spell');
      const hit = spell.hits.find(h => h.seq === 6103);
      if (!hit || hit.dmg !== 1260) return 'chastener 1260 na spell';
      if (hit.overkill !== false) return 'chastener 1260 (seq 6103) com overkill=false';
      if (hit.executionerBonusActive === true) return 'chastener 1260 (seq 6103) nao promovido a amped';
      const virtual = spell.hits.filter(h => h.virtual && h.mob === 'raubritter skirmisher' && h.dmg === 0);
      return virtual.length === 1 ? null : 'preservar um virtual legítimo do skirmisher na spell';
    })),
  ...W('Controles de fix-tom3-bounty-mana-and-aa-evidence: `tom 3` S0 (09/Sep/2026). Turnos sem AA '
    + 'por evidencia (reports/tom3-diagnostico.md): o 1o hit declara N=k junto com o sufixo '
    + 'uniforme (H-005e nao corta), ou o turno tem um hit so (H-005). Nenhum pode ganhar AA.',
  [
    '09:48:06', '09:49:06', '09:49:26', '09:50:23', '09:50:48', '09:51:26', '09:53:37',
    '09:55:16', '09:55:55', '09:59:14', '10:00:48', '10:03:53',
    '09:49:16', '09:49:37', '09:52:52', '09:53:22', '09:56:45', '10:02:43', '10:03:26',
  ].map(ts =>
    C(`tom 3/${ts}-controle-a0`, 'tom 3 server log.txt', 'tom 3 local chat.txt', ts, turn => {
      const c = counts(turn);
      return c.arrow === 0 && c.spell >= 1 && c.rune === 0 && c.grenade === 0
        ? null
        : `esperado A0 so spell; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
    }))),
  W('H-005e, canal capado (fix-tom3-bounty-mana-and-aa-evidence, D4): `tom 3` S0 09:56:43. O '
    + 'skirmisher 797 (L22 M119) tem a vida abaixo do piso de area (quase cheia) e a mana declara '
    + 'N=1,08 -> 1; o sufixo (3 overkill) e o Executioner\'s Throw.',
  C('tom 3/09:56:43-canal-capado', 'tom 3 server log.txt', 'tom 3 local chat.txt', '09:56:43', turn => {
    const c = counts(turn);
    if (!(c.arrow === 1 && c.spell === 4 && c.rune === 0 && c.grenade === 0)) {
      return `esperado A1 S4; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
    }
    const arrow = turn.components.find(comp => comp.comp === 'arrow');
    if (!(arrow.hits[0] && +arrow.hits[0].dmg === 797)) return 'esperado AA de 797';
    const spell = turn.components.find(comp => comp.comp === 'spell');
    return String(spell.actionLabel || '').includes("Executioner's Throw") ? null : 'esperado Executioner\'s Throw';
  })),
  W('H-005e-nota (fix-tom3-bounty-mana-and-aa-evidence, D4, colateral aprovado): `tom 2` '
    + '13:07:14. Clavius 348 (L159 M51) declara N=1 nos dois canais; o chastener 2135 tem a vida '
    + 'capada (L15) e a mana declara N=2, junto com Clavius 2120 => AA + Fierce Berserk 2.',
  C('tom 2/13:07:14-canal-capado', 'tom 2 server log.txt', 'tom 2 local chat.txt', '13:07:14', turn => {
    const c = counts(turn);
    if (!(c.arrow === 1 && c.spell === 2 && c.rune === 0 && c.grenade === 0)) {
      return `esperado A1 S2; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
    }
    const arrow = turn.components.find(comp => comp.comp === 'arrow');
    return arrow.hits[0] && +arrow.hits[0].dmg === 348 ? null : 'esperado AA de 348 (Clavius)';
  })),
  W('D-011a emendado (fix-tom3-bounty-mana-and-aa-evidence, D3): `tom 3` S0 10:00:15. skirmisher '
    + '837 (M120) -> skirmisher 4 (overpower charm) -> XP: a XP e do charm, que matou o 4o alvo do '
    + 'Executioner\'s Throw; o 837 nao e overkill e declara N=1 => AA. A spell fica com 1298, 1479 '
    + 'e o virtual 0 do alvo morto pelo charm (S-014e).',
  C('tom 3/10:00:15-xp-do-charm', 'tom 3 server log.txt', 'tom 3 local chat.txt', '10:00:15', turn => {
    const c = counts(turn);
    if (!(c.arrow === 1 && c.spell === 3 && c.rune === 0 && c.grenade === 0)) {
      return `esperado A1 S3; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
    }
    const arrow = turn.components.find(comp => comp.comp === 'arrow');
    if (!(arrow.hits[0] && +arrow.hits[0].dmg === 837)) return 'esperado AA de 837';
    const spell = turn.components.find(comp => comp.comp === 'spell');
    if (!String(spell.actionLabel || '').includes("Executioner's Throw")) return "esperado Executioner's Throw";
    const virtual = spell.hits.filter(h => h.virtual && +h.dmg === 0);
    return virtual.length === 1 ? null : `esperado 1 virtual 0 na spell; got ${virtual.length}`;
  })),
  ...W('D-010g, ramo de Mana Leech (fix-tom3-bounty-mana-and-aa-evidence, D1+D2): `tom 3` S0 '
    + '(09/Sep/2026). O 1o hit cai no chastener marcado, cuja mana refuta N>=2 mesmo com o menor '
    + 'Bounty (teto de mana), e o sufixo fecha N=k-1 (H-005e) com o Bounty Damage L18 da sessao. '
    + 'Evidencia turno a turno em reports/tom3-diagnostico.md; os S vem da contagem de hits do log. '
    + '09:48:13 (skirmisher 827, N=1 pela mana) e 09:58:01 (chastener 653, N=1 pela vida) destravam '
    + 'com o nivel conhecido junto com o canal capado (D4).',
  [
    ['09:48:18', 3], ['09:48:42', 5], ['09:48:58', 1], ['09:49:04', 5], ['09:50:14', 4],
    ['09:50:39', 5], ['09:50:41', 8], ['09:50:58', 3], ['09:51:00', 4], ['09:51:49', 4],
    ['09:52:13', 3], ['09:53:05', 8], ['09:53:07', 5], ['09:53:11', 7], ['09:53:26', 2],
    ['09:54:13', 8], ['09:54:15', 7], ['09:55:38', 8], ['09:55:40', 8], ['09:55:42', 5],
    ['09:55:44', 7], ['09:56:27', 2], ['09:56:32', 7], ['09:56:59', 8], ['09:57:01', 5],
    ['09:57:03', 6], ['09:57:05', 5], ['09:57:24', 8], ['09:58:27', 6], ['09:58:47', 7],
    ['09:59:16', 6], ['09:59:37', 3], ['10:00:25', 7], ['10:00:32', 8], ['10:00:34', 7],
    ['10:00:40', 3], ['10:01:20', 8], ['10:01:32', 8], ['10:01:34', 8], ['10:01:38', 8],
    ['10:02:16', 8], ['10:02:39', 4], ['10:02:50', 5], ['10:02:59', 5], ['10:03:40', 5],
    ['10:03:42', 5], ['10:03:49', 3], ['10:03:51', 2], ['10:04:47', 5],
    ['09:48:13', 4], ['09:58:01', 1],
  ].map(([ts, spell]) =>
    C(`tom 3/${ts}-bounty-mana`, 'tom 3 server log.txt', 'tom 3 local chat.txt', ts, turn => {
      const c = counts(turn);
      return c.arrow === 1 && c.spell === spell && c.rune === 0 && c.grenade === 0
        ? null
        : `esperado A1 S${spell}; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
    }))),
  ...W('M-034 (fix-tom3-bounty-mana-and-aa-evidence, D5): Executioner\'s Throw em `tom 3` S0. O tier '
    + 'da sessao e 2,25 pela razao de leech base/amped do mesmo mob no mesmo cast (09:54:22: '
    + '383/881 = 0,435), e ele alcanca no maximo 4 alvos (M-034a): os dois unicos blocos de 5 hits '
    + 'do corpus (09:51:11, 09:52:49) sao AA + 4. Em 10:01:24 (todo overkill), os skirmishers 594 e '
    + '69 tem dano real exato 641 e 1268 (x F): razao 0,505, nem mesmo tier nem 1/A => o 594 e o '
    + 'AA.',
  [
    ['09:51:11', 4, 286], ['09:52:49', 4, 204], ['10:01:24', 2, 594],
  ].map(([ts, spell, aaDmg]) =>
    C(`tom 3/${ts}-executioner-tier`, 'tom 3 server log.txt', 'tom 3 local chat.txt', ts, turn => {
      const c = counts(turn);
      if (!(c.arrow === 1 && c.spell === spell && c.rune === 0 && c.grenade === 0)) {
        return `esperado A1 S${spell}; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
      }
      const arrow = turn.components.find(comp => comp.comp === 'arrow');
      if (!(arrow.hits[0] && +arrow.hits[0].dmg === aaDmg)) return `esperado AA de ${aaDmg}`;
      const sp = turn.components.find(comp => comp.comp === 'spell');
      return String(sp.actionLabel || '').includes("Executioner's Throw") ? null : "esperado Executioner's Throw";
    }))),
  ...W('D-010g/D-022b (change infer-drone-bounty-talisman): `drone bounty` S0 (14/Sep/2026, '
    + 'cabeçalho `Sept`). Bounty Damage 25 pela testemunha de charm e Bounty Life indeterminado com '
    + 'o canal de vida dos hits marcados em abstenção. Só entram turnos confirmados por timing E '
    + 'magnitude (reports/infer-drone-bounty-talisman-review.md).',
  [
    ['06:56:09', 3, 3, 'Ethereal Barrage'],
    ['06:59:59', 6, 6, 'Ethereal Barrage'],
    ['07:00:30', 8, 10, 'Ethereal Barrage'],
    ['07:00:41', 4, 4, 'Divine Caldera'],
    ['07:02:19', 4, 6, 'Divine Caldera'],
    ['07:03:53', 7, 10, 'Divine Caldera'],
  ].map(([ts, arrow, spell, label]) =>
    C(`drone bounty/${ts}`, 'drone bounty Server Log.txt', 'drone bounty Local Chat.txt', ts, turn => {
      const c = counts(turn);
      if (!(c.arrow === arrow && c.spell === spell && c.rune === 0 && c.grenade === 0)) {
        return `esperado A${arrow} S${spell}; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
      }
      const comp = turn.components.find(x => x.comp === 'spell');
      return comp && String(comp.actionLabel || '').includes(label) ? null : `esperado ${label}; got ${comp && comp.actionLabel || '-'}`;
    }))),
  W('M-036/C-012a + D-010g: `drone ingol` S0 (18/Sep/2026). O bloco anterior ao cast de Caldera '
    + 'contém 7 hits físicos dispersos; o bloco posterior contém 7 hits holy determinísticos. A '
    + 'única linha de charm da classe humanoid é holy e não pode virar `+2%` de classe enquanto BM '
    + 'é uma causa concorrente. Bounty Damage nível 25 vem do fallback de componentes congelados '
    + '(valor modal repetido, resíduo cross-mob de S-004a).',
  C('drone ingol/18:28:15-class-bounty', 'drone ingol Server Log.txt', 'drone ingol Local Chat.txt', '18:28:15', turn => {
    const c = counts(turn);
    if (!(c.arrow === 7 && c.spell === 7 && c.rune === 0 && c.grenade === 0)) {
      return `esperado A7 S7; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
    }
    const spell = turn.components.find(comp => comp.comp === 'spell');
    return spell && String(spell.actionLabel || '').includes('Divine Caldera')
      ? null
      : `esperado Divine Caldera; got ${spell && spell.actionLabel || '-'}`;
  })),
  ...W('D-021a/D-022b + C-006 (change fix-bounty-mob-mana-charm-detection): `drone darklight` S0 '
    + '(05/Oct/2026, log do ranking `2021672d`). O `darklight emitter` é a criatura do Bounty (todo '
    + 'golpe nele tem a marca) e tem Void\'s Call +1,6%; com mana 16% a mana fecha exata golpe a '
    + 'golpe no N de cada componente (D-023). Os dois últimos são colaterais aprovados em '
    + '22/Nov/2026 (no HEAD a mana deles ficava abaixo do esperado).',
  [
    ['07:26:50', 5, 2, 0, 'Ethereal Barrage'],
    ['07:26:57', 6, 0, 0, null],
    ['07:27:17', 6, 9, 7, 'Ethereal Barrage'],
    ['07:27:19', 8, 8, 0, 'Divine Caldera'],
    ['07:27:21', 8, 8, 0, 'Ethereal Barrage'],
    ['07:27:23', 4, 0, 0, null],
    ['07:27:37', 5, 4, 0, 'Ethereal Barrage'],
    ['07:30:37', 4, 5, 0, 'Divine Caldera'],
    ['07:33:02', 4, 4, 0, 'Ethereal Barrage'],
    ['07:34:28', 8, 8, 0, 'Ethereal Barrage'],
    ['07:26:33', 5, 7, 0, 'Ethereal Barrage'],
    ['07:29:32', 7, 7, 0, 'Ethereal Barrage'],
  ].map(([ts, arrow, spell, grenade, label]) =>
    C(`drone darklight/${ts}`, 'drone darklight Server Log.txt', 'drone darklight Local Chat.txt', ts, turn => {
      const c = counts(turn);
      if (!(c.arrow === arrow && c.spell === spell && c.rune === 0 && c.grenade === grenade)) {
        return `esperado A${arrow} S${spell} G${grenade}; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
      }
      if (!label) return null;
      const comp = turn.components.find(x => x.comp === 'spell');
      return comp && String(comp.actionLabel || '').includes(label) ? null : `esperado ${label}; got ${comp && comp.actionLabel || '-'}`;
    }, '05/Oct/2026'))),
  ...W('C-006/D-021a, colaterais do desempate do nível do charm aprovados em 22/Nov/2026 '
    + '(fix-bounty-mob-mana-charm-detection). `Hakka` S16: Void\'s Call +1,6% no rootthing '
    + 'nutshell; com 16 alvos a mana fecha exata nos três mobs (nutshell 52, bug tracker 47, amber '
    + 'shaper 47). `ms boss` S5/S18: o golpe de 128/131 no crypt mage (prey) é muito menor que os '
    + 'da Energy Wave (1500–1800) e a mana 18 fecha exata em N=1, logo é auto ataque.', [
  C('Hakka/22:21:06-eternal-winter-16', 'Hakka Server Log.txt', 'Hakka Local Chat.txt', '22:21:06',
    sharedCountCheck({ arrow: 0, spell: 16, rune: 0, grenade: 0 }), '11/Jun/2026'),
  C('ms boss/21:39:07-aa-energy-wave', 'ms boss server log.txt', 'ms boss local chat.txt', '21:39:07',
    sharedCountCheck({ arrow: 1, spell: 5, rune: 0, grenade: 0 }), '10/Jun/2026'),
  C('ms boss/17:55:02-aa-energy-wave', 'ms boss server log.txt', 'ms boss local chat.txt', '17:55:02',
    sharedCountCheck({ arrow: 1, spell: 5, rune: 0, grenade: 0 }), '11/Jun/2026')]),
  W('`ms boss` S19 18:09:16: o golpe de 130 no roaming dread é muito menor que os do Great Fire '
    + 'Wave (973–1000), então é auto ataque. FALHA CONHECIDA desde 22/Nov/2026: com o charm a +1,6% '
    + 'o voto da taxa base (ordem ok-first) leva a mana da sessão a 9% (106 acima) e o motor dá GFW '
    + '6. Pendência do voto da base, aceita pelo usuário (tools/known-failures.json).',
  C('ms boss/18:09:16-aa-great-fire-wave', 'ms boss server log.txt', 'ms boss local chat.txt', '18:09:16',
    sharedCountCheck({ arrow: 1, spell: 5, rune: 0, grenade: 0 }), '11/Jun/2026')),
  ...W('M-040 — perk de pierce fisico da arma, fixture `moonsilver` (RP, pack de 5 mobs, '
    + '26/Ago/2026). Sem o perk a sessao fica com 78 de 192 turnos sem classificacao; em 77 deles o '
    + 'motor JA enumera o corte certo e o descarta so porque a intersecao fisica do bloco de AA '
    + 'fecha vazia. O esperado abaixo NAO vem de rodar o motor com o pierce ligado. Ele vem do eixo '
    + 'holy e da dispersao do bloco, que o pierce fisico nao toca: - turno `arrow` puro: nao ha '
    + 'acao alinhada nem sufixo holy consistente, entao todo o turno e AA e a unica pergunta e a '
    + 'cardinalidade; - `05:18:26`: tres niveis de dano separados no proprio log — 10 hits em '
    + '1464..1528 (spread 4%), 13 hits em 536..750 (spread 40%) e 15 hits em 1097..1163 (spread '
    + '6%). Os dois grupos TIGHT sao os componentes deterministicos holy e o grupo DISPERSO e o AA '
    + 'fisico (a armadura sorteia por hit). Entre os dois holy, granada > Caldera em dano base, '
    + 'logo 1464..1528 = granada (10) e 1097..1163 = Divine Caldera (15).', [
  C('moonsilver/05:18:22-aa-puro-crit', 'moonsilver Server Log.txt', 'moonsilver Local Chat.txt', '05:18:22',
    sharedCountCheck({ arrow: 5, spell: 0, rune: 0, grenade: 0 })),
  C('moonsilver/05:18:50-aa-puro', 'moonsilver Server Log.txt', 'moonsilver Local Chat.txt', '05:18:50',
    sharedCountCheck({ arrow: 9, spell: 0, rune: 0, grenade: 0 })),
  C('moonsilver/05:20:41-aa-puro', 'moonsilver Server Log.txt', 'moonsilver Local Chat.txt', '05:20:41',
    sharedCountCheck({ arrow: 7, spell: 0, rune: 0, grenade: 0 })),
  C('moonsilver/05:22:16-aa-puro', 'moonsilver Server Log.txt', 'moonsilver Local Chat.txt', '05:22:16',
    sharedCountCheck({ arrow: 5, spell: 0, rune: 0, grenade: 0 })),
  C('moonsilver/05:22:43-aa-puro', 'moonsilver Server Log.txt', 'moonsilver Local Chat.txt', '05:22:43',
    sharedCountCheck({ arrow: 4, spell: 0, rune: 0, grenade: 0 })),
  C('moonsilver/05:18:26-granada-aa-caldera', 'moonsilver Server Log.txt', 'moonsilver Local Chat.txt', '05:18:26',
    sharedCountCheck({ arrow: 13, spell: 15, rune: 0, grenade: 10 }))]),
  ...W('Postura de knight (change model-knight-protector-stance). O Protector (`utamo tempo`) tira '
    + '15% do dano DEPOIS da conta de leech, entao o leech e creditado sobre o dano cheio. Sem '
    + 'modelar isso, a taxa de leech votada e um meio-termo entre dois regimes que diferem 17,6% na '
    + 'razao leech/dano — e as contradicoes da taxa vencedora sao TODAS de hits em Protector (4 de '
    + '4 no canal de vida do `picture`, 5 de 5 no de mana do `ek boss`). O esperado abaixo NAO vem '
    + 'de rodar o motor. Ele vem da inversao do leech (H-005e): a razao entre o leech observado e o '
    + 'leech esperado a N=1 E o proprio areaFactor(N), logo o hit DECLARA em quantos alvos bateu. '
    + 'Com a taxa corrigida (`picture` vida 25% / mana 16%; `ek boss` vida 50% / mana 16% — todos '
    + 'pontos limpos da grade de imbuement de D-020, contra os 28,5%/58,75%/19%/18,5% de hoje), os '
    + 'numeros sao inequivocos. `picture` (sem cabecalho de sessao/data): 20:46:15 — o 1o hit '
    + '(sabretooth 845, vida 43 / mana 28) declara N ~ 8,7 e 8,4: ele acertou 8 alvos, logo nao e '
    + 'AA single-target. Separar um AA dai e AA fantasma (H-005), e o turno inteiro e a Berserk de '
    + '8 hits. 20:49:11 — 1o hit (gore horn 641, vida 155 / mana 99) declara N = 1,03 / 1,04 nos '
    + 'dois canais; o sufixo declara N = 2,06 e 2,11 (= k-1). A1 + Berserk 2. 20:50:13 — 1o hit '
    + '(sabretooth 783, vida 185 / mana 119) declara N = 1,06; o sufixo declara 3,17 e 3,08 (= '
    + 'k-1); o 3o hit e overkill e nao estima. A1 + Front Sweep 3.', [
  W('O rotulo completo, e nao so `Berserk`: `includes(\'Berserk\')` casaria tambem com `Fierce '
    + 'Berserk (exori gran)`, que e outra spell.',
  C('picture/20:46:15-protector-sem-aa-fantasma', 'picture server log.txt', 'picture local chat.txt', '20:46:15',
    spellNoAaCheck(8, 'Berserk (exori)'))),
  C('picture/20:49:11-protector-aa-mais-berserk', 'picture server log.txt', 'picture local chat.txt', '20:49:11',
    sharedCountCheck({ arrow: 1, spell: 2, rune: 0, grenade: 0 })),
  C('picture/20:50:13-protector-aa-mais-front-sweep', 'picture server log.txt', 'picture local chat.txt', '20:50:13',
    sharedCountCheck({ arrow: 1, spell: 3, rune: 0, grenade: 0 }))]),
  ...W('`ek boss` (mesmo personagem `Picture`, sem cabecalho de sessao/data). Nos dez turnos abaixo '
    + 'o 1o hit tem vida sugada = METADE EXATA do dano, que e a taxa base de vida a N=1 (0,50) — a '
    + 'assinatura de auto-ataque single-target —, e o bloco seguinte declara N=3 nos dois canais. '
    + 'Em `19:41:43` e `19:41:51` a vida esta capada (jogador cheio) e o canal que decide e o de '
    + 'mana, com o mesmo desenho: 1o hit N=1,00, sufixo N~3,00.', [
  C('ek boss/19:41:43-protector-aa-mais-fierce-berserk', 'ek boss server log.txt', 'ek boss local chat.txt', '19:41:43',
    sharedCountCheck({ arrow: 1, spell: 3, rune: 0, grenade: 0 })),
  C('ek boss/19:41:47-protector-aa-mais-berserk', 'ek boss server log.txt', 'ek boss local chat.txt', '19:41:47',
    sharedCountCheck({ arrow: 1, spell: 3, rune: 0, grenade: 0 })),
  C('ek boss/19:41:51-protector-aa-mais-fierce-berserk', 'ek boss server log.txt', 'ek boss local chat.txt', '19:41:51',
    sharedCountCheck({ arrow: 1, spell: 3, rune: 0, grenade: 0 })),
  C('ek boss/19:42:02-protector-aa-mais-berserk', 'ek boss server log.txt', 'ek boss local chat.txt', '19:42:02',
    sharedCountCheck({ arrow: 1, spell: 3, rune: 0, grenade: 0 })),
  C('ek boss/19:42:33-protector-aa-mais-berserk', 'ek boss server log.txt', 'ek boss local chat.txt', '19:42:33',
    sharedCountCheck({ arrow: 1, spell: 3, rune: 0, grenade: 0 })),
  C('ek boss/19:42:39-protector-aa-mais-fierce-berserk', 'ek boss server log.txt', 'ek boss local chat.txt', '19:42:39',
    sharedCountCheck({ arrow: 1, spell: 3, rune: 0, grenade: 0 })),
  C('ek boss/19:43:34-protector-aa-mais-amp-kor', 'ek boss server log.txt', 'ek boss local chat.txt', '19:43:34',
    sharedCountCheck({ arrow: 1, spell: 3, rune: 0, grenade: 0 })),
  C('ek boss/19:44:09-protector-aa-mais-amp-kor', 'ek boss server log.txt', 'ek boss local chat.txt', '19:44:09',
    sharedCountCheck({ arrow: 1, spell: 3, rune: 0, grenade: 0 })),
  C('ek boss/19:44:29-protector-aa-mais-fierce-berserk', 'ek boss server log.txt', 'ek boss local chat.txt', '19:44:29',
    sharedCountCheck({ arrow: 1, spell: 3, rune: 0, grenade: 0 })),
  C('ek boss/19:44:33-protector-aa-mais-berserk', 'ek boss server log.txt', 'ek boss local chat.txt', '19:44:33',
    sharedCountCheck({ arrow: 1, spell: 3, rune: 0, grenade: 0 }))]),
  W('Pendencia declarada de M-041-nota (b), travada aqui para nao voltar a resolver em silencio: '
    + 'hit unico de `moonsilver sentinel` (349, mana 70) cuja mana excede o esperado por 1 ponto '
    + 'alem da tolerancia sob a taxa corrigida. A causa e anterior a esta regra — os 6 hits que '
    + 'contradizem a taxa de mana da sessao sao todos deste mob e todos pedem ~0,1705 contra os '
    + '0,16 do personagem, a assinatura de um `Void\'s Call` de +1,2% (D-021) que o gate turn-local '
    + 'de D-021a nao encontra numa cacada de boss. Sob a taxa antiga, inflada, a contradicao ficava '
    + 'mascarada.',
  C('ek boss/19:39:12-protector-pendencia-void-call', 'ek boss server log.txt', 'ek boss local chat.txt', '19:39:12',
    turn => {
      if (turn.status === 'resolved') {
        return `esperado sem classificacao (pendencia M-041-nota b); got resolved ${JSON.stringify(counts(turn))}`;
      }
      const c = counts(turn);
      return (c.arrow === 0 && c.spell === 0 && c.rune === 0 && c.grenade === 0)
        ? null
        : `esperado nenhum componente classificado; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
    })),
  ...W('M-043/M-043a/M-016d-1a (infer-sorcerer-stance-before-resolution): Death Echo CONVERTIDO para '
    + 'energy (estancia Master of Thunder). O 1o hit do turno e o AA de varinha (tem a 2a linha de '
    + 'mana de AA); o blast fecha num original so entre mobs distintos em energy e o eco do segundo '
    + 'seguinte e a metade. O AA na janela do blast nao pode derrubar a prova do eco.', [
  C('sorcerer-converted-death-echo/alumnishocks 2 18:24:39', 'alumnishocks 2 server log.txt', 'alumnishocks 2 localchat.txt', '18:24:39',
    spellWithAaCheck(1, 10, 'Death Echo'), '21/Sep/2026'),
  C('sorcerer-converted-death-echo/alumnishocks 2 18:25:47', 'alumnishocks 2 server log.txt', 'alumnishocks 2 localchat.txt', '18:25:47',
    spellWithAaCheck(0, 15, 'Death Echo'), '21/Sep/2026')]),
  ...W('Colaterais aprovados (26/Set/2026): com os Death Echo convertidos fechando em energy, '
    + 'aquatic S0 ganha observacoes-ouro e crava o setup de leech (vida 0,27, igual a S1). '
    + '10:45:07: o `plunderer 119` e o AA de varinha (tem a 2a linha de mana de AA), antes do Great '
    + 'Energy Beam; 10:44:36: o Energy Wave aceita N=7 com o charm-kill do plunderer (S-014e).', [
  C('sorcerer-converted-death-echo/aquatic S0 10:45:07', 'aquatic Server Log.txt', 'aquatic Local Chat.txt', '10:45:07',
    spellWithAaCheck(1, 9, 'Great Energy Beam'), '31/Aug/2026'),
  C('sorcerer-converted-death-echo/aquatic S0 10:44:36', 'aquatic Server Log.txt', 'aquatic Local Chat.txt', '10:44:36',
    spellWithAaCheck(0, 7, 'Energy Wave'), '31/Aug/2026'),
  C('sorcerer-converted-death-echo/alumnishocks 19:01:52', 'alumnishocks server log.txt', 'alumnishocks localchat.txt', '19:01:52',
    spellWithAaCheck(1, 16, 'Death Echo'), '19/Sep/2026'),
  C('sorcerer-converted-death-echo/alumnishocks 19:02:06', 'alumnishocks server log.txt', 'alumnishocks localchat.txt', '19:02:06',
    spellWithAaCheck(1, 14, 'Death Echo'), '19/Sep/2026')]),
  ...W('M-035/M-035b (model-sorcerer-beam-sublines): os alvos da change B mantem a contagem A/S de '
    + 'antes e o bloco final fecha como beam (elemento pela estancia, central so em overkill '
    + 'provado pelo leech). Rotulos, elemento e stage ficam em '
    + 'tests/unified-beam-sublines-by-stance.test.mjs, que le o resultado inteiro do motor.',
  [
    ['18:30:18', 1, 4], ['18:26:16', 1, 6], ['18:31:29', 1, 6], ['18:31:42', 1, 4], ['18:22:39', 1, 6],
    ['18:25:16', 1, 10], ['18:25:35', 1, 5], ['18:27:45', 1, 6], ['18:28:09', 1, 6], ['18:30:11', 1, 3],
    ['18:31:14', 1, 6],
  ].map(([ts, arrow, spell]) => C(`beam-sublines-by-stance/alumnishocks 2 ${ts}`,
    'alumnishocks 2 server log.txt', 'alumnishocks 2 localchat.txt', ts,
    t => spellWithAaCheck(arrow, spell, 'Great Energy Beam')(t) || beamFinalBlockValidatedCheck(t), '21/Sep/2026'))),
  ...W('Forma E: os quatro hits no mesmo nivel e o 361 OK com o leech dos 537 — sem sub-linha.', [
  C('beam-sublines-by-stance/alumnishocks 2 18:31:58', 'alumnishocks 2 server log.txt', 'alumnishocks 2 localchat.txt', '18:31:58',
    spellWithAaCheck(1, 4, 'Great Energy Beam', { central: 0, side: 0 }), '21/Sep/2026'),
  C('beam-sublines-by-stance/aquatic S2 13:05:51', 'aquatic Server Log.txt', 'aquatic Local Chat.txt', '13:05:51',
    t => spellNoAaCheck(9, 'Great Energy Beam')(t) || beamFinalBlockValidatedCheck(t), '31/Aug/2026'),
  C('beam-sublines-by-stance/aquatic S0 10:44:32', 'aquatic Server Log.txt', 'aquatic Local Chat.txt', '10:44:32',
    t => spellNoAaCheck(7, 'Great Energy Beam')(t) || beamFinalBlockValidatedCheck(t), '31/Aug/2026'),
  C('beam-sublines-by-stance/dlc ms S1 21:52:46', 'dlc ms Server Log.txt', 'dlc ms Local Chat.txt', '21:52:46',
    t => spellNoAaCheck(5, 'Great Death Beam')(t) || beamFinalBlockValidatedCheck(t), '17/Jul/2026')]),
  ...W('Guardas decididas na Fase 3: continuam como estao, sem sub-linha.', [
  C('beam-sublines-by-stance/kim 16:15:56', 'kim server log.txt', 'kim local chat.txt', '16:15:56',
    spellWithAaCheck(0, 7, 'Great Energy Beam', { central: 0, side: 0 }), '14/Jul/2026'),
  C('beam-sublines-by-stance/Mrowdy 2 17:16:37', 'Mrowdy Server Log 2.txt', 'Mrowdy Local Chat 2.txt', '17:16:37',
    spellWithAaCheck(1, 5, 'Great Energy Beam', { central: 0, side: 0 }), '11/Jun/2026'),
  C('beam-sublines-by-stance/ms boss 17:16:37', 'ms boss server log.txt', 'ms boss local chat.txt', '17:16:37',
    spellWithAaCheck(1, 5, 'Great Energy Beam', { central: 0, side: 0 }), '11/Jun/2026')]),
  ...W('M-035 (date-beam-side-fraction-and-own-target-count): cada parte do beam conta os proprios '
    + 'alvos, e o alvo morto por charm durante o beam tambem conta. dlc ms: 3 laterais, um deles o '
    + '`walking pillar` morto por charm, contra 1 central (0,8719). ms devoted: `templar 3726` e '
    + '`2892` no mesmo mob e estado, 3 ou mais laterais contra 2 centrais, um deles o `templar` '
    + 'morto por charm (0,7766).', [
  C('beam-own-target-count/dlc ms S1 21:56:30', 'dlc ms Server Log.txt', 'dlc ms Local Chat.txt', '21:56:30',
    t => spellWithAaCheck(0, 4, 'Great Death Beam', { central: 1, side: 2 })(t) || beamFinalBlockValidatedCheck(t), '17/Jul/2026'),
  C('beam-own-target-count/ms devoted S1 03:07:51', 'ms devoted Server Log.txt', 'ms devoted Local Chat.txt', '03:07:51',
    t => spellWithAaCheck(0, 10, 'Great Death Beam', { central: 1, side: 8 })(t) || beamFinalBlockValidatedCheck(t), '20/Oct/2026')]),
  W('M-039a/M-039b/M-016d-1a (italian S0, 02/Out/2026, sorcerer `Very Pog`, estancia death): o '
    + 'omega da sessao vem da razao 1083/1022 do overflux; cada estagio do Death Echo deriva a '
    + 'propria atribuicao pelo seu nivel. 18:49:09: blast `780` (cyclursus 829/879, roaming dread '
    + '879/933) e eco `390` (415/440, 440/466, crypt mage 429); o 1o hit `cyclursus 129` declara '
    + 'N=1.',
  C('italian-omega-multistage/18:49:09', 'italian Server Log.txt', 'italian Local Chat.txt', '18:49:09',
    t => spellWithAaCheck(1, 19, 'Death Echo')(t) || deathEchoStagesCheck(9, 10, [139, 148, 160, 163, 166, 181, 187, 190])(t), '02/Oct/2026')),
  W('Omega na prova de estagio: `crypt mage 837` (807) so fecha 1/2 com o `444` do eco em omega '
    + '(403/404); sem isso o par contradizia e o 444 saia do eco.',
  C('italian-omega-multistage/18:49:36', 'italian Server Log.txt', 'italian Local Chat.txt', '18:49:36',
    t => spellNoAaCheck(17, 'Death Echo')(t) || deathEchoStagesCheck(8, 7)(t), '02/Oct/2026')),
  ...W('Crit-state da explosao: o eco de 18:49:33 e nao-critico; o `roaming dread 201 CRIT` do mesmo '
    + 'segundo (vida 101 = N=1) e o AA do ciclo seguinte, nomeado pelo Energy Wave de :34.', [
  C('italian-omega-multistage/18:49:31', 'italian Server Log.txt', 'italian Local Chat.txt', '18:49:31',
    t => spellWithAaCheck(1, 17, 'Death Echo')(t) || deathEchoStagesCheck(8, 5)(t), '02/Oct/2026'),
  C('italian-omega-multistage/18:49:33', 'italian Server Log.txt', 'italian Local Chat.txt', '18:49:33',
    t => spellWithAaCheck(1, 4, 'Energy Wave')(t) || arrowSeqCheck([631])(t), '02/Oct/2026')]),
  W('Contraprova sem estagio: Energy Wave convertido para death (estancia), omega no `roaming '
    + 'dread 1397` e no `crypt mage 1286` pelo nivel do bloco (1168 death).',
  C('italian-omega-multistage/18:49:07', 'italian Server Log.txt', 'italian Local Chat.txt', '18:49:07',
    t => spellWithAaCheck(1, 5, 'Energy Wave')(t) || omegaSeqsCheck([120, 127])(t), '02/Oct/2026')),
  W('Death Echo todo critico; o `crypt mage 908 CRIT` de :06 (ex-1o hit de 18:49:06) e eco do '
    + 'cast :05.',
  C('italian-omega-multistage/18:49:04', 'italian Server Log.txt', 'italian Local Chat.txt', '18:49:04',
    t => spellWithAaCheck(1, 18, 'Death Echo')(t) || deathEchoStagesCheck(8, 8)(t), '02/Oct/2026')),
  W('M-039c (decisao do usuario 04/Out/2026): sem nivel comum entre critico-LB/Savage Blow e '
    + 'nao-critico, a atribuicao sai de cada grupo mob+estado. 18:52:39 e 18:54:24 ja resolviam e '
    + 'sao a guarda contra a regressao do item 4 de M-016d-1a.',
  C('italian-omega-by-state/18:52:32', 'italian Server Log.txt', 'italian Local Chat.txt', '18:52:32',
    t => spellNoAaCheck(17, 'Death Echo')(t) || deathEchoStagesCheck(7, 9)(t), '02/Oct/2026')),
  W('9 -> 11 em 20/Out/2026 (M-016d-1a, contiguidade no segundo compartilhado; aprovado pelo '
    + 'usuario): na ordem do log, `roaming dread 3486 OK` e `crypt mage 1023 OK` estao entre os '
    + '`3501`/`3984` do Hell\'s Core, e nao junto do eco do `exevo mort ora` de 18:50:01.',
  C('italian-omega-by-state/18:50:03', 'italian Server Log.txt', 'italian Local Chat.txt', '18:50:03',
    spellNoAaCheck(11, "Hell's Core"), '02/Oct/2026')),
  C('italian-omega-by-state/18:52:39', 'italian Server Log.txt', 'italian Local Chat.txt', '18:52:39',
    spellWithAaCheck(1, 8, 'Death Echo'), '02/Oct/2026'),
  C('italian-omega-by-state/18:54:24', 'italian Server Log.txt', 'italian Local Chat.txt', '18:54:24',
    spellWithAaCheck(1, 12, 'Death Echo'), '02/Oct/2026'),
  W('M-039b/M-039c (emenda 04/Out/2026): a coerencia blast/eco entra na derivacao. No blast os '
    + 'dois `roaming dread 1945` CRIT-LB (862 | 813) fecham sozinhos sem marca, mas o eco `919` '
    + '(407) so fecha 1/2 com eles em omega (813/2): a combinacao minima COERENTE marca os dois. '
    + '`crypt mage 147` (vida 74, N=1) e o AA. Blast 5 (o `34 OK` nao recebe o rotulo, M-016d-1a '
    + 'item 3); eco 12. 04/Nov/2026 (D-010j, decisao do usuario): com k = 2,085 o blast tem nivel '
    + 'comum 780, e o crypt mage 858/429 (827/413) so cabe nele com omega: 9 marcados, mesma '
    + 'particao.',
  C('italian-omega-by-state/18:50:55', 'italian Server Log.txt', 'italian Local Chat.txt', '18:50:55',
    t => spellWithAaCheck(1, 18, 'Death Echo')(t) || arrowSeqCheck([2138])(t)
      || deathEchoStagesCheck(5, 12, [2142, 2148, 2151, 2154, 2173, 2176, 2182, 2185, 2194])(t), '02/Oct/2026')),
  W('M-016d-1a item 6: o eco herda Transcendence do cast (blast :52 na janela, eco :53 fora).',
  C('italian-echo-transcendence/18:51:52', 'italian Server Log.txt', 'italian Local Chat.txt', '18:51:52',
    t => spellWithAaCheck(1, 11, 'Death Echo')(t) || deathEchoStagesCheck(2, 3)(t), '02/Oct/2026')),
  ...W('M-016d-1a item 7: `roaming dread 218 CRIT` (O 97, N=1) sai do eco de :50 e e o AA do turno '
    + '18:55:50 do Great Death Beam de :51.', [
  C('italian-echo-same-mob/18:55:48', 'italian Server Log.txt', 'italian Local Chat.txt', '18:55:48',
    t => spellWithAaCheck(1, 15, 'Death Echo')(t) || deathEchoStagesCheck(1, 6)(t), '02/Oct/2026'),
  C('italian-echo-same-mob/18:55:50', 'italian Server Log.txt', 'italian Local Chat.txt', '18:55:50',
    t => spellWithAaCheck(1, 3, 'Great Death Beam')(t) || arrowSeqCheck([7039])(t), '02/Oct/2026')]),
  ...W('M-016d-1a, emenda de 20/Out/2026 (segundo do eco compartilhado com outro cast): a explosao '
    + 'de cada cast sai contigua no log (D-012), e um overkill cujo menor original, revertido como '
    + 'eco, passa do nivel dos pares casados nao e eco (D-011/D-025, M-035b item 4). 18:50:01: os '
    + 'dois overkills do bloco do Hell\'s Core saem do eco (ver italian-omega-by-state/18:50:03). '
    + '18:53:29/31: `1019 OK`, `2138 OK` e `1209 OK` saem pelo piso; `11 OK` e `1241 OK`, depois do '
    + '1o hit nao-overkill do Great Death Beam, pela ordem.', [
  C('italian-echo-shared-second/18:50:01', 'italian Server Log.txt', 'italian Local Chat.txt', '18:50:01',
    t => spellWithAaCheck(1, 15, 'Death Echo')(t) || arrowSeqCheck([1105])(t), '02/Oct/2026'),
  C('italian-echo-shared-second/18:53:29', 'italian Server Log.txt', 'italian Local Chat.txt', '18:53:29',
    t => spellWithAaCheck(1, 14, 'Death Echo')(t) || arrowSeqCheck([4578])(t), '02/Oct/2026'),
  C('italian-echo-shared-second/18:53:31', 'italian Server Log.txt', 'italian Local Chat.txt', '18:53:31',
    spellNoAaCheck(12, 'Great Death Beam'), '02/Oct/2026')]),
  ...W('ms devoted (20/Out/2026, sorcerer `Nightt Gaze`, estancia Decay): os tres mobs da caca '
    + '(devoted radiant templar/zealot/inquisitor) faltavam na tabela pos-cutoff, e sem reversao o '
    + 'eco do Death Echo nunca era provado (M-016d-1a) — ele ia parar no turno seguinte. Com a '
    + 'tabela, o eco e a metade do blast no mesmo mob e estado (ex.: 02:43:27 templar 1334 -> 666, '
    + 'inquisitor 1109 -> 554) e fica no turno do blast; o turno seguinte reancora 1 s depois. Os 4 '
    + '"AA" de S1 (03:07:44, 03:11:36, 03:12:49, 03:13:18) eram o blast de 1 alvo ou o eco '
    + '(inquisitor 561 = 1122/2). Os hits virtuais sao charm-kill com N exato (S-014e): 02:42:11 '
    + 'Hell\'s Core N=13 nos tres mobs, 02:45:02 N=11, 02:46:43 N=8, 02:47:53 N=4.', [
  ...[
    ['02:39:57', 5, 'Death Echo'], ['02:40:00', 1, 'Energy Wave'], ['02:42:11', 13, "Hell's Core"],
    ['02:42:56', 8, 'Death Echo'], ['02:42:59', 3, 'Energy Wave'], ['02:43:27', 14, 'Death Echo'],
    ['02:44:02', 4, 'Death Echo'], ['02:44:05', 4, 'Great Death Beam'], ['02:45:02', 11, "Hell's Core"],
    ['02:46:40', 19, 'Death Echo'], ['02:46:43', 8, 'Great Fire Wave'], ['02:47:53', 4, 'Energy Wave'],
    ['02:48:55', 26, 'Death Echo'], ['02:48:58', 10, 'Great Death Beam'], ['02:49:33', 18, 'Death Echo'],
    ['02:49:36', 9, 'Great Death Beam'],
    ['03:06:20', 10, 'Death Echo'], ['03:06:23', 4, 'Great Death Beam'], ['03:07:42', 3, 'Death Echo'],
    ['03:07:45', 6, 'Great Death Beam'], ['03:10:12', 16, 'Death Echo'], ['03:10:15', 7, "Hell's Core"],
    ['03:11:36', 3, 'Death Echo'], ['03:11:59', 11, 'Death Echo'], ['03:12:02', 3, 'Energy Wave'],
    ['03:12:49', 4, 'Death Echo'], ['03:13:18', 3, 'Death Echo'], ['03:16:39', 16, 'Death Echo'],
    ['03:16:42', 7, 'Energy Wave'],
  ].map(([ts, spell, label]) => C(`ms-devoted-mob-table/${ts}`, 'ms devoted Server Log.txt', 'ms devoted Local Chat.txt', ts,
    spellNoAaCheck(spell, label), '20/Oct/2026')),
  C('ms-devoted-mob-table/02:43:30', 'ms devoted Server Log.txt', 'ms devoted Local Chat.txt', '02:43:30',
    sharedCountCheck({ arrow: 0, spell: 0, rune: 7, grenade: 0 }), '20/Oct/2026')]),
  W('M-016d-1a, emenda de 20/Out/2026 (par cross-mob pelo original comum do cast, ultimo '
    + 'recurso): sem par do mesmo mob e estado, o eco e comparado com o blast inteiro no mesmo '
    + 'estado de critico, quando o blast tem original comum (S-004). 02:40:03: blast de 1 alvo '
    + '`templar 1340` (death {1048,1049}) e eco `zealot 706` x2 ({523,524}); sem a prova, o 1340 '
    + 'virava AA. Provado assim, o rotulo de blast segue a ordem do log (kim 16:17:37: os dois '
    + '`nighthunter 993` e o dodge de :37 sao blast; o dodge e o `496 OK` de :38 sao eco).',
  C('ms-devoted-echo-cross-mob/02:40:03', 'ms devoted Server Log.txt', 'ms devoted Local Chat.txt', '02:40:03',
    t => spellNoAaCheck(3, 'Death Echo')(t) || deathEchoStagesCheck(1, 2)(t), '20/Oct/2026')),
  W('03:06:25: o `templar 1349` (seq 1832) chega a prova marcado overkill (a XP so cai em :26) e '
    + 'perde a marca depois dela, pelo eco `templar 674` na metade exata (D-011c); o rotulo 2/1 vem '
    + 'da prova.',
  C('ms-devoted-echo-cross-mob/03:06:25', 'ms devoted Server Log.txt', 'ms devoted Local Chat.txt', '03:06:25',
    t => spellNoAaCheck(3, 'Death Echo')(t) || deathEchoStagesCheck(2, 1)(t)
      || seqOverkillCheck({}, [{ seq: 1832, comp: 'spell' }])(t), '20/Oct/2026')),
  C('kim-echo-cross-mob/16:17:37', 'kim server log.txt', 'kim local chat.txt', '16:17:37',
    t => spellNoAaCheck(6, 'Death Echo')(t) || deathEchoStagesCheck(3, 3)(t), '14/Jul/2026'),
  C('kim-echo-cross-mob/16:29:56', 'kim server log.txt', 'kim local chat.txt', '16:29:56',
    t => spellNoAaCheck(3, 'Death Echo')(t) || deathEchoStagesCheck(2, 1)(t), '14/Jul/2026'),
  W('T-007: no primeiro turno da sessao o blast pode estar cortado pelo inicio do log, e o ultimo '
    + 'recurso nao roda; o turno fica como antes, sem rotulo de estagio.',
  C('italian-echo-cross-mob/18:49:00', 'italian Server Log.txt', 'italian Local Chat.txt', '18:49:00',
    t => spellNoAaCheck(9, 'Death Echo')(t) || deathEchoStagesCheck(0, 0)(t), '02/Oct/2026')),
  ...W('M-016d-1a, emenda de 20/Out/2026 (segundo compartilhado): no log, o eco do `exevo mort ora` '
    + 'de 03:05:02 (8 hits em :04) vem antes do Hell\'s Core de 03:05:03, e o ultimo `templar 3041` '
    + '(seq 786) vem depois dele, com o leech dos templars do Hell\'s Core. Pela contiguidade '
    + '(D-012) ele nao e eco. A XP do inquisitor, de outro membro da party, vem depois de duas '
    + 'linhas de dano recebido, entao o 3041 nao e overkill (D-011a, emenda de 24/Out/2026).', [
  C('ms-devoted-echo-shared-second/03:05:02', 'ms devoted Server Log.txt', 'ms devoted Local Chat.txt', '03:05:02',
    t => spellNoAaCheck(15, 'Death Echo')(t) || deathEchoStagesCheck(7, 8)(t), '20/Oct/2026'),
  C('ms-devoted-echo-shared-second/03:05:04', 'ms devoted Server Log.txt', 'ms devoted Local Chat.txt', '03:05:04',
    t => spellNoAaCheck(9, "Hell's Core")(t) || seqOverkillCheck({}, [{ seq: 786, comp: 'spell' }])(t), '20/Oct/2026')]),
  ...W('fix-xp-attribution-across-mobs, dano recebido (D-011a, emenda de 24/Out/2026): `You lose N '
    + 'hitpoints/mana`, com ou sem atacante, entre o golpe (ou o charm) e a XP quebra a autoria da '
    + 'XP. Em party e o kill de outro membro caindo depois de um golpe nosso. O golpe desmarcado '
    + 'volta para interseccao, magnitude e leech; o esperado vem do leech dele e do bloco '
    + '(reports/fix-xp-attribution-fase2.md, secao 2.2), nao da saida do motor. jaded S7 19:59:49 '
    + '(caso 6 do apendice): `sopping corpus 208` (vida 21, mana 7), duas linhas de dano recebido '
    + 'antes da XP; o leech e o dos AAs no mesmo mob. jaded S7 20:00:11: `mycobiontic beetle 775` '
    + 'com o dano e o leech dos outros dez da Caldera. jaded S8 20:59:00, 21:00:18 e 21:04:42: '
    + '`oozing corpus 318` (seq 862 e 2388) e `bloated man-maggot 363` (seq 6746) com a razao de '
    + 'leech dos AAs. 15 sept S3 04:52:31: `darklight matter 1290` no original fisico e no leech da '
    + 'Ethereal Barrage. thunder arrow 18:58:19: `oozing corpus 649 EW`, tres linhas de dano '
    + 'recebido antes da XP, identico ao AA anterior; o `mycobiontic beetle 1070` (seq 8211) tambem '
    + 'perde a marca.',
  [
    ['jaded-19:59:49', 'jaded', '19:59:49', { arrow: 10, spell: 11, rune: 0, grenade: 0 }, [{ seq: 425, comp: 'arrow' }], '10/Jun/2026'],
    ['jaded-20:00:11', 'jaded', '20:00:11', { arrow: 10, spell: 11, rune: 0, grenade: 10 }, [{ seq: 812, comp: 'spell' }], '10/Jun/2026'],
    ['jaded-20:59:00', 'jaded', '20:59:00', { arrow: 3, spell: 5, rune: 0, grenade: 0 }, [{ seq: 862, comp: 'arrow' }], '10/Jun/2026'],
    ['jaded-21:00:18', 'jaded', '21:00:18', { arrow: 9, spell: 9, rune: 0, grenade: 0 }, [{ seq: 2388, comp: 'arrow' }], '10/Jun/2026'],
    ['jaded-21:04:42', 'jaded', '21:04:42', { arrow: 4, spell: 5, rune: 0, grenade: 0 }, [{ seq: 6746, comp: 'arrow' }], '10/Jun/2026'],
    ['15sept-S3-04:52:31', '15 sept', '04:52:31', { arrow: 13, spell: 8, rune: 0, grenade: 9 }, [{ seq: 1097, comp: 'spell' }], '15/Sep/2026'],
    ['thunder-arrow-18:58:19', 'thunder arrow', '18:58:19', { arrow: 7, spell: 9, rune: 0, grenade: 9 }, [{ seq: 8151, comp: 'arrow' }, { seq: 8211 }], '21/Jul/2026'],
  ].map(([id, fixture, ts, expected, seqs, date]) => C(`xp-attribution-received-damage/${id}`,
    `${fixture} Server Log.txt`, `${fixture} Local Chat.txt`, ts,
    seqOverkillCheck(expected, seqs, fixture === '15 sept' ? 'Ethereal Barrage' : null), date))),
  W('hakka S15 22:17:35: o `rootthing bug tracker 639 (curse charm)` tem `You lose 338 mana` '
    + 'antes da XP, entao nao matou e nao cria auto ataque invisivel (S-014e/C-008): so a Great '
    + 'Fireball. O AA de dano zero da varinha imune e change propria.',
  C('xp-attribution-received-damage/hakka-22:17:35', 'Hakka Server Log.txt', 'Hakka Local Chat.txt', '22:17:35',
    t => {
      const count = seqOverkillCheck({ arrow: 0, spell: 0, rune: 14, grenade: 0 }, [], 'Great Fireball')(t);
      if (count) return count;
      const virtual = (t.components || []).flatMap(comp => comp.hits || []).filter(h => h.virtual).length;
      return virtual ? `esperado nenhum hit virtual; got ${virtual}` : null;
    }, '11/Jun/2026')),
  ...W('fix-xp-attribution-across-mobs, proc em mob de outro nome (D-011a/D-011b, emenda de '
    + '24/Out/2026): reflection ou field num mob de nome diferente entre o golpe e a XP quebra a '
    + 'autoria da XP. picture 20:43:54 (party): `emerald tortoise 252` (vida 70, mana 45), '
    + 'reflection em `gore horn`, duas linhas de dano recebido e XP; o leech dele declara N = 1 '
    + '(H-005e): e o AA. tom 3 09:49:06 e 09:56:32: `skirmisher 1741` (seq 673) e `skirmisher 1804` '
    + '(seq 5295) com a reflection no `chastener` antes da XP. tom 12:26:25: `marksman 2681` (seq '
    + '895, vida 190, sem linha de mana) com reflection no `skirmisher` e dano recebido antes da '
    + 'XP.', [
  C('xp-attribution-other-mob/picture-20:43:54', 'picture server log.txt', 'picture local chat.txt', '20:43:54',
    seqOverkillCheck({ arrow: 1, spell: 5, rune: 0, grenade: 0 }, [{ seq: 1037, comp: 'arrow' }])),
  C('xp-attribution-other-mob/tom3-09:49:06', 'tom 3 server log.txt', 'tom 3 local chat.txt', '09:49:06',
    seqOverkillCheck({ arrow: 0, spell: 8, rune: 0, grenade: 0 }, [{ seq: 673, comp: 'spell' }]), '09/Sep/2026'),
  C('xp-attribution-other-mob/tom3-09:56:32', 'tom 3 server log.txt', 'tom 3 local chat.txt', '09:56:32',
    seqOverkillCheck({ arrow: 1, spell: 7, rune: 0, grenade: 0 }, [{ seq: 5295 }]), '09/Sep/2026')]),
  W('Sem linha de mana, o tier vem do par do mesmo mob no mesmo cast (M-034c): os `marksman 809 '
    + 'OK` e `1524 OK` (vida 423, mana 128) tem dano real exato 2443-2446 a N = 4, o mesmo nivel do '
    + '2681, que fica amped x2,25.',
  C('xp-attribution-other-mob/tom-12:26:25', 'tom server log.txt', 'tom local chat.txt', '12:26:25',
    t => seqOverkillCheck({ arrow: 1, spell: 4, rune: 0, grenade: 0 }, [{ seq: 895, comp: 'spell' }], "Executioner's Throw")(t)
      || (hit => hit.executionerBonusActive === true && hit.executionerBonusMultiplier === 2.25 ? null
        : `seq 895 esperado amped x2,25; got ${hit.executionerBonusActive}/${hit.executionerBonusMultiplier}`)(
        t.components.find(c => c.comp === 'spell').hits.find(h => h.seq === 895)))),
  ...W('O golpe desmarcado entra na taxa de leech da sessao (C-006): `moonsilver` S0 e `gloompillar` '
    + 'S0 mudam de mana (16% -> 16,25%). Conferidos no log pela vida sugada, que nao muda com a '
    + 'change e por isso e prova independente da taxa de mana (reports/fix-xp-attribution-fase3.md, '
    + 'pergunta 4): moonsilver 05:18:59: AA sem critico com mana exata a 3 alvos; Barrage critico, '
    + 'holy homogeneo (827-829), mana exata a 5. moonsilver 05:25:14: AA 588 sem critico (mana 93, '
    + 'abaixo dos 96 de 1 alvo) e Barrage 1547 critico com mana exata (252). moonsilver 05:21:11: o '
    + '`mycobiontic beetle 294 OK` sugou 71/23, o nivel dos AAs; a vida do AA fecha exata com 8 '
    + 'alvos. moonsilver 05:24:59: a vida da Caldera fecha exata com 9 alvos (8 visiveis + o '
    + 'virtual do charm que matou); com 8 fica 5% abaixo em todos. gloompillar 08:36:36: a vida '
    + 'fecha exata com AA de 9 e Caldera de 8; com Caldera de 9 a vida passa do esperado (47 contra '
    + '44). `moonsilver` 05:22:05 nao vira teste: depende da taxa de mana (pelo log, o `723 OK` e '
    + 'AA).', [
  C('xp-attribution-setup/moonsilver-05:18:59', 'moonsilver Server Log.txt', 'moonsilver Local Chat.txt', '05:18:59',
    seqOverkillCheck({ arrow: 3, spell: 5, rune: 0, grenade: 0 }, [], 'Divine Barrage'), '26/Aug/2026'),
  C('xp-attribution-setup/moonsilver-05:25:14', 'moonsilver Server Log.txt', 'moonsilver Local Chat.txt', '05:25:14',
    sharedCountCheck({ arrow: 1, spell: 1, rune: 0, grenade: 0 }), '26/Aug/2026'),
  C('xp-attribution-setup/moonsilver-05:21:11', 'moonsilver Server Log.txt', 'moonsilver Local Chat.txt', '05:21:11',
    sharedCountCheck({ arrow: 8, spell: 2, rune: 0, grenade: 0 }), '26/Aug/2026'),
  C('xp-attribution-setup/moonsilver-05:24:59', 'moonsilver Server Log.txt', 'moonsilver Local Chat.txt', '05:24:59',
    sharedCountCheck({ arrow: 8, spell: 9, rune: 0, grenade: 0 }), '26/Aug/2026'),
  C('xp-attribution-setup/gloompillar-08:36:36', 'gloompillar Server Log.txt', 'gloompillar Local Chat.txt', '08:36:36',
    sharedCountCheck({ arrow: 9, spell: 8, rune: 0, grenade: 0 }), '14/Jul/2026')]),
  ...W('S-014h: vida ou mana cheia corta o leech e sobra um so golpe exato no bloco. Esperado pelo log: '
    + 'nenhum golpe contradiz o numero de alvos, os originais do bloco fecham e a runa ou o cast do turno '
    + 'e o unico disponivel. Ultimo recurso, so em turno que ficaria sem classificacao.', [
  C('lone-exact-leech/bakradrone-09:21:48', 'bakradrone server log.txt', 'bakradrone local chat.txt', '09:21:48',
    sharedCountCheck({ arrow: 4, spell: 0, rune: 4, grenade: 0 }), '13/Jun/2026'),
  C('lone-exact-leech/bakradrone-09:22:34', 'bakradrone server log.txt', 'bakradrone local chat.txt', '09:22:34',
    sharedCountCheck({ arrow: 5, spell: 0, rune: 6, grenade: 0 }), '13/Jun/2026'),
  C('lone-exact-leech/jaded-20:58:58', 'jaded Server Log.txt', 'jaded Local Chat.txt', '20:58:58',
    sharedCountCheck({ arrow: 5, spell: 0, rune: 8, grenade: 0 }), '10/Jun/2026'),
  C('lone-exact-leech/moonsilver-05:23:20', 'moonsilver Server Log.txt', 'moonsilver Local Chat.txt', '05:23:20',
    seqOverkillCheck({ arrow: 9, spell: 6, rune: 0, grenade: 0 }, [], 'Divine Barrage'), '26/Aug/2026')]),
  ...W('M-036a (exclude-class-bonus-from-leech-basis): radiant (14/Out/2026, paladino `Mazzeriin`) '
    + 'tem +3% contra Human, e todo mob da caca e Human. Sem tirar o +3% da base de leech, o '
    + 'esperado fica 3% acima do observado em todo golpe e o corte certo morre por cardinalidade '
    + '(06:51:26: `zealot 1800 CRIT`, mana 79 = CEIL(1800/1,03 x 0,16 x 0,28); sem o desconto, 81). '
    + 'O corte AA x Barrage e o da razao vida/mana de cada golpe (3,125 no AA, 3,75 no Barrage, que '
    + 'soma +10% de vida), que independe da base. 06:51:04 e 06:52:21 ganham o golpe virtual do '
    + 'charm que matou (enflame 1136 e wound 1920 seguidos de XP, S-014e); 06:54:23 perde os dois '
    + '"AA", cuja razao vida/mana e a do Barrage.',
  [
    ['06:51:04', 6, 6, 'Ethereal Barrage'], ['06:51:26', 6, 5, 'Ethereal Barrage'],
    ['06:51:52', 5, 4, 'Ethereal Barrage'], ['06:52:01', 0, 5, 'Ethereal Barrage'],
    ['06:52:21', 9, 9, 'Ethereal Barrage'], ['06:53:25', 2, 3, 'Ethereal Barrage'],
    ['06:53:30', 4, 4, 'Ethereal Barrage'], ['06:53:45', 9, 10, 'Divine Caldera'],
    ['06:54:15', 10, 9, 'Ethereal Barrage'], ['06:54:19', 6, 7, 'Ethereal Barrage'],
    ['06:54:23', 0, 6, 'Ethereal Barrage'], ['06:54:41', 10, 10, 'Ethereal Barrage'],
    ['06:55:08', 2, 5, 'Ethereal Barrage'], ['06:55:21', 11, 13, 'Ethereal Barrage'],
    ['06:55:25', 6, 7, 'Ethereal Barrage'], ['06:56:20', 4, 5, 'Divine Caldera'],
    ['06:56:39', 4, 1, 'Ethereal Barrage'], ['06:56:45', 7, 9, 'Divine Caldera'],
    ['06:56:56', 7, 6, 'Ethereal Barrage'], ['06:57:11', 2, 1, 'Ethereal Barrage'],
    ['06:57:22', 12, 14, 'Divine Caldera'], ['06:57:28', 8, 10, 'Ethereal Barrage'],
    ['06:57:33', 6, 6, 'Ethereal Barrage'], ['06:57:35', 5, 5, 'Ethereal Barrage'],
    ['06:58:28', 7, 7, 'Ethereal Barrage'], ['06:58:45', 5, 5, 'Divine Caldera'],
    ['06:58:52', 5, 7, 'Ethereal Barrage'], ['06:59:05', 9, 6, 'Ethereal Barrage'],
  ].map(([ts, aa, spell, label]) => C(`radiant-class-bonus-leech/${ts}`, 'Server Log radiant.txt', 'Local Chat radiant.txt', ts,
    spellWithAaCheck(aa, spell, label), '14/Oct/2026'))),
  ...W('A granada do `exevo tempo mas san` de cast-2 explode no turno do cast+2; antes ela so era '
    + 'oferecida ao turno de cast+4 (o de cast+2 nao resolvia) e a Caldera de la ficava com 1 '
    + 'golpe. 06:57:20: os 11 golpes de :20 tem original holy 1038-1041 em tres mobs; os 14 de '
    + '06:57:22, original ~904, sao a Caldera do cast de :22.',
  [
    ['06:53:43', 7, 9, 9], ['06:56:43', 7, 10, 8], ['06:57:20', 10, 10, 11],
  ].map(([ts, aa, spell, grenade]) => C(`radiant-class-bonus-leech/${ts}`, 'Server Log radiant.txt', 'Local Chat radiant.txt', ts,
    grenadeWithAaSpellCheck(aa, spell, grenade, 'Ethereal Barrage', [parseClock(ts)], []), '14/Oct/2026'))),
  ...W('M-040b + Janela de mitigacao (fix-pierce-witness-mitigation-window): a rod de Nimmersatt S0 '
    + '(21/Nov/2026, druid `Dih Potter`) da earth 2%. A testemunha do detector so alcanca o `mega '
    + 'dragon 805` (mitigacao 3,13%) pela janela de +-0,005 ponto; sem o pierce o mod de earth fica '
    + '1,10 em vez de 1,11 e os hits com o bonus de +14% (dois perks alpha) erram por 1 ponto. '
    + 'Esperado de cada turno: todos os hits do dono no segundo sao da spell lancada nele, 0 AA (N '
    + 'contado nas linhas `loses ... due to your attack` do log, sem proc de charm).',
  [
    ['02:59:11', 5], ['03:01:19', 6], ['03:01:24', 6], ['03:01:37', 6], ['03:01:41', 6],
    ['03:01:55', 6], ['03:01:59', 6], ['03:03:10', 6], ['03:04:05', 6], ['03:04:23', 6],
    ['03:06:09', 6], ['03:06:33', 6], ['03:07:25', 6], ['03:08:04', 6], ['03:08:13', 6],
    ['03:08:22', 6], ['03:08:35', 6], ['03:09:18', 6], ['03:10:06', 4], ['03:10:18', 6],
    ['03:10:47', 6], ['03:11:29', 6],
    ['02:58:35', 6], ['02:59:07', 6], ['03:00:53', 6], ['03:01:33', 4], ['03:02:20', 6],
    ['03:03:25', 6], ['03:04:31', 5], ['03:07:54', 6], ['03:09:51', 5], ['03:10:01', 5],
    ['03:10:51', 6],
  ].map(([ts, spell]) => C(`weapon-element-pierce/nimmersatt-${ts}`, 'Nimmersatt Breeding Grounds server log.txt',
    'Nimmersatt Breeding Grounds local chat.txt', ts, sharedCountCheck({ arrow: 0, spell, rune: 0, grenade: 0 }), '21/Nov/2026'))),
  ...W('Controles: AA de verdade. 03:12:57 = AA `dragolisk 30` + `exori max tera` 1417; 03:12:59 = '
    + 'AA `dragolisk 9` (2a linha de mana do AA de mage) + `exevo fur tera` 200 de 03:13:00.',
  ['03:12:57', '03:12:59'].map(ts => C(`weapon-element-pierce/nimmersatt-control-${ts}`,
    'Nimmersatt Breeding Grounds server log.txt', 'Nimmersatt Breeding Grounds local chat.txt', ts,
    sharedCountCheck({ arrow: 1, spell: 1, rune: 0, grenade: 0 }), '21/Nov/2026'))),
  W('fix-mage-false-aa (23/Nov/2026). A: explosao do Death Echo de um alvo so, em overkill '
    + '(`rhindeer 905 OK`, XP logo depois), com eco `rhindeer 453` x2 na metade exata em :18 '
    + '(M-016d-1 + D-011c). A varinha da sessao bate 108; o maior AA de mage do corpus e 290.',
  C('mage-false-aa/ingol3-16:54:17', 'ingol 3 uptime Server Log.txt', 'ingol 3 uptime Local Chat.txt', '16:54:17',
    t => spellNoAaCheck(3, 'Death Echo')(t) || deathEchoStagesCheck(1, 2)(t), '23/Nov/2026')),
  ...W('B: dodge de dano zero nao tem crit-state e nao forma fronteira com o primeiro hit (Dodge de '
    + 'Hazard). kim: `exevo gran vis lux` em :05, `nighthunter 2856 CRIT` + dodge. picture '
    + '(knight): `exori min` em :27, dodge do sabretooth + `gore horn` 2281/2240 CRIT.', [
  C('mage-false-aa/kim-16:26:05', 'kim server log.txt', 'kim local chat.txt', '16:26:05',
    spellNoAaCheck(2, 'Great Energy Beam'), '14/Jul/2026'),
  C('mage-false-aa/picture-20:49:27', 'picture server log.txt', 'picture local chat.txt', '20:49:27',
    spellNoAaCheck(3, 'Front Sweep'))]),
  ...W('C: AA de sorcerer/druid acima de 400 e invalido (V-016a). Os tres sao o primeiro golpe de '
    + 'uma sessao com o log cortado, sem cast do dono que os explique: borda (T-007), nao AA.',
  [
    ['dlc-ms-21:52:34', 'dlc ms Server Log.txt', 'dlc ms Local Chat.txt', '21:52:34', '17/Jul/2026'],
    ['hakka-21:53:00', 'Hakka Server Log.txt', 'Hakka Local Chat.txt', '21:53:00', '11/Jun/2026'],
    ['hakka-21:56:25', 'Hakka Server Log.txt', 'Hakka Local Chat.txt', '21:56:25', '11/Jun/2026'],
  ].map(([id, sv, lc, ts, date]) => C(`mage-false-aa/${id}`, sv, lc, ts, t => {
    const c = counts(t);
    return (t.partialEdge === true && t.partialEdgeMissingEvidence === true && c.arrow === 0)
      ? null
      : `esperado borda sem AA; status=${t.status} reason=${t.reason} partialEdge=${t.partialEdge} partialEdgeMissingEvidence=${t.partialEdgeMissingEvidence} A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
  }, date))),
  W('Controle de V-016a: o maior AA real de mage do corpus (`crypt mage 290` critico) continua '
    + 'AA.',
  C('mage-false-aa/control-ms-boss-20:47:43', 'ms boss server log.txt', 'ms boss local chat.txt', '20:47:43',
    sharedCountCheck({ arrow: 1, spell: 0, rune: 15, grenade: 0 }), '12/Jun/2026')),
  ...W('D-008a/D-008b: Savage Blow de nivel desconhecido e revertido pela uniao dos niveis do charm. '
    + 'Ranking f46aaadb (02/Dez/2026, RP): o golpe Savage de um mob e o critico comum de outro no '
    + 'mesmo cast fecham; o spell de cada turno foi conferido no Local Chat (cast 0-1 s depois).',
  [
    ['08:31:20', 4, 3, 'Ethereal Barrage'], ['08:32:16', 10, 11, 'Divine Barrage'],
    ['08:32:37', 3, 3, 'Divine Barrage'], ['08:33:19', 9, 9, 'Divine Barrage'],
    ['08:34:30', 2, 8, 'Divine Barrage'], ['08:35:14', 4, 3, 'Divine Barrage'],
    ['08:35:34', 9, 8, 'Divine Caldera'], ['08:35:51', 2, 2, 'Ethereal Barrage'],
    ['08:36:11', 8, 9, 'Ethereal Barrage', 8], ['08:36:20', 8, 8, 'Ethereal Barrage'],
    ['08:37:26', 3, 2, 'Divine Barrage'], ['08:37:29', 4, 3, 'Ethereal Barrage'],
    ['08:37:54', 10, 9, 'Ethereal Barrage'], ['08:39:22', 7, 7, 'Ethereal Barrage', 6],
    ['08:39:51', 5, 5, 'Ethereal Barrage'], ['08:40:03', 8, 9, 'Divine Barrage'],
    ['08:40:30', 2, 2, 'Divine Barrage'], ['08:40:36', 5, 6, 'Divine Barrage'],
    ['08:40:43', 7, 8, 'Ethereal Barrage'],
  ].map(([ts, arrow, spell, label, grenade = 0]) => C(`savage-unknown-level/rp weeper ${ts}`,
    'rp weeper Server Log.txt', 'rp weeper Local Chat.txt', ts, turn => {
      if (!grenade) return spellWithAaCheck(arrow, spell, label)(turn);
      const c = counts(turn);
      if (!(c.arrow === arrow && c.spell === spell && c.rune === 0 && c.grenade === grenade)) {
        return `esperado A${arrow} S${spell} G${grenade}; got A${c.arrow} S${c.spell} R${c.rune} G${c.grenade}`;
      }
      const labelOf = kind => String(((turn.components || []).find(comp => comp.comp === kind) || {}).actionLabel || '-');
      if (!labelOf('spell').includes(label)) return `esperado ${label}; got ${labelOf('spell')}`;
      return labelOf('grenade').includes('Divine Grenade') ? null : `esperado Divine Grenade; got ${labelOf('grenade')}`;
    }, '02/Dec/2026'))),
  ...W('T-005/M-031: granada lançada 3 s antes (M-023) explode no segundo da Ethereal Barrage, depois das flechas '
    + 'e antes da magia (ordem flecha, granada, magia, só como último recurso do turno). ranking rp dez02 b S0 '
    + '(02/Dez/2026): flechas físicas no 1o segundo, granada holy uniforme no 2o, exori dir moe lançado no 2o; '
    + 'contagens conferidas hit a hit no log.',
  [
    ['08:33:57', 7, 5, 7, 30838], ['08:34:34', 5, 7, 8, 30875], ['08:35:23', 7, 7, 7, 30924],
  ].map(([ts, arrow, spell, grenade, grenadeTs]) => C(`arrow-grenade-spell/ranking rp dez02 b ${ts}`,
    'ranking rp dez02 b server log.txt', 'ranking rp dez02 b local chat.txt', ts,
    turn => grenadeWithAaSpellCheck(arrow, spell, grenade, 'Ethereal Barrage', [grenadeTs], [])(turn)
      || componentOrderCheck('arrow>grenade>spell')(turn), '02/Dec/2026'))),
  ...W('D-011d: a parasite não dá XP nem loot e morre com 550 mostrados ou com o golpe que completa 550. '
    + 'ranking rp dez02 b S0 (02/Dez/2026), leech vida 50% e mana 16%: às 08:33:28, 08:33:31 e 08:36:45 o 550 '
    + 'cura 192, 218 e 203 de vida, acima do que 550 dá com 2 alvos (152); às 08:39:32 o 86 cura 129 de vida e 42 '
    + 'de mana, mais que o próprio dano. Os outros hits fecham exatos no número de alvos do bloco.',
  [
    ['08:33:28', 2, 2, 'Ethereal Barrage'], ['08:33:31', 2, 1, 'Divine Barrage'],
    ['08:36:45', 2, 3, 'Divine Barrage'], ['08:39:32', 2, 2, 'Ethereal Barrage'],
  ].map(([ts, arrow, spell, label]) => C(`kill-without-xp/ranking rp dez02 b ${ts}`,
    'ranking rp dez02 b server log.txt', 'ranking rp dez02 b local chat.txt', ts,
    seqOverkillCheck({ arrow, spell, rune: 0, grenade: 0 }, [], label), '02/Dec/2026'))),
  ...W('M-037a: Lightning (exori amp vis) pula de alvo em alvo com cerca de 75% do golpe anterior. '
    + 'ranking sorcerer dez19 S0 (19/Dez/2026), mob único ravenous lava lurker: 457/341/256 às 10:12:58, '
    + '888c/665c/498c às 10:27:10 (498/888 = 0,75²). ranking sorcerer nov23 a S0 22:38:04: feral sphinx 469 e '
    + 'lamassu 188, os dois mortos, com mana 78 e 59 (0,756).',
  [
    ['ranking sorcerer dez19', '10:13:43', 1, 2, '19/Dec/2026'], ['ranking sorcerer dez19', '10:12:42', 1, 3, '19/Dec/2026'],
    ['ranking sorcerer dez19', '10:12:58', 0, 3, '19/Dec/2026'], ['ranking sorcerer dez19', '10:21:17', 1, 3, '19/Dec/2026'],
    ['ranking sorcerer dez19', '10:22:50', 0, 2, '19/Dec/2026'], ['ranking sorcerer dez19', '10:23:16', 1, 3, '19/Dec/2026'],
    ['ranking sorcerer dez19', '10:24:20', 0, 2, '19/Dec/2026'], ['ranking sorcerer dez19', '10:27:10', 1, 3, '19/Dec/2026'],
    ['ranking sorcerer nov23 a', '22:38:04', 1, 2, '23/Nov/2026'],
  ].map(([pair, ts, arrow, spell, date]) => C(`chain-spell/${pair} ${ts}`,
    `${pair} server log.txt`, `${pair} local chat.txt`, ts,
    seqOverkillCheck({ arrow, spell, rune: 0, grenade: 0 }, [], 'Lightning'), date))),
  ...W('M-016d-1a item 13: com o nível do Bounty desconhecido, a prova explosão/eco compara o dano mostrado; '
    + 'os pares comparáveis têm a mesma marca de Bounty. ranking sorcerer dez19 S0 (19/Dez/2026): explosão e eco '
    + 'ficam no turno do exevo mort ora (497c×6 às 10:08:29 e 248c×6 às :30, turno de 10:08:28), e o resto do segundo do eco vira o '
    + 'turno do cast seguinte (exevo vis hur 10:08:31).',
  [
    ['10:08:28', 1, 12, 'Death Echo'], ['10:08:31', 1, 3, 'Energy Wave'],
    ['10:10:14', 1, 4, 'Death Echo'], ['10:10:16', 1, 1, 'Great Energy Beam'],
    ['10:12:20', 1, 7, 'Death Echo'], ['10:12:23', 1, 3, 'Energy Wave'],
    ['10:13:40', 1, 4, 'Death Echo'], ['10:19:27', 1, 7, 'Death Echo'],
    ['10:19:30', 1, 3, 'Energy Wave'], ['10:21:49', 1, 10, 'Death Echo'],
    ['10:21:52', 0, 3, 'Energy Wave'], ['10:23:37', 1, 3, 'Energy Wave'],
    ['10:25:38', 1, 7, 'Death Echo'], ['10:25:41', 1, 3, 'Energy Wave'],
    ['10:26:47', 1, 8, 'Death Echo'], ['10:26:50', 1, 1, 'Energy Wave'],
  ].map(([ts, arrow, spell, label]) => C(`death-echo-bounty-unknown/ranking sorcerer dez19 ${ts}`,
    'ranking sorcerer dez19 server log.txt', 'ranking sorcerer dez19 local chat.txt', ts,
    seqOverkillCheck({ arrow, spell, rune: 0, grenade: 0 }, [], label), '19/Dec/2026'))),
  W('M-031: jaded S8 21:04:38 tem Divine Caldera e granada holy no mesmo segundo; os originais da sessão '
    + 'separam Caldera (357-739) de granada (787-1004), então o bloco de 9 (705) é Caldera e o hit de 801 é a '
    + 'granada. A ordem flecha, granada, magia não pode trocar os rótulos.',
  C('arrow-grenade-spell/jaded-21:04:38-sem-troca-de-rotulo', 'jaded Server Log.txt', 'jaded Local Chat.txt', '21:04:38',
    turn => {
      const c = counts(turn);
      const spell = (turn.components || []).find(comp => comp.comp === 'spell');
      const caldera = spell && String(spell.actionLabel || '').includes('Divine Caldera');
      return c.grenade === 9 && c.spell === 1 && caldera
        ? `rótulos trocados: granada 9 + Divine Caldera 1; got A${c.arrow} S${c.spell} G${c.grenade}`
        : null;
    }, '10/Jun/2026')),
  ...W('M-030: granada de 1 hit fora de boss e longe do AA só como último recurso do turno, quando nenhuma outra '
    + 'partição valida. jaded S8 (10/Jun/2026) 21:04:38: bloco de 9 com original holy 705 (Caldera) e hit único '
    + 'de 801 (granada). darklight rp S0 (04/Jun/2026) 09:19:56: a granada de 09:19:54 explode às :57 com o '
    + 'crítico de 1341 (holy 903 contra 635 da Caldera). Leech exato em todos os blocos.',
  [
    ['jaded', 'jaded Server Log.txt', 'jaded Local Chat.txt', '21:04:38', 7, 9, 75878, '10/Jun/2026'],
    ['darklight rp', 'darklight server log rp.txt', 'darklight local chat rp.txt', '09:19:56', 1, 1, 33597, '04/Jun/2026'],
  ].map(([label, sv, lc, ts, arrow, spell, grenadeTs, date]) => C(`grenade-single-hit/${label} ${ts}`, sv, lc, ts,
    turn => grenadeWithAaSpellCheck(arrow, spell, 1, 'Divine Caldera', [grenadeTs], [])(turn)
      || componentOrderCheck('arrow>spell>grenade')(turn), date))),
  W('M-025/M-030: o cast de 09:19:54 já explodiu em 09:19:57 no turno anterior; o hit de 552 (holy 610, abaixo '
    + 'da Caldera da sessão) é AA, não granada.',
  C('grenade-single-hit/darklight rp 09:19:58', 'darklight server log rp.txt', 'darklight local chat rp.txt',
    '09:19:58', sharedCountCheck({ arrow: 1, spell: 0, rune: 0, grenade: 0 }), '04/Jun/2026')),
  ...W('M-030: guardas da granada de 1 hit como último recurso. Estes turnos já têm partição válida sem granada '
    + 'de 1 hit e não podem mudar: a granada de 09:20:57 explode inteira em 09:21:00 e a de 09:23:39 em 09:23:42 '
    + '(bakra S4, 09/Jun/2026); bakradrone S0 (13/Jun/2026) 09:20:37 é Great Fireball 4.',
  [
    C('grenade-single-hit-guard/bakra 09:20:59', 'Server Log bakra.txt', 'Local Chat bakra.txt', '09:20:59',
      grenadeWithAaSpellCheck(1, 3, 2, 'Divine Caldera', [33660], []), '09/Jun/2026'),
    C('grenade-single-hit-guard/bakra 09:23:41', 'Server Log bakra.txt', 'Local Chat bakra.txt', '09:23:41',
      grenadeWithAaSpellCheck(1, 7, 3, 'Divine Caldera', [33822], []), '09/Jun/2026'),
    C('grenade-single-hit-guard/bakradrone 09:20:37', 'bakradrone server log.txt', 'bakradrone local chat.txt', '09:20:37',
      seqOverkillCheck({ arrow: 0, spell: 0, rune: 4, grenade: 0 }, [], 'Great Fireball'), '13/Jun/2026'),
  ]),
  ...W('D-010a/M-040a: AbzyThomas S3, death pierce de 4% da arma com o empate de meio da resistência no double. '
    + '19:19:26, só Energy Wave: roaming dread 1502 duas vezes, crypt mage 1386 e, abaixo de 30% de vida, 1470, todos do '
    + 'original 1268. 19:29:41: o cyclursus 148 com a segunda linha de mana é o AA de varinha; dread 1690, 1690, 1792, '
    + 'cyclursus 1596 e o dread de 62 que morre são a Energy Wave.', [
    C('abzythomas/19:19:26-energy-wave-4', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '19:19:26',
      spellNoAaCheck(4, 'Energy Wave'), '20/Dec/2026'),
    C('abzythomas/19:29:41-aa-energy-wave-5', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '19:29:41',
      spellWithAaCheck(1, 5, 'Energy Wave'), '20/Dec/2026'),
  ]),
  ...W('M-036/M-040a: zunino (22/Dez/2026), bônus Undead de 2,5% e death pierce de 4% com o bone bear na tabela. O auto ataque '
    + 'rouba 9% do dano em mana e a magia em área rouba menos. 07:30:10: 118 de auto ataque, 10 golpes e 9 metades dois segundos '
    + 'depois. 07:32:40: 6 golpes e 7 metades; o 112 e o 1803 de 07:32:42 abrem o turno seguinte. 07:37:28: 5 golpes e 3 metades; '
    + 'o 126 e o 1729 de 07:37:30 abrem o turno seguinte. 07:50:02: 129 de auto ataque, 11 golpes e 9 metades. 08:25:28: o 490 de '
    + '08:25:30 é metade de 983.', [
    C('zunino/07:30:10-death-echo-19', 'Server Log zunino turnos errados.txt', 'Local Chat zunino turnos errados.txt', '07:30:10',
      spellWithAaCheck(1, 19, 'Death Echo'), '22/Dec/2026'),
    C('zunino/07:32:40-death-echo-13', 'Server Log zunino turnos errados.txt', 'Local Chat zunino turnos errados.txt', '07:32:40',
      spellWithAaCheck(1, 13, 'Death Echo'), '22/Dec/2026'),
    C('zunino/07:32:42-energy-wave-4', 'Server Log zunino turnos errados.txt', 'Local Chat zunino turnos errados.txt', '07:32:42',
      spellWithAaCheck(1, 4, 'Energy Wave'), '22/Dec/2026'),
    C('zunino/07:37:28-death-echo-8-sem-aa', 'Server Log zunino turnos errados.txt', 'Local Chat zunino turnos errados.txt', '07:37:28',
      spellNoAaCheck(8, 'Death Echo'), '22/Dec/2026'),
    C('zunino/07:37:30-energy-wave-4', 'Server Log zunino turnos errados.txt', 'Local Chat zunino turnos errados.txt', '07:37:30',
      spellWithAaCheck(1, 4, 'Energy Wave'), '22/Dec/2026'),
    C('zunino/07:50:02-death-echo-20', 'Server Log zunino turnos errados.txt', 'Local Chat zunino turnos errados.txt', '07:50:02',
      spellWithAaCheck(1, 20, 'Death Echo'), '22/Dec/2026'),
    C('zunino/08:25:28-death-echo-8', 'Server Log zunino turnos errados.txt', 'Local Chat zunino turnos errados.txt', '08:25:28',
      spellWithAaCheck(1, 8, 'Death Echo'), '22/Dec/2026'),
  ]),
  ...W('H-005: ranking rp dez07 (07/Dez/2026), quatro 449 na Divine Caldera e o último mata. Cada um rouba 24 de mana, então são um '
    + 'ataque só.', [
    C('ranking rp dez07/19:18:24-caldera-4', 'ranking rp dez07 server log.txt', 'ranking rp dez07 local chat.txt', '19:18:24',
      spellNoAaCheck(4, 'Divine Caldera'), '07/Dec/2026'),
  ]),
  ...W('D-011e: zunino (22/Dez/2026), o bone bear morre sem XP e o golpe final aparece cortado, com o leech do dano inteiro. '
    + '07:50:11: o 821 rouba 38 de mana e o 1607 rouba 36. 08:03:19: 1026 com 30 e 1113 com 28. 08:25:20: 11 golpes e 12 metades, 424 e 595 com 10 cada. '
    + '08:25:42: 231 com 36 e 2387 com 34.', [
    C('zunino/07:50:11-energy-wave-6', 'Server Log zunino turnos errados.txt', 'Local Chat zunino turnos errados.txt', '07:50:11',
      spellWithAaCheck(1, 6, 'Energy Wave'), '22/Dec/2026'),
    C('zunino/08:03:19-death-echo-8', 'Server Log zunino turnos errados.txt', 'Local Chat zunino turnos errados.txt', '08:03:19',
      spellWithAaCheck(1, 8, 'Death Echo'), '22/Dec/2026'),
    C('zunino/08:25:20-death-echo-23', 'Server Log zunino turnos errados.txt', 'Local Chat zunino turnos errados.txt', '08:25:20',
      spellWithAaCheck(1, 23, 'Death Echo'), '22/Dec/2026'),
    C('zunino/08:25:42-hells-core-15', 'Server Log zunino turnos errados.txt', 'Local Chat zunino turnos errados.txt', '08:25:42',
      spellWithAaCheck(1, 15, "Hell's Core"), '22/Dec/2026'),
  ]),
  ...W('M-016d-1a: AbzyThomas, o eco provado com o crítico do próprio Death Echo. 19:02:12: a explosão tem o roaming '
    + 'dread 2495 crítico, e o eco tem o 1326 crítico no mob com menos de 30% de vida; com o crítico da magia os dois '
    + 'são metade um do outro. 19:29:06: o 1326 também é eco, e o Great Death Beam de 19:29:09 fica com 7 golpes, sem '
    + 'auto ataque. 20:25:10: os 11 golpes são do Death Echo e o Hell\'s Core de 20:25:12 tem 11.', [
    C('abzythomas/19:02:12-echo-crit', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '19:02:12',
      spellWithAaCheck(1, 16, 'Death Echo'), '20/Dec/2026'),
    C('abzythomas/19:02:15-echo-crit', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '19:02:15',
      spellWithAaCheck(1, 8, 'Great Death Beam'), '20/Dec/2026'),
    C('abzythomas/19:29:06-echo-crit', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '19:29:06',
      spellWithAaCheck(1, 17, 'Death Echo'), '20/Dec/2026'),
    C('abzythomas/19:29:09-echo-crit', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '19:29:09',
      spellNoAaCheck(7, 'Great Death Beam'), '20/Dec/2026'),
    C('abzythomas/20:25:10-echo-crit', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '20:25:10',
      spellNoAaCheck(11, 'Death Echo'), '20/Dec/2026'),
    C('abzythomas/20:25:12-echo-crit', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '20:25:12',
      spellWithAaCheck(1, 11, "Hell's Core"), '20/Dec/2026'),
  ]),
  ...W('M-016d-1a: guarda da remontagem. O omega marcado na primeira passada não pode sobrar nos golpes quando os '
    + 'turnos são montados de novo.', [
    C('abzythomas/20:27:40-echo-crit', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '20:27:40',
      spellWithAaCheck(1, 18, 'Death Echo'), '20/Dec/2026'),
    C('abzythomas/20:27:42-echo-crit', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '20:27:42',
      spellWithAaCheck(1, 9, "Hell's Core"), '20/Dec/2026'),
  ]),
  ...W('M-036b/D-010g-1: AbzyThomas S0, quaras com +2,5% contra Aquatic e Bounty nível 17, sem charm elemental nem '
    + 'prey. A segunda linha de mana (+10) marca o AA de varinha. 22:47:22: raider 119 é o AA e os seis golpes do mesmo '
    + 'segundo são a Energy Wave. 22:53:31: raider 113 é o AA e os quatro de 22:53:32 são a onda.', [
    C('abzythomas/22:47:22-class-bonus', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '22:47:22',
      spellWithAaCheck(1, 6, 'Energy Wave'), '17/Dec/2026'),
    C('abzythomas/22:53:31-class-bonus', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '22:53:31',
      spellWithAaCheck(1, 4, 'Energy Wave'), '17/Dec/2026'),
  ]),
  ...W('M-016d-1: AbzyThomas S0, o eco é metade da explosão. 23:01:26 tem raider 1088 três vezes e plunderer 932; '
    + '23:01:27 tem raider 542 três vezes e plunderer 466, então o Great Energy Beam de 23:01:28 fica com o AA e quatro '
    + 'golpes. O mesmo em 22:49:00 (1169 três vezes e 1063, eco 583 três vezes e 530), em 23:22:51 (quatro golpes, eco 530 e 583) '
    + 'e no beam de 22:42:18, que tem o AA de 117 e sete golpes.', [
    C('abzythomas/22:48:59-class-bonus', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '22:48:59',
      spellWithAaCheck(1, 8, 'Death Echo'), '17/Dec/2026'),
    C('abzythomas/23:01:25-class-bonus', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '23:01:25',
      spellWithAaCheck(1, 8, 'Death Echo'), '17/Dec/2026'),
    C('abzythomas/23:01:28-class-bonus', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '23:01:28',
      spellWithAaCheck(1, 4, 'Great Energy Beam'), '17/Dec/2026'),
    C('abzythomas/23:22:50-class-bonus', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '23:22:50',
      spellWithAaCheck(1, 6, 'Death Echo'), '17/Dec/2026'),
    C('abzythomas/22:42:18-class-bonus', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '22:42:18',
      spellWithAaCheck(1, 7, 'Great Energy Beam'), '17/Dec/2026'),
  ]),
  ...W('M-043a/M-039: AbzyThomas S0, estância energy com golpes de +6% em alvo com pouca vida. A segunda linha de mana marca o '
    + 'AA de varinha e o eco do Death Echo é metade da explosão. 22:41:27: 6 golpes e 7 do eco. 22:42:15: 9 e 5. 22:44:59: 5 e 4. '
    + '23:16:47: 6 e 5. 23:24:57: 5 e 3. 23:24:39: 4 e 4, com raider 593 duas vezes em 23:24:41, metade de 1187; os seis golpes de '
    + '23:24:42 são a Energy Wave. 22:43:56: looter 120 é o AA e os onze de 22:43:57 são o Hell\'s Core.', [
    C('abzythomas/22:41:27-stance-low-hp', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '22:41:27',
      spellWithAaCheck(1, 13, 'Death Echo'), '17/Dec/2026'),
    C('abzythomas/22:42:15-stance-low-hp', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '22:42:15',
      spellWithAaCheck(1, 14, 'Death Echo'), '17/Dec/2026'),
    C('abzythomas/22:43:56-stance-low-hp', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '22:43:56',
      spellWithAaCheck(1, 11, "Hell's Core"), '17/Dec/2026'),
    C('abzythomas/22:44:59-stance-low-hp', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '22:44:59',
      spellWithAaCheck(1, 9, 'Death Echo'), '17/Dec/2026'),
    C('abzythomas/23:16:47-stance-low-hp', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '23:16:47',
      spellWithAaCheck(1, 11, 'Death Echo'), '17/Dec/2026'),
    C('abzythomas/23:24:39-stance-low-hp', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '23:24:39',
      spellWithAaCheck(1, 8, 'Death Echo'), '17/Dec/2026'),
    C('abzythomas/23:24:42-stance-low-hp', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '23:24:42',
      spellNoAaCheck(6, 'Energy Wave'), '17/Dec/2026'),
    C('abzythomas/23:24:57-stance-low-hp', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '23:24:57',
      spellWithAaCheck(1, 8, 'Death Echo'), '17/Dec/2026'),
  ]),
  ...W('M-043a/M-040a: ranking sorcerer dez21 S0, estância death e +4% de death pierce da arma. O Death Echo de 14:30:56, com '
    + 'Savage Blow de nível desconhecido, não vota fire. A segunda linha de mana marca o AA de varinha e o eco do Death Echo é metade da '
    + 'explosão. 14:23:01: 7 golpes e 8 do eco. 14:23:14: 8 e 5. 14:24:39: 14 e 8. 14:37:32: 10 e 9, com o eco no segundo do Great Death '
    + 'Beam. 14:40:33: 9 e 5. 14:47:04: 9 golpes e o do bulwark que o Overflux matou. 14:30:06: 5 golpes. 14:50:30: 18 golpes. 14:50:55: '
    + 'bulwark 135 é o AA e os outros 4 são a Energy Wave.', [
    C('ranking sorcerer dez21/14:23:01-stance-savage-blow', 'ranking sorcerer dez21 server log.txt', 'ranking sorcerer dez21 local chat.txt', '14:23:01',
      spellWithAaCheck(1, 15, 'Death Echo'), '21/Dec/2026'),
    C('ranking sorcerer dez21/14:23:14-stance-savage-blow', 'ranking sorcerer dez21 server log.txt', 'ranking sorcerer dez21 local chat.txt', '14:23:14',
      spellNoAaCheck(13, 'Death Echo'), '21/Dec/2026'),
    C('ranking sorcerer dez21/14:24:39-stance-savage-blow', 'ranking sorcerer dez21 server log.txt', 'ranking sorcerer dez21 local chat.txt', '14:24:39',
      spellWithAaCheck(1, 22, 'Death Echo'), '21/Dec/2026'),
    C('ranking sorcerer dez21/14:30:06-stance-savage-blow', 'ranking sorcerer dez21 server log.txt', 'ranking sorcerer dez21 local chat.txt', '14:30:06',
      spellNoAaCheck(5, 'Energy Wave'), '21/Dec/2026'),
    C('ranking sorcerer dez21/14:37:32-stance-savage-blow', 'ranking sorcerer dez21 server log.txt', 'ranking sorcerer dez21 local chat.txt', '14:37:32',
      spellWithAaCheck(1, 19, 'Death Echo'), '21/Dec/2026'),
    C('ranking sorcerer dez21/14:40:33-stance-savage-blow', 'ranking sorcerer dez21 server log.txt', 'ranking sorcerer dez21 local chat.txt', '14:40:33',
      spellWithAaCheck(1, 14, 'Death Echo'), '21/Dec/2026'),
    C('ranking sorcerer dez21/14:47:04-stance-savage-blow', 'ranking sorcerer dez21 server log.txt', 'ranking sorcerer dez21 local chat.txt', '14:47:04',
      spellWithAaCheck(1, 10, "Hell's Core"), '21/Dec/2026'),
    C('ranking sorcerer dez21/14:50:30-stance-savage-blow', 'ranking sorcerer dez21 server log.txt', 'ranking sorcerer dez21 local chat.txt', '14:50:30',
      spellNoAaCheck(18, "Hell's Core"), '21/Dec/2026'),
    C('ranking sorcerer dez21/14:50:55-stance-savage-blow', 'ranking sorcerer dez21 server log.txt', 'ranking sorcerer dez21 local chat.txt', '14:50:55',
      spellWithAaCheck(1, 4, 'Energy Wave'), '21/Dec/2026'),
  ]),
  ...W('M-039/M-040a: AbzyThomas S1 e S2, criaturas omega, +6% em alvo com pouca vida sem charm e +4% de death pierce da arma. '
    + 'O eco do Death Echo é metade da explosão. 12:54:53: 5 golpes e 4 do eco. 12:55:07: 7 e 7. 14:51:16: 10 e 7. 14:52:55: 10 e 5, com o '
    + 'battler 46 de AA. 15:14:17: 11 e 6, em dois segundos; o bastion 133 de 15:14:19 é o AA.', [
    C('abzythomas/12:54:53-omega-echo', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '12:54:53',
      spellWithAaCheck(1, 9, 'Death Echo'), '20/Dec/2026'),
    C('abzythomas/12:55:07-omega-echo', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '12:55:07',
      spellWithAaCheck(1, 14, 'Death Echo'), '20/Dec/2026'),
    C('abzythomas/13:12:40-omega-echo', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '13:12:40',
      spellWithAaCheck(1, 6, 'Energy Wave'), '20/Dec/2026'),
    C('abzythomas/13:15:39-omega-echo', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '13:15:39',
      spellWithAaCheck(1, 3, 'Great Death Beam'), '20/Dec/2026'),
    C('abzythomas/14:51:16-omega-echo', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '14:51:16',
      spellWithAaCheck(1, 17, 'Death Echo'), '20/Dec/2026'),
    C('abzythomas/14:51:19-omega-echo', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '14:51:19',
      spellWithAaCheck(1, 6, 'Great Death Beam'), '20/Dec/2026'),
    C('abzythomas/14:52:55-omega-echo', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '14:52:55',
      spellWithAaCheck(1, 15, 'Death Echo'), '20/Dec/2026'),
    C('abzythomas/15:14:17-omega-echo', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '15:14:17',
      spellWithAaCheck(1, 17, 'Death Echo'), '20/Dec/2026'),
    C('abzythomas/15:14:19-omega-echo', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '15:14:19',
      sharedCountCheck({ arrow: 1, spell: 0, rune: 0, grenade: 0 }), '20/Dec/2026'),
  ]),
  ...W('M-016d-1: a segunda explosão do Death Echo cai em dois segundos. 15:16:32: 7 golpes, 4 metades em 15:16:33 e 4 em 15:16:34, e a '
    + 'Energy Wave de 15:16:35 fica com 5. 15:05:56: o 530 de 15:05:58 é eco e o 121 seguinte é o AA do próximo turno. 13:08:22: 9, 1 e 7. '
    + '23:13:29: plunderer 536 é metade de 1073. 13:12:06: 10, 1 e 5 críticos. 15:26:18: 13, 2 e 10, e o 228 crítico é o AA de 15:26:20.', [
    C('abzythomas/15:16:32-omega-echo', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '15:16:32',
      spellNoAaCheck(15, 'Death Echo'), '20/Dec/2026'),
    C('abzythomas/15:16:35-omega-echo', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '15:16:35',
      spellNoAaCheck(5, 'Energy Wave'), '20/Dec/2026'),
    C('abzythomas/15:05:56-omega-echo', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '15:05:56',
      spellWithAaCheck(1, 18, 'Death Echo'), '20/Dec/2026'),
    C('abzythomas/13:08:22-omega-echo', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '13:08:22',
      spellWithAaCheck(1, 17, 'Death Echo'), '20/Dec/2026'),
    C('abzythomas/23:13:29-omega-echo', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '23:13:29',
      spellWithAaCheck(1, 11, 'Death Echo'), '17/Dec/2026'),
    C('abzythomas/13:12:06-omega-echo', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '13:12:06',
      spellWithAaCheck(1, 16, 'Death Echo'), '20/Dec/2026'),
    C('abzythomas/15:26:18-omega-echo', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '15:26:18',
      spellWithAaCheck(1, 25, 'Death Echo'), '20/Dec/2026'),
    C('abzythomas/15:26:20-omega-echo', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '15:26:20',
      spellWithAaCheck(1, 17, "Hell's Core"), '20/Dec/2026'),
    C('ranking sorcerer nov24/11:56:17-eco-em-dois-segundos', 'ranking sorcerer nov24 server log.txt', 'ranking sorcerer nov24 local chat.txt', '11:56:17',
      spellWithAaCheck(1, 10, 'Death Echo'), '24/Nov/2026'),
  ]),
  ...W('M-039e: omega dentro do beam, cada sub-linha com o seu nível (`+` marca o golpe com omega). AbzyThomas 13:31:04, '
    + 'dano-base 1416: central 1812 nos dois battlers 1981 e lateral 1268 no 1386; o 1469 é 1344 = 1268 × 1,06. italian 18:49:38, '
    + 'dano-base 1320: central 1689 e lateral 1312; crypt mage 1468 e roaming dread 1595 são 1391 = 1312 × 1,06.', [
    C('beam-omega/abzythomas-13:31:04', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '13:31:04',
      t => spellWithAaCheck(1, 4, 'Great Death Beam')(t) || beamLinesCheck(['1981', '1981'], ['1386', '1469+'])(t), '20/Dec/2026'),
    C('beam-omega/italian-18:49:38', 'italian Server Log.txt', 'italian Local Chat.txt', '18:49:38',
      t => spellNoAaCheck(7, 'Great Death Beam')(t) || beamLinesCheck(['1826', '1783'], ['1419', '1419', '1504', '1468+', '1595+'])(t), '02/Oct/2026'),
  ]),
  ...W('M-039e: o golpe que matou também pode ter omega. 14:56:08 e 14:59:47: os bastions 127 (vida 35) e 142 (vida 39, mana 23) '
    + 'roubam como um alvo só e são o AA; os bulwarks 466 OK e 828 OK (vida 230) e o bastion 1658 OK (vida 374, mana 140) só cabem no '
    + 'central com omega.', [
    C('beam-omega/abzythomas-14:56:08', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '14:56:08',
      t => spellWithAaCheck(1, 7, 'Great Death Beam')(t)
        || beamLinesCheck(['466 OK+', '828 OK+', '2691', '2854+'], ['1920', '1920', '2036+'])(t), '20/Dec/2026'),
    C('beam-omega/abzythomas-14:59:47', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '14:59:47',
      t => spellWithAaCheck(1, 7, 'Great Death Beam')(t)
        || beamLinesCheck(['1658 OK+', '2528+'], ['1817', '1852', '1852', '1852', '1852'])(t), '20/Dec/2026'),
  ]),
  ...W('M-039e: o roubo do golpe que matou diz o lado dele. 13:15:09: os três centrais roubam como 3 alvos, então o 1790 OK é '
    + 'lateral, e só cabe com omega. 15:24:03: 1557 OK roubou 256 de mana (os laterais, 99) e é central; 2017 OK roubou 105, 6% acima do '
    + 'lateral no mesmo mob. 20:37:50: 2042 OK roubou 85 de mana, 6% acima dos 80 do lateral no mesmo mob. 20:38:17: 2300 OK roubou 393, '
    + '6% acima dos 371 do central no mesmo mob, e 3915 OK 286, 6% acima dos 270 do lateral. zunino 07:44:40: 503 OK roubou 76 de mana e '
    + 'é central; 1628 OK roubou 58, 6% acima dos 55 do lateral no mesmo mob.', [
    C('beam-omega/abzythomas-13:15:09', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '13:15:09',
      t => spellWithAaCheck(1, 8, 'Great Death Beam')(t)
        || beamLinesCheck(['2519', '2519', '2645'], ['1790 OK+', '1850', '1850', '1886', '1886'])(t), '20/Dec/2026'),
    C('beam-omega/abzythomas-15:24:03', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '15:24:03',
      t => spellWithAaCheck(1, 6, 'Great Death Beam')(t)
        || beamLinesCheck(['1557 OK+', '2515'], ['1112 OK+', '1952', '1952', '2017 OK+'])(t), '20/Dec/2026'),
    C('beam-omega/abzythomas-20:37:50', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '20:37:50',
      t => spellWithAaCheck(1, 10, 'Great Death Beam')(t)
        || beamLinesCheck(['229 OK+', '2680', '2838', '2838'], ['1469 OK+', '1833', '1986', '1986', '1986', '2042 OK+'])(t), '20/Dec/2026'),
    C('beam-omega/abzythomas-20:38:17', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '20:38:17',
      t => spellWithAaCheck(1, 6, 'Great Death Beam')(t)
        || beamLinesCheck(['2300 OK+', '5464', '5786'], ['3825', '3915 OK+', '4049'])(t), '20/Dec/2026'),
    C('beam-omega/zunino-07:44:40', 'Server Log zunino turnos errados.txt', 'Local Chat zunino turnos errados.txt', '07:44:40',
      t => spellWithAaCheck(1, 6, 'Great Death Beam')(t)
        || beamLinesCheck(['503 OK+', '2266 OK+', '2365'], ['1538', '1628 OK+', '1842'])(t), '22/Dec/2026'),
  ]),
  ...W('M-039e: o roubo do golpe inteiro confirma o lado dele. 20:28:57: 6917, 2881 e 2949 roubam como 4 alvos, 4843, 2064 e os 2017 '
    + 'como 5; 2702 OK roubou 406 de vida, 6% acima dos 383 do 4843, mesmo mob e mesmo crítico. 20:29:57: o crypt mage 5963 (vida 485, '
    + 'mana 311) rouba como 4 alvos e é central; o lateral tem 3. 19:31:14: os três golpes que mataram roubam como 6 alvos e só fecham '
    + 'no lateral com omega, cada um pelo crítico do próprio mob (3439 OK e 150 OK no 1781 do roaming dread 4013, 3829 OK no 1733 do '
    + 'crypt mage 4437).', [
    C('beam-omega/abzythomas-19:31:14', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '19:31:14',
      t => spellWithAaCheck(1, 9, 'Great Death Beam')(t)
        || beamLinesCheck(['5733', '5733', '6340'], ['150 OK+', '3439 OK+', '3829 OK+', '4013', '4437', '4437'])(t), '20/Dec/2026'),
    C('beam-omega/abzythomas-20:28:57', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '20:28:57',
      t => spellWithAaCheck(1, 9, 'Great Death Beam')(t)
        || beamLinesCheck(['1057 OK+', '2881', '2949', '6917'], ['2017', '2017', '2064', '2702 OK+', '4843'])(t), '20/Dec/2026'),
    C('beam-omega/abzythomas-20:29:57', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '20:29:57',
      t => spellWithAaCheck(1, 7, 'Great Death Beam')(t)
        || beamLinesCheck(['2492 OK+', '5392', '5392', '5963'], ['2077 OK+', '3774', '3774'])(t), '20/Dec/2026'),
  ]),
  ...W('Mesmo mob com danos que não batem entre si (31/Dez/2026). alumnishocks 19:01:42, omega de reshape de 2,3%. abzythomas 12:56:04, '
    + 'duas magias no mesmo turno. abzythomas 20:26:48, uma marca de morte retirada e a prova do eco refeita. zunino 07:38:52, morte provada '
    + 'pelo leech. zunino 07:51:21: 556, 464 e 430 são a metade dos 870 da primeira explosão. zunino 08:03:08, Hell\'s Core com o menor '
    + 'crítico medido na sessão.', [
    C('same-mob/alumnishocks-19:01:42', 'alumnishocks server log.txt', 'alumnishocks localchat.txt', '19:01:42',
      spellWithAaCheck(1, 7, 'Energy Wave'), '19/Sep/2026'),
    C('same-mob/abzythomas-12:56:04', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '12:56:04',
      spellNoAaCheck(19, "Hell's Core"), '20/Dec/2026'),
    C('same-mob/abzythomas-20:26:48', 'Server Log AbzyThomas.txt', 'Local Chat AbzyThomas.txt', '20:26:48',
      spellWithAaCheck(1, 13, 'Death Echo'), '20/Dec/2026'),
    C('same-mob/zunino-07:38:52', 'Server Log zunino turnos errados.txt', 'Local Chat zunino turnos errados.txt', '07:38:52',
      spellWithAaCheck(1, 10, "Hell's Core"), '22/Dec/2026'),
    C('same-mob/zunino-07:51:21', 'Server Log zunino turnos errados.txt', 'Local Chat zunino turnos errados.txt', '07:51:21',
      spellWithAaCheck(1, 6, 'Death Echo'), '22/Dec/2026'),
    C('same-mob/zunino-08:03:08', 'Server Log zunino turnos errados.txt', 'Local Chat zunino turnos errados.txt', '08:03:08',
      spellWithAaCheck(1, 9, "Hell's Core"), '22/Dec/2026'),
  ]),
  ...SHARED_UNIFIED_GOLDEN_CASES.map(c => C(c.id, c.server, c.local, c.ts, sharedCountCheck(c.expected), c.date)),
  ...W('ranking sorcerer (23-25/Nov/2026, Kilmaresh e Ingol): Death Echo com runa no segundo do eco '
    + '(M-016d-1a item 11), harpy revertido pelo bonus total do freeze com Bounty desconhecido (D-010g) e AA '
    + 'de varinha marcado pela segunda linha de mana (V-018b, M-016d-1a item 12).', [
  C('ranking sorcerer nov24/11:43:20-runa-no-eco', 'ranking sorcerer nov24 server log.txt', 'ranking sorcerer nov24 local chat.txt', '11:43:20',
    seqOverkillCheck({ arrow: 1, spell: 0, rune: 10, grenade: 0 }, [], 'Great Fireball'), '24/Nov/2026'),
  C('ranking sorcerer nov24/11:43:33-runa-no-eco', 'ranking sorcerer nov24 server log.txt', 'ranking sorcerer nov24 local chat.txt', '11:43:33',
    seqOverkillCheck({ arrow: 1, spell: 0, rune: 11, grenade: 0 }, [], 'Great Fireball'), '24/Nov/2026'),
  C('ranking sorcerer nov24/11:49:55-runa-no-eco', 'ranking sorcerer nov24 server log.txt', 'ranking sorcerer nov24 local chat.txt', '11:49:55',
    seqOverkillCheck({ arrow: 1, spell: 0, rune: 7, grenade: 0 }, [], 'Great Fireball'), '24/Nov/2026'),
  C('ranking sorcerer nov24/11:42:19-harpy-bonus-total', 'ranking sorcerer nov24 server log.txt', 'ranking sorcerer nov24 local chat.txt', '11:42:19',
    seqOverkillCheck({ arrow: 1, spell: 4, rune: 0, grenade: 0 }, [], 'Death Echo'), '24/Nov/2026'),
  C('ranking sorcerer nov24/11:42:22-aa-runa', 'ranking sorcerer nov24 server log.txt', 'ranking sorcerer nov24 local chat.txt', '11:42:22',
    seqOverkillCheck({ arrow: 1, spell: 0, rune: 3, grenade: 0 }, [], 'Great Fireball'), '24/Nov/2026'),
  C('ranking sorcerer nov24/11:42:46-aa-fora-do-beam', 'ranking sorcerer nov24 server log.txt', 'ranking sorcerer nov24 local chat.txt', '11:42:46',
    seqOverkillCheck({ arrow: 1, spell: 8, rune: 0, grenade: 0 }, [], 'Great Death Beam'), '24/Nov/2026'),
  C('ranking sorcerer nov24/11:46:56-aa-marcado-fora-do-eco', 'ranking sorcerer nov24 server log.txt', 'ranking sorcerer nov24 local chat.txt', '11:46:56',
    seqOverkillCheck({ arrow: 1, spell: 9, rune: 0, grenade: 0 }, [], 'Death Echo'), '24/Nov/2026'),
  C('ranking sorcerer nov24/11:46:58-aa-marcado-do-beam', 'ranking sorcerer nov24 server log.txt', 'ranking sorcerer nov24 local chat.txt', '11:46:58',
    seqOverkillCheck({ arrow: 1, spell: 7, rune: 0, grenade: 0 }, [], 'Great Death Beam'), '24/Nov/2026'),
  C('ranking sorcerer nov24/11:54:43-harpy-e-carnivostrich-no-eco', 'ranking sorcerer nov24 server log.txt', 'ranking sorcerer nov24 local chat.txt', '11:54:43',
    seqOverkillCheck({ arrow: 1, spell: 7, rune: 0, grenade: 0 }, [], 'Death Echo'), '24/Nov/2026'),
  C('ranking sorcerer nov24/11:54:46-aa-runa', 'ranking sorcerer nov24 server log.txt', 'ranking sorcerer nov24 local chat.txt', '11:54:46',
    seqOverkillCheck({ arrow: 1, spell: 0, rune: 5, grenade: 0 }, [], 'Great Fireball'), '24/Nov/2026'),
  C('ranking sorcerer nov25/09:40:47-harpy-bonus-total', 'ranking sorcerer nov25 server log.txt', 'ranking sorcerer nov25 local chat.txt', '09:40:47',
    seqOverkillCheck({ arrow: 1, spell: 4, rune: 0, grenade: 0 }, [], 'Death Echo'), '25/Nov/2026'),
  C('ranking sorcerer nov25/09:42:04-runa-no-eco', 'ranking sorcerer nov25 server log.txt', 'ranking sorcerer nov25 local chat.txt', '09:42:04',
    seqOverkillCheck({ arrow: 1, spell: 0, rune: 10, grenade: 0 }, [], 'Great Fireball'), '25/Nov/2026'),
  C('ranking sorcerer nov25/09:47:51-harpy-bonus-total', 'ranking sorcerer nov25 server log.txt', 'ranking sorcerer nov25 local chat.txt', '09:47:51',
    seqOverkillCheck({ arrow: 1, spell: 5, rune: 0, grenade: 0 }, [], 'Death Echo'), '25/Nov/2026'),
  C('ranking sorcerer nov25/09:47:54-aa-runa', 'ranking sorcerer nov25 server log.txt', 'ranking sorcerer nov25 local chat.txt', '09:47:54',
    seqOverkillCheck({ arrow: 1, spell: 0, rune: 6, grenade: 0 }, [], 'Great Fireball'), '25/Nov/2026'),
  C('ranking sorcerer nov25/09:49:33-runa-no-eco', 'ranking sorcerer nov25 server log.txt', 'ranking sorcerer nov25 local chat.txt', '09:49:33',
    seqOverkillCheck({ arrow: 1, spell: 0, rune: 9, grenade: 0 }, [], 'Great Fireball'), '25/Nov/2026'),
  C('ranking sorcerer nov25/09:51:11-runa-no-eco', 'ranking sorcerer nov25 server log.txt', 'ranking sorcerer nov25 local chat.txt', '09:51:11',
    seqOverkillCheck({ arrow: 1, spell: 0, rune: 12, grenade: 0 }, [], 'Great Fireball'), '25/Nov/2026'),
  C('ranking sorcerer nov25/09:53:12-runa-no-eco', 'ranking sorcerer nov25 server log.txt', 'ranking sorcerer nov25 local chat.txt', '09:53:12',
    seqOverkillCheck({ arrow: 1, spell: 0, rune: 8, grenade: 0 }, [], 'Great Fireball'), '25/Nov/2026'),
  C('ranking sorcerer nov25/09:54:55-aa-de-harpy-fora-do-eco', 'ranking sorcerer nov25 server log.txt', 'ranking sorcerer nov25 local chat.txt', '09:54:55',
    seqOverkillCheck({ arrow: 1, spell: 15, rune: 0, grenade: 0 }, [], 'Death Echo'), '25/Nov/2026'),
  C('ranking sorcerer nov25/09:54:57-aa-de-harpy-no-beam', 'ranking sorcerer nov25 server log.txt', 'ranking sorcerer nov25 local chat.txt', '09:54:57',
    seqOverkillCheck({ arrow: 1, spell: 6, rune: 0, grenade: 0 }, [], 'Great Death Beam'), '25/Nov/2026'),
  C('ranking sorcerer nov23 a/22:41:00-aa-marcado-no-blast', 'ranking sorcerer nov23 a server log.txt', 'ranking sorcerer nov23 a local chat.txt', '22:41:00',
    seqOverkillCheck({ arrow: 1, spell: 5, rune: 0, grenade: 0 }, [], 'Death Echo'), '23/Nov/2026'),
  C('ranking sorcerer nov23 a/22:42:42-aa-marcado-fora-do-eco', 'ranking sorcerer nov23 a server log.txt', 'ranking sorcerer nov23 a local chat.txt', '22:42:42',
    seqOverkillCheck({ arrow: 1, spell: 17, rune: 0, grenade: 0 }, [], 'Death Echo'), '23/Nov/2026'),
  C('ranking sorcerer nov23 a/22:42:44-aa-marcado-do-beam', 'ranking sorcerer nov23 a server log.txt', 'ranking sorcerer nov23 a local chat.txt', '22:42:44',
    seqOverkillCheck({ arrow: 1, spell: 4, rune: 0, grenade: 0 }, [], 'Great Energy Beam'), '23/Nov/2026'),
  C('ranking sorcerer nov23 a/22:48:43-eco-sem-aa', 'ranking sorcerer nov23 a server log.txt', 'ranking sorcerer nov23 a local chat.txt', '22:48:43',
    seqOverkillCheck({ arrow: 0, spell: 9, rune: 0, grenade: 0 }, [], 'Death Echo'), '23/Nov/2026'),
  C('ranking sorcerer nov23 a/22:48:45-aa-marcado-sozinho', 'ranking sorcerer nov23 a server log.txt', 'ranking sorcerer nov23 a local chat.txt', '22:48:45',
    sharedCountCheck({ arrow: 1, spell: 0, rune: 0, grenade: 0 }), '23/Nov/2026'),
  C('ranking sorcerer nov23 b/19:26:31-goanna-no-eco', 'ranking sorcerer nov23 b server log.txt', 'ranking sorcerer nov23 b local chat.txt', '19:26:31',
    seqOverkillCheck({ arrow: 1, spell: 3, rune: 0, grenade: 0 }, [], 'Death Echo'), '23/Nov/2026'),
  C('ranking sorcerer nov23 b/19:26:34-aa-marcado-do-beam', 'ranking sorcerer nov23 b server log.txt', 'ranking sorcerer nov23 b local chat.txt', '19:26:34',
    seqOverkillCheck({ arrow: 1, spell: 5, rune: 0, grenade: 0 }, [], 'Great Energy Beam'), '23/Nov/2026')]),
  ...W('M-046: teto de alvos das magias de area do EK (fato do usuario, 11/Dez/2026). Exori e exori '
    + 'gran acertam no maximo os 8 sqm em volta do EK; exori min, os 5 da frente. Um bloco de 9 (ou 6) '
    + 'hits e impossivel: o primeiro hit e o AA do mesmo segundo. Nos quatro turnos o primeiro hit e um '
    + '0 (AA que errou). O mob que faz swap para o sqm do EK so entra como ultimo recurso.', [
  C('picture/20:43:47-teto-de-alvos', 'picture server log.txt', 'picture local chat.txt', '20:43:47',
    spellWithAaCheck(1, 8, 'Fierce Berserk (exori gran)')),
  C('picture/20:44:25-teto-de-alvos', 'picture server log.txt', 'picture local chat.txt', '20:44:25',
    spellWithAaCheck(1, 5, 'Front Sweep (exori min)')),
  C('picture/20:46:46-teto-de-alvos', 'picture server log.txt', 'picture local chat.txt', '20:46:46',
    spellWithAaCheck(1, 8, 'Berserk (exori)')),
  C('picture/20:46:48-teto-de-alvos', 'picture server log.txt', 'picture local chat.txt', '20:46:48',
    spellWithAaCheck(1, 8, 'Fierce Berserk (exori gran)'))]),
];

export function runUnifiedGabarito({
  only = null,
  showFingerprints = false,
  showCacheStats = false,
  cacheEnabled = true,
  corpus = new UnifiedCorpus({
    cacheEnabled,
    persistentCacheDir: cacheEnabled ? 'reports/unified-cache' : null,
  }),
  write = line => console.log(line),
} = {}) {
  const cases = CASES.filter(c => !only || c.id.includes(only));
  if (!cases.length) {
    return { pass: 0, fail: 0, skipped: 0, empty: true, corpus };
  }

  let pass = 0;
  let fail = 0;
  let skipped = 0;
  for (const c of cases) {
    const { missing, turns } = corpus.findTurns(c.sv, c.lc, c.ts, c.date, {
      profile: 'gabarito',
      includeExcluded: true,
    });
    if (missing) {
      write(`SKIP ${c.id} (arquivo ausente)`);
      skipped++;
      continue;
    }
    const pick = turns[0];
    if (!pick) {
      if (c.noTurn) {
        write(`PASS ${c.id}`);
        pass++;
        continue;
      }
      write(`FAIL ${c.id}: nenhum turno alinhado em ${c.tsRaw}`);
      if (c.why) write(`  por quê: ${c.why}`);
      fail++;
      continue;
    }
    if (showFingerprints) write(`FINGERPRINT ${c.id} ${classificationFingerprint(pick)}`);
    if (c.noTurn) {
      write(`FAIL ${c.id}: turno alinhado inesperado em ${c.tsRaw}`);
      if (c.why) write(`  por quê: ${c.why}`);
      fail++;
      continue;
    }
    let reason = null;
    try {
      reason = c.check(pick);
    } catch (error) {
      reason = `throw: ${error.message}`;
    }
    if (reason) {
      write(`FAIL ${c.id}: ${reason}`);
      if (c.why) write(`  por quê: ${c.why}`);
      fail++;
    } else {
      write(`PASS ${c.id}`);
      pass++;
    }
  }

  write(`\n${pass}/${pass + fail} gabarito-unified ok${fail ? `  (${fail} falha(s))` : ''}`);
  if (showCacheStats) {
    const stats = corpus.cacheStats();
    write(`CACHE enabled=${cacheEnabled} requests=${stats.requests} classifications=${stats.classifications} hits=${stats.hits} persistentHits=${stats.persistentHits} persistentWrites=${stats.persistentWrites} skippedWithoutTimestamp=${stats.skippedWithoutTimestamp} pairedFixtures=${stats.pairedFixtures}`);
  }
  return { pass, fail, skipped, empty: false, corpus };
}

function parseCli(argv) {
  const onlyIndex = argv.indexOf('--only');
  return {
    only: onlyIndex >= 0 ? (argv[onlyIndex + 1] || '') : null,
    showFingerprints: argv.includes('--fingerprints'),
    showCacheStats: argv.includes('--cache-stats'),
    cacheEnabled: !argv.includes('--no-cache'),
  };
}

const isCli = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isCli) {
  const result = runUnifiedGabarito(parseCli(process.argv.slice(2)));
  if (result.empty) {
    console.error('Nenhum caso de gabarito corresponde ao filtro.');
    process.exit(2);
  }
  process.exit(result.fail ? 1 : 0);
}
