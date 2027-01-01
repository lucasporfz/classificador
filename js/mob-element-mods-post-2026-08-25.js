(function(root) {
  'use strict';

  const BASE = root.MOB_ELEMENT_MODS_POST_2026_06_16 || null;
  if (!BASE) throw new Error('mob-element-mods-post-2026-08-25.js requer mob-element-mods-post-2026-06-16.js carregado antes.');

  const PATCHES = [
    { key: 'post-2026-08-25', from: 20260825, mobs: {
      'darklight matter': { fireDmgMod: 1.2 },
      'darklight striker': { fireDmgMod: 1.2 },
    } },
    { key: 'post-2026-10-27', from: 20261027, mobs: {
      'darklight source': { fireDmgMod: 1.1 },
      'darklight striker': { fireDmgMod: 1.15 },
      'mycobiontic beetle': { energyDmgMod: 1.1 },
      'oozing corpus': { energyDmgMod: 1.15 },
    } },
  ];

  const REGIMES = [];
  let current = {};
  for (const patch of PATCHES) {
    current = Object.assign({}, current);
    for (const [name, delta] of Object.entries(patch.mobs)) {
      current[name] = Object.freeze(Object.assign({}, current[name] || BASE[name], delta));
    }
    REGIMES.unshift(Object.freeze({ key: patch.key, from: patch.from, table: Object.freeze(current) }));
  }

  root.MOB_ELEMENT_MODS_POST_2026_10_27 = REGIMES[0].table;
  root.MOB_ELEMENT_MODS_POST_2026_08_25 = REGIMES[1].table;
  root.getMobElementModsPost20260825 = function(name) {
    return root.MOB_ELEMENT_MODS_POST_2026_08_25[String(name || '').toLowerCase().trim()] || null;
  };
  root.MOB_ELEMENT_MODS_REGIMES = Object.freeze(REGIMES);
})(typeof globalThis !== 'undefined' ? globalThis : window);
