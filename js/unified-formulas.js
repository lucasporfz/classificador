(function(root) {
  'use strict';
  const VERSION = 'unified-bc207dcb78c7';
  const CUTOFF_KEY = 20260616;
  const SINISTER_EMBRACE_MULTIPLIER = 1.03;
  const AMBIGUOUS_GRENADE_CAST = 'ambiguous_grenade_cast';
  const PRE_CUTOFF_EXPOSE_WEAKNESS_MANA_LEECH_BONUS = 0.02;
  const ELEMENT_KEYS = {
    physical: 'physicalDmgMod',
    holy: 'holyDmgMod',
    fire: 'fireDmgMod',
    ice: 'iceDmgMod',
    energy: 'energyDmgMod',
    earth: 'earthDmgMod',
    death: 'deathDmgMod',
  };
  const ELEMENTS = Object.keys(ELEMENT_KEYS);

  const SINGLE_TARGET_RUNES = new Set(['sudden death', 'icicle', 'holy missile']);
  const IGNORED_RUNE_RE = /\b(wall|bomb|field)\b/i;
  const NO_XP_CREATURE_HITPOINTS = Object.freeze({ parasite: 550, 'bone bear': null });
  function creatureDiesWithoutXp(mob) {
    return Object.prototype.hasOwnProperty.call(NO_XP_CREATURE_HITPOINTS, mob);
  }
  const IGNORED_SPELL_RE = /^adori\b/i;

  const SINGLE_TARGET_AA_VOCATIONS = new Set(['knight', 'sorcerer', 'druid', 'monk']);

  const RUNE_PROFILES = {
    'sudden death': { element: 'death', topology: 'single', label: 'Sudden Death' },
    'icicle': { element: 'ice', topology: 'single', label: 'Icicle' },
    'holy missile': { element: 'holy', topology: 'single', label: 'Holy Missile' },
    'stone shower': { element: 'earth', topology: 'area', label: 'Stone Shower' },
    'stoneshower': { element: 'earth', topology: 'area', label: 'Stone Shower' },
    'thunderstorm': { element: 'energy', topology: 'area', label: 'Thunderstorm' },
    'great fireball': { element: 'fire', topology: 'area', label: 'Great Fireball' },
    'avalanche': { element: 'ice', topology: 'area', label: 'Avalanche' },
    'explosion': { element: 'physical', topology: 'area', label: 'Explosion' },
  };

  const ELEMENTAL_AREA_RUNES = ['avalanche', 'great fireball', 'stone shower', 'thunderstorm'];

  const SPELL_PROFILES = {
    'exori san': { label: 'Divine Missile', type: 'attack', element: 'holy', topology: 'single', vocation: 'paladin' },
    'exori con': { label: 'Ethereal Spear', type: 'attack', element: 'physical', topology: 'single', vocation: 'paladin' },
    'exori infir con': { label: 'Lesser Ethereal Spear', type: 'attack', element: 'physical', topology: 'single', vocation: 'paladin' },
    'exori gran con': { label: 'Strong Ethereal Spear', type: 'attack', element: 'physical', topology: 'single', vocation: 'paladin' },
    'exori dir moe': { label: 'Ethereal Barrage', type: 'attack', element: 'physical', topology: 'area', vocation: 'paladin' },
    'exori dir san': { label: 'Divine Barrage', type: 'attack', element: 'holy', topology: 'area', vocation: 'paladin' },
    'exori kor': { label: 'Sap Strength', type: 'support', element: 'unknown', topology: 'support', vocation: 'paladin', contaminatesLeechChannel: 'mana' },
    'exori moe': { label: 'Expose Weakness', type: 'support', element: 'unknown', topology: 'support', vocation: 'paladin', contaminatesLeechChannel: 'life' },
    'utori san': { label: 'Holy Flash', type: 'attack', element: 'holy', topology: 'area', vocation: 'paladin' },
    'exevo mas san': { label: 'Divine Caldera', type: 'attack', element: 'holy', topology: 'area', vocation: 'paladin' },
    'exevo tempo mas san': { label: 'Divine Grenade', type: 'grenade', element: 'holy', topology: 'area', vocation: 'paladin' },
    'utevo grav san': { label: 'Sharpshooter Damage Buff', type: 'support', element: 'unknown', topology: 'buff', vocation: 'paladin' },

    'exori': { label: 'Berserk', type: 'attack', element: 'physical', topology: 'area', vocation: 'knight', maxTargets: 8, swappedMobTarget: true },
    'exori gran': { label: 'Fierce Berserk', type: 'attack', element: 'physical', topology: 'area', vocation: 'knight', maxTargets: 8, swappedMobTarget: true },
    'exori mas': { label: 'Groundshaker', type: 'attack', element: 'physical', topology: 'area', vocation: 'knight' },
    'exori min': { label: 'Front Sweep', type: 'attack', element: 'physical', topology: 'area', vocation: 'knight', maxTargets: 5, swappedMobTarget: true },
    'exori infir min': { label: 'Lesser Front Sweep', type: 'attack', element: 'physical', topology: 'area', vocation: 'knight' },
    'exori ico': { label: 'Brutal Strike', type: 'attack', element: 'physical', topology: 'single', vocation: 'knight' },
    'exori gran ico': { label: 'Annihilation', type: 'attack', element: 'physical', topology: 'single', vocation: 'knight' },
    'exori hur': { label: 'Whirlwind Throw', type: 'attack', element: 'physical', topology: 'single', vocation: 'knight' },
    'exori amp kor': { label: "Executioner's Throw", type: 'attack', element: 'physical', topology: 'area', vocation: 'knight' },
    'utori kor': { label: 'Inflict Wound', type: 'attack', element: 'physical', topology: 'single', vocation: 'knight' },
    'exori ico scu': { label: 'Shield Bash', type: 'attack', element: 'physical', topology: 'single', vocation: 'knight' },
    'exori scu': { label: 'Shield Slam', type: 'attack', element: 'physical', topology: 'area', vocation: 'knight' },

    'exori vis': { label: 'Energy Strike', type: 'attack', element: 'energy', topology: 'single', vocation: 'sorcerer' },
    'exori gran vis': { label: 'Strong Energy Strike', type: 'attack', element: 'energy', topology: 'single', vocation: 'sorcerer' },
    'exori max vis': { label: 'Ultimate Energy Strike', type: 'attack', element: 'energy', topology: 'single', vocation: 'sorcerer' },
    'exori amp vis': { label: 'Lightning', type: 'attack', element: 'energy', topology: 'area', vocation: 'sorcerer' },
    'exori flam': { label: 'Flame Strike', type: 'attack', element: 'fire', topology: 'single', vocation: 'sorcerer' },
    'exori gran flam': { label: 'Strong Flame Strike', type: 'attack', element: 'fire', topology: 'single', vocation: 'sorcerer' },
    'exori max flam': { label: 'Ultimate Flame Strike', type: 'attack', element: 'fire', topology: 'single', vocation: 'sorcerer' },
    'exori min flam': { label: "Apprentice's Strike", type: 'attack', element: 'fire', topology: 'single', vocation: 'sorcerer' },
    'exori mort': { label: 'Death Strike', type: 'attack', element: 'death', topology: 'single', vocation: 'sorcerer' },
    'exori infir vis': { label: 'Buzz', type: 'attack', element: 'energy', topology: 'single', vocation: 'sorcerer' },
    'exevo vis lux': { label: 'Energy Beam', type: 'attack', element: 'energy', topology: 'area', vocation: 'sorcerer' },
    'exevo gran vis lux': { label: 'Great Energy Beam', type: 'attack', element: 'energy', topology: 'area', vocation: 'sorcerer' },
    'exevo vis hur': { label: 'Energy Wave', type: 'attack', element: 'energy', topology: 'area', vocation: 'sorcerer' },
    'exevo flam hur': { label: 'Fire Wave', type: 'attack', element: 'fire', topology: 'area', vocation: 'sorcerer' },
    'exevo gran flam hur': { label: 'Great Fire Wave', type: 'attack', element: 'fire', topology: 'area', vocation: 'sorcerer' },
    'exevo gran mas flam': { label: "Hell's Core", type: 'attack', element: 'fire', topology: 'area', vocation: 'sorcerer' },
    'exevo gran mas vis': { label: 'Rage of the Skies', type: 'attack', element: 'energy', topology: 'area', vocation: 'sorcerer' },
    'exevo max mort': { label: 'Great Death Beam', type: 'attack', element: 'death', topology: 'area', vocation: 'sorcerer' },
    'exevo mort ora': {
      label: 'Death Echo', type: 'attack', element: 'death', topology: 'area', vocation: 'sorcerer',
      multiStage: {
        confirmation: 'elemental',
        primary: { id: 'primary', powerNumerator: 1, powerDenominator: 1 },
        delayed: { id: 'echo', delays: [1, 2], tiers: [{ numerator: 1, denominator: 2 }] },
      },
    },
    'utori mort': { label: 'Curse', type: 'attack', element: 'death', topology: 'single', vocation: 'sorcerer' },
    'utori vis': { label: 'Electrify', type: 'attack', element: 'energy', topology: 'single', vocation: 'sorcerer' },
    'utori flam': { label: 'Ignite', type: 'attack', element: 'fire', topology: 'single', vocation: 'sorcerer' },

    'exori frigo': { label: 'Ice Strike', type: 'attack', element: 'ice', topology: 'single', vocation: 'druid' },
    'exori gran frigo': { label: 'Strong Ice Strike', type: 'attack', element: 'ice', topology: 'single', vocation: 'druid' },
    'exori max frigo': { label: 'Ultimate Ice Strike', type: 'attack', element: 'ice', topology: 'single', vocation: 'druid' },
    'exori tera': { label: 'Terra Strike', type: 'attack', element: 'earth', topology: 'single', vocation: 'druid' },
    'exori gran tera': { label: 'Strong Terra Strike', type: 'attack', element: 'earth', topology: 'single', vocation: 'druid' },
    'exori max tera': { label: 'Ultimate Terra Strike', type: 'attack', element: 'earth', topology: 'single', vocation: 'druid' },
    'exori moe ico': { label: 'Physical Strike', type: 'attack', element: 'physical', topology: 'single', vocation: 'druid' },
    'exevo frigo hur': { label: 'Ice Wave', type: 'attack', element: 'ice', topology: 'area', vocation: 'druid' },
    'exevo gran frigo hur': { label: 'Strong Ice Wave', type: 'attack', element: 'ice', topology: 'area', vocation: 'druid' },
    'exevo tera hur': { label: 'Terra Wave', type: 'attack', element: 'earth', topology: 'area', vocation: 'druid' },
    'exevo gran mas frigo': { label: 'Eternal Winter', type: 'attack', element: 'ice', topology: 'area', vocation: 'druid' },
    'exevo gran mas tera': { label: 'Wrath of Nature', type: 'attack', element: 'earth', topology: 'area', vocation: 'druid' },
    'exevo ulus frigo': { label: 'Ice Burst', type: 'attack', element: 'ice', topology: 'area', vocation: 'druid' },
    'exevo ulus tera': { label: 'Terra Burst', type: 'attack', element: 'earth', topology: 'area', vocation: 'druid' },
    'exevo fur frigo': { label: 'Forked Glacier', type: 'attack', element: 'ice', topology: 'area', vocation: 'druid', maxTargets: 8 },
    'exevo fur tera': { label: 'Forked Thorns', type: 'attack', element: 'earth', topology: 'area', vocation: 'druid' },
    'exevo infir frigo hur': { label: 'Chill Out', type: 'attack', element: 'ice', topology: 'area', vocation: 'druid' },
    'exori infir tera': { label: 'Mud Attack', type: 'attack', element: 'earth', topology: 'single', vocation: 'druid' },
    'utori pox': { label: 'Envenom', type: 'attack', element: 'earth', topology: 'single', vocation: 'druid' },

    'exori pug': { label: 'Double Jab', type: 'attack', element: 'physical', topology: 'single', vocation: 'monk' },
    'exori infir pug': { label: 'Swift Jab', type: 'attack', element: 'physical', topology: 'single', vocation: 'monk' },
    'exori mas pug': { label: 'Flurry of Blows', type: 'attack', element: 'physical', topology: 'area', vocation: 'monk' },
    'exori gran pug': { label: 'Forceful Uppercut', type: 'attack', element: 'physical', topology: 'single', vocation: 'monk' },
    'exori gran mas pug': { label: 'Greater Flurry of Blows', type: 'attack', element: 'physical', topology: 'area', vocation: 'monk' },
    'exori amp pug': { label: 'Mystic Repulse', type: 'attack', element: 'physical', topology: 'single', vocation: 'monk' },
    'exori infir amp pug': { label: 'Lesser Mystic Repulse', type: 'attack', element: 'physical', topology: 'single', vocation: 'monk' },
    'exori mas amp pug': { label: 'Thousand Fist Blows', type: 'attack', element: 'physical', topology: 'area', vocation: 'monk' },
    'exori med pug': { label: 'Chained Penance', type: 'attack', element: 'holy', topology: 'area', vocation: 'monk' },
    'exori nia': { label: 'Greater Tiger Clash', type: 'attack', element: 'physical', topology: 'single', vocation: 'monk' },
    'exori infir nia': { label: 'Tiger Clash', type: 'attack', element: 'physical', topology: 'single', vocation: 'monk' },
    'exori gran nia': { label: 'Devastating Knockout', type: 'attack', element: 'physical', topology: 'single', vocation: 'monk' },
    'exori mas nia': {
      label: 'Sweeping Takedown', type: 'attack', element: 'physical', topology: 'area', vocation: 'monk',
      secondStrike: { numerator: 3, denominator: 4 },
    },
    'exori gran mas nia': {
      label: 'Spiritual Outburst', type: 'attack', element: 'holy', topology: 'area', vocation: 'monk',
      multiStage: {
        confirmation: 'leech_cluster',
        primary: { id: 'primary', powerNumerator: 1, powerDenominator: 1 },
        delayed: {
          id: 'echo',
          delays: [1, 2],
          tiers: [
            { stage: 1, numerator: 3, denominator: 8 },
            { stage: 2, numerator: 1, denominator: 2 },
            { stage: 3, numerator: 5, denominator: 8 },
          ],
        },
      },
    },
  };

  const SUPPORT_OR_HEAL_RE = /^(exura|exana|utani|utana|utamo|utito|uteta|utevo|exeta|exiva|exani|adura|adana|adevo)\b/;
  const MAGIC_PREFIX_RE = /^(exori|exevo|exura|exana|exeta|exiva|exomis|utevo|utamo|utani|utura|utito|utgran|adevo|adori|adana|adura|frigo|mort)\b/;

  const LIFE_IMBUEMENT_SLOTS = [0, 0.25];
  const MANA_IMBUEMENT_SLOTS = [0, 0.08];
  const LIFE_CONVICTION = stackTotals(0.0075, 4);
  const MANA_CONVICTION = stackTotals(0.0025, 4);
  const LIFE_WEAPON_PERK = stackTotals(0.01, 10);
  const MANA_WEAPON_PERK = stackTotals(0.01, 4);
  const LIFE_BASE_CANDIDATES = buildLeechBaseCandidates(LIFE_IMBUEMENT_SLOTS, 2, [LIFE_CONVICTION, LIFE_WEAPON_PERK]);
  const MANA_BASE_CANDIDATES = buildLeechBaseCandidates(MANA_IMBUEMENT_SLOTS, 2, [MANA_CONVICTION, MANA_WEAPON_PERK]);
  const VAMPIRIC_BONUSES = [0, 0.016, 0.024, 0.032];
  const VOIDS_BONUSES = [0, 0.008, 0.012, 0.016];
  function bountyTalismanBonusForLevel(level) {
    if (!Number.isInteger(level) || level < 0) return null;
    const bonus = 0.025
      + 0.005 * Math.min(level, 15)
      + 0.0025 * Math.max(level - 15, 0);
    return Math.round(bonus * 1e6) / 1e6;
  }
  const BOUNTY_ELITE_MULTIPLIER = 0.75;
  function bountyDamageFact(level, elite) {
    const bonus = bountyTalismanBonusForLevel(level);
    return { level, bonus, elite: !!elite, multiplier: (elite ? BOUNTY_ELITE_MULTIPLIER : 1) * (1 + bonus) };
  }
  function applyBountyLifeLeech(rate, bountyLifeBonus) {
    return rate + (+bountyLifeBonus || 0);
  }
  function bountyEliteWithoutTalisman(hit, context) {
    const window = context && context.bountyEliteWindow;
    return !!(window && hit && !hit.bountyTalisman && hit.ts >= window.from && hit.ts <= window.to && normalizeName(hit.mob) === window.mob);
  }
  function bountyTalismanLevelsWithinBonus(maxBonus) {
    if (!Number.isFinite(maxBonus) || maxBonus < bountyTalismanBonusForLevel(0)) return [];
    const levels = [];
    for (let level = 0; bountyTalismanBonusForLevel(level) <= maxBonus + Number.EPSILON; level++) {
      levels.push(level);
    }
    return levels;
  }
  const BOUNTY_CHARM_EPSILON = 1e-9;
  function bountyCharmStep(values, multiplier) {
    if (!(multiplier > 0) || multiplier === 1) return values;
    return Array.from(new Set(values.map(v => Math.floor(v * multiplier + BOUNTY_CHARM_EPSILON))));
  }

  function bountyCharmAdmittedBases(proc, bountyMultiplier) {
    const gravSan = proc.gravSanMultiplier > 0 ? proc.gravSanMultiplier : 1;
    const center = proc.dmg / ((proc.marked ? bountyMultiplier : 1) * gravSan);
    const out = [];
    for (let A = Math.max(1, Math.floor(center) - 2); A <= Math.ceil(center) + 2; A++) {
      let values = [A];
      if (proc.marked) values = bountyCharmStep(values, bountyMultiplier);
      values = bountyCharmStep(values, gravSan);
      if (values.includes(proc.dmg)) out.push(A);
    }
    return out;
  }

  function bountyCharmExcludedProcs(procs) {
    const byState = new Map();
    for (const p of procs) {
      const key = (p.marked ? 1 : 0) + '|' + (p.gravSanMultiplier || 1);
      if (!byState.has(key)) byState.set(key, []);
      byState.get(key).push(p);
    }
    const excluded = new Set();
    for (const list of byState.values()) {
      const counts = new Map();
      for (const p of list) counts.set(p.dmg, (counts.get(p.dmg) || 0) + 1);
      const ranked = Array.from(counts).sort((a, b) => b[1] - a[1]);
      const tiedTop = ranked.length > 1 && ranked[1][1] === ranked[0][1];
      for (const p of list) if (tiedTop || p.dmg !== ranked[0][0]) excluded.add(p);
    }
    return excluded;
  }

  function bountyCharmRowVerdict(row, levels) {
    const procs = (row && row.procs) || [];
    const excludedSet = bountyCharmExcludedProcs(procs);
    const kept = procs.filter(p => !excludedSet.has(p));
    const hasMarked = kept.some(p => p.marked);
    const hasUnmarked = kept.some(p => !p.marked);
    const distinct = [];
    const seen = new Set();
    for (const p of kept) {
      const key = (p.marked ? 1 : 0) + '|' + (p.gravSanMultiplier || 1) + '|' + p.dmg;
      if (seen.has(key)) continue;
      seen.add(key);
      distinct.push(p);
    }
    const commonBaseDiscriminating = hasMarked && hasUnmarked;
    const admittedByLevel = new Map();
    const commonBaseLevels = [];
    const commonBases = {};
    for (const level of levels || []) {
      const multiplier = 1 + bountyTalismanBonusForLevel(level);
      let common = null;
      for (const p of distinct) {
        const admitted = bountyCharmAdmittedBases(p, multiplier);
        common = common == null ? admitted : common.filter(a => admitted.includes(a));
        if (!common.length) break;
      }
      common = common || [];
      admittedByLevel.set(level, common);
      if (commonBaseDiscriminating && common.length) {
        commonBaseLevels.push(level);
        commonBases[level] = common;
      }
    }
    const hpBaseA0 = row && Array.isArray(row.hpBaseA0) && row.hpBaseA0.length ? row.hpBaseA0 : null;
    const classBonuses = row && Array.isArray(row.classBonuses) && row.classBonuses.length ? row.classBonuses : [0];
    const hpAnchorPairs = [];
    let hpAnchorVote = 'unavailable';
    if (hasMarked && hpBaseA0) {
      for (const level of levels || []) {
        const admitted = admittedByLevel.get(level) || [];
        if (!admitted.length) continue;
        for (const classBonus of classBonuses) {
          const predicted = bountyCharmStep(hpBaseA0, 1 + classBonus);
          if (predicted.some(a => admitted.includes(a))) hpAnchorPairs.push({ classBonus, level });
        }
      }
      if (!hpAnchorPairs.length) hpAnchorVote = 'contradiction';
      else if (classBonuses.length === 1) hpAnchorVote = 'known_class';
      else if (hpAnchorPairs.length === 1) hpAnchorVote = 'unique';
      else hpAnchorVote = 'abstain';
    }
    let allowedLevels = commonBaseDiscriminating ? commonBaseLevels.slice() : null;
    if (hpAnchorVote === 'contradiction') {
      allowedLevels = [];
    } else if (hpAnchorVote === 'unique' || hpAnchorVote === 'known_class') {
      const anchorLevels = Array.from(new Set(hpAnchorPairs.map(p => p.level)));
      allowedLevels = allowedLevels == null ? anchorLevels : allowedLevels.filter(l => anchorLevels.includes(l));
    }
    return {
      excluded: procs.filter(p => excludedSet.has(p)),
      commonBaseDiscriminating,
      commonBaseLevels,
      commonBases,
      hpAnchorPairs,
      hpAnchorVote,
      allowedLevels,
    };
  }

  function bountyCharmSessionLevels(rowVerdicts) {
    let acc = null;
    for (const r of rowVerdicts || []) {
      if (!r || !Array.isArray(r.allowedLevels)) continue;
      acc = acc == null ? r.allowedLevels.slice() : acc.filter(l => r.allowedLevels.includes(l));
    }
    return acc;
  }

  const WEAPON_LEECH_BONUS = 0.005;
  const MAX_WEAPON_LEECH_BONUSES = 10;

  const SPELL_LEECH_BONUS_CANDIDATES = {
    'exori dir moe': { label: 'Ethereal Barrage', life: [0, 0.10], mana: [0] },
    'exevo tera hur': { label: 'Terra Wave', life: [0, 0.10], mana: [0] },
    'exori scu': { label: 'Shield Slam', life: [0, 0.15], mana: [0] },
  };

  const GRAV_SAN_INCANTATION = 'utevo grav san';
  const GRAV_SAN_DURATION_SECONDS = 5;
  const GRAV_SAN_BONUS_CANDIDATES = [0.08, 0.10, 0.12];

  const RESHAPE_PERK_LEVELS = Object.freeze([0.005, 0.009, 0.011, 0.013, 0.015, 0.017, 0.019, 0.021, 0.023, 0.025]);
  const NATURAL_BESTIARY_CLASS_BONUS = Object.freeze({
    'amphibic': [0.04],
    'aquatic': [0.005, 0.01, 0.015, 0.02, 0.03],
    'bird': [0.05, 0.06],
    'construct': [0.01, 0.02, 0.03],
    'demon': [0.005, 0.01, 0.015, 0.02, 0.03, 0.1],
    'dragon': [0.02, 0.03, 0.05, 0.1],
    'elemental': [0.015, 0.02, 0.03],
    'extra dimensional': [0.01, 0.02, 0.04],
    'fey': [0.02, 0.025],
    'giant': [0.03, 0.04, 0.1],
    'human': [0.02, 0.03, 0.04],
    'humanoid': [0.02, 0.03],
    'inkborn': [0.01, 0.02, 0.03],
    'lycanthrope': [0.0075, 0.01, 0.0175, 0.02, 0.025, 0.03, 0.0325, 0.0425, 0.05],
    'magical': [0.02, 0.025, 0.03],
    'mammal': [0.01, 0.02, 0.03, 0.04, 0.05, 0.06],
    'plant': [0.01, 0.015, 0.03],
    'reptile': [0.01, 0.02, 0.03],
    'slime': [0.03],
    'undead': [0.01, 0.02, 0.025, 0.03, 0.06, 0.1],
    'vermin': [0.01, 0.03, 0.1, 0.25, 0.35],
  });
  function sumsWithTwoReshapes(naturals, reshapes = RESHAPE_PERK_LEVELS) {
    const out = new Set();
    for (const n of [0, ...naturals]) for (const r1 of [0, ...reshapes]) for (const r2 of [0, ...reshapes]) {
      const v = Math.round((n + r1 + r2) * 1e4) / 1e4;
      if (v > 0) out.add(v);
    }
    return Object.freeze([...out].sort((a, b) => a - b));
  }
  const BESTIARY_CLASS_BONUS_CANDIDATES_BY_CLASS = new Map(
    Object.entries(NATURAL_BESTIARY_CLASS_BONUS).map(([cls, naturals]) => [cls, sumsWithTwoReshapes(naturals)]));
  const RESHAPE_ONLY_BONUS_CANDIDATES = sumsWithTwoReshapes([]);
  function bestiaryClassBonusCandidates(cls) {
    return BESTIARY_CLASS_BONUS_CANDIDATES_BY_CLASS.get(String(cls || '').toLowerCase().trim()) || RESHAPE_ONLY_BONUS_CANDIDATES;
  }
  const BESTIARY_CLASS_DAMAGE_BONUS_CANDIDATES = Object.freeze([...new Set(
    [...BESTIARY_CLASS_BONUS_CANDIDATES_BY_CLASS.values()].flat())].sort((a, b) => a - b));

  const OMEGA_MULTIPLIER = 1.06;
  const NATURAL_OMEGA_BONUS = Object.freeze([0.025, 0.04, 0.06, 0.065, 0.09]);
  const OMEGA_BONUS_CANDIDATES = sumsWithTwoReshapes(NATURAL_OMEGA_BONUS);
  const RESHAPE_OMEGA_PAIR_MAX_BONUS = 0.14;
  const NATURAL_ALPHA_BONUS = Object.freeze([0.04, 0.10, 0.14]);
  const ALPHA_RESHAPE_PERK_LEVELS = Object.freeze([0.02, 0.028, 0.036, 0.044, 0.052, 0.06, 0.068, 0.076, 0.084, 0.092, 0.10]);
  const ALPHA_BONUS_CANDIDATES = sumsWithTwoReshapes(NATURAL_ALPHA_BONUS, ALPHA_RESHAPE_PERK_LEVELS);
  const ALPHA_KILL_FOLLOW_SECONDS = 2;
  const ALPHA_KILL_SIGNIFICANCE = 0.05;
  function sessionAlphaBonus(context) {
    const a = context && context.alphaSetup;
    return a && a.active && a.bonus > 0 ? +a.bonus : null;
  }
  function hitPerkSessionActive(context) {
    if (!context) return false;
    if (context.omegaSetup && context.omegaSetup.active) return true;
    return sessionAlphaBonus(context) != null;
  }
  function hitPerkIsAlpha(context) {
    return !(context && context.omegaSetup && context.omegaSetup.active) && sessionAlphaBonus(context) != null;
  }
  function sessionOmegaMultiplier(context) {
    if (hitPerkIsAlpha(context)) return Math.round((1 + sessionAlphaBonus(context)) * 1e4) / 1e4;
    const omega = context && context.omegaSetup;
    const m = omega && +omega.multiplier;
    return m > 1 ? m : OMEGA_MULTIPLIER;
  }

  const KNIGHT_PROTECTOR_INCANTATION = 'utamo tempo';
  const KNIGHT_BLOOD_RAGE_INCANTATION = 'utito tempo';
  const KNIGHT_PROTECTOR_MULTIPLIER = 0.85;
  const SWIFT_FOOT_INCANTATION = 'utamo tempo san';
  const SWIFT_FOOT_MULTIPLIER = 0.7;
  const SWIFT_FOOT_LAST_SECOND = 9;

  const COMBAT_MASTERY_STEPS = Object.freeze([0.01, 0.02]);
  const COMBAT_MASTERY_MAX_STEPS = 9;
  const COMBAT_MASTERY_MIN_LEVELS = 3;
  const COMBAT_MASTERY_LEVEL_TOLERANCE = 1;

  function combatMasteryCeiling(step) {
    return 1 + step * COMBAT_MASTERY_MAX_STEPS;
  }

  const OMEGA_CROSS_STATE_TOLERANCE = 0;

  const CRIT_BUCKET_MIN_SAMPLES = 6;

  const CRIT_BOOTSTRAP_MAX = 1.9;

  const CRIT_MULTIPLIER_CANDIDATES = [1.5, 1.54, 1.62, 1.70, 1.72, 1.80, 1.82, 1.92, 2.00, 2.40];
  function snapCritMultiplier(value) {
    if (!(value > 0)) return value;
    let best = CRIT_MULTIPLIER_CANDIDATES[0], bestDist = Math.abs(value - best);
    for (const c of CRIT_MULTIPLIER_CANDIDATES) {
      const d = Math.abs(value - c);
      if (d < bestDist) { best = c; bestDist = d; }
    }
    return best;
  }

  const TRANSCENDENCE_WINDOW_SECONDS = 7;
  const TRANSCENDENCE_CRIT_BONUS = 0.15;
  const SAVAGE_BLOW_LEVELS = [0.20, 0.40, 0.44];

  const ONSLAUGHT_DAMAGE_MULTIPLIER = 1.6;
  function isTranscendenceActiveAt(context, ts) {
    const windows = context && context.transcendenceWindows;
    if (!windows || !windows.length || !Number.isFinite(+ts)) return false;
    for (const w of windows) if (ts >= w[0] && ts <= w[1]) return true;
    return false;
  }

  function transcendenceTsForHit(hit) {
    if (hit && hit.multiStageStage === 'echo' && Number.isFinite(+hit.multiStageCastTs)) return +hit.multiStageCastTs;
    return hit ? hit.ts : null;
  }

  const PERFECT_SHOT_BONUS = 20;

  const LEECH_VALUE_TOLERANCE_SMALL_BLOCK = 3;
  const LEECH_VALUE_TOLERANCE_LARGE_BLOCK = 1;
  const LEECH_VALUE_TOLERANCE_SMALL_BLOCK_MAX = 5;
  const ELEMENTAL_INTERMEDIATE_TOLERANCE = 1;
  const PHYSICAL_INTERSECTION_TOLERANCE = 4;
  const ELEMENTAL_CLUSTER_MIN_TOLERANCE = 8;
  const ELEMENTAL_CLUSTER_MAX_TOLERANCE = 12;
  const ELEMENTAL_CLUSTER_RATIO = 0.004;
  const TERRA_BURST_BONUS_LEVELS = [1.20, 1.40, 1.60];

  function leechValueToleranceForN(n, expectedValue) {
    if (n <= 3) {
      const adaptive = Number.isFinite(+expectedValue) ? Math.ceil(+expectedValue * 0.01) : 0;
      return Math.min(LEECH_VALUE_TOLERANCE_SMALL_BLOCK_MAX, Math.max(LEECH_VALUE_TOLERANCE_SMALL_BLOCK, adaptive));
    }
    return LEECH_VALUE_TOLERANCE_LARGE_BLOCK;
  }

  function sortedUnique(arr) {
    return Array.from(new Set(arr.map(x => Math.round(x * 1e6) / 1e6))).sort((a, b) => a - b);
  }

  function stackTotals(perStack, maxStacks) {
    const out = [];
    for (let k = 0; k <= (maxStacks || 0); k++) out.push(Math.round(k * perStack * 1e6) / 1e6);
    return out;
  }

  function buildLeechBaseCandidates(slots, maxSlots, extraLists) {
    const sums = [0];
    const slotList = Array.from(slots || [0]);
    for (let n = 0; n < (maxSlots || 1); n++) {
      const next = [];
      for (const base of sums) for (const slot of slotList) next.push(base + slot);
      sums.splice(0, sums.length, ...next);
    }
    let combos = sums;
    for (const list of (extraLists && extraLists.length ? extraLists : [[0]])) {
      const next = [];
      for (const base of combos) for (const v of list) next.push(base + v);
      combos = next;
    }
    const out = combos.filter(total => total > 0);
    return sortedUnique(out);
  }

  function officialLeechBaseCandidatesWithWeapon(channel) {
    const baseCandidates = channel === 'life' ? LIFE_BASE_CANDIDATES : MANA_BASE_CANDIDATES;
    const out = [];
    const seen = new Set();
    for (const base of baseCandidates || []) {
      if (!(base > 0)) continue;
      for (let weaponCount = 0; weaponCount <= MAX_WEAPON_LEECH_BONUSES; weaponCount++) {
        const total = Math.round((base + weaponCount * WEAPON_LEECH_BONUS) * 1e6) / 1e6;
        const key = total + '|' + weaponCount;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({
          base: total,
          coreBase: base,
          weaponCount,
          weaponBonus: Math.round((weaponCount * WEAPON_LEECH_BONUS) * 1e6) / 1e6,
          sourceCount: countOfficialLeechSources(base, channel),
        });
      }
    }
    return out.sort((a, b) => a.base - b.base || a.weaponCount - b.weaponCount);
  }

  const NORMALIZE_NAME_CACHE_LIMIT = 4096;
  const normalizeNameCache = new Map();
  function isCanonicalAsciiName(raw) {
    if (!raw) return true;
    let previousSpace = false;
    for (let index = 0; index < raw.length; index++) {
      const code = raw.charCodeAt(index);
      if (code > 127 || (code >= 65 && code <= 90) || (code <= 32 && code !== 32)) return false;
      if (code === 32) {
        if (index === 0 || index === raw.length - 1 || previousSpace) return false;
        previousSpace = true;
      } else {
        previousSpace = false;
      }
    }
    return true;
  }
  function normalizeName(s) {
    const raw = String(s || '');
    if (isCanonicalAsciiName(raw)) return raw;
    const cached = normalizeNameCache.get(raw);
    if (cached !== undefined) return cached;
    const normalized = raw.toLowerCase().replace(/\s+/g, ' ').trim();
    if (normalizeNameCache.size >= NORMALIZE_NAME_CACHE_LIMIT) normalizeNameCache.clear();
    normalizeNameCache.set(raw, normalized);
    return normalized;
  }

  function elementalStateKey(h) {
    return normalizeName(h.mob) + '|' + (h.exposeWeakness ? 1 : 0) + '|' + (h.isPrey ? 1 : 0) +
      '|' + (h.bountyTalisman ? 1 : 0) + '|' + (h.elementalAmplification ? 1 : 0) + '|' + (h.perfectShot ? 1 : 0) +
      '|' + (h.type || '') + '|' + (h.realCrit ? 1 : 0) +
      '|' + (h.lowBlow ? 1 : 0) + '|' + (h.savageBlow ? 1 : 0) + '|' + (h.onslaught ? 1 : 0);
  }

  function cutBySameMobPeer(hits, hit, exact) {
    if (!isMainHit(hit) || hit.overkill || hit.aaManaMarked || !(hit.dmg > 0)) return false;
    return hits.some(q => {
      if (q === hit || !isMainHit(q) || q.overkill || q.ts !== hit.ts || !(q.dmg > hit.dmg + 1)
        || elementalStateKey(q) !== elementalStateKey(hit)) return false;
      const shared = ['lifeLeech', 'manaLeech'].filter(c => q[c] > 0 && hit[c] > 0);
      return shared.length > 0 && shared.every(c => exact ? hit[c] === q[c] : hit[c] >= q[c])
        && shared.some(c => (hit[c] - 1) / hit.dmg > q[c] / q.dmg);
    });
  }

  function noXpCreatureCutByRate(hits, hit) {
    if (!creatureDiesWithoutXp(hit.mob) || !isMainHit(hit) || hit.overkill || hit.aaManaMarked || !(hit.dmg > 0)) return false;
    return ['lifeLeech', 'manaLeech'].some(c => {
      const peers = hits.filter(q => q !== hit && isMainHit(q) && !q.overkill && !q.aaManaMarked && q.ts === hit.ts && q[c] > 0);
      return hit[c] > 0 && peers.length > 0 && peers.every(q => (hit[c] - 1) / hit.dmg > q[c] / q.dmg);
    });
  }

  function pad2(n) { return String(n).padStart(2, '0'); }

  function tsToClock(ts) {
    ts = ((ts % 86400) + 86400) % 86400;
    const h = Math.floor(ts / 3600), m = Math.floor((ts % 3600) / 60), s = ts % 60;
    return pad2(h) + ':' + pad2(m) + ':' + pad2(s);
  }

  function median(values) {
    const v = (values || []).filter(Number.isFinite).slice().sort((a, b) => a - b);
    if (!v.length) return 0;
    const mid = Math.floor(v.length / 2);
    return v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2;
  }

  function median(values) {
    if (!values || !values.length) return null;
    const s = values.slice().sort((a, b) => a - b);
    const mid = Math.floor(s.length / 2);
    return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
  }

  function percentile(values, p) {
    const v = (values || []).filter(Number.isFinite).slice().sort((a, b) => a - b);
    if (!v.length) return 0;
    const i = Math.min(v.length - 1, Math.max(0, Math.ceil(v.length * p) - 1));
    return v[i];
  }

  function mean(values) {
    const v = (values || []).filter(Number.isFinite);
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
  }

  function halfToFloat(h) {
    const s = (h & 0x8000) ? -1 : 1;
    const e = (h >> 10) & 0x1f;
    const f = h & 0x3ff;
    if (e === 0) return s * Math.pow(2, -14) * (f / 1024);
    if (e === 31) return f ? NaN : s * Infinity;
    return s * Math.pow(2, e - 15) * (1 + f / 1024);
  }

  function f16round(x) {
    if (Math.f16round) return Math.f16round(x);
    const f32 = new Float32Array(1);
    const i32 = new Int32Array(f32.buffer);
    f32[0] = x;
    const bits = i32[0];
    const sign = (bits >> 16) & 0x8000;
    let val = (bits & 0x7fffffff) + 0x1000;
    if (val >= 0x47800000) {
      if ((bits & 0x7fffffff) >= 0x47800000) {
        if (val < 0x7f800000) return sign ? -Infinity : Infinity;
        return NaN;
      }
      return sign ? -65504 : 65504;
    }
    if (val >= 0x38800000) return halfToFloat(sign | ((val - 0x38000000) >> 13));
    if (val < 0x33000000) return sign ? -0 : 0;
    val = (bits & 0x7fffffff) >> 23;
    return halfToFloat(sign | ((((bits & 0x7fffff) | 0x800000) + (0x800000 >> (val - 102))) >> (126 - val)));
  }

  const LAST_VISIT_TIMEZONE_MS = 86400000;
  function sessionDateKey(text) {
    const months = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Sept: 9, Oct: 10, Nov: 11, Dec: 12 };
    const m = /saved\s+\w+\s+(\w+)\s+(\d+)\s+\d{2}:\d{2}:\d{2}\s+(\d{4})/i.exec(String(text || ''));
    if (!m) return null;
    const parts = d => [+d[3], months[d[2]] || 0, +d[1]];
    const key = ([year, month, day]) => year * 10000 + month * 100 + day;
    const time = ([year, month, day]) => Date.UTC(year, month - 1, day);
    const saved = [+m[3], months[m[1]] || 0, +m[2]];
    let session = saved;
    const [own] = String(text).slice(m.index + m[0].length).split(/^Channel .+ saved /m);
    for (const v of own.matchAll(/Your last visit in Tibia: (\d+)\. (\w+) (\d{4})/g)) {
      if (time(parts(v)) - time(saved) > LAST_VISIT_TIMEZONE_MS && time(parts(v)) > time(session)) session = parts(v);
    }
    return key(session);
  }

  function modPercent(q) {
    return Math.round(q * MOD_ROUND_SCALE) / 10000;
  }

  function effectiveMod(baseMod, pierce, perkPierce = 0) {
    if (!(pierce > 0) || !(baseMod > 0)) return baseMod;
    const total = modPercent(pierceAdjustedMod(baseMod, pierce));
    const creature = modPercent(pierceAdjustedMod(baseMod, pierce - perkPierce));
    return creature / 100 + modPercent((total - creature) / 100) / 100;
  }

  function pierceAdjustedMod(baseMod, pierce) {
    const toNeutral = Math.max(0, 1 - baseMod);
    const first = Math.min(toNeutral, pierce);
    const remaining = Math.max(0, pierce - first);
    const second = Math.ceil(Math.round(remaining * 100) / 2) / 100;
    return Math.min(baseMod + first + second, baseMod * 2);
  }

  function invFloor(y, q) {
    if (!(q > 0)) return null;
    return [Math.ceil(y / q), Math.ceil((y + 1) / q) - 1];
  }

  function invCeil(y, q) {
    if (!(q > 0)) return null;
    return [Math.floor((y - 1) / q) + 1, Math.floor(y / q)];
  }

  const MOD_ROUND_SCALE = 1000000;
  function modScaled(q) {
    const mS = Math.round(q * MOD_ROUND_SCALE);
    if (!(mS > 0) || Math.abs(q * MOD_ROUND_SCALE - mS) > 1e-3) throw new Error('mod da criatura com mais de 6 casas: ' + q);
    return mS;
  }

  function invRound(y, q) {
    if (!(q > 0)) return null;
    return invRoundRange(y, y, q);
  }

  function invRoundRange(yMin, yMax, q) {
    let [lo, hi] = invRoundHalfUpRange(yMin, yMax, q);
    while (Math.round((lo - 1) * q) >= yMin) lo--;
    while (Math.round(lo * q) < yMin) lo++;
    while (Math.round((hi + 1) * q) <= yMax) hi++;
    while (Math.round(hi * q) > yMax) hi--;
    return [lo, hi];
  }

  function modTieForms(mod) {
    const joined = Math.round(mod * 100) / 100;
    return joined === mod ? [mod] : [mod, joined];
  }

  function invRoundForContext(yMin, yMax, mod, context) {
    if (!(context && context.pierceTieProbe)) return invRoundRange(yMin, yMax, mod);
    const ranges = modTieForms(mod).map(m => invRoundRange(yMin, yMax, m)).filter(r => r[1] >= r[0]);
    return ranges.length ? [Math.min(...ranges.map(r => r[0])), Math.max(...ranges.map(r => r[1]))] : [1, 0];
  }

  function withPierceTieProbe(context, fn) {
    const previous = context.pierceTieProbe;
    context.pierceTieProbe = true;
    try { return fn(); } finally { context.pierceTieProbe = previous; }
  }

  function invRoundHalfUpRange(yMin, yMax, q) {
    const mS = modScaled(q);
    const half = MOD_ROUND_SCALE / 2;
    return [Math.ceil((MOD_ROUND_SCALE * yMin - half) / mS), Math.floor((MOD_ROUND_SCALE * yMax + half - 1) / mS)];
  }

  function intersectInterval(a, b) {
    if (!a) return b || null;
    if (!b) return a || null;
    const lo = Math.max(a[0], b[0]);
    const hi = Math.min(a[1], b[1]);
    return hi >= lo ? [lo, hi] : null;
  }

  function intersectIntervalTol(a, b, tolerance) {
    if (!a) return b || null;
    if (!b) return a || null;
    const t = tolerance || 0;
    const lo = Math.max(a[0], b[0]) - t;
    const hi = Math.min(a[1], b[1]) + t;
    return hi >= lo ? [lo, hi] : null;
  }

  function intervalWidth(iv) { return iv ? (iv[1] - iv[0] + 1) : Infinity; }

  function rangeArray(lo, hi, cap) {
    const out = [];
    if (!Number.isFinite(lo) || !Number.isFinite(hi) || hi < lo) return out;
    const max = cap || 10000;
    for (let v = lo; v <= hi && out.length < max; v++) out.push(v);
    return out;
  }

  function intersectSets(sets, tolerance) {
    const clean = sets.filter(s => s && s.length);
    if (!clean.length) return [];
    let cur = new Set(clean[0]);
    for (let i = 1; i < clean.length; i++) {
      const next = new Set();
      for (const v of clean[i]) {
        for (let d = -(tolerance || 0); d <= (tolerance || 0); d++) {
          if (cur.has(v + d)) { next.add(v); break; }
        }
      }
      cur = next;
      if (!cur.size) return [];
    }
    return Array.from(cur).sort((a, b) => a - b);
  }

  function mitigationMultiplier(mods, opts) {
    const mit = Math.max(0, +(mods && mods.mitigation) || 0) / 100;
    const x = opts && opts.useFloat16Mitigation === false ? mit : f16round(mit);
    return 1 - x;
  }

  function critKeyForBlock(block) {
    if (!block) return null;
    if (block.comp === 'arrow') return 'physical';
    const a = block.action || {};
    const inc = a.incantation || a.text || a.name || a.label || '?';
    if (block.comp === 'spell') return 'spell:' + inc;
    if (block.comp === 'rune') return 'rune:' + inc;
    if (block.comp === 'grenade') return 'grenade:' + inc;
    return null;
  }

  function savageBlowLevelUnknown(hit, context) {
    const setup = context && context.critSetup;
    return !!(hit && hit.realCrit && hit.savageBlow && setup && !(setup.savageBonus > 0));
  }
  function reverseOverSavageLevels(hit, context, core, merge) {
    const results = SAVAGE_BLOW_LEVELS.map(s => {
      const scoped = Object.create(context);
      scoped.critSetup = Object.assign({}, context.critSetup, { savageBonus: s });
      return core(scoped);
    });
    const known = results.filter(r => r && r.known);
    if (!known.length) return results[0];
    return Object.freeze(Object.assign({}, known[0], merge(known), { critSetup: context.critSetup }));
  }

  function criticalMultiplierForHit(hit, context) {
    if (!hit) return 1;
    if (!hit.realCrit) return hit.onslaught ? ONSLAUGHT_DAMAGE_MULTIPLIER : 1;
    const setup = context && context.critSetup;
    if (!setup) return hit.onslaught ? ONSLAUGHT_DAMAGE_MULTIPLIER : 1;
    const key = (context && context._activeCritKey) || (hit && hit._compKey) || null;
    const by = setup.byComponent;
    let base = null;
    if (key && by && by[key] > 1) base = by[key];
    else if (setup.fallback > 1) base = setup.fallback;
    if (base == null) base = hit.onslaught ? 1 : null;
    if (base == null) return 1;
    let mult = isTranscendenceActiveAt(context, transcendenceTsForHit(hit)) ? base + TRANSCENDENCE_CRIT_BONUS : base;
    if (hit.onslaught) mult += (ONSLAUGHT_DAMAGE_MULTIPLIER - 1);
    if (hit.savageBlow && setup.savageBonus > 0) mult += setup.savageBonus;
    return mult;
  }

  function inverseCriticalMultiplierIntervals(value, crit) {
    if (!(crit > 1)) return [[value, value]];
    const out = [];
    const add = iv => {
      if (!iv || !Number.isFinite(iv[0]) || !Number.isFinite(iv[1]) || iv[1] < iv[0]) return;
      const lo = Math.max(0, Math.floor(iv[0]));
      const hi = Math.max(lo, Math.floor(iv[1]));
      const key = lo + ':' + hi;
      if (!out.some(x => x.key === key)) out.push({ key, iv: [lo, hi] });
    };
    add(invFloor(value, crit));
    add(invCeil(value, crit));
    return out.map(x => x.iv).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  }

  function bountyCombinedForHit(hit, damage) {
    if (!damage || damage.confidence !== 'unknown' || !damage.combinedByMob) return null;
    return damage.combinedByMob[normalizeName(hit && hit.mob)] || null;
  }

  const VIRTUE_OF_JUSTICE_MULTIPLIERS = Object.freeze([1.06, 1.08]);

  function justiceMultiplierForHit(hit) {
    return hit && hit.justiceBonus > 1 ? hit.justiceBonus : 1;
  }

  function postMultiplier(hit, context) {
    let m = justiceMultiplierForHit(hit);
    if (hit && hit.isPrey) m *= 1.25;
    if (hit && hit.bountyTalisman) {
      const damage = context && context.bountyTalismanSetup && context.bountyTalismanSetup.damage;
      const combined = bountyCombinedForHit(hit, damage);
      if (combined) m *= (1 + combined.classBonus) * (1 + bountyTalismanBonusForLevel(combined.level));
      else if (!damage || damage.confidence === 'unknown' || !(damage.multiplier > 0)) { if (!(damage && damage.confidence === 'unknown' && context && context.bountyUnknownAsShown)) return null; }
      else m *= damage.multiplier;
    }
    if (bountyEliteWithoutTalisman(hit, context)) m *= BOUNTY_ELITE_MULTIPLIER;
    m *= gravSanMultiplierAtTs(context, hit && hit.ts, hit);
    m *= knightStanceMultiplierAtTs(context, hit && hit.ts) * swiftFootMultiplierAtTs(context, hit && hit.ts);
    m *= bestiaryClassMultiplierForHit(hit, context);
    if (hit && hit.sinisterEmbrace) m *= SINISTER_EMBRACE_MULTIPLIER;
    return m;
  }

  function omegaActiveForHit(hit, context) {
    if (!hit) return false;
    if (!hitPerkSessionActive(context)) return false;
    const assignment = context._omegaAssignment;
    if (assignment && assignment.scope && assignment.scope.has(hit)) return assignment.marked.has(hit);
    return !!hit.omegaActive;
  }

  function omegaMultiplierForHit(hit, context) {
    return omegaActiveForHit(hit, context) ? sessionOmegaMultiplier(context) : 1;
  }

  function finalBonusFactors(hit, context) {
    const factors = [];
    const add = m => { if (m !== 1) factors.push(m); };
    if (hit.isPrey) add(1.25);
    add(bestiaryClassMultiplierForHit(hit, context));
    if (hit.bountyTalisman) {
      const damage = context && context.bountyTalismanSetup && context.bountyTalismanSetup.damage;
      const combined = bountyCombinedForHit(hit, damage);
      if (combined) { add(1 + combined.classBonus); add(1 + bountyTalismanBonusForLevel(combined.level)); }
      else if (damage && damage.elite && damage.multiplier > 0) { add(BOUNTY_ELITE_MULTIPLIER); add(1 + damage.bonus); }
      else if (damage && damage.multiplier > 1) add(damage.multiplier);
    }
    if (bountyEliteWithoutTalisman(hit, context)) add(BOUNTY_ELITE_MULTIPLIER);
    add(gravSanMultiplierAtTs(context, hit.ts, hit));
    add(knightStanceMultiplierAtTs(context, hit.ts));
    if (hit.sinisterEmbrace) add(SINISTER_EMBRACE_MULTIPLIER);
    return factors;
  }

  function finalBonusStep(value, factor) {
    return Math.floor(value * (Math.round(factor * 1e6) / 1e6));
  }

  function justiceStep(value, factor) {
    return Math.round(value * factor);
  }

  function inverseFinalBonusStep(lo, hi, factor, step = finalBonusStep) {
    let a = Math.max(0, Math.floor(lo / factor) - 2);
    let b = Math.ceil((hi + 1) / factor) + 2;
    while (step(a, factor) < lo) a++;
    while (b >= 0 && step(b, factor) > hi) b--;
    return [a, b];
  }

  function finalBonusPreimage(displayDamage, factors) {
    let range = [displayDamage, displayDamage];
    for (let i = factors.length - 1; i >= 0; i--) range = inverseFinalBonusStep(range[0], range[1], factors[i]);
    return range;
  }

  function inverseFinalBonusIntervals(displayDamage, hit, context) {
    const bonus = hit.perfectShot ? PERFECT_SHOT_BONUS : 0;
    let lo = displayDamage - bonus;
    let hi = lo;
    if (hi < 1) return [];
    const swiftFoot = swiftFootMultiplierAtTs(context, hit.ts);
    if (swiftFoot < 1) {
      [lo, hi] = inverseFinalBonusStep(lo, hi, swiftFoot, justiceStep);
      if (lo > hi) return [];
    }
    const justice = justiceMultiplierForHit(hit);
    if (justice > 1) {
      [lo, hi] = inverseFinalBonusStep(lo, hi, justice, justiceStep);
      if (lo > hi) return [];
    }
    const factors = finalBonusFactors(hit, context);
    for (let i = factors.length - 1; i >= 0; i--) {
      let [a, b] = inverseFinalBonusStep(lo, hi, factors[i]);
      if (a > b) {
        [a, b] = inverseFinalBonusStep(lo - ELEMENTAL_INTERMEDIATE_TOLERANCE, hi + ELEMENTAL_INTERMEDIATE_TOLERANCE, factors[i]);
        if (a > b) return [];
      }
      lo = a;
      hi = b;
    }
    return [[lo, hi]];
  }

  function inversePostMultiplierIntervals(displayDamage, post) {
    const out = [];
    const add = iv => {
      if (!iv || !Number.isFinite(iv[0]) || !Number.isFinite(iv[1]) || iv[1] < iv[0]) return;
      const lo = Math.max(0, Math.floor(iv[0]));
      const hi = Math.max(lo, Math.floor(iv[1]));
      const key = lo + ':' + hi;
      if (!out.some(x => x.key === key)) out.push({ key, iv: [lo, hi] });
    };
    add(invFloor(displayDamage, post));
    add(invCeil(displayDamage, post));
    return out.map(x => x.iv).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  }

  function inverseTerraBurstBonusIntervals(value, multiplier) {
    if (!(multiplier > 1)) return [[value, value]];
    const out = [];
    const add = iv => {
      if (!iv || !Number.isFinite(iv[0]) || !Number.isFinite(iv[1]) || iv[1] < iv[0]) return;
      const lo = Math.max(0, Math.floor(iv[0]));
      const hi = Math.max(lo, Math.floor(iv[1]));
      const key = lo + ':' + hi;
      if (!out.some(x => x.key === key)) out.push({ key, iv: [lo, hi] });
    };
    add(invFloor(value, multiplier));
    return out.map(x => x.iv).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  }

  const BONUS_TIER_ACTIONS = {
    'exevo ulus tera': { element: 'earth', label: 'terra burst' },
    'exevo ulus frigo': { element: 'ice', label: 'ice burst' },
  };

  function isTerraBurstAction(action) {
    if (!action) return false;
    const words = normalizeName(action.words || action.spell || action.name || '');
    if (BONUS_TIER_ACTIONS[words]) return true;
    const label = normalizeName(action.profile && action.profile.label || '');
    return Object.values(BONUS_TIER_ACTIONS).some(a => a.label === label);
  }

  const EXECUTIONER_BONUS_LEVELS = [2.0, 2.25, 2.5];

  const EXECUTIONER_MAX_TARGETS = [3, 4, 5];
  const SWAPPED_MOB_EXTRA_TARGETS = 1;

  function isExecutionerThrowAction(action) {
    if (!action) return false;
    const words = normalizeName(action.words || action.text || action.spell || action.name || '');
    if (words === 'exori amp kor') return true;
    const label = normalizeName(action.profile && action.profile.label || action.label || '');
    return label === "executioner's throw" || label === 'executioners throw';
  }

  function isChainSpellAction(action) {
    if (!action) return false;
    const words = normalizeName(action.words || action.text || action.spell || action.name || '');
    if (words === 'exori med pug' || words === 'exori amp vis') return true;
    const label = normalizeName(action.profile && action.profile.label || action.label || '');
    return label === 'chained penance' || label === 'lightning';
  }

  function isTerraBurstBlock(block, element) {
    if (!block || block.comp !== 'spell' || !isTerraBurstAction(block.action)) return false;
    const action = block.action;
    const words = normalizeName(action.words || action.spell || action.name || '');
    const label = normalizeName(action.profile && action.profile.label || '');
    const entry = BONUS_TIER_ACTIONS[words] || Object.values(BONUS_TIER_ACTIONS).find(a => a.label === label);
    return !!entry && entry.element === element;
  }

  function pierceForElement(element, hit, context) {
    let p = 0;
    if (hit && hit.exposeWeakness) p += 0.08;
    if (hit && hit.elementalAmplification) p += 0.16;
    return p + perkPierceForElement(element, hit, context);
  }

  function perkPierceForElement(element, hit, context) {
    let p = 0;
    if ((element === 'holy' || element === 'physical') && context && context.bmPierce) p += context.bmPierce;
    if (element === 'physical' && hit && hit.dmg != null && context && context.weaponPhysicalPierce) {
      p += context.weaponPhysicalPierce;
    }
    if (element === 'death' && hit && hit.dmg != null && context && context.weaponDeathPierce) {
      p += context.weaponDeathPierce;
    }
    if (hit && hit.dmg != null && context && context.weaponElementPierce && context.weaponElementPierce[element]) {
      p += context.weaponElementPierce[element];
    }
    return p;
  }

  function explicitBmPierceOption(options) {
    if (!options) return null;
    if (options.bmPierce != null) return Math.max(0, +options.bmPierce || 0);
    if (options.battleMomentumPierce != null) return Math.max(0, +options.battleMomentumPierce || 0);
    return null;
  }

  function distinctMainMobCount(hits) {
    const set = new Set();
    for (const h of hits || []) if (isMainHit(h) && h.mob) set.add(normalizeName(h.mob));
    return set.size;
  }

  function mobModsRegimeList(context) {
    if (context && context.mobModsRegimes) return context.mobModsRegimes;
    return root.MOB_ELEMENT_MODS_REGIMES || null;
  }

  function mobModsOverlayFor(context) {
    const dateKey = context && context.sessionDateKey;
    if (!(dateKey > 0)) return null;
    const regimes = mobModsRegimeList(context);
    if (!regimes) return null;
    for (const regime of regimes) {
      if (regime && regime.table && dateKey >= regime.from) return regime.table;
    }
    return null;
  }

  function mobModsRegimeKey(context) {
    const dateKey = context && context.sessionDateKey;
    if (dateKey > 0 && dateKey < CUTOFF_KEY) return 'pre-2026-06-16';
    const regimes = mobModsRegimeList(context) || [];
    for (const regime of regimes) {
      if (regime && regime.table && dateKey >= regime.from) return regime.key;
    }
    return 'post-2026-06-16';
  }

  function getMobMods(mob, context) {
    const name = normalizeName(mob);
    if (!name) return null;
    if (context && context.mobModsPost && (context.sessionDateKey == null || context.sessionDateKey >= CUTOFF_KEY)) {
      const overlay = mobModsOverlayFor(context);
      return (overlay && overlay[name]) || context.mobModsPost[name] || null;
    }
    if (context && typeof context.getMobMods === 'function') return context.getMobMods(name, context) || null;
    if (context && context.mobModsPre) return context.mobModsPre[name] || null;
    if (typeof root.getMobElementMods === 'function') return root.getMobElementMods(name) || null;
    if (root.MOB_ELEMENT_MODS) return root.MOB_ELEMENT_MODS[name] || null;
    return null;
  }

  function bestiaryClassMultiplierForHit(hit, context) {
    const setup = context && context.bestiaryClassBonus;
    if (!setup || !(setup.multiplier > 1) || !setup.class) return 1;
    const mods = getMobMods(hit && hit.mob, context);
    if (!mods || !mods.bestiaryClass) return 1;
    return normalizeName(mods.bestiaryClass) === setup.class ? setup.multiplier : 1;
  }

  const REVERSAL_KIND_IDS = { physical: 0 };
  ELEMENTS.forEach((el, i) => { if (el !== 'physical') REVERSAL_KIND_IDS[el] = i + 1; });
  const REVERSAL_CRIT_KEY_LIMIT = 4096;
  const REVERSAL_TERRA_LIMIT = 64;
  const reversalCritKeyIds = new Map([['', 0]]);
  const reversalTerraIds = new Map([[1, 0]]);

  function internReversalId(map, value, limit) {
    let id = map.get(value);
    if (id === undefined) {
      if (map.size >= limit) return null;
      id = map.size;
      map.set(value, id);
    }
    return id;
  }

  function freezeReversalArray(arr) {
    if (!Array.isArray(arr)) return;
    for (const x of arr) if (Array.isArray(x)) Object.freeze(x);
    Object.freeze(arr);
  }

  function rememberReversal(revCache, cacheKey, result) {
    freezeReversalArray(result.originals);
    freezeReversalArray(result.postIntervals);
    freezeReversalArray(result.interval);
    revCache.set(cacheKey, Object.freeze(result));
  }

  function gravSanActiveBitForHit(hit, context) {
    const setup = context.gravSanSetup;
    const ts = +hit.ts;
    if (!setup || !(setup.bonus > 0) || !Number.isFinite(ts)) return 0;
    if (!gravSanWindowsContain(setup.windows, ts)) return 0;
    const overrides = context.gravSanHitOverride;
    const id = hit.id;
    if (overrides && id != null && Object.prototype.hasOwnProperty.call(overrides, id)) return overrides[id] ? 1 : 0;
    return 1;
  }

  function hitReversalKey(hit, kindId, context, terraBurstBonusMultiplier) {
    const fp = sessionContextApi().setupFingerprintId(context);
    if (fp == null) return null;
    const critKey = hit.realCrit ? ((context._activeCritKey) || hit._compKey || '') : '';
    const ck = critKey === '' ? 0 : internReversalId(reversalCritKeyIds, critKey, REVERSAL_CRIT_KEY_LIMIT);
    const tb = terraBurstBonusMultiplier === 1 ? 0 : internReversalId(reversalTerraIds, terraBurstBonusMultiplier, REVERSAL_TERRA_LIMIT);
    if (ck == null || tb == null) return null;
    const g = gravSanActiveBitForHit(hit, context);
    const o = omegaActiveForHit(hit, context) ? 1 : 0;
    const u = context.bountyUnknownAsShown && hit.bountyTalisman ? 1 : 0;
    const j = VIRTUE_OF_JUSTICE_MULTIPLIERS.indexOf(hit.justiceBonus) + 1;
    return ((((((fp * REVERSAL_TERRA_LIMIT + tb) * REVERSAL_CRIT_KEY_LIMIT + ck) * 2 + o) * 2 + g) * 2 + u) * 3 + j) * 8 + kindId;
  }

  let sessionContextApiRef = null;
  function sessionContextApi() {
    return sessionContextApiRef || (sessionContextApiRef = root.UnifiedSessionContext || null);
  }

  function hitReversalMemo(context) {
    const SC = sessionContextApi();
    if (!context || !context.setup || context.pierceTieProbe || !SC || !SC.hitReversalMemoFor) return null;
    const revCache = context._revCache || (context._revCache = new Map());
    return SC.hitReversalMemoFor(context, revCache);
  }

  function elementalOriginalCandidates(hit, element, context, options) {
    const memo = hitReversalMemo(context);
    const kindId = REVERSAL_KIND_IDS[element];
    if (savageBlowLevelUnknown(hit, context)) {
      return reverseOverSavageLevels(hit, context, c => elementalOriginalCandidatesCore(hit, element, c, options), rs => {
        const set = new Set();
        for (const r of rs) for (const o of r.originals || []) set.add(o);
        return { originals: Array.from(set).sort((a, b) => a - b) };
      });
    }

    if (!memo || !hit || kindId === undefined) return elementalOriginalCandidatesCore(hit, element, context, options);
    const terraBurstBonusMultiplier = options && options.terraBurstBonusMultiplier > 1 ? +options.terraBurstBonusMultiplier : 1;
    const key = hitReversalKey(hit, kindId, context, terraBurstBonusMultiplier);
    if (key == null) return elementalOriginalCandidatesCore(hit, element, context, options);
    const SC = sessionContextApi();
    const cached = SC.hitReversalMemoGet(memo, hit, key);
    if (cached !== undefined) return cached;
    const result = elementalOriginalCandidatesCore(hit, element, context, options);
    if (Object.isFrozen(result)) SC.hitReversalMemoSet(memo, hit, key, result);
    return result;
  }

  function physicalOriginalInterval(hit, context) {
    const memo = hitReversalMemo(context);
    if (savageBlowLevelUnknown(hit, context)) {
      return reverseOverSavageLevels(hit, context, c => physicalOriginalIntervalCore(hit, c), rs => {
        const ivs = rs.map(r => r.interval).filter(Boolean);
        if (!ivs.length) return { interval: null };
        return { interval: [Math.min(...ivs.map(i => i[0])), Math.max(...ivs.map(i => i[1]))] };
      });
    }

    if (!memo || !hit) return physicalOriginalIntervalCore(hit, context);
    const key = hitReversalKey(hit, REVERSAL_KIND_IDS.physical, context, 1);
    if (key == null) return physicalOriginalIntervalCore(hit, context);
    const SC = sessionContextApi();
    const cached = SC.hitReversalMemoGet(memo, hit, key);
    if (cached !== undefined) return cached;
    const result = physicalOriginalIntervalCore(hit, context);
    if (Object.isFrozen(result)) SC.hitReversalMemoSet(memo, hit, key, result);
    return result;
  }

  const STATIC_ELEMENTAL_MECHANICS_CACHE_LIMIT = 128;
  const staticElementalMechanicsByMods = new WeakMap();
  function elementalOriginalCandidatesCore(hit, element, context, options) {
    const mods = getMobMods(hit.mob, context);
    if (!mods) return { known: false, originals: [], reason: 'mob_mods_absent' };
    const key = ELEMENT_KEYS[element];
    if (!key || !(mods[key] > 0)) return { known: true, originals: [], reason: 'element_mod_absent_or_zero' };
    const rawMod = +mods[key];
    const rawMitigation = +(mods.mitigation) || 0;
    const pierce = pierceForElement(element, hit, context);
    const perkPierce = perkPierceForElement(element, hit, context);
    const useFloat16 = !(context && context.useFloat16Mitigation === false);
    let mod;
    let mit;
    if (typeof mods === 'object' || typeof mods === 'function') {
      let cache = staticElementalMechanicsByMods.get(mods);
      if (!cache) {
        cache = new Map();
        staticElementalMechanicsByMods.set(mods, cache);
      }
      const staticKey = key + '|' + pierce + '|' + perkPierce + '|' + (useFloat16 ? 1 : 0);
      const cached = cache.get(staticKey);
      if (cached && cached.rawMod === rawMod && cached.rawMitigation === rawMitigation) {
        mod = cached.mod;
        mit = cached.mit;
      } else {
        mod = effectiveMod(rawMod, pierce, perkPierce);
        mit = mitigationMultiplier(mods, context);
        if (cache.size >= STATIC_ELEMENTAL_MECHANICS_CACHE_LIMIT) cache.clear();
        cache.set(staticKey, { rawMod, rawMitigation, mod, mit });
      }
    } else {
      mod = effectiveMod(rawMod, pierce, perkPierce);
      mit = mitigationMultiplier(mods, context);
    }
    const post = postMultiplier(hit, context);
    if (post == null) return { known: false, originals: [], reason: 'bounty_talisman_damage_level_unknown' };
    const terraBurstBonusMultiplier = options && options.terraBurstBonusMultiplier > 1 ? +options.terraBurstBonusMultiplier : 1;
    const crit = criticalMultiplierForHit(hit, context);
    const perfectShotBonus = hit && hit.perfectShot ? PERFECT_SHOT_BONUS : 0;
    const omega = omegaMultiplierForHit(hit, context);
    const revCache = context && (context._revCache || (context._revCache = new Map()));
    const cacheKey = revCache && ('E|' + element + '|' + (+hit.dmg) + '|' + mod + '|' + mit + '|' + post + '|' + finalBonusFactors(hit, context).join('*') + '|' + crit + '|' + terraBurstBonusMultiplier + '|' + perfectShotBonus + '|' + omega + (context.pierceTieProbe ? '|T' : ''));
    if (revCache && revCache.has(cacheKey)) return revCache.get(cacheKey);
    const postIntervals = inverseFinalBonusIntervals(+hit.dmg, hit, context);
    if (!postIntervals.length) { const r = { known: true, originals: [], reason: 'invalid_post_multiplier' }; if (revCache) rememberReversal(revCache, cacheKey, r); return r; }

    const collectOriginals = (intermediateTolerance) => {
      const out = new Set();
      for (const aIv of postIntervals) {
        for (let a = aIv[0]; a <= aIv[1]; a++) {
          const t = Math.max(0, intermediateTolerance || 0);
          for (let aa = Math.max(1, a - t); aa <= a + t; aa++) {
            const eIv = rawMitigation > 0 ? [Math.ceil(aa / (1 - (rawMitigation - 0.005) / 100)), Math.ceil((aa + 1) / (1 - (rawMitigation + 0.005) / 100)) - 1] : invFloor(aa, mit);
            if (!eIv) continue;
            for (let c0 = eIv[0]; c0 <= eIv[1]; c0++) {
              const c = c0;
              if (c < 1) continue;
              const terraIntervals = inverseTerraBurstBonusIntervals(c, terraBurstBonusMultiplier);
              for (const terraIv of terraIntervals) {
                for (let tb = terraIv[0]; tb <= terraIv[1]; tb++) {
                  const preCritIntervals = crit > 1 && exactCriticalPassActive(context) ? [invCeilCritical(tb, crit)] : inverseCriticalMultiplierIntervals(tb, crit);
                  for (const preCritIv of preCritIntervals) {
                    for (let e = preCritIv[0]; e <= preCritIv[1]; e++) {
                      for (let ee = Math.max(1, e - t); ee <= e + t; ee++) {
                        const oIv = invRoundForContext(ee, ee, mod, context);
                        if (!oIv) continue;
                        for (let o = oIv[0]; o <= oIv[1]; o++) {
                          if (!(o > 0)) continue;
                          if (omega === 1) { out.add(o); continue; }
                          const wIv = invRoundHalfUpRange(o, o, omega);
                          for (let w = wIv[0]; w <= wIv[1]; w++) if (w > 0) out.add(w);
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
      return out;
    };

    let originals = collectOriginals(0);
    let intermediateToleranceUsed = 0;
    if (!originals.size && ELEMENTAL_INTERMEDIATE_TOLERANCE > 0) {
      originals = collectOriginals(ELEMENTAL_INTERMEDIATE_TOLERANCE);
      if (originals.size) intermediateToleranceUsed = ELEMENTAL_INTERMEDIATE_TOLERANCE;
    }

    const result = { known: true, originals: Array.from(originals).sort((a, b) => a - b), mod, mitigation: mit, post, postIntervals, postInverse: 'sequential_floor', terraBurstBonusMultiplier, terraBurstBonusActive: terraBurstBonusMultiplier > 1, crit, critSetup: context && context.critSetup, intermediateToleranceUsed };
    if (revCache) rememberReversal(revCache, cacheKey, result);
    return result;
  }

  function physicalOriginalIntervalCore(hit, context) {
    const mods = getMobMods(hit.mob, context);
    if (!mods) return { known: false, interval: null, reason: 'mob_mods_absent' };
    if (!(mods.physicalDmgMod > 0)) return { known: true, interval: null, reason: 'physical_mod_absent_or_zero' };
    const mod = effectiveMod(+mods.physicalDmgMod, pierceForElement('physical', hit, context), perkPierceForElement('physical', hit, context));
    const mit = mitigationMultiplier(mods, context);
    const post = postMultiplier(hit, context);
    if (post == null) return { known: false, interval: null, reason: 'bounty_talisman_damage_level_unknown' };
    const armorEff = Math.round(((+mods.armor) || 0) * (1 - ((context && context.armorPenetration) || 0)));
    const armorLow = Math.max(Math.floor(armorEff / 2), 0);
    const armorHigh = Math.max(Math.floor(armorEff / 2) * 2 - 1, 0);
    const crit = criticalMultiplierForHit(hit, context);
    const perfectShotBonus = hit && hit.perfectShot ? PERFECT_SHOT_BONUS : 0;
    const omega = omegaMultiplierForHit(hit, context);
    const revCache = context && (context._revCache || (context._revCache = new Map()));
    const cacheKey = revCache && ('P|' + (+hit.dmg) + '|' + mod + '|' + mit + '|' + post + '|' + finalBonusFactors(hit, context).join('*') + '|' + crit + '|' + perfectShotBonus + '|' + armorLow + '|' + armorHigh + '|' + omega + (context.pierceTieProbe ? '|T' : ''));
    if (revCache && revCache.has(cacheKey)) return revCache.get(cacheKey);
    const postIntervals = inverseFinalBonusIntervals(+hit.dmg, hit, context);
    if (!postIntervals.length) { const r = { known: true, interval: null, reason: 'invalid_post_multiplier' }; if (revCache) rememberReversal(revCache, cacheKey, r); return r; }
    const collectPhysical = (tolerance) => {
      let lo = Infinity, hi = -Infinity;
      for (const bIv of postIntervals) {
        for (let b = bIv[0]; b <= bIv[1]; b++) {
          const __m = +(mods.mitigation) || 0;
          const cIv = __m > 0 ? [Math.ceil(b / (1 - (__m - 0.005) / 100)), Math.ceil((b + 1) / (1 - (__m + 0.005) / 100)) - 1] : invFloor(b, mit);
          if (!cIv) continue;
          for (let c = cIv[0]; c <= cIv[1]; c++) {
            const prePerfect = c;
            if (prePerfect < 0) continue;
            const t = Math.max(0, tolerance || 0);
            for (let pp = Math.max(0, prePerfect - t); pp <= prePerfect + t; pp++) {
              const preCritIntervals = inverseCriticalMultiplierIntervals(pp, crit);
              for (const aIv of preCritIntervals) {
                lo = Math.min(lo, aIv[0]);
                hi = Math.max(hi, aIv[1]);
              }
            }
          }
        }
      }
      return hi >= lo ? [lo, hi] : null;
    };
    let physIv = collectPhysical(0);
    if (!physIv && ELEMENTAL_INTERMEDIATE_TOLERANCE > 0) physIv = collectPhysical(ELEMENTAL_INTERMEDIATE_TOLERANCE);
    if (!physIv) { const r = { known: true, interval: null, reason: 'invalid_mitigation_or_crit_inverse' }; if (revCache) rememberReversal(revCache, cacheKey, r); return r; }
    const [aMin, aMax] = physIv;

    const eMin = Math.max(1, aMin + armorLow);
    const eMax = Math.max(eMin, aMax + armorHigh);
    const [preMin, preMax] = invRoundForContext(eMin, eMax, mod, context);
    const [oMin, oMax] = omega === 1 ? [preMin, preMax] : invRoundHalfUpRange(preMin, preMax, omega);
    const interval = oMax >= oMin ? [oMin, oMax] : null;
    const result = { known: true, interval, mod, mitigation: mit, post, postIntervals, postInverse: 'sequential_floor', crit, critSetup: context && context.critSetup, perfectShotBonus, armorEff, armorLow, armorHigh };
    if (revCache) rememberReversal(revCache, cacheKey, result);
    return result;
  }

  function exactCriticalPassActive(context) {
    return !!(context && context.critSetup && context.critSetup.source === 'bucket_two_pass');
  }
  function invCeilCritical(y, k) {
    const q = Math.round(k * 1e6);
    return [Math.floor((y - 1) * 1e6 / q) + 1, Math.floor(y * 1e6 / q)];
  }
  function scanExactCriticalMultipliers(turns, context, estimates) {
    const SC = sessionContextApi();
    const groups = new Map(), savageGroups = new Map();
    for (const t of turns || []) for (const comp of (t && t.components) || []) {
      if (!comp || comp.comp === 'unresolved') continue;
      const key = critKeyForBlock(comp);
      const a = comp.action || {};
      const el = (comp.deterministic && comp.deterministic.element) || (a.profile && a.profile.element);
      if (!key || !el || el === 'physical' || !ELEMENT_KEYS[el]) continue;
      const words = normalizeName(a.incantation || a.words || a.text || a.spell || a.name || '');
      if (isChainSpellAction(a) || isExecutionerThrowAction(a) || isTerraBurstAction(a) || /^(exevo gran vis lux|exevo vis lux|exevo max mort)$/.test(words)) continue;
      const stages = new Map(), allStages = new Map();
      for (const h of comp.hits || []) {
        if (!isMainHit(h) || h.overkill || h.zeroDamageDodge || !(+h.dmg > 0)) continue;
        const sk = h.multiStageStage ? h.multiStageStage + '@' + h.multiStageCastTs : '';
        if (!allStages.has(sk)) allStages.set(sk, []);
        allStages.get(sk).push(h);
        if (h.savageBlow) continue;
        if (!stages.has(sk)) stages.set(sk, []);
        stages.get(sk).push(h);
      }
      const hasSavage = (comp.hits || []).some(h => h && h.savageBlow && h.realCrit);
      const next = comp.gravSanActive == null ? null : Object.assign({}, context.gravSanHitOverride || {});
      if (next) for (const h of comp.hits || []) if (h && h.id != null && gravSanHitInWindow(context, h)) next[h.id] = !!comp.gravSanActive;
      const readRows = (src, savage) => {
        const out = [];
        for (const hits of src.values()) {
          if (!hits.some(h => h.realCrit)) continue;
          if (savage && !(hits.some(h => h.realCrit && h.savageBlow) && hits.some(h => h.realCrit && !h.savageBlow))) continue;
          const seen = new Set(), rows = [];
          for (const h of hits) {
            const mods = getMobMods(h.mob, context);
            const raw = mods && +mods[ELEMENT_KEYS[el]];
            if (!(raw > 0)) continue;
            const mit = +(mods.mitigation) || 0;
            const mod = effectiveMod(raw, pierceForElement(el, h, context), perkPierceForElement(el, h, context));
            const iv = inverseFinalBonusIntervals(+h.dmg, h, context);
            if (!iv.length) continue;
            const [aLo, aHi] = iv[0];
            const cLo = mit > 0 ? Math.ceil(aLo / (1 - (mit - 0.005) / 100)) : aLo;
            const cHi = mit > 0 ? Math.ceil((aHi + 1) / (1 - (mit + 0.005) / 100)) - 1 : aHi;
            const omega = omegaActiveForHit(h, context);
            const add = h.realCrit ? (isTranscendenceActiveAt(context, transcendenceTsForHit(h)) ? TRANSCENDENCE_CRIT_BONUS : 0) + (h.onslaught ? ONSLAUGHT_DAMAGE_MULTIPLIER - 1 : 0) : 0;
            const sb = !!(h.savageBlow && h.realCrit);
            const sig = [h.mob, h.dmg, mod, omega, add, h.realCrit, h.perfectShot, cLo, cHi, sb].join('|');
            if (seen.has(sig)) continue;
            seen.add(sig);
            rows.push({ crit: !!h.realCrit, ons: !!h.onslaught, cLo, cHi, mod, omega, add, sb });
          }
          if (rows.length >= 2) out.push(rows);
        }
        return out;
      };
      const read = () => ({ blocks: readRows(stages, false), savage: hasSavage ? readRows(allStages, true) : [] });
      const got = next ? SC.withHitScopeField(context, 'gravSanHitOverride', next, read) : read();
      if (got.savage.length) {
        if (!savageGroups.has(key)) savageGroups.set(key, []);
        savageGroups.get(key).push(...got.savage);
      }
      const blocks = got.blocks;
      if (!blocks.length) continue;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(...blocks);
    }
    const closes = (rows, k, savage = 0) => {
      let lo = -Infinity, hi = Infinity;
      for (const r of rows) {
        let eLo = r.cLo, eHi = r.cHi;
        const kk = r.crit ? k + r.add + (r.sb ? savage : 0) : (r.ons ? ONSLAUGHT_DAMAGE_MULTIPLIER : 1);
        if (kk > 1) { eLo = invCeilCritical(r.cLo, kk)[0]; eHi = invCeilCritical(r.cHi, kk)[1]; }
        if (eHi < eLo) return false;
        let [oLo, oHi] = invRoundRange(eLo, eHi, r.mod);
        if (oHi < oLo) return false;
        if (r.omega) { [oLo, oHi] = invRoundHalfUpRange(oLo, oHi, sessionOmegaMultiplier(context)); if (oHi < oLo) return false; }
        if (oLo > lo) lo = oLo;
        if (oHi < hi) hi = oHi;
        if (hi < lo) return false;
      }
      return true;
    };
    const found = new Map();
    for (const [key, blocks] of groups) {
      let best = 0, ks = [];
      for (let g = 1300; g <= 2600; g += 5) {
        const k = g / 1000;
        let n = 0;
        for (const rows of blocks) if (closes(rows, k)) n++;
        if (n > best) { best = n; ks = [k]; } else if (n === best && n > 0) ks.push(k);
      }
      if (best > 0) found.set(key, { best, ks, n: blocks.length });
    }
    const strong = new Set();
    for (const v of found.values()) if (v.best >= 3 && v.ks.length <= 3) for (const k of v.ks) strong.add(k);
    const out = {};
    for (const [key, v] of found) {
      const est = estimates && estimates[key] > 1 ? estimates[key] : (context.critSetup && context.critSetup.fallback) || 1.6;
      const pool = v.ks.filter(k => strong.has(k));
      out[key] = (pool.length ? pool : v.ks).slice().sort((a, b) => Math.abs(a - est) - Math.abs(b - est))[0];
    }
    const savageVotes = new Map();
    for (const [key, blocks] of savageGroups) {
      const k = key in out ? Math.round(out[key] * 1000) / 1000 : (estimates && estimates[key] > 1 ? estimates[key] : null);
      if (!k) continue;
      for (const rows of blocks) for (const s of SAVAGE_BLOW_LEVELS) if (closes(rows, k, s)) savageVotes.set(s, (savageVotes.get(s) || 0) + 1);
    }
    let savageBonus = null, savageBest = 0, savageTie = false;
    for (const [s, n] of savageVotes) {
      if (n > savageBest) { savageBest = n; savageBonus = s; savageTie = false; } else if (n === savageBest) savageTie = true;
    }
    if (savageTie) savageBonus = null;
    return { out, found, savageBonus, savageVotes: Object.fromEntries(savageVotes) };
  }
  function isMainHit(hit) {
    if (!hit) return false;
    if (hit.damageReflection || hit.woundCharm || hit.overpowerCharm) return false;
    if (hit.kind === 'field') return false;
    if (hit.type !== 'normal' && hit.type !== 'crit') return false;
    return true;
  }
  function gravSanHitInWindow(context, hitOrTs) {
    const setup = context && context.gravSanSetup;
    const ts = typeof hitOrTs === 'object' && hitOrTs ? +hitOrTs.ts : +hitOrTs;
    if (!setup || !(setup.bonus > 0) || !Number.isFinite(ts)) return false;
    return gravSanWindowsContain(setup.windows, ts);
  }

  const gravSanWindowMemo = new WeakMap();
  let lastGravSanWindows = null;
  let lastGravSanWindowMemo = null;
  function gravSanWindowsContain(windows, ts) {
    if (!windows || !windows.length) return false;
    let memo;
    if (windows === lastGravSanWindows) memo = lastGravSanWindowMemo;
    else {
      memo = gravSanWindowMemo.get(windows);
      if (memo === undefined) {
        memo = new Map();
        gravSanWindowMemo.set(windows, memo);
      }
      lastGravSanWindows = windows;
      lastGravSanWindowMemo = memo;
    }
    let inWindow = memo.get(ts);
    if (inWindow === undefined) {
      inWindow = windows.some(w => ts >= w.start && ts <= w.end);
      memo.set(ts, inWindow);
    }
    return inWindow;
  }

  function swiftFootMultiplierAtTs(context, ts) {
    const windows = context && context.swiftFootWindows;
    return windows && windows.some(w => ts >= w.start && ts <= w.end) ? SWIFT_FOOT_MULTIPLIER : 1;
  }

  function knightStanceAtTs(context, ts) {
    const setup = context && context.stanceSetup;
    if (!setup || !setup.hasStanceCasts || !Number.isFinite(+ts)) return 'unknown';
    let state = 'unknown';
    for (const entry of setup.timeline || []) {
      if (entry.ts >= +ts) break;
      state = entry.state;
    }
    return state;
  }

  function knightStanceMultiplierForStance(stance) {
    return stance === 'protector' ? KNIGHT_PROTECTOR_MULTIPLIER : 1;
  }

  function knightStanceMultiplierAtTs(context, ts) {
    return knightStanceMultiplierForStance(knightStanceAtTs(context, ts));
  }

  function isKnightStanceKnownAt(context, ts) {
    const setup = context && context.stanceSetup;
    if (!setup || !setup.hasStanceCasts || !Number.isFinite(+ts)) return true;
    return knightStanceAtTs(context, ts) !== 'unknown';
  }

  function gravSanMultiplierAtTs(context, ts, hit) {
    const setup = context && context.gravSanSetup;
    if (!setup || !(setup.bonus > 0) || !Number.isFinite(+ts)) return 1;
    const inWindow = gravSanHitInWindow(context, hit || ts);
    if (!inWindow) return 1;

    const overrides = context && context.gravSanHitOverride;
    const id = hit && hit.id;
    if (overrides && id != null && Object.prototype.hasOwnProperty.call(overrides, id)) {
      return overrides[id] ? (1 + setup.bonus) : 1;
    }
    return 1 + setup.bonus;
  }

  const LEECH_FOLLOWS_SHOWN_DAMAGE_FROM_KEY = 20261130;
  const LEECH_FOLLOWS_SHOWN_DAMAGE_UNTIL_KEY = 20261215;

  function leechFollowsShownDamage(context) {
    const dateKey = context && context.sessionDateKey;
    return dateKey > 0 && dateKey >= LEECH_FOLLOWS_SHOWN_DAMAGE_FROM_KEY && dateKey < LEECH_FOLLOWS_SHOWN_DAMAGE_UNTIL_KEY;
  }

  const FIELD_SERIES_MIN_HITS = 3;
  const FIELD_LEVEL_MAX_RATIO = 0.10;

  function hasFieldHitShape(hit) {
    if (!hit || hit.zeroDamageDodge) return false;
    if ((+hit.dmg || 0) <= 0) return false;
    return !(hit.type === 'crit' || hit.realCrit);
  }

  function isFieldLevelCandidateHit(hit) {
    if (!hasFieldHitShape(hit)) return false;
    return !((+hit.lifeLeech || 0) > 0 || (+hit.manaLeech || 0) > 0);
  }

  function fieldCeilingFromLeeched(leeched) {
    const damages = leeched.map(h => +h.dmg).sort((a, b) => a - b);
    return damages[Math.floor(damages.length / 2)] * FIELD_LEVEL_MAX_RATIO;
  }

  function summonedFireHits(hits, summonTimes) {
    const leeched = hits.filter(h => h.lifeLeech > 0 || h.manaLeech > 0);
    if (!summonTimes || !summonTimes.length || !leeched.length) return [];
    const ceiling = fieldCeilingFromLeeched(leeched);
    const afterSummon = ts => summonTimes.some(t => (ts - t + 86400) % 86400 < 43200);
    const fire = hits.filter(h => isFieldLevelCandidateHit(h) && h.dmg <= ceiling && afterSummon(h.ts));
    return fire.length >= FIELD_SERIES_MIN_HITS ? fire : [];
  }

  function unloggedFieldHits(hits) {
    const all = hits || [];
    const leeched = all.filter(h => (+h.lifeLeech || 0) > 0 || (+h.manaLeech || 0) > 0);
    if (!leeched.length) return [];
    const ceiling = fieldCeilingFromLeeched(leeched);
    const leechAt = new Set(leeched.map(h => h.ts));
    const nearLeech = ts => leechAt.has(ts) || (leechAt.has(ts - 1) && leechAt.has(ts + 1));
    const field = all.filter(h => isFieldLevelCandidateHit(h) && h.dmg <= ceiling && nearLeech(h.ts));
    return field.length >= FIELD_SERIES_MIN_HITS ? field : [];
  }

  function fieldDamageLevels(hits, { hasFieldRuneUse } = {}) {
    const levels = new Set();
    if (!hasFieldRuneUse) return levels;
    const leechedDamage = [];
    const counts = new Map();
    for (const hit of hits || []) {
      if (!hit || hit.zeroDamageDodge || (+hit.dmg || 0) <= 0) continue;
      if ((+hit.lifeLeech || 0) > 0 || (+hit.manaLeech || 0) > 0) {
        leechedDamage.push(+hit.dmg);
        continue;
      }
      if (!isFieldLevelCandidateHit(hit)) continue;
      const dmg = +hit.dmg;
      counts.set(dmg, (counts.get(dmg) || 0) + 1);
    }
    if (!leechedDamage.length) return levels;
    leechedDamage.sort((a, b) => a - b);
    const reference = leechedDamage[Math.floor(leechedDamage.length / 2)];
    for (const [dmg, occurrences] of counts) {
      if (occurrences < FIELD_SERIES_MIN_HITS) continue;
      if (dmg > reference * FIELD_LEVEL_MAX_RATIO) continue;
      levels.add(dmg);
    }
    return levels;
  }

  function isFieldDamageHit(hit, levels) {
    if (!levels || !levels.size) return false;
    if (!hasFieldHitShape(hit)) return false;
    if (!levels.has(+hit.dmg || 0)) return false;
    if (isFieldLevelCandidateHit(hit)) return true;
    return ((+hit.lifeLeech || 0) + (+hit.manaLeech || 0)) > (+hit.dmg || 0);
  }

  function spellOriginalReadings(hit, element, context) {
    const reading = marked => sessionContextApi().withHitScopeField(context, '_omegaAssignment',
      { scope: new Set([hit]), marked: new Set(marked ? [hit] : []) }, () => elementalOriginalCandidates(hit, element, context));
    const readings = hitPerkSessionActive(context) ? [reading(false), reading(true)] : [elementalOriginalCandidates(hit, element, context)];
    return readings.flatMap(r => (r && r.known && r.originals) || []);
  }

  function spellHitsCloseAcrossMobs(hits, element, context, tolerance) {
    const usable = (hits || []).filter(h => h && !h.overkill && !h.virtual && !h.zeroDamageDodge && h.dmg > 0 && h.mob
      && !savageBlowLevelUnknown(h, context));
    const bySecond = new Map();
    for (const h of usable) {
      if (!bySecond.has(h.ts)) bySecond.set(h.ts, []);
      bySecond.get(h.ts).push(h);
    }
    const firstOfMob = (h, i, g) => g.findIndex(x => normalizeName(x.mob) === normalizeName(h.mob)) === i;
    const groups = [...bySecond.values()].filter(g => g.filter(firstOfMob).length >= 2)
      .map(g => (hitPerkSessionActive(context) ? g : g.filter(firstOfMob)));
    if (!groups.length) return null;
    return groups.every(group => {
      const sets = group.map(h => spellOriginalReadings(h, element, context));
      const fits = (set, o) => set.some(v => Math.abs(v - o) <= tolerance);
      return sets[0].some(o => sets.every(set => fits(set, o)));
    });
  }

  const castStanceIndexes = new WeakMap();
  function sorcererCastStance(action, context) {
    const setup = context && context.sorcererStanceSetup;
    if (!setup || !action || action.id == null || setup.stance === 'not_applicable') return null;
    let index = castStanceIndexes.get(setup);
    if (!index) {
      index = new Map((setup.casts || []).map(c => [c.id, c]));
      castStanceIndexes.set(setup, index);
    }
    const cast = index.get(action.id) || null;
    return cast && ELEMENTS.includes(cast.stance) ? cast : null;
  }

  function sorcererSpellElementCandidates(action, context) {
    const native = action && action.profile && action.profile.element;
    if (!native || native === 'unknown' || native === 'physical') return null;
    const cast = sorcererCastStance(action, context);
    if (!cast) return null;
    if (cast.state === 'converted') return [cast.stance, native];
    if (cast.state === 'arm' || cast.state === 'rearm') return [cast.stance];
    return Array.from(new Set([native, cast.stance]));
  }

  const BEAM_ACTION_WORDS = new Set(['exevo vis lux', 'exevo gran vis lux', 'exevo max mort']);
  function isBeamAction(action) {
    return !!(action && BEAM_ACTION_WORDS.has(normalizeName(action.text || '')));
  }

  function componentCritState(h) {
    return !!(h && (h.onslaught || (h.realCrit && !h.lowBlow)));
  }

  function elementalBlockTolerance(block, context) {
    if (context && context.__bmExactProbe) return 0;
    if (block && block.hits && block.hits.some(h => h.realCrit) && context && context.critSetup && context.critSetup.source === 'bucket_two_pass') return 0;
    if (block && block.hits && !block.hits.some(h => h.realCrit)) return 0;
    return (block && block.comp === 'rune' && block.action) ? 4 : 2;
  }

  function sorcererSpellElement(action, hits, context) {
    const native = action && action.profile ? action.profile.element : 'unknown';
    const candidates = sorcererSpellElementCandidates(action, context);
    if (!candidates) return native;
    if (candidates.length === 1 || isBeamAction(action)) return candidates[0];
    const tolerance = elementalBlockTolerance({ comp: 'spell', action });
    if (spellHitsCloseAcrossMobs(hits, candidates[0], context, tolerance) !== false) return candidates[0];
    return spellHitsCloseAcrossMobs(hits, candidates[1], context, tolerance) === true ? candidates[1] : candidates[0];
  }

  function multiStageFractionCloses(primaryOriginals, echoOriginals, tier) {
    return !!(primaryOriginals && echoOriginals && tier)
      && primaryOriginals.some(po => echoOriginals.some(eo => {
        const lo = Math.floor(po * tier.numerator / tier.denominator);
        const hi = Math.ceil(po * tier.numerator / tier.denominator);
        return Math.abs(eo - lo) <= ELEMENTAL_INTERMEDIATE_TOLERANCE || Math.abs(eo - hi) <= ELEMENTAL_INTERMEDIATE_TOLERANCE;
      }));
  }

  const API = {
    isBeamAction,
    componentCritState,
    elementalBlockTolerance,
    multiStageFractionCloses,
    spellHitsCloseAcrossMobs,
    sorcererCastStance,
    sorcererSpellElementCandidates,
    sorcererSpellElement,
    fieldDamageLevels,
    unloggedFieldHits,
    summonedFireHits,
    isFieldDamageHit,
    FIELD_SERIES_MIN_HITS,
    FIELD_LEVEL_MAX_RATIO,
    gravSanHitInWindow,
    gravSanMultiplierAtTs,
    leechFollowsShownDamage,
    knightStanceAtTs,
    knightStanceMultiplierAtTs,
    knightStanceMultiplierForStance,
    isKnightStanceKnownAt,
    swiftFootMultiplierAtTs,
    SWIFT_FOOT_INCANTATION,
    SWIFT_FOOT_LAST_SECOND,
    KNIGHT_PROTECTOR_INCANTATION,
    KNIGHT_BLOOD_RAGE_INCANTATION,
    KNIGHT_PROTECTOR_MULTIPLIER,
    RESHAPE_OMEGA_PAIR_MAX_BONUS,
    COMBAT_MASTERY_STEPS,
    COMBAT_MASTERY_MAX_STEPS,
    COMBAT_MASTERY_MIN_LEVELS,
    COMBAT_MASTERY_LEVEL_TOLERANCE,
    combatMasteryCeiling,
    VERSION,
    CUTOFF_KEY,
    AMBIGUOUS_GRENADE_CAST,
    mobModsRegimeKey,
    PRE_CUTOFF_EXPOSE_WEAKNESS_MANA_LEECH_BONUS,
    ELEMENT_KEYS,
    ELEMENTS,
    SINGLE_TARGET_RUNES,
    IGNORED_RUNE_RE,
    NO_XP_CREATURE_HITPOINTS,
    creatureDiesWithoutXp,
    IGNORED_SPELL_RE,
    SINGLE_TARGET_AA_VOCATIONS,
    RUNE_PROFILES,
    ELEMENTAL_AREA_RUNES,
    SPELL_PROFILES,
    SUPPORT_OR_HEAL_RE,
    MAGIC_PREFIX_RE,
    LIFE_IMBUEMENT_SLOTS,
    MANA_IMBUEMENT_SLOTS,
    LIFE_CONVICTION,
    MANA_CONVICTION,
    LIFE_WEAPON_PERK,
    MANA_WEAPON_PERK,
    LIFE_BASE_CANDIDATES,
    MANA_BASE_CANDIDATES,
    VAMPIRIC_BONUSES,
    VOIDS_BONUSES,
    bountyTalismanBonusForLevel,
    bountyTalismanLevelsWithinBonus,
    BOUNTY_ELITE_MULTIPLIER,
    bountyEliteWithoutTalisman,
    bountyDamageFact,
    applyBountyLifeLeech,
    WEAPON_LEECH_BONUS,
    MAX_WEAPON_LEECH_BONUSES,
    SPELL_LEECH_BONUS_CANDIDATES,
    GRAV_SAN_INCANTATION,
    GRAV_SAN_DURATION_SECONDS,
    GRAV_SAN_BONUS_CANDIDATES,
    BESTIARY_CLASS_DAMAGE_BONUS_CANDIDATES,
    RESHAPE_PERK_LEVELS,
    NATURAL_BESTIARY_CLASS_BONUS,
    bestiaryClassBonusCandidates,
    bestiaryClassMultiplierForHit,
    SINISTER_EMBRACE_MULTIPLIER,
    OMEGA_MULTIPLIER,
    NATURAL_OMEGA_BONUS,
    OMEGA_BONUS_CANDIDATES,
    sessionOmegaMultiplier,
    NATURAL_ALPHA_BONUS,
    ALPHA_BONUS_CANDIDATES,
    ALPHA_KILL_FOLLOW_SECONDS,
    ALPHA_KILL_SIGNIFICANCE,
    sessionAlphaBonus,
    hitPerkSessionActive,
    hitPerkIsAlpha,
    OMEGA_CROSS_STATE_TOLERANCE,
    omegaActiveForHit,
    omegaMultiplierForHit,
    CRIT_BUCKET_MIN_SAMPLES,
    CRIT_BOOTSTRAP_MAX,
    CRIT_MULTIPLIER_CANDIDATES,
    snapCritMultiplier,
    TRANSCENDENCE_WINDOW_SECONDS,
    TRANSCENDENCE_CRIT_BONUS,
    ONSLAUGHT_DAMAGE_MULTIPLIER,
    isTranscendenceActiveAt,
    transcendenceTsForHit,
    PERFECT_SHOT_BONUS,
    LEECH_VALUE_TOLERANCE_SMALL_BLOCK,
    LEECH_VALUE_TOLERANCE_LARGE_BLOCK,
    LEECH_VALUE_TOLERANCE_SMALL_BLOCK_MAX,
    ELEMENTAL_INTERMEDIATE_TOLERANCE,
    PHYSICAL_INTERSECTION_TOLERANCE,
    ELEMENTAL_CLUSTER_MIN_TOLERANCE,
    ELEMENTAL_CLUSTER_MAX_TOLERANCE,
    ELEMENTAL_CLUSTER_RATIO,
    TERRA_BURST_BONUS_LEVELS,
    leechValueToleranceForN,
    sortedUnique,
    stackTotals,
    buildLeechBaseCandidates,
    officialLeechBaseCandidatesWithWeapon,
    normalizeName,
    elementalStateKey,
    cutBySameMobPeer,
    noXpCreatureCutByRate,
    pad2,
    tsToClock,
    median,
    percentile,
    mean,
    halfToFloat,
    f16round,
    sessionDateKey,
    bountyCharmStep,
    bountyCharmAdmittedBases,
    bountyCharmExcludedProcs,
    bountyCharmRowVerdict,
    bountyCharmSessionLevels,
    effectiveMod,
    invFloor,
    invCeil,
    invRound,
    invRoundRange,
    invRoundHalfUpRange,
    modTieForms,
    withPierceTieProbe,
    intersectInterval,
    intersectIntervalTol,
    intervalWidth,
    rangeArray,
    intersectSets,
    mitigationMultiplier,
    critKeyForBlock,
    criticalMultiplierForHit,
    inverseCriticalMultiplierIntervals,
    postMultiplier,
    inverseFinalBonusIntervals,
    finalBonusFactors,
    VIRTUE_OF_JUSTICE_MULTIPLIERS,
    justiceMultiplierForHit,
    finalBonusStep,
    finalBonusPreimage,
    inversePostMultiplierIntervals,
    inverseTerraBurstBonusIntervals,
    BONUS_TIER_ACTIONS,
    isTerraBurstAction,
    isTerraBurstBlock,
    EXECUTIONER_BONUS_LEVELS,
    EXECUTIONER_MAX_TARGETS,
    SWAPPED_MOB_EXTRA_TARGETS,
    isExecutionerThrowAction,
    isChainSpellAction,
    pierceForElement,
    perkPierceForElement,
    explicitBmPierceOption,
    distinctMainMobCount,
    getMobMods,
    elementalOriginalCandidates,
    physicalOriginalInterval,
    isMainHit,
  };

  API.scanExactCriticalMultipliers = scanExactCriticalMultipliers; root.UnifiedFormulas = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof globalThis !== 'undefined' ? globalThis : window);
