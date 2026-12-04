/*
 * unified-formulas.js
 *
 * Camada de formulas do UnifiedClassificationEngine: constantes de engine (tabelas de
 * spell/rune, candidatos de leech/crit/gravSan) e matematica pura sem dependencia de
 * evidencia (mitigacao, critico, pierce, reversao de dano original, intervalos). Nada
 * aqui le hits/turnos nem infere setup a partir de evidencia -- isso e unified-setup-inference.js.
 *
 * Exporta globalThis.UnifiedFormulas (+ module.exports quando disponivel). Carregado
 * ANTES de unified-classification-engine.js (ver index.html).
 */
(function(root) {
  'use strict';
  const VERSION = 'unified-4b0b43fd2bd1';
  const CUTOFF_KEY = 20260616;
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
  const IGNORED_SPELL_RE = /^adori\b/i;

  // M-031/M-032 (docs/CLASSIFICATION_RULES.md): estas 4 vocaÃ§Ãµes tÃªm AA
  // exclusivamente single-target e cardinalidade zero-ou-um hit de AA por
  // turno â€” RP Ã© a Ãºnica vocaÃ§Ã£o com AA de Ã¡rea e fica fora deste conjunto.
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

  // Perfis de spells suficientes para a classificaÃ§Ã£o mecÃ¢nica. Spells desconhecidas
  // podem nomear componente como aÃ§Ã£o concreta, mas ficam sem eixo elemental determinÃ­stico.
  const SPELL_PROFILES = {
    // Paladin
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

    // Knight
    'exori': { label: 'Berserk', type: 'attack', element: 'physical', topology: 'area', vocation: 'knight' },
    'exori gran': { label: 'Fierce Berserk', type: 'attack', element: 'physical', topology: 'area', vocation: 'knight' },
    'exori mas': { label: 'Groundshaker', type: 'attack', element: 'physical', topology: 'area', vocation: 'knight' },
    'exori min': { label: 'Front Sweep', type: 'attack', element: 'physical', topology: 'area', vocation: 'knight' },
    'exori infir min': { label: 'Lesser Front Sweep', type: 'attack', element: 'physical', topology: 'area', vocation: 'knight' },
    'exori ico': { label: 'Brutal Strike', type: 'attack', element: 'physical', topology: 'single', vocation: 'knight' },
    'exori gran ico': { label: 'Annihilation', type: 'attack', element: 'physical', topology: 'single', vocation: 'knight' },
    'exori hur': { label: 'Whirlwind Throw', type: 'attack', element: 'physical', topology: 'single', vocation: 'knight' },
    'exori amp kor': { label: "Executioner's Throw", type: 'attack', element: 'physical', topology: 'area', vocation: 'knight' },
    'utori kor': { label: 'Inflict Wound', type: 'attack', element: 'physical', topology: 'single', vocation: 'knight' },
    'exori ico scu': { label: 'Shield Bash', type: 'attack', element: 'physical', topology: 'single', vocation: 'knight' },
    // Shield Slam e de AREA. A entrada `single` estava errada e M-006 proibia bloco
    // multi-hit, empurrando o motor para `A1 R2 Great Fireball` em blocos homogeneos com
    // cast concreto de `exori scu` no mesmo segundo (`ek boss` 19:39:34/19:40:01/:14/:30).
    'exori scu': { label: 'Shield Slam', type: 'attack', element: 'physical', topology: 'area', vocation: 'knight' },

    // Sorcerer
    'exori vis': { label: 'Energy Strike', type: 'attack', element: 'energy', topology: 'single', vocation: 'sorcerer' },
    'exori gran vis': { label: 'Strong Energy Strike', type: 'attack', element: 'energy', topology: 'single', vocation: 'sorcerer' },
    'exori max vis': { label: 'Ultimate Energy Strike', type: 'attack', element: 'energy', topology: 'single', vocation: 'sorcerer' },
    'exori amp vis': { label: 'Lightning', type: 'attack', element: 'energy', topology: 'single', vocation: 'sorcerer' },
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
      // M-016d: delays candidatos 1s/2s em ordem gulosa (sÃ³ tenta +2 quando +1
      // nÃ£o tem candidatos), e uma Ãºnica fraÃ§Ã£o candidata (1/2) -- mesmo schema
      // declarativo compartilhado com Spiritual Outburst.
      multiStage: {
        confirmation: 'elemental',
        primary: { id: 'primary', powerNumerator: 1, powerDenominator: 1 },
        delayed: { id: 'echo', delays: [1, 2], tiers: [{ numerator: 1, denominator: 2 }] },
      },
    },
    'utori mort': { label: 'Curse', type: 'attack', element: 'death', topology: 'single', vocation: 'sorcerer' },
    'utori vis': { label: 'Electrify', type: 'attack', element: 'energy', topology: 'single', vocation: 'sorcerer' },
    'utori flam': { label: 'Ignite', type: 'attack', element: 'fire', topology: 'single', vocation: 'sorcerer' },

    // Druid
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
    'exevo fur frigo': { label: 'Forked Glacier', type: 'attack', element: 'ice', topology: 'area', vocation: 'druid' },
    'exevo fur tera': { label: 'Forked Thorns', type: 'attack', element: 'earth', topology: 'area', vocation: 'druid' },
    'exevo infir frigo hur': { label: 'Chill Out', type: 'attack', element: 'ice', topology: 'area', vocation: 'druid' },
    'exori infir tera': { label: 'Mud Attack', type: 'attack', element: 'earth', topology: 'single', vocation: 'druid' },
    'utori pox': { label: 'Envenom', type: 'attack', element: 'earth', topology: 'single', vocation: 'druid' },

    // Monk
    'exori pug': { label: 'Double Jab', type: 'attack', element: 'physical', topology: 'single', vocation: 'monk' },
    'exori infir pug': { label: 'Swift Jab', type: 'attack', element: 'physical', topology: 'single', vocation: 'monk' },
    'exori mas pug': { label: 'Flurry of Blows', type: 'attack', element: 'physical', topology: 'area', vocation: 'monk' },
    'exori gran pug': { label: 'Forceful Uppercut', type: 'attack', element: 'physical', topology: 'single', vocation: 'monk' },
    'exori gran mas pug': { label: 'Greater Flurry of Blows', type: 'attack', element: 'physical', topology: 'area', vocation: 'monk' },
    'exori amp pug': { label: 'Mystic Repulse', type: 'attack', element: 'physical', topology: 'single', vocation: 'monk' },
    'exori infir amp pug': { label: 'Lesser Mystic Repulse', type: 'attack', element: 'physical', topology: 'single', vocation: 'monk' },
    // Sem nome oficial confirmado â€” `label` deliberadamente omitido para
    // nÃ£o inventar um nome de
    // spell; a exibiÃ§Ã£o cai no fallback de texto (idÃªntico ao comportamento
    // antes deste registro). element/topology/vocation sÃ£o confirmados pelo
    // dano observado em logs/serverlog6..9.txt: sempre fÃ­sico, sempre atingindo
    // 3+ mobs no mesmo turno.
    'exori mas amp pug': { type: 'attack', element: 'physical', topology: 'area', vocation: 'monk' },
    'exori med pug': { label: 'Chained Penance', type: 'attack', element: 'holy', topology: 'area', vocation: 'monk' },
    'exori nia': { label: 'Greater Tiger Clash', type: 'attack', element: 'physical', topology: 'single', vocation: 'monk' },
    'exori infir nia': { label: 'Tiger Clash', type: 'attack', element: 'physical', topology: 'single', vocation: 'monk' },
    'exori gran nia': { label: 'Devastating Knockout', type: 'attack', element: 'physical', topology: 'single', vocation: 'monk' },
    'exori mas nia': { label: 'Sweeping Takedown', type: 'attack', element: 'physical', topology: 'area', vocation: 'monk' },
    // M-016e: segunda spell multiestÃ¡gio conhecida (apÃ³s Death Echo, M-016d).
    // Blast inicial de potÃªncia integral + estÃ¡gio atrasado com delay candidato
    // 1s ou 2s apÃ³s o tÃ©rmino do blast inicial (tentados em ordem, gulosamente
    // -- monk 2 07:19:35 fecha em +1, 07:19:56/07:19:58 sÃ³ fecha em +2) e
    // potÃªncia candidata Stage 1 (3/8) / Stage 2 (1/2) / Stage 3 (5/8), inferida
    // sÃ³ pela transformaÃ§Ã£o discreta do dano observado -- sem sinal externo.
    // Stage 1/2 nÃ£o tÃªm evidÃªncia de log real nesta mudanÃ§a (ver
    // docs/CLASSIFICATION_RULES.md, risco residual).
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

  // D-020 documenta 3 tiers reais de imbuement (Basic/Intricate/Powerful); restrito aqui a
  // Powerful-only por premissa confirmada sobre os personagens deste projeto (nunca usam
  // imbuement Basic/Intricate de leech) â€” nÃ£o Ã© reinterpretaÃ§Ã£o da mecÃ¢nica de jogo. Ver
  // docs/CLASSIFICATION_RULES.md, adendo de D-020, e
  // openspec/changes/fix-leech-charm-detection-turn-local-signal/design.md (D4).
  const LIFE_IMBUEMENT_SLOTS = [0, 0.25];
  const MANA_IMBUEMENT_SLOTS = [0, 0.08];
  // D-020: Conviction Perk (Wheel of Destiny) e perk de arma empilham atÃ© um teto de
  // stacks cada â€” nÃ£o sÃ£o uma escolha binÃ¡ria 0/1. LIFE_CONVICTION/MANA_CONVICTION e
  // LIFE_WEAPON_PERK/MANA_WEAPON_PERK jÃ¡ sÃ£o a lista de TODOS os totais possÃ­veis
  // (0..maxStacks Ã— valor por stack), para somar junto com os slots de imbuement.
  const LIFE_CONVICTION = stackTotals(0.0075, 4);
  const MANA_CONVICTION = stackTotals(0.0025, 4);
  const LIFE_WEAPON_PERK = stackTotals(0.01, 10);
  const MANA_WEAPON_PERK = stackTotals(0.01, 4);
  const LIFE_BASE_CANDIDATES = buildLeechBaseCandidates(LIFE_IMBUEMENT_SLOTS, 2, [LIFE_CONVICTION, LIFE_WEAPON_PERK]);
  const MANA_BASE_CANDIDATES = buildLeechBaseCandidates(MANA_IMBUEMENT_SLOTS, 2, [MANA_CONVICTION, MANA_WEAPON_PERK]);
  const VAMPIRIC_BONUSES = [0, 0.016, 0.024, 0.032];
  const VOIDS_BONUSES = [0, 0.008, 0.012, 0.016];
  // D-010g/D-022b: Bounty Talisman possui a mesma grade discreta nos eixos
  // independentes de dano e Life Leech. O nível zero já concede 2,5%;
  // níveis 1..15 somam 0,5 p.p.; depois disso, 0,25 p.p. por nível.
  function bountyTalismanBonusForLevel(level) {
    if (!Number.isInteger(level) || level < 0) return null;
    const bonus = 0.025
      + 0.005 * Math.min(level, 15)
      + 0.0025 * Math.max(level - 15, 0);
    return Math.round(bonus * 1e6) / 1e6;
  }
  // D-022b (27/Nov/2026): o Life Leech do Bounty SOMA à taxa de vida do hit marcado
  // (base + Vampiric + bônus). Não multiplica. Único ponto da forma.
  function applyBountyLifeLeech(rate, bountyLifeBonus) {
    return rate + (+bountyLifeBonus || 0);
  }
  function bountyTalismanLevelsWithinBonus(maxBonus) {
    if (!Number.isFinite(maxBonus) || maxBonus < bountyTalismanBonusForLevel(0)) return [];
    const levels = [];
    for (let level = 0; bountyTalismanBonusForLevel(level) <= maxBonus + Number.EPSILON; level++) {
      levels.push(level);
    }
    return levels;
  }
  // D-010g (emenda de 14/Sep/2026): testemunha de Bounty Damage pelo dano de charm.
  // O charm ofensivo e fixo por mob, entao todos os procs de uma linha
  // `(mob, charm, estado de pierce)` saem da MESMA base pos-mitigacao inteira `A` (bonus de
  // classe e postura ja dentro dela). Sobre `A` incidem, em passos discretos sucessivos, o
  // Bounty (so no proc marcado) e o `utevo grav san` (so no proc da janela). Os passos
  // pos-mitigacao sao FLOOR (D-010a); CEIL/FLOOR so e admitido no estagio `E` da ancora de
  // HP. Admitir CEIL tambem aqui deixava `(classe 2%, nivel 16)` fechar 1891 em `drone bounty`.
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

  // Voto modal SEM depender do nivel candidato (emenda de D-010g, decisao do usuario em
  // 14/Sep/2026): dentro do mesmo estado (marca, grav san) so o valor mais repetido vota.
  // Valor minoritario abaixo dele e truncamento por vida restante; acima dele e nivel nao
  // modelado (caso: `uhax 3` S1, poison charm sem marca 3891 = 2161 × 1,80, dois procs). Os
  // dois ficam fora e aparecem no diagnostico. Empate no topo deixa o estado sem voto.
  // Comparar entre estados dependeria do nivel testado e deixaria um nivel errado descartar
  // justamente o controle sem marca que o refuta.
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

  // Veredito de UMA linha para os niveis dados. Duas leituras (D-010g):
  //  1. base comum: com proc marcado E proc sem marca, o nivel precisa admitir um `A`
  //     comum a todos os procs nao truncados; o bonus de classe cancela;
  //  2. ancora de HP: `hpBaseA0` (base prevista pela tabela, sem classe) passa pelo passo de
  //     classe e precisa cair entre os `A` admitidos. Classe desconhecida enumera a grade de
  //     M-036 com o zero; so vota com par (classe, nivel) unico, ou com classe conhecida.
  // `allowedLevels` null = a linha nao discrimina; [] = contradiz todo nivel.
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

  // Unanimidade entre linhas discriminantes: a intersecao dos niveis permitidos. `null`
  // quando nenhuma linha discrimina; `[]` quando elas conflitam.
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

  // V13: bÃ´nus de leech por spell/perk de Wheel of Destiny.
  // Diferente dos minor charms, estes bÃ´nus pertencem Ã  aÃ§Ã£o concreta, nÃ£o ao mob.
  // Cada entrada Ã© testada como hipÃ³tese discreta: sem bÃ´nus (0) ou com o bÃ´nus listado.
  const SPELL_LEECH_BONUS_CANDIDATES = {
    'exori dir moe': { label: 'Ethereal Barrage', life: [0, 0.10], mana: [0] },
    'exevo tera hur': { label: 'Terra Wave', life: [0, 0.10], mana: [0] },
    'exori scu': { label: 'Shield Slam', life: [0, 0.15], mana: [0] },
  };

  // V15/V18: utevo grav san tem o nÃ­vel de bÃ´nus inferido no nÃ­vel do log,
  // mas a aplicaÃ§Ã£o do bÃ´nus Ã© testada por componente/ataque. O tapete dura 5s,
  // porÃ©m o personagem sÃ³ mantÃ©m o bÃ´nus enquanto estÃ¡ sobre ele; portanto, hits
  // dentro da janela podem ser testados como com ou sem o multiplicador.
  const GRAV_SAN_INCANTATION = 'utevo grav san';
  const GRAV_SAN_DURATION_SECONDS = 5;
  const GRAV_SAN_BONUS_CANDIDATES = [0.08, 0.10, 0.12];

  // Bônus de dano do player contra uma classe de bestiário (ex.: reward "Improved" de
  // Charm Points). Candidatos testados por inferBestiaryClassDamageBonus contra o dano
  // de charm ofensivo (fixo por-mob, sem sorteio), já com Expose Weakness e pierce da
  // sessão (bmPierce) descontados via effectiveMod/pierceForElement — a mesma disciplina
  // do dano normal do player — e fora de qualquer janela de utevo grav san. Confirmado no
  // par logs/ingol ed (17/Jul/2026, ED): harpy/Bird = 0.05, fechado pelo freeze charm.
  //
  // M-036c: os candidatos vem das armas. Bonus = natural da arma + ate dois reshapes (podem ser
  // iguais). Naturais por classe: campo `Value` dos perks Type 6 de
  // https://tibiapal.com/data/proficiency/weapon-proficiencies.json (16/Ago/2026), total por arma.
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
  function sumsWithTwoReshapes(naturals) {
    const out = new Set();
    for (const n of [0, ...naturals]) for (const r1 of [0, ...RESHAPE_PERK_LEVELS]) for (const r2 of [0, ...RESHAPE_PERK_LEVELS]) {
      const v = Math.round((n + r1 + r2) * 1e4) / 1e4;
      if (v > 0) out.add(v);
    }
    return Object.freeze([...out].sort((a, b) => a - b));
  }
  const BESTIARY_CLASS_BONUS_CANDIDATES_BY_CLASS = new Map(
    Object.entries(NATURAL_BESTIARY_CLASS_BONUS).map(([cls, naturals]) => [cls, sumsWithTwoReshapes(naturals)]));
  const RESHAPE_ONLY_BONUS_CANDIDATES = sumsWithTwoReshapes([]);
  // Classe fora da tabela (ou desconhecida no chamador) so tem reshape.
  function bestiaryClassBonusCandidates(cls) {
    return BESTIARY_CLASS_BONUS_CANDIDATES_BY_CLASS.get(String(cls || '').toLowerCase().trim()) || RESHAPE_ONLY_BONUS_CANDIDATES;
  }
  // Uniao de todas as classes: so para quem nao sabe a classe (snap sem classe).
  const BESTIARY_CLASS_DAMAGE_BONUS_CANDIDATES = Object.freeze([...new Set(
    [...BESTIARY_CLASS_BONUS_CANDIDATES_BY_CLASS.values()].flat())].sort((a, b) => a - b));

  // M-039 — perk "omega": bônus de dano condicional por vida baixa do alvo, fato do
  // PERSONAGEM. Multiplicador plano pós-mitigação, BINÁRIO por-hit, de valor único e
  // conhecido, no mesmo ponto de prey/utevo grav san/bônus de classe (postMultiplier) e
  // DENTRO da base de leech (leechDamageBasis). Detectado por sessão pela testemunha de
  // dano de charm (inferOmegaPerk, mesmo canal de M-036); sessão sem a escada não ganha
  // candidato nenhum, então a mecânica é inerte fora dela.
  //
  // A regra registra só o valor: o motor não observa vida de criatura, então o gatilho
  // por HP NÃO é normatizado (D5). A evidência dele está em
  // reports/crypt-omega-prototipo.md.
  const OMEGA_MULTIPLIER = 1.06;
  // M-039d: o valor do omega e da arma (natural, soma dos perks de omega) mais ate dois
  // reshapes. OMEGA_MULTIPLIER fica so como padrao de quem nao tem omegaSetup.multiplier.
  const NATURAL_OMEGA_BONUS = Object.freeze([0.025, 0.04, 0.06, 0.065, 0.09]);
  const OMEGA_BONUS_CANDIDATES = sumsWithTwoReshapes(NATURAL_OMEGA_BONUS);
  function sessionOmegaMultiplier(context) {
    const m = context && context.omegaSetup && +context.omegaSetup.multiplier;
    return m > 1 ? m : OMEGA_MULTIPLIER;
  }

  // Postura de knight — tres estados, dirigidos pelos casts do DONO do log:
  //   Protector  (`utamo tempo`): -15% de dano CAUSADO, multiplicador plano pos-mitigacao,
  //                               FORA da base de leech (o leech e creditado sobre o dano
  //                               de antes da reducao);
  //   Blood Rage (`utito tempo`): +25% de skill de sword/axe/club — o dano maior E o dano
  //                               real e o leech sobe junto, entao nao ha o que reverter;
  //   neutra:                     nenhuma das duas (recast de `utamo tempo` desliga).
  // O casamento e EXATO: `utamo tempo san`/`utito tempo san` sao spells de paladino.
  const KNIGHT_PROTECTOR_INCANTATION = 'utamo tempo';
  const KNIGHT_BLOOD_RAGE_INCANTATION = 'utito tempo';
  const KNIGHT_PROTECTOR_MULTIPLIER = 0.85;

  // M-042 — Combat Mastery: perk de roda, exclusivo de knight, que soma dano conforme a
  // vida FALTANTE do alvo (+1% a cada 14/12/10% faltante nos niveis 1/2/3), DOBRADO com
  // arma de duas maos. O motor nao observa vida de criatura, entao a regra DECLARA a
  // mecanica e NAO reverte o degrau — mesma disciplina de M-037 e do +25% de Blood Rage.
  //
  // Os TETOS sao DERIVADOS destas constantes, nunca calibrados: no nivel 3 cabem
  // floor(99/10) = 9 degraus, entao o teto e `1 + degrau x 9` — x1.09 com degrau de 1%
  // (escudo/uma mao) e x1.18 com degrau de 2% (duas maos). O degrau e observavel na
  // propria escada; o nivel do perk e a arma nao sao, entao usa-se o MAIOR teto
  // compativel com o degrau observado (conservador: nunca acusa omega falso).
  const COMBAT_MASTERY_STEPS = Object.freeze([0.01, 0.02]);
  const COMBAT_MASTERY_MAX_STEPS = 9;
  // Piso de niveis para uma linha ser escada. NAO e calibracao: omega e BINARIO e produz
  // exatamente DOIS niveis, entao 3 e o minimo que distingue um perk graduado de um
  // binario. Baixar para 2 tornaria toda testemunha de omega uma "escada".
  const COMBAT_MASTERY_MIN_LEVELS = 3;
  // Folga de encaixe na grade e do teste de teto. E constante NOVA (nao e a
  // OMEGA_CROSS_STATE_TOLERANCE de S-004c, que mede outra coisa: o residuo do modelo de
  // omega sobre originais revertidos). O valor vem de MEDICAO: dano de charm e
  // deterministico e o modelo bate a <=1 ponto nas linhas ancoradas do corpus —
  // `picture` 728 vs 728,1 / 971 vs 971,1 / 928 vs 928,9 / 927 vs 926,9; os residuos de
  // encaixe na grade sao 0,27 / 0,81 / 0,35 em `picture`, 0,1 a 0,8 em `tom` e 0,10 no
  // 705 de `crypt`. O nivel que precisa ser REJEITADO (1098 de `crypt`) erra por 350+.
  // A tolerancia larga de M-036 (`max(2, esperado x 1,25%)`) nao serve: vale ~12 pontos
  // num dano de ~1000, MAIOR que o degrau de 1%, e engoliria a escada inteira.
  // Valor aprovado pelo usuario em 07/Set/2026.
  const COMBAT_MASTERY_LEVEL_TOLERANCE = 1;

  function combatMasteryCeiling(step) {
    return 1 + step * COMBAT_MASTERY_MAX_STEPS;
  }

  // S-004c: a atribuicao de omega e ESTADO do hit no gate de exatidao same-mob, entao dois
  // hits do mesmo mob cuja atribuicao DIFERE sao comparacao cross-state e ganham esta folga.
  // O valor NAO e escolhido: e o residuo medido do modelo de omega. Em `crypt`, dos blocos
  // holy em que o motor acha a atribuicao e o retry falha mesmo assim, o grupo violador esta
  // a distancia de EXATAMENTE 1 ponto em 601 de 603 (313 de 313 nos turnos de um unico nivel
  // holy). Ela e menor que a tolerancia generica do bloco (2) de proposito: 1 ponto em
  // O ~ 730 e 0,14%, contra >= 3,2% entre dois niveis holy realmente distintos da sessao.
  // Ver S-004c-nota para por que o modelo de omega nao e exato.
  const OMEGA_CROSS_STATE_TOLERANCE = 0;

  // O crÃ­tico Ã© inferido POR-COMPONENTE por buckets crit/nÃ£o-crit (mean/mean), nÃ£o por
  // uma grade de candidatos global. `criticalMultiplierForHit` aplica o crit do componente
  // do bloco em reversÃ£o; a inferÃªncia estÃ¡ em inferCritByComponent (+ bootstrap
  // inferCoarseGlobalCrit). Amostras mÃ­nimas de cada lado para um bucket (componente,mob):
  const CRIT_BUCKET_MIN_SAMPLES = 6;

  // Teto plausÃ­vel do multiplicador de crÃ­tico (build). Usado sÃ³ para limitar o BOOTSTRAP
  // grosso do pass-1; os multiplicadores finais por-componente vÃªm dos buckets.
  const CRIT_BOOTSTRAP_MAX = 1.9;

  // Etapa 2 da inferÃªncia de crÃ­tico: os multiplicadores reais do build vÃªm de um conjunto
  // discreto e conhecido. A etapa 1 (buckets mean(crit)/mean(noncrit) por componente/mob,
  // inferCritByComponent) nÃ£o muda â€” sÃ³ o valor final por-componente Ã© ajustado ("snap")
  // para o candidato mais prÃ³ximo desta tabela, absorvendo o ruÃ­do da estimativa por
  // amostra pequena. NÃ£o se aplica ao bootstrap grosso do pass-1 (CRIT_BOOTSTRAP_MAX/
  // inferCoarseGlobalCrit), que serve sÃ³ para rotular hits antes do refinamento.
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

  // "Transcendence was triggered." Ã© um bÃ´nus de dano crÃ­tico: todo hit crÃ­tico com
  // ts âˆˆ [T, T+7] (T = timestamp do gatilho) ganha +15 pontos percentuais no multiplicador
  // de crÃ­tico jÃ¡ resolvido (por-componente, jÃ¡ com snap aplicado). Aditivo, nÃ£o
  // multiplicativo â€” 2.00 vira 2.15, nÃ£o 2.00Ã—1.15.
  const TRANSCENDENCE_WINDOW_SECONDS = 7;
  const TRANSCENDENCE_CRIT_BONUS = 0.15;
  // D-008b: bônus do Savage Blow no multiplicador crítico, por nível do charm.
  const SAVAGE_BLOW_LEVELS = [0.20, 0.40, 0.44];

  // Onslaught: +60% fixo sobre o dano, ADITIVO com o crÃ­tico (nÃ£o multiplicativo).
  // Num hit SEM crÃ­tico o bÃ´nus vira um fator conhecido (Ã·1.6 recupera a base); num hit
  // COM crÃ­tico ele soma ao multiplicador (critMult + 0.6), inseparÃ¡vel sem conhecer o
  // crÃ­tico-base â€” por isso a inferÃªncia de crÃ­tico EXCLUI onslaught+crit dos buckets.
  const ONSLAUGHT_DAMAGE_MULTIPLIER = 1.6;
  function isTranscendenceActiveAt(context, ts) {
    const windows = context && context.transcendenceWindows;
    if (!windows || !windows.length || !Number.isFinite(+ts)) return false;
    for (const w of windows) if (ts >= w[0] && ts <= w[1]) return true;
    return false;
  }

  // M-016d/Transcendence: o estagio atrasado de uma spell multiestagio e o MESMO cast do
  // blast, entao herda o estado de Transcendence do cast, nao o do segundo em que aterrissa.
  // Caso-prova: `italian` 18:51:52 — blast em :52 dentro da janela (crit 2,15) e eco em :53
  // fora dela, com `roaming dread 1060 = 2120/2` exato.
  function transcendenceTsForHit(hit) {
    if (hit && hit.multiStageStage === 'echo' && Number.isFinite(+hit.multiStageCastTs)) return +hit.multiStageCastTs;
    return hit ? hit.ts : null;
  }

  // D-010f: Perfect Shot soma +20 no fim de tudo: depois do critico, da mitigation e da
  // fila de bonus finais (D-010i). A inversao subtrai o +20 antes de qualquer outro passo.
  const PERFECT_SHOT_BONUS = 20;

  // V20: tolerÃ¢ncias pequenas para absorver erro de inferÃªncia/amostragem.
  // Leech pode ficar 1-3 pontos fora por base inferida ligeiramente alta/baixa
  // (ex.: 16.25% inferido vs 16% real). A tolerÃ¢ncia intermediÃ¡ria elemental
  // age antes de desfazer mitigaÃ§Ã£o, quando FLOOR/CEIL pula um valor inteiro.
  const LEECH_VALUE_TOLERANCE_SMALL_BLOCK = 3;
  const LEECH_VALUE_TOLERANCE_LARGE_BLOCK = 1;
  const LEECH_VALUE_TOLERANCE_SMALL_BLOCK_MAX = 5;
  const ELEMENTAL_INTERMEDIATE_TOLERANCE = 1;
  // TolerÃ¢ncia CROSS-HIT (entre hits do mesmo bloco candidato) na interseÃ§Ã£o
  // fÃ­sica de `validatePhysicalBlock`/`intersectIntervals` â€” independente da
  // tolerÃ¢ncia POR-HIT acima (que jÃ¡ se aplica igual a physicalOriginalInterval
  // e elementalOriginalCandidates). Uma tentativa anterior de tolerÃ¢ncia cega
  // aqui foi implementada, medida e REVOGADA (openspec/changes/
  // fix-physical-intersection-reset-bug) porque magnitude de gap sozinha nÃ£o
  // distingue ruÃ­do (gap 42 medido em turno sem quebra real) de quebra
  // genuÃ­na (gap 4 em mazzerinbarrage 23:48:21, bloodjaw). Este valor sÃ³ Ã©
  // vÃ¡lido porque foi validado empiricamente contra esse mesmo caso-prova e
  // contra todos os fixtures do Eixo 2-fÃ­sico (openspec/changes/
  // add-physical-intersection-tolerance) â€” nÃ£o subir sem repetir essa
  // validaÃ§Ã£o.
  const PHYSICAL_INTERSECTION_TOLERANCE = 4;
  const ELEMENTAL_CLUSTER_MIN_TOLERANCE = 8;
  const ELEMENTAL_CLUSTER_MAX_TOLERANCE = 12;
  const ELEMENTAL_CLUSTER_RATIO = 0.004;
  const TERRA_BURST_BONUS_LEVELS = [1.20, 1.40, 1.60];

  function leechValueToleranceForN(n, expectedValue) {
    // V20: em blocos pequenos (A1/S2 etc.) poucos pontos de diferenÃ§a podem ser
    // sÃ³ erro da base inferida (16.25% vs 16%). Em blocos de Ã¡rea grandes, manter
    // Â±1 preserva a cardinalidade e evita Ns vizinhos virarem falsos positivos.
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
    // D-020: Conviction Perk e perk de arma empilham (atÃ© `maxStacks` vezes) â€” a
    // lista retornada jÃ¡ Ã© TODOS os totais possÃ­veis (0..maxStacks Ã— perStack), nÃ£o
    // uma escolha binÃ¡ria de "tem ou nÃ£o tem".
    const out = [];
    for (let k = 0; k <= (maxStacks || 0); k++) out.push(Math.round(k * perStack * 1e6) / 1e6);
    return out;
  }

  function buildLeechBaseCandidates(slots, maxSlots, extraLists) {
    // D-020: o personagem pode ter mais de uma fonte de leech no set. Para EK/RP
    // com arma + item/fonte adicional, dois Powerful Life/Mana Leech sÃ£o plausÃ­veis.
    // Ainda nÃ£o aceitamos percentual livre: sÃ³ somas discretas de fontes oficiais.
    // `slots` (imbuement) combina atÃ© `maxSlots` vezes com repetiÃ§Ã£o; cada lista em
    // `extraLists` (Conviction Perk, perk de arma, ...) jÃ¡ traz todos os seus totais
    // possÃ­veis e Ã© somada uma vez (nÃ£o repetida) via produto cartesiano.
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

  function sessionDateKey(text) {
    // D-016: o cliente grava setembro ora como `Sep`, ora como `Sept` (`drone bounty`).
    const months = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Sept: 9, Oct: 10, Nov: 11, Dec: 12 };
    const m = /saved\s+\w+\s+(\w+)\s+(\d+)\s+\d{2}:\d{2}:\d{2}\s+(\d{4})/i.exec(String(text || ''));
    if (!m) return null;
    const month = months[m[1]] || 0;
    return (+m[3]) * 10000 + month * 100 + (+m[2]);
  }

  function effectiveMod(baseMod, pierce) {
    if (!(pierce > 0)) return baseMod;
    if (!(baseMod > 0)) return baseMod;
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

  // D-010a/D-010b: o passo da resistencia da criatura e `E = ROUND(O × m)`, com .5 para cima
  // ("round for creatures"). A inversao e feita em inteiros: em ponto flutuante
  // 5 × 1,1 = 5,500000000000001 e o ROUND erraria justamente no .5. Os mods das tabelas tem
  // 2 casas; a escala de 10^6 aceita tambem mods sinteticos e da o mesmo resultado em 2 casas.
  // ROUND(O × m) = y  <=>  O × mS ∈ [S·y − S/2, S·y + S/2 − 1]. Intervalo vazio quando lo > hi.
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

  // Uniao das inversoes para E ∈ [yMin, yMax] (eixo fisico, D-010b): o intervalo e continuo.
  function invRoundRange(yMin, yMax, q) {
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
    // Onslaught Ã© +60% fixo sobre o dano, ADITIVO com o crÃ­tico (D-009a): num hit
    // SEM crÃ­tico o bÃ´nus Ã© o fator conhecido 1.6 (nÃ£o depende de critSetup); num
    // hit COM crÃ­tico ele soma ao multiplicador de crÃ­tico do componente.
    if (!hit.realCrit) return hit.onslaught ? ONSLAUGHT_DAMAGE_MULTIPLIER : 1;
    const setup = context && context.critSetup;
    if (!setup) return hit.onslaught ? ONSLAUGHT_DAMAGE_MULTIPLIER : 1;
    // PreferÃªncia: crÃ­tico do componente do bloco em validaÃ§Ã£o (transiente
    // `_activeCritKey`, setado por validate*Block); depois a chave jÃ¡ colada no hit;
    // depois o fallback (global grosso da porÃ§Ã£o); por fim 1.
    const key = (context && context._activeCritKey) || (hit && hit._compKey) || null;
    const by = setup.byComponent;
    let base = null;
    if (key && by && by[key] > 1) base = by[key];
    else if (setup.fallback > 1) base = setup.fallback;
    else if (setup.multiplier > 1) base = setup.multiplier;
    if (base == null) base = hit.onslaught ? 1 : null;
    if (base == null) return 1;
    // Transcendence: bÃ´nus ADITIVO de +15pp no multiplicador jÃ¡ resolvido (nÃ£o
    // multiplicativo) para hits crÃ­ticos dentro da janela [T, T+7] do gatilho.
    let mult = isTranscendenceActiveAt(context, transcendenceTsForHit(hit)) ? base + TRANSCENDENCE_CRIT_BONUS : base;
    if (hit.onslaught) mult += (ONSLAUGHT_DAMAGE_MULTIPLIER - 1);
    // D-008b: Savage Blow soma o bônus do nível do charm, quando a sessão o conhece.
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
    // Modelo principal: C = FLOOR(preMitigationDamage * critMultiplier).
    // CEIL fica como hipÃ³tese conservadora porque alguns multiplicadores finais
    // observados no client jÃ¡ exigiram dupla hipÃ³tese de arredondamento.
    add(invFloor(value, crit));
    add(invCeil(value, crit));
    return out.map(x => x.iv).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  }

  function postMultiplier(hit, context) {
    // Prey, Bounty Talisman e utevo grav san ampliam o dano final exibido.
    // Para reconstruÃ§Ã£o determinÃ­stica, eles entram como multiplicadores pÃ³s-mit.
    let m = 1;
    if (hit && hit.isPrey) m *= 1.25;
    if (hit && hit.bountyTalisman) {
      const damage = context && context.bountyTalismanSetup && context.bountyTalismanSetup.damage;
      if (!damage || damage.confidence === 'unknown' || !(damage.multiplier > 1)) return null;
      m *= damage.multiplier;
    }
    m *= gravSanMultiplierAtTs(context, hit && hit.ts, hit);
    m *= knightStanceMultiplierAtTs(context, hit && hit.ts);
    m *= bestiaryClassMultiplierForHit(hit, context);
    // M-039 (14/Out/2026): omega NAO e pos-mitigacao. Ele entra antes da resistencia da
    // criatura, O' = ROUND(O × 1,06), e e desfeito depois da inversao do mod (ver
    // elementalOriginalCandidatesCore e physicalOriginalIntervalCore).
    return m;
  }

  // M-039: omega é binário POR-HIT, e o rótulo não é observado no log — ele é derivado do
  // nível do bloco candidato durante a validação (D1). Por isso a leitura tem dois níveis:
  //
  //   1. `context._omegaAssignment` — a atribuição SOB TESTE do bloco que está sendo
  //      validado agora. `scope` são os hits daquele bloco; `marked`, os que a atribuição
  //      declara omega. Fora do `scope` a atribuição não diz nada.
  //   2. `hit.omegaActive` — o rótulo já consolidado na partição vencedora, usado depois
  //      da resolução (base de leech da inferência de sessão, agregação, trace/UI).
  //
  // Sessão sem omega detectado nunca chega aqui com `active`, então o multiplicador é 1 e
  // a reversão é bit a bit a anterior a esta regra.
  function omegaActiveForHit(hit, context) {
    if (!hit) return false;
    if (!context || !context.omegaSetup || !context.omegaSetup.active) return false;
    const assignment = context._omegaAssignment;
    if (assignment && assignment.scope && assignment.scope.has(hit)) return assignment.marked.has(hit);
    return !!hit.omegaActive;
  }

  function omegaMultiplierForHit(hit, context) {
    return omegaActiveForHit(hit, context) ? sessionOmegaMultiplier(context) : 1;
  }

  // D-010i: fila de bonus finais, na ordem do jogo, cada passo com FLOOR em inteiros.
  function finalBonusFactors(hit, context) {
    const factors = [];
    const add = m => { if (m !== 1) factors.push(m); };
    if (hit.isPrey) add(1.25);
    add(bestiaryClassMultiplierForHit(hit, context));
    if (hit.bountyTalisman) {
      const damage = context && context.bountyTalismanSetup && context.bountyTalismanSetup.damage;
      if (damage && damage.multiplier > 1) add(damage.multiplier);
    }
    add(gravSanMultiplierAtTs(context, hit.ts, hit));
    add(knightStanceMultiplierAtTs(context, hit.ts));
    return factors;
  }

  function finalBonusStep(value, factor) {
    return Math.floor(value * Math.round(factor * 1e6) / 1e6);
  }

  // D-010f + D-010i: tira o +20 do Perfect Shot e percorre a fila de tras para a frente.
  // Cada passo e monotono, entao a pre-imagem de um intervalo e um intervalo.
  function inverseFinalBonusIntervals(displayDamage, hit, context) {
    const bonus = hit.perfectShot ? PERFECT_SHOT_BONUS : 0;
    let lo = displayDamage - bonus;
    let hi = lo;
    if (hi < 1) return [];
    const factors = finalBonusFactors(hit, context);
    for (let i = factors.length - 1; i >= 0; i--) {
      const q = factors[i];
      let a = Math.max(0, Math.floor(lo / q) - 2);
      let b = Math.ceil((hi + 1) / q) + 2;
      while (a <= b && finalBonusStep(a, q) < lo) a++;
      while (b >= a && finalBonusStep(b, q) > hi) b--;
      if (a > b) {
        // Valor que a fila nao alcanca: vale a mesma folga de 1 ponto da inversao intermediaria.
        lo -= ELEMENTAL_INTERMEDIATE_TOLERANCE;
        hi += ELEMENTAL_INTERMEDIATE_TOLERANCE;
        a = Math.max(0, Math.floor(lo / q) - 2);
        b = Math.ceil((hi + 1) / q) + 2;
        while (a <= b && finalBonusStep(a, q) < lo) a++;
        while (b >= a && finalBonusStep(b, q) > hi) b--;
        if (a > b) return [];
      }
      lo = a;
      hi = b;
    }
    return [[lo, hi]];
  }

  // Produto unico, FLOOR ou CEIL: fora da reversao de hit (D-010i). Restam so os usos sem hit
  // (comparacao de dois niveis de charm em teste e ferramentas de sonda).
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
    // V15: active prey/grav podem aparecer com arredondamento por CEIL em alguns
    // pontos do client. A inversÃ£o aceita FLOOR e CEIL como hipÃ³teses discretas.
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
    // Terra Burst bonus is modeled as a pre-mitigation damage bonus. The exact
    // client rounding is CEIL-like in the observed 2497 darklight matter example;
    // FLOOR is accepted as a conservative adjacent hypothesis, as with post mods.
    add(invCeil(value, multiplier));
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

  // Executioner's Throw (`exori amp kor`, EK, fÃ­sico de Ã¡rea) tem um bÃ´nus de dano
  // condicional por vida do alvo (execute): binÃ¡rio por-hit, multiplicador fixo por
  // personagem em EXECUTIONER_BONUS_LEVELS (+100/+125/+150% = Ã—2.0/Ã—2.25/Ã—2.5). Ao
  // contrÃ¡rio do Terra Burst, o tier NÃƒO se resolve por reversÃ£o (dano fÃ­sico com arma
  // possivelmente 0% fÃ­sico nÃ£o reverte); o detector usa leech por-canal por-turno
  // (detectExecutionerTiers). O multiplicador NÃƒO sai da razÃ£o de dano: ela erra sempre
  // para baixo (o hit amped mata, logo vem truncado por overkill). Quem crava o tier Ã© o
  // piso de cardinalidade de M-034a; a razÃ£o de dano sÃ³ desempata entre os sobreviventes.
  const EXECUTIONER_BONUS_LEVELS = [2.0, 2.25, 2.5];

  // M-034a: cada tier de mastery tambÃ©m aumenta o NÃšMERO MÃXIMO DE ALVOS do cast
  // (Ã—2.0 -> 3, Ã—2.25 -> 4, Ã—2.5 -> 5). O maior cast observado na sessÃ£o Ã© portanto um
  // PISO exato sobre o tier: um cast de k alvos Ã© impossÃ­vel num tier cujo teto Ã© < k.
  // Ãndice alinhado a EXECUTIONER_BONUS_LEVELS.
  const EXECUTIONER_MAX_TARGETS = [3, 4, 5];

  function isExecutionerThrowAction(action) {
    if (!action) return false;
    const words = normalizeName(action.words || action.text || action.spell || action.name || '');
    if (words === 'exori amp kor') return true;
    const label = normalizeName(action.profile && action.profile.label || action.label || '');
    return label === "executioner's throw" || label === 'executioners throw';
  }

  // M-037: Chained Penance (`exori med pug`, monk, holy, area) encadeia entre alvos e
  // perde uma fracao fixa de dano a cada pulo da cadeia. O mesmo mob pode aparecer em
  // posicoes de cadeia diferentes dentro do MESMO cast, com danos distintos — divergencia
  // declarada pela regra, nao contradicao (D-006). O motor NAO reconstroi o fator (mesmo
  // status dos sub-tiers de beam em M-035): a declaracao existe para isentar o bloco do
  // veto duro de exatidao same-mob, nao para reverter dano.
  function isChainedPenanceAction(action) {
    if (!action) return false;
    const words = normalizeName(action.words || action.text || action.spell || action.name || '');
    if (words === 'exori med pug') return true;
    const label = normalizeName(action.profile && action.profile.label || action.label || '');
    return label === 'chained penance';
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
    // D-010c (docs/CLASSIFICATION_RULES.md): "active elemental amplification" no
    // sufixo da linha de dano Ã© um fato observado do hit, +0.16 de pierce antes de
    // effectiveMod. Aplica-se tanto aos eixos elementais quanto ao fÃ­sico.
    if (hit && hit.elementalAmplification) p += 0.16;
    if ((element === 'holy' || element === 'physical') && context && context.bmPierce) p += context.bmPierce;
    // M-040 - perk de pierce fisico vindo da ARMA. Aditivo como qualquer outra fonte, mas
    // so em HIT REAL de dano: o dano de charm nao o enxerga, e essa cegueira e justamente
    // o que o distingue do BM (que o charm testemunha, C-012/M-036). As testemunhas de
    // charm chamam esta funcao com um literal { exposeWeakness, elementalAmplification }
    // sem 'dmg', entao a distincao ja existe na forma do argumento -- nao ha flag nova.
    // Aplicar o perk tambem na testemunha quebra a exatidao medida do charm 'wound'
    // (ratio 0,9998 -> 0,9156 a +8%). Ver docs/CLASSIFICATION_RULES.md, M-040.
    if (element === 'physical' && hit && hit.dmg != null && context && context.weaponPhysicalPierce) {
      p += context.weaponPhysicalPierce;
    }
    // M-040a - o mesmo tipo de perk no eixo death (+0,04), com a mesma cegueira do charm.
    if (element === 'death' && hit && hit.dmg != null && context && context.weaponDeathPierce) {
      p += context.weaponDeathPierce;
    }
    // M-040b - o mesmo perk em energy/fire (wand) e earth/ice (rod), por elemento.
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

  // Regimes de tabela posteriores ao cutoff de 2026-06-16 (ver
  // js/mob-element-mods-post-2026-08-25.js). Cada regime e um OVERLAY com apenas os
  // mobs que aquele patch mudou; o resto continua vindo de context.mobModsPost. A
  // lista vem ordenada do mais novo para o mais antigo, entao o primeiro `from` que
  // couber na data da sessao vence. Sem data (sessionDateKey null) nenhum overlay
  // aplica: e o mesmo criterio conservador que ja governa a escolha pre/pos-cutoff.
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
    if (!(dateKey >= CUTOFF_KEY)) return 'pre-2026-06-16';
    const regimes = mobModsRegimeList(context) || [];
    for (const regime of regimes) {
      if (regime && regime.table && dateKey >= regime.from) return regime.key;
    }
    return 'post-2026-06-16';
  }

  function getMobMods(mob, context) {
    const name = normalizeName(mob);
    if (!name) return null;
    // Quando o adapter passa explicitamente a tabela pÃ³s-cutoff, ela Ã© a fonte
    // primÃ¡ria. Muitos pares exportados nÃ£o trazem data na linha do Server Log;
    // nesse caso sessionDateKey fica null, mas nÃ£o devemos cair para tabela antiga
    // ou ausÃªncia de tabela. getMobMods custom sÃ³ Ã© fallback.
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

  // Bônus de dano do PLAYER contra uma classe de bestiário (ex.: reward "Improved" de
  // +5% contra Aves). Fato do personagem, não da spell/elemento — por isso entra como
  // multiplicador pós-mitigação uniforme (mesmo ponto de prey/utevo grav san), afetando
  // igualmente a reversão física (AA) e elemental (spell/runa/granada) contra mobs da
  // classe detectada. Detectado por sessão em inferBestiaryClassDamageBonus (motor),
  // confirmado pelo dano de charm ofensivo (valor fixo por mob, sem sorteio) usando a
  // MESMA fórmula de pierce/mitigação do dano normal (effectiveMod/pierceForElement/
  // mitigationMultiplier) — ver docs/CLASSIFICATION_RULES.md.
  function bestiaryClassMultiplierForHit(hit, context) {
    const setup = context && context.bestiaryClassBonus;
    if (!setup || !(setup.multiplier > 1) || !setup.class) return 1;
    const mods = getMobMods(hit && hit.mob, context);
    if (!mods || !mods.bestiaryClass) return 1;
    return normalizeName(mods.bestiaryClass) === setup.class ? setup.multiplier : 1;
  }

  // --- C3: a reversao por hit e um valor congelado, memoizado pelas entradas ----
  //
  // `physicalOriginalInterval` / `elementalOriginalCandidates` devolvem o "hit
  // enriquecido": dono dos escalares (mod, mitigation, post, crit, postIntervals) e
  // da reversao (originals / interval). O resultado guardado no `_revCache`
  // (camada 2, chaveada pelo VALOR dos escalares) e congelado; a camada 1
  // (UnifiedSessionContext.hitReversalMemoFor) e consultada ANTES do prologo que
  // resolve esses escalares, chaveada pelas ENTRADAS dele:
  //
  //   objeto hit        dmg, mob, ts, id, EW, amplification, prey, bounty, realCrit,
  //                     onslaught, perfectShot, _compKey, Transcendence (funcao de ts)
  //                     — nenhum e escrito depois do parse; `hit.id` nao serve
  //                     (hits clonados/virtuais);
  //   kind              'physical' ou o elemento;
  //   setup             impressao digital dos 11 campos do SessionSetup (nao o epoch);
  //   grav san          o efeito RESOLVIDO neste hit (janela x override x padrao);
  //   crit key          `_activeCritKey` e ENTRADA no nivel do hit (o validador de
  //                     bloco arma e depois reverte); so importa em hit `realCrit`;
  //   omega             o bit RESOLVIDO (`_omegaAssignment` x `hit.omegaActive`, que
  //                     e mutavel entre passadas);
  //   terra burst       o multiplicador de bonus pedido (so elemental).
  //
  // Fora da chave, por serem fixos por contexto desde o topo de `buildContext` (e a
  // camada 1 vive por contexto): tabelas de mob, sessionDateKey,
  // useFloat16Mitigation, armorPenetration, transcendenceWindows.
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

  // Todo resultado que entra na camada 2 sai congelado (raso nos campos, mais os
  // arrays que ele possui). `critSetup` e referencia ao setup vivo e nao e tocado.
  function rememberReversal(revCache, cacheKey, result) {
    freezeReversalArray(result.originals);
    freezeReversalArray(result.postIntervals);
    freezeReversalArray(result.interval);
    revCache.set(cacheKey, Object.freeze(result));
  }

  // Mesmo efeito de grav san que `gravSanMultiplierAtTs(context, hit.ts, hit)` aplica.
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
    // `criticalMultiplierForHit` so le a chave quando o hit e `realCrit`.
    const critKey = hit.realCrit ? ((context._activeCritKey) || hit._compKey || '') : '';
    const ck = critKey === '' ? 0 : internReversalId(reversalCritKeyIds, critKey, REVERSAL_CRIT_KEY_LIMIT);
    const tb = terraBurstBonusMultiplier === 1 ? 0 : internReversalId(reversalTerraIds, terraBurstBonusMultiplier, REVERSAL_TERRA_LIMIT);
    if (ck == null || tb == null) return null;
    const g = gravSanActiveBitForHit(hit, context);
    const o = omegaActiveForHit(hit, context) ? 1 : 0;
    return ((((fp * REVERSAL_TERRA_LIMIT + tb) * REVERSAL_CRIT_KEY_LIMIT + ck) * 2 + o) * 2 + g) * 8 + kindId;
  }

  // Resolvido uma vez: unified-session-context.js carrega antes deste arquivo.
  let sessionContextApiRef = null;
  function sessionContextApi() {
    return sessionContextApiRef || (sessionContextApiRef = root.UnifiedSessionContext || null);
  }

  function hitReversalMemo(context) {
    const SC = sessionContextApi();
    if (!context || !context.setup || !SC || !SC.hitReversalMemoFor) return null;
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
    // So o que a camada 2 guardou (congelado) entra na camada 1; as saidas antecipadas
    // (mob sem mods, elemento zero, bounty desconhecido) continuam objetos novos.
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
    const useFloat16 = !(context && context.useFloat16Mitigation === false);
    let mod;
    let mit;
    if (typeof mods === 'object' || typeof mods === 'function') {
      let cache = staticElementalMechanicsByMods.get(mods);
      if (!cache) {
        cache = new Map();
        staticElementalMechanicsByMods.set(mods, cache);
      }
      const staticKey = key + '|' + pierce + '|' + (useFloat16 ? 1 : 0);
      const cached = cache.get(staticKey);
      if (cached && cached.rawMod === rawMod && cached.rawMitigation === rawMitigation) {
        mod = cached.mod;
        mit = cached.mit;
      } else {
        mod = effectiveMod(rawMod, pierce);
        mit = mitigationMultiplier(mods, context);
        if (cache.size >= STATIC_ELEMENTAL_MECHANICS_CACHE_LIMIT) cache.clear();
        cache.set(staticKey, { rawMod, rawMitigation, mod, mit });
      }
    } else {
      mod = effectiveMod(rawMod, pierce);
      mit = mitigationMultiplier(mods, context);
    }
    const post = postMultiplier(hit, context);
    if (post == null) return { known: false, originals: [], reason: 'bounty_talisman_damage_level_unknown' };
    const terraBurstBonusMultiplier = options && options.terraBurstBonusMultiplier > 1 ? +options.terraBurstBonusMultiplier : 1;
    const crit = criticalMultiplierForHit(hit, context);
    // D-010f: o +20 sai em inverseFinalBonusIntervals, antes de qualquer outra inversao.
    const perfectShotBonus = hit && hit.perfectShot ? PERFECT_SHOT_BONUS : 0;
    // MemoizaÃ§Ã£o (sÃ³-desempenho): a reversÃ£o de um hit depende apenas destes
    // escalares resolvidos â€” mod/mit/post/crit jÃ¡ dobram gravSan/crit/pierce/BM/mob â€”
    // e NÃƒO da partiÃ§Ã£o candidata. O mesmo hit Ã© revertido em centenas de partiÃ§Ãµes;
    // o valor Ã© lido apenas (read-only), entÃ£o Ã© seguro compartilhar por referÃªncia.
    // D-010f: perfectShotBonus ENTRA na chave. Sem ele, dois hits de mesmo dano no
    // mesmo mob e mesmo estado -- um marcado, outro nao -- colidiriam e o segundo
    // receberia o original do primeiro (ex.: thunder arrow 18:57:18 tem dois
    // "oozing corpus 595" e dois "mycobiontic beetle 552").
    // M-039: fator de omega do hit (1 sem omega). Ele saiu de `post`, entao entra na chave.
    const omega = omegaMultiplierForHit(hit, context);
    const revCache = context && (context._revCache || (context._revCache = new Map()));
    const cacheKey = revCache && ('E|' + element + '|' + (+hit.dmg) + '|' + mod + '|' + mit + '|' + post + '|' + finalBonusFactors(hit, context).join('*') + '|' + crit + '|' + terraBurstBonusMultiplier + '|' + perfectShotBonus + '|' + omega);
    if (revCache && revCache.has(cacheKey)) return revCache.get(cacheKey);
    const postIntervals = inverseFinalBonusIntervals(+hit.dmg, hit, context);
    if (!postIntervals.length) { const r = { known: true, originals: [], reason: 'invalid_post_multiplier' }; if (revCache) rememberReversal(revCache, cacheKey, r); return r; }

    const collectOriginals = (intermediateTolerance) => {
      const out = new Set();
      for (const aIv of postIntervals) {
        for (let a = aIv[0]; a <= aIv[1]; a++) {
          const t = Math.max(0, intermediateTolerance || 0);
          for (let aa = Math.max(1, a - t); aa <= a + t; aa++) {
            // D-010a: a mitigação da tabela tem 2 casas; o valor real está em ±0,005 ponto.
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
                      // V-caso mazzerinbarrage 03:42:26: a tolerÃ¢ncia intermediÃ¡ria tambÃ©m
                      // cobre a etapa final da cadeia (a inversÃ£o do mod elemental), nÃ£o sÃ³
                      // a etapa inicial (`aa`). Um gap de arredondamento pode existir
                      // especificamente aqui mesmo quando todas as etapas anteriores (mit,
                      // crÃ­tico) tÃªm soluÃ§Ã£o exata e Ãºnica â€” perturbar sÃ³ `aa` nunca alcanÃ§a
                      // esse gap. Ver design.md de extend-elemental-intermediate-tolerance-to-mod-inversion.
                      for (let ee = Math.max(1, e - t); ee <= e + t; ee++) {
                        const oIv = invRound(ee, mod);
                        if (!oIv) continue;
                        for (let o = oIv[0]; o <= oIv[1]; o++) {
                          if (!(o > 0)) continue;
                          if (omega === 1) { out.add(o); continue; }
                          // M-039: o' = ROUND(o × 1,06); o original sem o bonus sai de invRound.
                          const wIv = invRound(o, omega);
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
    const mod = effectiveMod(+mods.physicalDmgMod, pierceForElement('physical', hit, context));
    const mit = mitigationMultiplier(mods, context);
    const post = postMultiplier(hit, context);
    if (post == null) return { known: false, interval: null, reason: 'bounty_talisman_damage_level_unknown' };
    const armorEff = Math.round(((+mods.armor) || 0) * (1 - ((context && context.armorPenetration) || 0)));
    const armorLow = Math.max(Math.floor(armorEff / 2), 0);
    const armorHigh = Math.max(Math.floor(armorEff / 2) * 2 - 1, 0);
    const crit = criticalMultiplierForHit(hit, context);
    const perfectShotBonus = hit && hit.perfectShot ? PERFECT_SHOT_BONUS : 0;
    // MemoizaÃ§Ã£o (sÃ³-desempenho): mesma justificativa de elementalOriginalCandidates â€”
    // a reversÃ£o fÃ­sica depende sÃ³ destes escalares resolvidos, nÃ£o da partiÃ§Ã£o.
    const omega = omegaMultiplierForHit(hit, context);
    const revCache = context && (context._revCache || (context._revCache = new Map()));
    const cacheKey = revCache && ('P|' + (+hit.dmg) + '|' + mod + '|' + mit + '|' + post + '|' + finalBonusFactors(hit, context).join('*') + '|' + crit + '|' + perfectShotBonus + '|' + armorLow + '|' + armorHigh + '|' + omega);
    if (revCache && revCache.has(cacheKey)) return revCache.get(cacheKey);
    const postIntervals = inverseFinalBonusIntervals(+hit.dmg, hit, context);
    if (!postIntervals.length) { const r = { known: true, interval: null, reason: 'invalid_post_multiplier' }; if (revCache) rememberReversal(revCache, cacheKey, r); return r; }
    // Onslaught soma +0.6 a um crÃ­tico jÃ¡ INFERIDO (mean/mean, nÃ£o exato). Nesse
    // multiplicador combinado, um dano especÃ­fico pode cair num "buraco" do
    // reticulado discreto (FLOOR/CEIL vazios) mesmo sendo um hit real do mesmo
    // bloco â€” mesmo risco que a reversÃ£o elemental jÃ¡ tolera via
    // ELEMENTAL_INTERMEDIATE_TOLERANCE (D-010a). Tenta exato primeiro; sÃ³ se vazio,
    // relaxa Â±1 no valor prÃ©-crÃ­tico.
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

    // Para dano final positivo, A = max(E - armorRoll, 0) precisa estar no intervalo positivo.
    // Caso A=0/dano baixo fica tratado de forma conservadora pelo mesmo intervalo ampliado.
    const eMin = Math.max(1, aMin + armorLow);
    const eMax = Math.max(eMin, aMax + armorHigh);
    // D-010b: passo do mod em ROUND, invertido sobre o intervalo continuo [eMin, eMax].
    const [preMin, preMax] = invRoundRange(eMin, eMax, mod);
    // M-039: o omega entra antes do mod (O' = ROUND(O × 1,06)) e sai depois dele.
    const [oMin, oMax] = omega === 1 ? [preMin, preMax] : invRoundRange(preMin, preMax, omega);
    const interval = oMax >= oMin ? [oMin, oMax] : null;
    const result = { known: true, interval, mod, mitigation: mit, post, postIntervals, postInverse: 'sequential_floor', crit, critSetup: context && context.critSetup, perfectShotBonus, armorEff, armorLow, armorHigh };
    if (revCache) rememberReversal(revCache, cacheKey, result);
    return result;
  }

  // D-010j: na passada final o crítico elemental é C = CEIL(E × k), com k por componente.
  function exactCriticalPassActive(context) {
    return !!(context && context.critSetup && context.critSetup.source === 'bucket_two_pass');
  }
  // invCeil em inteiros (k × 10^6): o C = CEIL(E × k) tem E em [FLOOR((C−1)/k)+1, FLOOR(C/k)].
  function invCeilCritical(y, k) {
    const q = Math.round(k * 1e6);
    return [Math.floor((y - 1) * 1e6 / q) + 1, Math.floor(y * 1e6 / q)];
  }
  // D-010j: varre k em [1,300; 2,600], passo 0,005, por chave de crítico; vence o k com que
  // mais blocos críticos (por estágio, 2+ hits distintos) fecham sem folga.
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
      if (isChainedPenanceAction(a) || isExecutionerThrowAction(a) || isTerraBurstAction(a) || /^(exevo gran vis lux|exevo vis lux|exevo max mort)$/.test(words)) continue;
      const stages = new Map(), allStages = new Map();
      for (const h of comp.hits || []) {
        if (!isMainHit(h) || h.overkill || h.zeroDamageDodge || !(+h.dmg > 0)) continue;
        const sk = h.multiStageStage ? h.multiStageStage + '@' + h.multiStageCastTs : '';
        // D-008b: o estágio com hit crítico de Savage Blow e hit crítico sem ele vota o nível.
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
            const mod = effectiveMod(raw, pierceForElement(el, h, context));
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
        if (r.omega) { [oLo, oHi] = invRoundRange(oLo, oHi, sessionOmegaMultiplier(context)); if (oHi < oLo) return false; }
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
    // D-008b: cada nível do Savage Blow é testado sem folga com o k do componente; vence o que
    // fecha mais estágios, e empate ou nenhum deixa o nível desconhecido.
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
    // M-038: dano de field/DoT e proc anexo, igual aos de cima. O parser ja o retira de
    // `hits`; esta linha e a guarda canonica, para que nenhum caminho que alcance o evento
    // por `events` volte a conta-lo como hit principal.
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

  // C3: pertinencia memoizada por (array de janelas, ts) — o mesmo `.some()` de
  // sempre, calculado uma vez por segundo. As janelas nunca sao mutadas; um
  // gravSanSetup novo traz array novo, e com ele memo novo. O par (ultimo array,
  // ultimo memo) poupa o WeakMap no caso comum.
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

  // A troca de postura vale a partir do segundo SEGUINTE ao cast: dentro de um mesmo
  // segundo nao existe ordem observavel entre a fala do Local Chat e a linha do Server
  // Log, e as duas unicas observacoes do corpus que discriminam apontam para a postura
  // anterior (`picture` 20:47:37 e `ek boss` 19:41:37, ambos segundo de um `utito tempo`).
  // Antes do primeiro cast observado o estado e `unknown` — evidencia ausente, nunca
  // postura neutra assumida.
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

  // Dono unico do mapeamento postura -> multiplicador. As testemunhas de charm (M-036,
  // M-039, C-012a) carregam a postura ja resolvida na linha, nao o `ts` de cada proc,
  // entao consomem esta forma; o resto do motor consome a variante por `ts` abaixo.
  function knightStanceMultiplierForStance(stance) {
    return stance === 'protector' ? KNIGHT_PROTECTOR_MULTIPLIER : 1;
  }

  function knightStanceMultiplierAtTs(context, ts) {
    return knightStanceMultiplierForStance(knightStanceAtTs(context, ts));
  }

  // Um hit anterior ao primeiro cast de postura observado carrega um multiplicador nao
  // determinado: ele nao pode votar na taxa de leech da sessao nem servir de testemunha de
  // dano de charm (D-006). Sessao sem postura nenhuma nao tem hit desconhecido.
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

    // V18: nÃ­vel do buff Ã© global do log, mas aplicaÃ§Ã£o Ã© por ataque/componente.
    // context.gravSanHitOverride contÃ©m decisÃµes temporÃ¡rias durante a validaÃ§Ã£o
    // de um candidato: hit.id => true/false. Sem override, mantemos o comportamento
    // histÃ³rico como ativo dentro da janela.
    const overrides = context && context.gravSanHitOverride;
    const id = hit && hit.id;
    if (overrides && id != null && Object.prototype.hasOwnProperty.call(overrides, id)) {
      return overrides[id] ? (1 + setup.bonus) : 1;
    }
    return 1 + setup.bonus;
  }

  // M-038 — Dano de field/DoT nao e hit principal.
  //
  // O Server Log nao distingue textualmente o tick de um campo de um hit real
  // (`A moonsilver sentinel loses 18 hitpoints due to your attack.`, sem sufixo), entao a
  // identificacao e por NIVEL DE FIELD DA SESSAO, com quatro condicoes cumulativas e nenhum
  // limiar absoluto de dano. Cada uma delas foi necessaria: sem a de nivel, dano
  // deterministico de area (que repete o valor exato por construcao) e marcado por engano
  // (`serverlog8` 539 contra mediana 828; `mazzerinbarrage` 1798 contra 891).
  const FIELD_SERIES_MIN_HITS = 3;
  // "Distintamente abaixo" da referencia. Nao e numero calibrado: campo fica em 2,8%-3,0% da
  // referencia (19/680 em `ek boss`, 21/692 na hunt de `drome`) e o falso positivo mais
  // proximo do corpus fica em 65%. Qualquer razao entre ~0,05 e ~0,60 produz o mesmo conjunto.
  const FIELD_LEVEL_MAX_RATIO = 0.10;

  // Forma de um tick de campo, SEM olhar leech: dano positivo, sem dodge e sem crit —
  // campo nunca critica. E o que os dois caminhos de M-038/M-038a tem em comum; o que os
  // separa e so a clausula de leech.
  function hasFieldHitShape(hit) {
    if (!hit || hit.zeroDamageDodge) return false;
    if ((+hit.dmg || 0) <= 0) return false;
    return !(hit.type === 'crit' || hit.realCrit);
  }

  function isFieldLevelCandidateHit(hit) {
    if (!hasFieldHitShape(hit)) return false;
    // Campo nao da leech; hit real da, salvo vida/mana cheias.
    return !((+hit.lifeLeech || 0) > 0 || (+hit.manaLeech || 0) > 0);
  }

  // `hasFieldRuneUse` e o gate de M-021: sem runa `wall|bomb|field` na sessao, nenhum hit e
  // marcado, em sessao nenhuma. Devolve o conjunto de niveis (Set de dano exato).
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
    // D-006: a referencia e a mediana do dano dos hits COM leech — nunca de todos os hits.
    // Numa sessao dominada por campo (41% dos hits na hunt de `drome`) a mediana geral e o
    // proprio campo e o teste se anula. Sem nenhum hit com leech nao ha referencia e o
    // detector se abstem.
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

  // A marcacao final e por PERTENCIMENTO ao conjunto, nao por serie: uma ocorrencia avulsa de
  // um nivel ja provado por outra criatura tambem e campo (`ek boss` 19:42:14, `Maior Domus`
  // 15, unica) — e e justamente um dos turnos que so existem por causa do tick.
  function isFieldDamageHit(hit, levels) {
    if (!levels || !levels.size) return false;
    if (!hasFieldHitShape(hit)) return false;
    // O nivel vem antes da clausula de leech: M-038a so reconhece ocorrencia de um nivel ja
    // provado por candidatos limpos (`fieldDamageLevels`), e nunca inventa nivel novo.
    if (!levels.has(+hit.dmg || 0)) return false;
    if (isFieldLevelCandidateHit(hit)) return true;
    // M-038a: leech e fracao do dano causado; nenhuma taxa produz mais leech do que o dano do
    // proprio hit. Leech acima do dano pertence a outro fato do log — o restauro de pocao que
    // o servidor emitiu DEPOIS do tick, que D-027 nao barra porque so cobre `You gained mana`
    // PRECEDIDA por uso.
    return ((+hit.lifeLeech || 0) + (+hit.manaLeech || 0)) > (+hit.dmg || 0);
  }

  // M-043a: um bloco de spell "fecha" num elemento quando, em cada segundo com >=2 mobs
  // distintos, os mobs distintos (o 1o hit de cada um) revertem (D-010a) para um original comum,
  // dentro da tolerancia do bloco. Hits do mesmo mob fecham em qualquer elemento e nao
  // discriminam. `null` = nenhum segundo com >=2 mobs (o bloco nao discrimina).
  function spellHitsCloseAcrossMobs(hits, element, context, tolerance) {
    const usable = (hits || []).filter(h => h && !h.overkill && !h.virtual && !h.zeroDamageDodge && h.dmg > 0 && h.mob);
    const bySecond = new Map();
    for (const h of usable) {
      if (!bySecond.has(h.ts)) bySecond.set(h.ts, new Map());
      const byMob = bySecond.get(h.ts);
      const mob = normalizeName(h.mob);
      if (!byMob.has(mob)) byMob.set(mob, h);
    }
    const groups = [...bySecond.values()].filter(byMob => byMob.size >= 2).map(byMob => [...byMob.values()]);
    if (!groups.length) return null;
    for (const group of groups) {
      const sets = group.map(h => elementalOriginalCandidates(h, element, context));
      if (sets.some(ev => !ev || !ev.known || !ev.originals || !ev.originals.length)) return false;
      const [first, ...rest] = sets.map(ev => ev.originals);
      if (!first.some(o => rest.every(originals => originals.some(v => Math.abs(v - o) <= tolerance)))) return false;
    }
    return true;
  }

  // M-043 (infer-sorcerer-stance-before-resolution): o elemento em que o dano de uma spell de
  // sorcerer realmente saiu. A estancia e o estado de cada cast vem do SessionSetup
  // (`sorcererStanceSetup`, inferido ANTES da resolucao). Ordem de M-043:
  //   converted -> [estancia, nativo]; arm/rearm -> [estancia]; native/unknown -> [nativo, estancia].
  // Sem estancia conhecida (sessao pre-16/Jun/2026, trecho `unknown`, vocacao != sorcerer, cast
  // sem registro) devolve `null`: vale o elemento do perfil, como antes.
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

  // O segundo candidato e ultimo recurso: so quando o primeiro NAO fecha entre mobs distintos e
  // ele fecha (criterio de M-043a). Dano que nao separa, ou nenhum que fecha: vale o primeiro.
  // Beam (M-035): o elemento das sub-linhas e decidido por validateBeamSublineBlock, na mesma
  // ordem; o bloco generico de um beam que nao fecha usa o 1o elemento da maquina, porque
  // central e lateral sao dois niveis legitimos e nao testam "fecha entre mobs".
  function sorcererSpellElement(action, hits, context) {
    const native = action && action.profile ? action.profile.element : 'unknown';
    // unified-validation carrega depois deste arquivo; sem ele (contexto montado a mao) vale o perfil.
    const validation = root.UnifiedValidation;
    if (!validation) return native;
    const candidates = sorcererSpellElementCandidates(action, context);
    if (!candidates) return native;
    if (candidates.length === 1 || validation.isBeamAction(action)) return candidates[0];
    const tolerance = validation.elementalBlockTolerance({ comp: 'spell', action });
    if (spellHitsCloseAcrossMobs(hits, candidates[0], context, tolerance) !== false) return candidates[0];
    return spellHitsCloseAcrossMobs(hits, candidates[1], context, tolerance) === true ? candidates[1] : candidates[0];
  }

  // M-016d-1: relacao discreta entre um original do blast e um do estagio atrasado. Fecha
  // quando algum original do eco fica a ELEMENTAL_INTERMEDIATE_TOLERANCE de FLOOR/CEIL(original
  // do blast x fracao). Reusa a tolerancia intermediaria ja normativa de D-010a; nao introduz
  // epsilon proprio da spell. Ex.: 820 -> 409 reverte para O 772 -> 385, vizinho discreto do O
  // esperado 386. Serve a prova de estagio (par a par, `buildTurns`) e a coerencia entre os
  // niveis dos estagios sob a atribuicao de omega (`validateElementalBlock`).
  function multiStageFractionCloses(primaryOriginals, echoOriginals, tier) {
    return !!(primaryOriginals && echoOriginals && tier)
      && primaryOriginals.some(po => echoOriginals.some(eo => {
        const lo = Math.floor(po * tier.numerator / tier.denominator);
        const hi = Math.ceil(po * tier.numerator / tier.denominator);
        return Math.abs(eo - lo) <= ELEMENTAL_INTERMEDIATE_TOLERANCE || Math.abs(eo - hi) <= ELEMENTAL_INTERMEDIATE_TOLERANCE;
      }));
  }

  const API = {
    multiStageFractionCloses,
    spellHitsCloseAcrossMobs,
    sorcererCastStance,
    sorcererSpellElementCandidates,
    sorcererSpellElement,
    fieldDamageLevels,
    isFieldDamageHit,
    FIELD_SERIES_MIN_HITS,
    FIELD_LEVEL_MAX_RATIO,
    gravSanHitInWindow,
    gravSanMultiplierAtTs,
    knightStanceAtTs,
    knightStanceMultiplierAtTs,
    knightStanceMultiplierForStance,
    isKnightStanceKnownAt,
    KNIGHT_PROTECTOR_INCANTATION,
    KNIGHT_BLOOD_RAGE_INCANTATION,
    KNIGHT_PROTECTOR_MULTIPLIER,
    COMBAT_MASTERY_STEPS,
    COMBAT_MASTERY_MAX_STEPS,
    COMBAT_MASTERY_MIN_LEVELS,
    COMBAT_MASTERY_LEVEL_TOLERANCE,
    combatMasteryCeiling,
    VERSION,
    CUTOFF_KEY,
    mobModsRegimeKey,
    PRE_CUTOFF_EXPOSE_WEAKNESS_MANA_LEECH_BONUS,
    ELEMENT_KEYS,
    ELEMENTS,
    SINGLE_TARGET_RUNES,
    IGNORED_RUNE_RE,
    IGNORED_SPELL_RE,
    SINGLE_TARGET_AA_VOCATIONS,
    RUNE_PROFILES,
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
    OMEGA_MULTIPLIER,
    NATURAL_OMEGA_BONUS,
    OMEGA_BONUS_CANDIDATES,
    sessionOmegaMultiplier,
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
    inversePostMultiplierIntervals,
    inverseTerraBurstBonusIntervals,
    BONUS_TIER_ACTIONS,
    isTerraBurstAction,
    isTerraBurstBlock,
    EXECUTIONER_BONUS_LEVELS,
    EXECUTIONER_MAX_TARGETS,
    isExecutionerThrowAction,
    isChainedPenanceAction,
    pierceForElement,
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
