import fs from 'node:fs';
import vm from 'node:vm';

const read = p => fs.readFileSync(p, 'utf8');
const silent = { log(){}, warn(){}, error(){}, info(){}, debug(){} };
const ctx = { console: silent, Math, JSON, Array, Object, Number, String, Map, Set, WeakMap, isFinite, isNaN, parseInt, parseFloat, Date, Float32Array, Int32Array };
ctx.globalThis = ctx; ctx.window = ctx;
vm.createContext(ctx);
for (const file of ['js/stats.js', 'js/mob-element-mods.js', 'js/mob-element-mods-post-2026-06-16.js', 'js/unified-session-context.js', 'js/unified-formulas.js', 'js/unified-parsing.js', 'js/unified-setup-inference.js', 'js/unified-validation.js', 'js/unified-turn-resolution.js', 'js/unified-classification-engine.js']) {
  vm.runInContext(read(file), ctx, { filename: file });
}
const engine = ctx.UnifiedClassificationEngine;
const F = ctx.UnifiedFormulas;
const { effectiveMod, mitigationMultiplier, getMobMods, combatMasteryCeiling, COMBAT_MASTERY_MAX_STEPS } = F;

const BM_PIERCE = 0.04;

let pass = 0, fail = 0;
const check = (name, cond, detail) => { if (cond) { pass++; console.error(`  ok   ${name}`); } else { fail++; console.error(`  FAIL ${name}${detail ? ' — ' + detail : ''}`); } };

function singleSession(serverFile, localFile) {
  const facts = engine.parseServerFacts(read(serverFile));
  const local = engine.parseLocalChat(read(localFile), { serverFacts: facts });
  const context = {
    sessionDateKey: facts.sessionDateKey,
    mobModsPre: ctx.MOB_ELEMENT_MODS || null,
    mobModsPost: ctx.MOB_ELEMENT_MODS_POST_2026_06_16 || null,
    useFloat16Mitigation: true,
    bmPierce: 0,
    gravSanSetup: engine.inferGravSanSetup(facts, local, {}),
    stanceSetup: engine.inferKnightStanceSetup(local),
  };
  context.combatMasteryLadder = engine.inferCombatMasteryLadder(facts, context);
  context.bestiaryClassBonus = engine.inferBestiaryClassDamageBonus(facts, context);
  return { facts, local, context };
}

const picture = singleSession('logs/picture server log.txt', 'logs/picture local chat.txt');

{
  const ladder = picture.context.combatMasteryLadder;
  check('picture: escada de Combat Mastery detectada', !!(ladder && ladder.active));
  check('picture: degrau de 1% (escudo, nao arma de duas maos)', !!(ladder && ladder.step === 0.01));
  check('picture: teto derivado = x1,09', !!(ladder && Math.abs(ladder.ceiling - combatMasteryCeiling(0.01)) < 1e-12));

  const OBSERVED = [927, 936, 954, 973];
  for (const [i, value] of OBSERVED.entries()) {
    const n = [0, 1, 3, 5][i];
    check(`picture: ${value} e o degrau n=${n} da grade de 1% a partir de 927`,
      Math.abs(value - 927 * (1 + 0.01 * n)) <= F.COMBAT_MASTERY_LEVEL_TOLERANCE);
  }
  check('picture: o span 973/927 cabe no teto de 1%',
    973 / 927 <= combatMasteryCeiling(0.01));

  const row = (ladder.rows || []).find(r => r.mob === 'sabretooth' && r.charm === 'wound' && r.ladder);
  check('picture: a linha de sabretooth/wound e reconhecida como escada', !!row);
  check('picture: a linha de escada tem os quatro niveis do log',
    !!row && OBSERVED.every(v => (row.levels || []).includes(v)));
}

{
  const omega = engine.inferOmegaPerk(picture.facts, picture.context);
  check('picture: omega INATIVO', !(omega && omega.active));
  check('picture: o motivo nomeia a escada de Combat Mastery',
    !!(omega && /combat_mastery/.test(omega.source || '')));
}

{
  const b = picture.context.bestiaryClassBonus;
  check('picture: nenhum bonus de classe e inferido', !!(b && b.bonus === 0 && b.class == null));
  const perClass = (b && b.perClass) || [];
  for (const cls of ['mammal', 'giant']) {
    const entry = perClass.find(p => p.class === cls);
    check(`picture: classe ${cls} fica sem bonus POR PROVA (teto abaixo da grade)`,
      !!entry && entry.verdict === 'no_bonus_proved');
  }
  {
    const entry = perClass.find(p => p.class === 'reptile');
    check('picture: classe reptile abstem (reshapes pequenos abaixo do teto) e fica sem bonus',
      !!entry && entry.verdict === 'ambiguous');
  }

  const bm = engine.inferBmPierceFromCharmDamage(picture.facts, picture.context);
  check('picture: C-012a nao acusa BM', !!(bm && bm.pierce !== BM_PIERCE), `pierce=${bm && bm.pierce}`);
  const classified = engine.classifyUnified(
    read('logs/picture server log.txt'), read('logs/picture local chat.txt'),
    { mobModsPre: ctx.MOB_ELEMENT_MODS, mobModsPost: ctx.MOB_ELEMENT_MODS_POST_2026_06_16, strictLeech: true, maxOriginal: 6000, useFloat16Mitigation: true },
  );
  check('picture: bmPierce da sessao classificada e 0', classified.bmPierce === 0);
  check('picture: a sessao classificada nao ganhou bonus de classe', classified.bestiaryClassDamageBonus.bonus === 0);
}

{
  const crypt = singleSession('logs/Crypt Server Log.txt', 'logs/Crypt Local Chat.txt');
  const ladder = crypt.context.combatMasteryLadder;
  check('crypt: NENHUMA escada detectada', !(ladder && ladder.active));

  check('crypt: 699/659 esta a x1,06 do ancorado', Math.abs(699 / 659 - 1.06) <= 0.002);

  check('crypt: 1098/665 estoura o maior teto de Combat Mastery',
    1098 / 665 > combatMasteryCeiling(0.02));

  const omega = engine.inferOmegaPerk(crypt.facts, crypt.context);
  check('crypt: omega continua ATIVO', !!(omega && omega.active));
  check('crypt: multiplicador continua 1,06', !!(omega && omega.multiplier === 1.06));
}

for (const label of ['tom', 'tom 2']) {
  const s = singleSession(`logs/${label} server log.txt`, `logs/${label} local chat.txt`);
  const ladder = s.context.combatMasteryLadder;
  check(`${label}: escada detectada`, !!(ladder && ladder.active));
  check(`${label}: degrau de 2% (arma de duas maos)`, !!(ladder && ladder.step === 0.02));
  const omega = engine.inferOmegaPerk(s.facts, s.context);
  check(`${label}: omega continua inativo`, !(omega && omega.active));
  check(`${label}: nenhum bonus de classe inferido`, s.context.bestiaryClassBonus.bonus === 0);

  const b = s.context.bestiaryClassBonus;
  check(`${label}: M-036 sem testemunha (overpower fora do bonus de classe)`,
    !(b.rows || []).length && b.source === 'no_elemental_charm_evidence_outside_grav_san');
  check(`${label}: a classe human nao tem veredito (nenhuma linha)`,
    !(b.perClass || []).some(p => p.class === 'human'));
}

const MODS = { 'test drone': { hitpoints: 10000, physicalDmgMod: 1.0, holyDmgMod: 1.0, iceDmgMod: 1.0, mitigation: 3, bestiaryClass: 'TestClass' } };
const synthCtx = () => ({ mobModsPost: MODS, sessionDateKey: 20260701, gravSanSetup: { bonus: 0, windows: [] }, useFloat16Mitigation: true });
const synthLevel = () => {
  const m = MODS['test drone'];
  return Math.floor(m.hitpoints * 0.05 * mitigationMultiplier(m, { useFloat16Mitigation: true }) * effectiveMod(m.iceDmgMod, 0));
};
const proc = (dmg, ts) => ({ kind: 'charm', mob: 'test drone', dmg, ts: ts || 1000, rawLine: `A test drone loses ${dmg} hitpoints due to your attack. (freeze charm)` });
const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i));

{
  const base = synthLevel();
  const evs = [
    ...repeat(4, i => proc(base, 1000 + i)),
    ...repeat(4, i => proc(Math.round(base * 1.03), 2000 + i)),
    ...repeat(4, i => proc(Math.round(base * 1.06), 3000 + i)),
  ];
  const c = synthCtx();
  c.combatMasteryLadder = engine.inferCombatMasteryLadder({ events: evs }, c);
  check('sintetico: tres niveis em grade de 1% formam escada', !!(c.combatMasteryLadder && c.combatMasteryLadder.active));
  const r = engine.inferOmegaPerk({ events: evs }, c);
  check('sintetico: x1,06 dentro da escada NAO confirma omega', !(r && r.active));
}

{
  const base = synthLevel();
  const above = Math.round(base * 1.06 * 1.06);
  check('sintetico: o nivel de prova esta acima do teto de 1%', above / base > combatMasteryCeiling(0.01));
  const evs = [
    ...repeat(4, i => proc(base, 1000 + i)),
    ...repeat(4, i => proc(Math.round(base * 1.03), 2000 + i)),
    ...repeat(4, i => proc(Math.round(base * 1.06), 3000 + i)),
    ...repeat(4, i => proc(above, 4000 + i)),
  ];
  const c = synthCtx();
  c.combatMasteryLadder = engine.inferCombatMasteryLadder({ events: evs }, c);
  const r = engine.inferOmegaPerk({ events: evs }, c);
  check('sintetico: nivel acima do teto na grade estendida e achado, mas o valor fica ambiguo',
    !!(r && !r.active && r.source === 'omega_value_ambiguous' && r.candidates.includes(0.06) && r.candidates.length > 1));
}

{
  const base = synthLevel();
  const evs = [
    ...repeat(4, i => proc(base, 1000 + i)),
    ...repeat(4, i => proc(Math.round(base * 1.03), 2000 + i)),
    ...repeat(4, i => proc(Math.round(base * 1.06), 3000 + i)),
    ...repeat(4, i => proc(Math.round(base * 1.65), 4000 + i)),
  ];
  const c = synthCtx();
  c.combatMasteryLadder = engine.inferCombatMasteryLadder({ events: evs }, c);
  check('sintetico: o nivel a x1,65 NAO desqualifica a linha como escada',
    !!(c.combatMasteryLadder && c.combatMasteryLadder.active));
  const r = engine.inferOmegaPerk({ events: evs }, c);
  check('sintetico: nivel a x1,65 nao confirma omega', !(r && r.active));
}

{
  const base = synthLevel();
  const above = Math.round(base * 1.06 * 1.06);
  const MODS2 = Object.assign({}, MODS, { 'other drone': MODS['test drone'] });
  const c = { mobModsPost: MODS2, sessionDateKey: 20260701, gravSanSetup: { bonus: 0, windows: [] }, useFloat16Mitigation: true };
  const proc2 = (mob, dmg, ts) => ({ kind: 'charm', mob, dmg, ts, rawLine: `A ${mob} loses ${dmg} hitpoints due to your attack. (freeze charm)` });
  const evs = [
    ...repeat(4, i => proc2('test drone', base, 1000 + i)),
    ...repeat(4, i => proc2('test drone', Math.round(base * 1.03), 2000 + i)),
    ...repeat(4, i => proc2('test drone', Math.round(base * 1.06), 3000 + i)),
    ...repeat(4, i => proc2('test drone', Math.round(base * 1.65), 4000 + i)),
    ...repeat(4, i => proc2('other drone', base, 5000 + i)),
    ...repeat(4, i => proc2('other drone', Math.round(base * 1.03), 6000 + i)),
    ...repeat(4, i => proc2('other drone', Math.round(base * 1.06), 7000 + i)),
    ...repeat(4, i => proc2('other drone', above, 8000 + i)),
  ];
  c.combatMasteryLadder = engine.inferCombatMasteryLadder({ events: evs }, c);
  const r = engine.inferOmegaPerk({ events: evs }, c);
  const row2 = r && (r.rows || []).find(x => x.mob === 'other drone');
  check('sintetico: a contaminacao de uma linha nao impede a outra de achar o nivel de omega',
    !!(r && r.source === 'omega_value_ambiguous' && row2 && row2.fits.length > 0));
}

{
  const base = synthLevel();
  const boosted = Math.round(base * 1.02);
  const evs = [
    ...repeat(4, i => proc(boosted, 1000 + i)),
    ...repeat(4, i => proc(Math.round(boosted * 1.03), 2000 + i)),
    ...repeat(4, i => proc(Math.round(boosted * 1.05), 3000 + i)),
  ];
  const c = synthCtx();
  c.combatMasteryLadder = engine.inferCombatMasteryLadder({ events: evs }, c);
  check('sintetico: a escada e detectada mesmo com bonus de classe por cima', !!(c.combatMasteryLadder && c.combatMasteryLadder.active));
  const b = engine.inferBestiaryClassDamageBonus({ events: evs }, c);
  check('sintetico: sob escada o teto de +2% nao crava valor e a classe fica sem bonus', b && b.bonus === 0 && b.class == null);
}

console.error(`\n${pass} ok, ${fail} FAIL`);
if (fail) process.exit(1);
