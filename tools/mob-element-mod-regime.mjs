import path from 'node:path';

export const MOB_ELEMENT_MODS_CUTOFF = Object.freeze({ year: 2026, month: 6, day: 16 });
export const MOB_ELEMENT_MODS_PATCH_2026_08_25 = Object.freeze({ year: 2026, month: 8, day: 25 });
export const MOB_ELEMENT_MODS_PATCH_2026_10_27 = Object.freeze({ year: 2026, month: 10, day: 27 });

const PRE_CUTOFF = Object.freeze({
  id: 'pre-2026-06-16',
  status: 'available',
  tablePath: path.join('js', 'mob-element-mods.js'),
  reason: null,
});

const POST_CUTOFF = Object.freeze({
  id: 'post-2026-06-16',
  status: 'available',
  tablePath: path.join('js', 'mob-element-mods-post-2026-06-16.js'),
  reason: null,
});

const POST_2026_08_25 = Object.freeze({
  id: 'post-2026-08-25',
  status: 'available',
  tablePath: path.join('js', 'mob-element-mods-post-2026-08-25.js'),
  basePath: POST_CUTOFF.tablePath,
  reason: null,
});

const POST_2026_10_27 = Object.freeze({ ...POST_2026_08_25, id: 'post-2026-10-27' });

function dateKey(date) {
  if (!date || !Number.isInteger(date.year) || !Number.isInteger(date.month) || !Number.isInteger(date.day)) return null;
  return date.year * 10000 + date.month * 100 + date.day;
}

export function selectMobElementModsRegime(sessionDate) {
  const key = dateKey(sessionDate);
  if (key == null) return POST_CUTOFF;
  if (key < dateKey(MOB_ELEMENT_MODS_CUTOFF)) return PRE_CUTOFF;
  if (key >= dateKey(MOB_ELEMENT_MODS_PATCH_2026_10_27)) return POST_2026_10_27;
  if (key >= dateKey(MOB_ELEMENT_MODS_PATCH_2026_08_25)) return POST_2026_08_25;
  return POST_CUTOFF;
}
