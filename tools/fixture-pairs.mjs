import fs from 'node:fs';
import path from 'node:path';

const SERVER_RE = /server\s*log/i;
const LOCAL_RE = /local\s*chat/i;

export function fixtureKey(fileName) {
  return path.basename(fileName, path.extname(fileName))
    .replace(SERVER_RE, ' ')
    .replace(LOCAL_RE, ' ')
    .toLowerCase()
    .replace(/[\s_-]+/g, ' ')
    .trim();
}

const LABEL_OVERRIDES = {
  'bastion ek': 'bastion',
  'night harpy ek': 'night harpy',
  'rp': 'rp pack',
  'uhax 2 ed': 'uhax 2',
  'uhax 3 ed': 'uhax 3',
  '6': 'serverlog6',
  '7': 'serverlog7',
  '8': 'serverlog8',
  '9': 'serverlog9',
};

export function discoverFixturePairs({ logDir = 'logs', warn = msg => console.error(msg) } = {}) {
  const byKey = new Map();
  for (const file of fs.readdirSync(logDir).filter(f => f.toLowerCase().endsWith('.txt'))) {
    const isServer = SERVER_RE.test(file);
    const isLocal = LOCAL_RE.test(file);
    if (isServer === isLocal) { warn(`[fixtures] ignorado (nem server log nem local chat): ${file}`); continue; }
    const key = fixtureKey(file);
    const slot = isServer ? 'server' : 'local';
    const entry = byKey.get(key) || { key, server: null, local: null };
    if (entry[slot]) { warn(`[fixtures] chave duplicada "${key}": ${entry[slot]} e ${file}`); continue; }
    entry[slot] = file;
    byKey.set(key, entry);
  }
  const pairs = [];
  for (const entry of [...byKey.values()].sort((a, b) => a.key.localeCompare(b.key))) {
    if (!entry.server || !entry.local) {
      warn(`[fixtures] par incompleto "${entry.key}": falta o ${entry.server ? 'local chat' : 'server log'}`);
      continue;
    }
    pairs.push({ key: entry.key, label: LABEL_OVERRIDES[entry.key] || entry.key, server: entry.server, local: entry.local });
  }
  return pairs;
}
