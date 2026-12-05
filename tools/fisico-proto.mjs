#!/usr/bin/env node

const MOBS = [
  { name: 'darklight striker', res: 0.9, armor: 112, mit: 3.1 },
  { name: 'walking pillar',    res: 1.1, armor: 120, mit: 2.75 },
  { name: 'darklight matter',  res: 1.1, armor: 98,  mit: 3.28 },
  { name: 'darklight source',  res: 1.1, armor: 115, mit: 3.19 },
];
const rOf = m => Math.floor(m.armor / 2);
const Rof = m => 2 * rOf(m) - 1;
const mitMul = m => (1 - m.mit / 100);

function forward(O, m, { crit = 1, prey = 1 } = {}) {
  const r = rOf(m), R = Rof(m);
  const A = r + Math.floor(Math.random() * (R - r + 1));
  let d = O * m.res - A;
  d = Math.ceil(d * crit);
  d = d * mitMul(m) * prey;
  return Math.floor(d);
}
function interval(obs, m, { crit = 1, prey = 1 } = {}) {
  const r = rOf(m), R = Rof(m);
  const M = obs / prey / mitMul(m) / crit;
  const slack = 2 / mitMul(m);
  return [(M + r - slack) / m.res, (M + R + slack) / m.res];
}
const intersect = (a, b) => { const lo = Math.max(a[0], b[0]), hi = Math.min(a[1], b[1]); return lo <= hi ? [lo, hi] : null; };

function segment(hits) {
  const groups = [];
  let cur = null, acc = null;
  for (const h of hits) {
    if (!cur) { cur = [h]; acc = h.iv; continue; }
    const nx = intersect(acc, h.iv);
    if (nx) { acc = nx; cur.push(h); }
    else { groups.push({ hits: cur, O: acc }); cur = [h]; acc = h.iv; }
  }
  if (cur) groups.push({ hits: cur, O: acc });
  return groups;
}

let pass = 0, fail = 0;
const check = (name, cond, info) => { if (cond) { console.log(`PASS ${name}`); pass++; } else { console.log(`FAIL ${name}  ${info || ''}`); fail++; } };
const widthOf = m => rOf(m) / m.res;

function genHits(O, opts = {}) {
  return MOBS.map((m, i) => {
    const o = { crit: opts.crit ? 1.5 : 1, prey: opts.prey ? 1.25 : 1 };
    const obs = forward(O, m, o);
    return { mob: m.name, seq: (opts.seq0 || 0) + i, obs, iv: interval(obs, m, o), O };
  });
}

(() => {
  const O_aa = 1000;
  let ok = 0, n = 50;
  for (let t = 0; t < n; t++) {
    const hits = genHits(O_aa, { crit: t % 2 === 0 });
    let acc = hits[0].iv;
    for (const h of hits.slice(1)) acc = acc && intersect(acc, h.iv);
    if (acc && acc[0] <= O_aa && O_aa <= acc[1]) ok++;
  }
  check('AA-only: interseção comum contém O_aa', ok === n, `${ok}/${n}`);
})();

(() => {
  const O_aa = 1000, O_bar = 1300;
  let ok = 0, n = 50;
  for (let t = 0; t < n; t++) {
    const aa = genHits(O_aa, { seq0: 0, crit: false });
    const bar = genHits(O_bar, { seq0: 10, crit: true });
    const groups = segment([...aa, ...bar].sort((a, b) => a.seq - b.seq));
    if (groups.length === 2 && groups[0].hits.length === 4 && groups[1].hits.length === 4) ok++;
  }
  check('AA+Barrage separáveis (ΔO=300)', ok >= n * 0.9, `${ok}/${n} (≥90%)`);
})();

(() => {
  const wMax = Math.max(...MOBS.map(widthOf));
  const sepRate = dO => {
    let ok = 0, n = 80;
    for (let t = 0; t < n; t++) {
      const aa = genHits(1000, { seq0: 0 });
      const bar = genHits(1000 + dO, { seq0: 10 });
      const g = segment([...aa, ...bar].sort((a, b) => a.seq - b.seq));
      if (g.length === 2 && g[0].hits.length === 4 && g[1].hits.length === 4) ok++;
    }
    return ok / n;
  };
  const deltas = [4, 2, 1, 0.5, 0.25].map(f => Math.round(wMax * f));
  const rates = deltas.map(sepRate);
  console.log(`  larguras de O por mob: ${MOBS.map(m => m.name.split(' ')[1] + '=' + widthOf(m).toFixed(0)).join(', ')}`);
  console.log('  ΔO → taxa de separação correta:');
  deltas.forEach((d, i) => console.log(`    ΔO=${String(d).padStart(4)} (${(d / wMax).toFixed(2)}×largura): ${(rates[i] * 100).toFixed(0)}%`));
  check('limite de resolução: confiável longe, degrada no overlap',
    rates[0] >= 0.95 && rates[rates.length - 1] <= 0.8 && rates[0] > rates[rates.length - 1],
    `longe=${(rates[0] * 100).toFixed(0)}% overlap=${(rates[rates.length - 1] * 100).toFixed(0)}%`);
})();

console.log(`\n${pass}/${pass + fail} testes do eixo físico ok`);
process.exit(fail ? 1 : 0);
