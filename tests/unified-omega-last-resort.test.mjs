import assert from 'node:assert/strict';
import test from 'node:test';

import { UnifiedCorpus } from '../tools/unified-corpus.mjs';

const corpus = new UnifiedCorpus({ persistentCacheDir: 'reports/unified-cache', warn: () => {} });

let cached = null;
function crypt() {
  if (cached) return cached;
  const pairs = corpus.sessionsFor('Crypt Server Log.txt', 'Crypt Local Chat.txt');
  assert.ok(pairs && pairs.length === 1, 'crypt e sessao unica (sem cabecalho)');
  const result = corpus.classify('Crypt Server Log.txt', 'Crypt Local Chat.txt', pairs[0], { profile: 'gabarito' });
  assert.ok(result && (result.turns || []).length === 832, 'crypt tem 832 turnos');
  cached = result;
  return cached;
}

const turnAt = clock => (crypt().turns || []).find(t => t.clock === clock);
const shape = turn => (turn.components || [])
  .map(c => `${c.comp}:${c.actionLabel || '-'}:${(c.hits || []).length}`)
  .join(' | ');

test('S-004c: a folga destrava a familia de 1 ponto de `crypt`', () => {
  const unresolved = (crypt().turns || []).filter(t => t.status !== 'resolved');
  assert.equal(unresolved.map(t => t.clock).sort().join(' '), '',
    `crypt: nenhum turno sem classificacao (sobrou: ${unresolved.map(t => t.clock).join(' ')})`);
});

test('S-004c: 07:32:06 resolve na avaliacao estrita (o residuo de 1 ponto era do modelo antigo)', () => {
  const turn = turnAt('07:32:06');
  assert.ok(turn, 'turno existe');
  assert.equal(turn.status, 'resolved');
  assert.ok(!turn.omegaCrossStateToleranceUsed, 'o turno nao precisa mais da folga');
});

test('S-004c: a granada volta para o turno em que explode (07:54:02 / 07:54:04)', () => {
  const cast = turnAt('07:54:02');
  const next = turnAt('07:54:04');
  assert.ok(cast && next, 'os dois turnos existem');
  assert.equal(cast.status, 'resolved', '07:54:02 deixa de ser unresolved');
  assert.equal(shape(cast),
    'arrow:Auto ataque:10 | spell:Divine Caldera (exevo mas san):12 | grenade:Divine Grenade (exevo tempo mas san):9');
  assert.equal(shape(next),
    'arrow:Auto ataque:9 | spell:Divine Barrage (exori dir san):9',
    '07:54:04 perde o Divine Barrage de 1 hit e devolve a granada');
});

test('S-004c: os vizinhos que ja resolviam ficam identicos e sem a folga', () => {
  const expected = {
    '07:53:57': 'arrow:Auto ataque:5 | spell:Divine Barrage (exori dir san):5',
    '07:54:06': 'arrow:Auto ataque:9 | spell:Divine Caldera (exevo mas san):11',
    '07:54:08': 'arrow:Auto ataque:7 | spell:Divine Barrage (exori dir san):7',
    '07:54:10': 'arrow:Auto ataque:8 | spell:Divine Caldera (exevo mas san):9',
  };
  for (const [clock, sig] of Object.entries(expected)) {
    const turn = turnAt(clock);
    assert.ok(turn, `turno ${clock} existe`);
    assert.equal(shape(turn), sig, `${clock} continua identico ao baseline`);
    assert.ok(!turn.omegaCrossStateToleranceUsed, `${clock} resolve estrito, sem a folga`);
  }
});

test('S-004c: a folga so aparece em turno que a avaliacao estrita nao resolvia', () => {
  const used = (crypt().turns || []).filter(t => t.omegaCrossStateToleranceUsed);
  assert.equal(used.length, 0, 'nenhum turno de crypt passa pela folga');
  for (const turn of used) assert.equal(turn.status, 'resolved', 'a folga so e adotada quando resolve');
});
