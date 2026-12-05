(function(root) {
  'use strict';

  const BASE = root.MOB_ELEMENT_MODS_POST_2026_06_16 || null;
  if (!BASE) throw new Error('mob-element-mods-post-2026-08-25.js requer mob-element-mods-post-2026-06-16.js carregado antes.');

  const PATCH = Object.freeze({
    'darklight matter': { fireDmgMod: 1.2 },
    'darklight striker': { fireDmgMod: 1.2 },
  });

  const OVERLAY = Object.freeze(Object.fromEntries(
    Object.entries(PATCH).map(([name, delta]) => [name, Object.freeze(Object.assign({}, BASE[name], delta))])
  ));

  root.MOB_ELEMENT_MODS_POST_2026_08_25 = OVERLAY;
  root.getMobElementModsPost20260825 = function(name) {
    return OVERLAY[String(name || '').toLowerCase().trim()] || null;
  };

  const REGIMES = (root.MOB_ELEMENT_MODS_REGIMES || []).filter(r => r && r.key !== 'post-2026-08-25');
  REGIMES.push(Object.freeze({ key: 'post-2026-08-25', from: 20260825, table: OVERLAY }));
  REGIMES.sort((a, b) => b.from - a.from);
  root.MOB_ELEMENT_MODS_REGIMES = Object.freeze(REGIMES);
})(typeof globalThis !== 'undefined' ? globalThis : window);
