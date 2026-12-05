#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const ROOT = process.cwd();

const raw = fs.readFileSync(path.join(ROOT, 'js/mob-element-mods.js'), 'utf8')
  .replace(/^﻿/, '');
const jsonStr = raw
  .replace(/^\/\/[^\n]*\n/, '')
  .trim()
  .replace(/^const MOB_ELEMENT_MODS\s*=\s*/, '')
  .replace(/;\s*$/, '');
const MOBS = JSON.parse(jsonStr);
const MOB_NAMES = Object.keys(MOBS);

function lev(a, b) {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      const cur = Math.min(prev + 1, row[j] + 1, row[j - 1] + cost);
      row[j - 1] = prev;
      prev = cur;
    }
    row[b.length] = prev;
  }
  return row[b.length];
}

function mobScore(query, name) {
  return Math.min(lev(query, name), ...name.split(' ').map(w => lev(query, w)));
}

const query = process.argv.slice(2).join(' ').trim();
if (!query) {
  console.error('Uso: node tools/mob-info.mjs "<nome do mob>"');
  process.exit(1);
}
const q = query.toLowerCase();

if (MOBS[q]) {
  console.log(`"${q}"`);
  console.log(JSON.stringify(MOBS[q], null, 2));
  process.exit(0);
}

const subMatches = MOB_NAMES.filter(n => n.includes(q) || q.includes(n));
if (subMatches.length === 1) {
  console.log(`"${subMatches[0]}"  (substring match para "${query}")`);
  console.log(JSON.stringify(MOBS[subMatches[0]], null, 2));
  process.exit(0);
}
if (subMatches.length > 1) {
  console.log(`"${query}" casa com ${subMatches.length} nomes (seja mais específico):`);
  subMatches.forEach(n => console.log(`  ${n}`));
  process.exit(1);
}

const ranked = MOB_NAMES
  .map(n => ({ n, d: mobScore(q, n) }))
  .sort((a, b) => a.d - b.d)
  .slice(0, 5);

console.log(`"${query}" não encontrado. Mais próximos:`);
ranked.forEach(({ n, d }) => console.log(`  ${n}  (dist=${d})`));
process.exit(1);
