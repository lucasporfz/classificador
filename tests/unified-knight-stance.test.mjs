import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = p => fs.readFileSync(p, 'utf8');
const silent = { log(){}, warn(){}, error(){}, info(){}, debug(){} };
const ctx = { console: silent, Math, JSON, Array, Object, Number, String, Map, Set, isFinite, isNaN, parseInt, parseFloat, Date, Float32Array, Int32Array };
ctx.globalThis = ctx; ctx.window = ctx;
vm.createContext(ctx);
for (const file of ['js/stats.js', 'js/mob-element-mods.js', 'js/mob-element-mods-post-2026-06-16.js', 'js/unified-session-context.js', 'js/unified-formulas.js', 'js/unified-parsing.js', 'js/unified-setup-inference.js', 'js/unified-validation.js', 'js/unified-turn-resolution.js', 'js/unified-classification-engine.js']) {
  vm.runInContext(read(file), ctx, { filename: file });
}
const engine = ctx.UnifiedClassificationEngine;
const { knightStanceAtTs, knightStanceMultiplierAtTs, isKnightStanceKnownAt, postMultiplier } = ctx.UnifiedFormulas;
const { leechDamageBasis } = ctx.UnifiedSetupInference;

const cast = (ts, text) => ({ ts, text });
const setupOf = casts => engine.inferKnightStanceSetup({ playerCasts: casts });
const ctxOf = casts => ({ stanceSetup: setupOf(casts) });

{
  const c = ctxOf([cast(100, 'utamo tempo')]);
  assert.equal(knightStanceAtTs(c, 101), 'protector');
}

{
  const c = ctxOf([cast(100, 'utamo tempo'), cast(200, 'utamo tempo')]);
  assert.equal(knightStanceAtTs(c, 150), 'protector');
  assert.equal(knightStanceAtTs(c, 250), 'neutral');
}

{
  const c = ctxOf([cast(100, 'utamo tempo'), cast(200, 'utito tempo')]);
  assert.equal(knightStanceAtTs(c, 250), 'blood_rage');
}

{
  const c = ctxOf([cast(100, 'utito tempo'), cast(200, 'utamo tempo')]);
  assert.equal(knightStanceAtTs(c, 250), 'protector');
}

{
  const c = ctxOf([cast(100, 'utamo tempo'), cast(200, 'utito tempo')]);
  assert.equal(knightStanceAtTs(c, 199), 'protector');
  assert.equal(knightStanceAtTs(c, 200), 'protector', 'o segundo do cast ainda e da postura antiga');
  assert.equal(knightStanceAtTs(c, 201), 'blood_rage');
}

{
  const c = ctxOf([cast(100, 'utamo tempo')]);
  assert.equal(knightStanceAtTs(c, 100), 'unknown');
  assert.equal(knightStanceAtTs(c, 101), 'protector');
}

{
  const c = ctxOf([cast(100, 'utito tempo')]);
  assert.equal(knightStanceAtTs(c, 50), 'unknown');
  assert.equal(knightStanceMultiplierAtTs(c, 50), 1, 'postura desconhecida nao aplica multiplicador');
}

{
  const setup = setupOf([cast(100, 'utamo tempo san'), cast(200, 'utito tempo san')]);
  assert.equal(setup.hasStanceCasts, false);
  assert.equal(knightStanceAtTs({ stanceSetup: setup }, 300), 'unknown');
  assert.equal(knightStanceMultiplierAtTs({ stanceSetup: setup }, 300), 1);
}

{
  const setup = setupOf([cast(100, 'exori'), cast(200, 'exura ico')]);
  assert.equal(setup.hasStanceCasts, false);
  assert.equal(knightStanceMultiplierAtTs({ stanceSetup: setup }, 300), 1);
}

{
  const c = ctxOf([cast(100, 'utamo tempo'), cast(300, 'utito tempo')]);
  assert.equal(knightStanceMultiplierAtTs(c, 200), 0.85, 'Protector reduz o dano causado em 15%');
  assert.equal(knightStanceMultiplierAtTs(c, 400), 1, 'Blood Rage nao e revertido');
}

{
  const c = ctxOf([cast(100, 'utamo tempo'), cast(300, 'utito tempo')]);
  const prot = { ts: 200, dmg: 850 };
  const rage = { ts: 400, dmg: 850 };

  assert.equal(postMultiplier(prot, c), 0.85);
  assert.equal(postMultiplier(rage, c), 1);

  assert.equal(leechDamageBasis(prot, c), 850 / 0.85);
  assert.equal(leechDamageBasis(rage, c), 850);
}

{
  const stanceSetup = setupOf([cast(100, 'utamo tempo')]);
  const c = { stanceSetup };
  assert.equal(isKnightStanceKnownAt(c, 50), false, 'antes do primeiro cast, postura desconhecida');
  assert.equal(isKnightStanceKnownAt(c, 150), true);
  const inert = { stanceSetup: setupOf([cast(100, 'exori')]) };
  assert.equal(isKnightStanceKnownAt(inert, 50), true);
}

console.log('OK unified-knight-stance');
