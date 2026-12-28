(function(root) {
  'use strict';

  function clockOf(ts) {
    ts = Number(ts) || 0;
    const h = Math.floor(ts / 3600) % 24;
    const m = Math.floor((ts % 3600) / 60);
    const s = Math.floor(ts % 60);
    return [h, m, s].map(v => String(v).padStart(2, '0')).join(':');
  }

  function normalizeComp(comp) {
    comp = String(comp || '').toLowerCase();
    if (comp === 'arrow' || comp === 'spell' || comp === 'rune' || comp === 'grenade') return comp;
    if (comp.indexOf('unresolved') === 0) return 'unresolved';
    return comp || 'unresolved';
  }

  function publicLineComp(component) {
    const comp = normalizeComp(component && component.comp);
    return comp === 'unresolved' ? ((component && component.id) || 'unresolved_component_1') : comp;
  }

  function gravSanInWindow(gravSanSetup, ts) {
    if (!gravSanSetup || !(gravSanSetup.bonus > 0) || !Number.isFinite(+ts)) return false;
    return (gravSanSetup.windows || []).some(w => +ts >= w.start && +ts <= w.end);
  }

  function preyGravSanNormalizedDamage(hit, gravSanSetup, gravSanActive) {
    if (!hit) return 0;
    let dmg = +hit.dmg || 0;
    if (hit.isPrey) dmg /= 1.25;
    if (gravSanActive !== false && gravSanInWindow(gravSanSetup, hit.ts)) dmg /= (1 + gravSanSetup.bonus);
    if (hit.combatMasteryStep && hit.combatMasteryStep.factor > 1) dmg /= hit.combatMasteryStep.factor;
    if (hit.justiceBonus > 1) dmg /= hit.justiceBonus;
    return dmg;
  }

  function noCritDamage(hit, gravSanSetup, gravSanActive) {
    if (!hit || hit.realCrit) return null;
    return preyGravSanNormalizedDamage(hit, gravSanSetup, gravSanActive);
  }

  function critKeyForLine(comp, actionText) {
    if (comp === 'arrow') return 'physical';
    if (!actionText) return null;
    if (comp === 'spell' || comp === 'rune' || comp === 'grenade') return comp + ':' + actionText;
    return null;
  }

  function lowestOtherComponentCritMultiplier(critSetup, ownKey) {
    const byComponent = (critSetup && critSetup.byComponent) || {};
    let min = null;
    for (const key of Object.keys(byComponent)) {
      if (key === ownKey) continue;
      const v = +byComponent[key];
      if (v > 1 && (min == null || v < min)) min = v;
    }
    return min;
  }

  function rowKeyFor(comp, label) {
    comp = normalizeComp(comp);
    if (comp === 'arrow') return 'arrow|Auto ataque';
    return comp + '|' + (label || comp);
  }

  function avg(values) {
    return values.length ? values.reduce((s, v) => s + (+v || 0), 0) / values.length : 0;
  }

  const BONUS_TIER_ACTIONS = ['exevo ulus tera', 'exevo ulus frigo'];

  function buildTerraBurstTier(kind, hits, parentTurns, context) {
    const totalHits = hits.length;
    const totalEff = hits.reduce((s, l) => s + (+l.dmg || 0), 0);
    let totalBase = 0, baseHits = 0;
    for (const l of hits) if (l.base != null) { totalBase += +l.base || 0; baseHits++; }
    if (baseHits === 0 && totalHits > 0 && context) {
      const gravSanSetup = context.gravSanSetup;
      const critSetup = context.critSetup;
      const first = hits[0] || {};
      const ownKey = critKeyForLine(first.component || first.comp, first.action);
      const fallbackMult = lowestOtherComponentCritMultiplier(critSetup, ownKey) ||
        (critSetup && critSetup.fallback > 1 ? critSetup.fallback : 1);
      for (const l of hits) totalBase += preyGravSanNormalizedDamage(l, gravSanSetup, l.gravSanActive) / fallbackMult;
      baseHits = totalHits;
    }
    const hitsMeanTier = parentTurns ? totalHits / parentTurns : 0;
    const dmgBasePerHitRaw = baseHits > 0 ? totalBase / baseHits : 0;
    const dmgBasePerTurn = Math.round(hitsMeanTier * dmgBasePerHitRaw);
    const dmgEffPerTurn = parentTurns ? Math.round(totalEff / parentTurns) : 0;
    return {
      kind,
      hitsMean: hitsMeanTier,
      dmgBasePerTurn,
      dmgEffPerTurn,
      dmgBasePerHit: Math.round(dmgBasePerHitRaw),
      dmgEffPerHit: totalHits > 0 ? Math.round(totalEff / totalHits) : 0,
      dmgBase: dmgBasePerTurn,
      dmgEff: dmgEffPerTurn,
    };
  }

  function applyTerraBurstTiers(row, context) {
    if (row.kind !== 'spell' || !row._allHits.length || BONUS_TIER_ACTIONS.indexOf(row._allHits[0].action) === -1) return;
    const baseHits = row._allHits.filter(l => l.terraBurstBonusActive !== true);
    const bonusHits = row._allHits.filter(l => l.terraBurstBonusActive === true);
    if (!baseHits.length || !bonusHits.length) return;
    const tierBase = buildTerraBurstTier('tier_base', baseHits, row.turns, context);
    const tierBonus = buildTerraBurstTier('tier_bonus', bonusHits, row.turns, context);
    row.tiers = [tierBase, tierBonus];

    const levelByTurn = new Map();
    for (const l of row._allHits) {
      if (l.terraBurstBonusLevel == null || levelByTurn.has(l.ts)) continue;
      levelByTurn.set(l.ts, l.terraBurstBonusLevel);
    }
    const levelCounts = new Map();
    for (const level of levelByTurn.values()) levelCounts.set(level, (levelCounts.get(level) || 0) + 1);
    const distinctLevels = Array.from(levelCounts.keys());
    if (distinctLevels.length === 1) {
      row.bonusMult = distinctLevels[0];
    } else if (distinctLevels.length > 1) {
      row.bonusMultAmbiguous = true;
      row.bonusMultLevels = distinctLevels.map(level => ({ level, turns: levelCounts.get(level) }));
    }
  }

  const EXECUTIONER_ACTIONS = ['exori amp kor'];

  function applyExecutionerTiers(row, context) {
    if (row.kind !== 'spell' || !row._allHits.length) return;
    const first = row._allHits[0];
    const isExec = EXECUTIONER_ACTIONS.indexOf(first.action) !== -1 ||
      /executioner/i.test(first.actionLabel || '');
    if (!isExec) return;
    const baseHits = row._allHits.filter(l => l.executionerBonusActive !== true);
    const bonusHits = row._allHits.filter(l => l.executionerBonusActive === true);
    if (!baseHits.length || !bonusHits.length) return;
    row.tiers = [
      buildTerraBurstTier('tier_base', baseHits, row.turns, context),
      buildTerraBurstTier('tier_bonus', bonusHits, row.turns, context),
    ];
    const levels = new Set();
    for (const l of row._allHits) if (l.executionerBonusLevel != null) levels.add(l.executionerBonusLevel);
    const distinct = Array.from(levels);
    if (distinct.length === 1) row.bonusMult = distinct[0];
    else if (distinct.length > 1) { row.bonusMultAmbiguous = true; row.bonusMultLevels = distinct.map(level => ({ level })); }
  }

  const MULTI_STAGE_ACTIONS = ['exevo mort ora', 'exori gran mas nia'];

  function applyDeathEchoTiers(row, context) {
    if (row.kind !== 'spell' || !row._allHits.length || MULTI_STAGE_ACTIONS.indexOf(row._allHits[0].action) === -1) return;
    const echoHits = row._allHits.filter(l => l.multiStageStage === 'echo');
    const primaryHits = row._allHits.filter(l => l.multiStageStage !== 'echo');
    if (!primaryHits.length || !echoHits.length) return;
    const tierPrimary = buildTerraBurstTier('tier_primary', primaryHits, row.turns, context);
    const tierEcho = buildTerraBurstTier('tier_echo', echoHits, row.turns, context);
    const echoTierStages = Array.from(new Set(echoHits.map(l => l.multiStageTierStage).filter(v => v != null)));
    if (echoTierStages.length === 1) tierEcho.stage = echoTierStages[0];
    row.tiers = [tierPrimary, tierEcho];
  }

  const BEAM_ACTIONS = ['exevo vis lux', 'exevo gran vis lux', 'exevo max mort'];

  function beamTierDamageValue(hit) {
    const base = +hit.base;
    if (Number.isFinite(base) && base > 0) return base;
    return +hit.dmg || 0;
  }

  function meanBeamTierDamage(hits) {
    if (!hits.length) return null;
    let total = 0, count = 0;
    for (const hit of hits) {
      const value = beamTierDamageValue(hit);
      if (!Number.isFinite(value) || value <= 0) continue;
      total += value;
      count++;
    }
    return count ? total / count : null;
  }

  function sameBeamComponent(a, b) {
    return a && b && a.turnIdx === b.turnIdx && a.componentIdx === b.componentIdx;
  }

  function chooseBeamSideForUnmarked(hit, centralHits, sideHits) {
    const centralSameComponent = centralHits.filter(anchor => sameBeamComponent(anchor, hit));
    const sideSameComponent = sideHits.filter(anchor => sameBeamComponent(anchor, hit));
    let centralPool = centralSameComponent;
    let sidePool = sideSameComponent;

    if (!centralPool.length || !sidePool.length) {
      const centralSameTurn = centralHits.filter(anchor => anchor.turnIdx === hit.turnIdx);
      const sideSameTurn = sideHits.filter(anchor => anchor.turnIdx === hit.turnIdx);
      if (centralSameTurn.length && sideSameTurn.length) {
        centralPool = centralSameTurn;
        sidePool = sideSameTurn;
      }
    }

    if (!centralPool.length || !sidePool.length) {
      centralPool = centralHits;
      sidePool = sideHits;
    }

    const centralSameMob = centralPool.filter(anchor => anchor.mob === hit.mob);
    const sideSameMob = sidePool.filter(anchor => anchor.mob === hit.mob);
    if (centralSameMob.length && !sideSameMob.length) return 'central';
    if (sideSameMob.length && !centralSameMob.length) return 'side';

    const centralMean = meanBeamTierDamage(centralPool);
    const sideMean = meanBeamTierDamage(sidePool);
    if (centralMean == null || sideMean == null) return 'side';

    const value = beamTierDamageValue(hit);
    if (!Number.isFinite(value) || value <= 0) return 'side';
    return Math.abs(value - centralMean) <= Math.abs(value - sideMean) ? 'central' : 'side';
  }

  function applyBeamTiers(row, context) {
    if (row.kind !== 'spell' || !row._allHits.length || BEAM_ACTIONS.indexOf(row._allHits[0].action) === -1) return;
    const centralHits = row._allHits.filter(l => l.beamSide === 'central');
    const sideHits = row._allHits.filter(l => l.beamSide === 'side');
    if (!centralHits.length || !sideHits.length) return;
    for (const hit of row._allHits) {
      if (hit.beamSide === 'central' || hit.beamSide === 'side') continue;
      const inferred = chooseBeamSideForUnmarked(hit, centralHits, sideHits);
      if (inferred === 'central') centralHits.push(hit);
      else if (inferred === 'side') sideHits.push(hit);
      else return;
    }
    if (centralHits.length + sideHits.length !== row._allHits.length) return;
    row.tiers = [
      buildTerraBurstTier('tier_central', centralHits, row.turns, context),
      buildTerraBurstTier('tier_side', sideHits, row.turns, context),
    ];
    row.beamTierCoverageComplete = true;
    const fractions = Array.from(new Set(row._allHits.map(l => l.beamFraction).filter(v => v != null)));
    if (fractions.length === 1) row.beamFraction = fractions[0];
  }

  function buildCounts() {
    return { arrow: 0, spell: 0, rune: 0, grenade: 0, unresolved: 0 };
  }

  function classifyUnified(serverText, localText, opts) {
    if (!root.UnifiedClassificationEngine || typeof root.UnifiedClassificationEngine.classifyUnified !== 'function') {
      throw new Error('UnifiedClassificationEngine nao esta carregado');
    }
    return root.UnifiedClassificationEngine.classifyUnified(serverText, localText, Object.assign({
      mobModsPre: root.MOB_ELEMENT_MODS || null,
      mobModsPost: root.MOB_ELEMENT_MODS_POST_2026_06_16 || null,
      strictLeech: true,
      maxOriginal: 6000,
      useFloat16Mitigation: true,
    }, opts || {}));
  }

  function buildRotationRows(turnTrace, lineFilter, opts) {
    const withTiers = !opts || opts.tiers !== false;
    const context = opts && opts.context;
    const gravSanSetup = context && context.gravSanSetup;
    const critSetup = context && context.critSetup;
    const rowMap = new Map();
    const ensureRow = (comp, label) => {
      const key = rowKeyFor(comp, label);
      if (!rowMap.has(key)) rowMap.set(key, {
        key,
        label: comp === 'arrow' ? 'Auto ataque' : (label || comp),
        kind: comp,
        turns: 0,
        hitsMean: 0,
        dmgBase: 0,
        dmgEff: 0,
        hitsPerTurn: [],
        hitsTimeline: Array(turnTrace.length).fill(0),
        baseDamageTimeline: Array(turnTrace.length).fill(0),
        damageTimeline: Array(turnTrace.length).fill(0),
        _hits: [],
        _base: [],
        _baseHits: [],
        _eff: [],
        _allHits: [],
      });
      return rowMap.get(key);
    };

    for (let i = 0; i < turnTrace.length; i++) {
      const tr = turnTrace[i];
      if (tr.partialEdge) continue;
      const grouped = new Map();
      for (const line of tr.lines || []) {
        const comp = normalizeComp(line.component || line.comp);
        if (comp === 'unresolved') continue;
        if (lineFilter && !lineFilter(line)) continue;
        const label = comp === 'arrow' ? 'Auto ataque' : line.actionLabel || comp;
        const key = rowKeyFor(comp, label);
        if (!grouped.has(key)) grouped.set(key, { comp, label, hits: [], baseDamage: 0, baseHits: 0, damage: 0 });
        const g = grouped.get(key);
        g.hits.push(line);
        g.damage += +line.dmg || 0;
        if (line.base != null) { g.baseDamage += +line.base || 0; g.baseHits++; }
      }
      for (const g of grouped.values()) {
        const row = ensureRow(g.comp, g.label);
        row.hitsTimeline[i] = g.hits.length;
        row.baseDamageTimeline[i] = g.baseDamage;
        row.damageTimeline[i] = g.damage;
        row.hitsPerTurn.push(g.hits.length);
        row._hits.push(g.hits.length);
        row._base.push(g.baseDamage);
        row._baseHits.push(g.baseHits);
        row._eff.push(g.damage);
        row._allHits.push(...g.hits);
      }
    }

    const rank = { arrow: 0, rune: 1, spell: 2, grenade: 3 };
    return Array.from(rowMap.values()).map(row => {
      row.turns = row._hits.length;
      row.hitsMean = avg(row._hits);
      const totalHits = row._hits.reduce((s, v) => s + (+v || 0), 0);
      let totalBase = row._base.reduce((s, v) => s + (+v || 0), 0);
      let totalBaseHits = row._baseHits.reduce((s, v) => s + (+v || 0), 0);
      const totalEff = row._eff.reduce((s, v) => s + (+v || 0), 0);
      if (totalBaseHits === 0 && row._allHits.length && context) {
        const first = row._allHits[0];
        const ownKey = critKeyForLine(first.component || first.comp, first.action);
        const fallbackMult = lowestOtherComponentCritMultiplier(critSetup, ownKey) ||
          (critSetup && critSetup.fallback > 1 ? critSetup.fallback : 1);
        totalBase = row._allHits.reduce((s, l) => s + preyGravSanNormalizedDamage(l, gravSanSetup, l.gravSanActive) / fallbackMult, 0);
        totalBaseHits = row._allHits.length;
      }
      const dmgBasePerHitRaw = totalBaseHits > 0 ? totalBase / totalBaseHits : 0;
      row.dmgBasePerTurn = Math.round(row.hitsMean * dmgBasePerHitRaw);
      row.dmgEffPerTurn = Math.round(avg(row._eff));
      row.dmgBasePerHit = Math.round(dmgBasePerHitRaw);
      row.dmgEffPerHit = totalHits > 0 ? Math.round(totalEff / totalHits) : 0;
      row.dmgBase = row.dmgBasePerTurn;
      row.dmgEff = row.dmgEffPerTurn;
      if (withTiers) { applyTerraBurstTiers(row, context); applyExecutionerTiers(row, context); applyDeathEchoTiers(row, context); applyBeamTiers(row, context); }
      delete row._hits; delete row._base; delete row._baseHits; delete row._eff; delete row._allHits; delete row.key;
      return row;
    }).sort((a, b) => (rank[a.kind] || 9) - (rank[b.kind] || 9) || String(a.label).localeCompare(String(b.label)));
  }

  function buildGravSanRows(turnTrace, context) {
    return buildRotationRows(turnTrace, line => line.gravSanTested && line.gravSanActive === true, { tiers: false, context });
  }

  function buildGravSanComponentStats(turnTrace) {
    let inWindow = 0, active = 0;
    for (const tr of turnTrace) {
      if (tr.partialEdge) continue;
      const seen = new Map();
      for (const line of tr.lines || []) {
        const comp = normalizeComp(line.component || line.comp);
        if (comp === 'unresolved') continue;
        const label = comp === 'arrow' ? 'Auto ataque' : line.actionLabel || comp;
        const key = rowKeyFor(comp, label);
        let entry = seen.get(key);
        if (!entry) { entry = { tested: false, active: false }; seen.set(key, entry); }
        if (line.gravSanTested) entry.tested = true;
        if (line.gravSanTested && line.gravSanActive === true) entry.active = true;
      }
      for (const entry of seen.values()) {
        if (entry.tested) inWindow++;
        if (entry.active) active++;
      }
    }
    return { inWindow, active };
  }

  function castWithoutHitFinder(unified) {
    const facts = unified.facts || {};
    const claimed = new Set();
    for (const turn of unified.turns || []) for (const c of turn.components || []) if (c.action) claimed.add(c.action);
    const actions = ((facts.local && facts.local.spellCasts) || []).filter(c => c.type === 'attack').map(c => ({ comp: 'spell', action: c }))
      .concat(((facts.server && facts.server.runeUses) || []).map(r => ({ comp: 'rune', action: r })))
      .filter(a => !claimed.has(a.action));
    return (turn, turnTs) => {
      if (turn.status !== 'resolved' || (turn.components || []).some(c => c.comp !== 'arrow')) return null;
      const found = actions.find(a => a.action.ts >= turnTs && a.action.ts <= turnTs + 1);
      return found
        ? { comp: found.comp, ts: found.action.ts, label: (found.action.profile && found.action.profile.label) || found.action.text || found.action.name }
        : null;
    };
  }

  function adaptUnifiedForClassifierUi(unified) {
    if (!unified || unified.error) {
      return { error: unified && unified.error || 'unified_empty_result', unifiedSource: unified };
    }

    const context = unified._context;
    const gravSanSetup = context && context.gravSanSetup;
    const hitPerkIsAlpha = root.UnifiedFormulas.hitPerkIsAlpha(context);
    const grenadeCastTimestamps = ((unified.facts && unified.facts.local && unified.facts.local.grenadeCasts) || [])
      .map(c => +c.ts).filter(Number.isFinite);
    const findCastWithoutHit = castWithoutHitFinder(unified);
    const rawTurns = unified.turns || [];
    const turns = rawTurns.filter(turn => !(turn && turn.partialEdgeMissingEvidence));
    const turnTrace = turns.map((turn, index) => {
      const lines = [];
      const counts = buildCounts();
      let damage = 0;
      let spell = null;
      let rune = null;
      let gren = null;

      const components = turn.components || [];
      for (let componentIdx = 0; componentIdx < components.length; componentIdx++) {
        const component = components[componentIdx];
        const normComp = normalizeComp(component.comp || component.kind);
        const lineComp = publicLineComp(component);
        const label = component.actionLabel || component.label || '';
        if (normComp === 'spell' && !spell) spell = label;
        if (normComp === 'rune' && !rune) rune = label;
        if (normComp === 'grenade' && !gren) gren = label;

        for (const h of component.hits || []) {
          const dmg = +h.dmg || 0;
          damage += dmg;
          if (normComp in counts) counts[normComp]++;
          const reason = component.reason || turn.reason || (turn.chosen && turn.chosen.reason) || null;
          lines.push({
            mob: h.mob,
            dmg,
            base: noCritDamage(h, gravSanSetup, component.gravSanActive),
            isPrey: !!h.isPrey,
            combatMasteryStep: h.combatMasteryStep || null,
            comp: lineComp,
            component: normComp,
            correctedComponent: normComp,
            turnIdx: turn.idx || index + 1,
            componentIdx,
            action: (component.action && component.action.text) || null,
            actionLabel: label,
            ok: !!h.overkill,
            overkill: !!h.overkill,
            ts: Number.isFinite(+h.ts) ? +h.ts : +turn.ts || 0,
            clock: h.clock || clockOf(Number.isFinite(+h.ts) ? +h.ts : +turn.ts || 0),
            seq: Number.isFinite(+h.seq) ? +h.seq : lines.length + 1,
            type: h.realCrit || h.lowBlow ? 'crit' : (h.type || ''),
            lowBlow: !!h.lowBlow,
            savageBlow: !!h.savageBlow,
            realCrit: !!h.realCrit,
            onslaught: !!h.onslaught,
            exposeWeakness: !!h.exposeWeakness,
            omegaActive: !!h.omegaActive && !hitPerkIsAlpha,
            alphaActive: !!h.omegaActive && hitPerkIsAlpha,
            terraBurstBonusActive: h.terraBurstBonusActive === undefined ? null : h.terraBurstBonusActive,
            terraBurstBonusLevel: (component.deterministic && component.deterministic.terraBurstBonusLevel) || null,
            executionerBonusActive: h.executionerBonusActive === undefined ? null : h.executionerBonusActive,
            executionerBonusLevel: (component.deterministic && component.deterministic.executionerBonusLevel) || null,
            beamSide: h.beamSide === undefined ? null : h.beamSide,
            beamFraction: (component.deterministic && component.deterministic.beamFraction) || null,
            beamElement: (component.deterministic && component.deterministic.beamElement) || null,
            multiStageStage: h.multiStageStage || null,
            multiStageTierStage: h.multiStageTierStage != null ? h.multiStageTierStage : null,
            gravSanActive: component.gravSanActive === undefined ? null : component.gravSanActive,
            gravSanTested: !!component.gravSanTested,
            reason,
            experimentalReason: reason,
            countsAsHit: h.countsAsHit,
          });
        }
      }

      lines.sort((a, b) => (a.ts - b.ts) || ((a.seq || 0) - (b.seq || 0)));
      const turnTs = Number.isFinite(+turn.ts) ? +turn.ts : (lines[0] ? lines[0].ts : 0);
      const grenadeCastInTurn = grenadeCastTimestamps.some(ts => ts >= turnTs && ts <= turnTs + 1);
      return {
        idx: turn.idx || index + 1,
        ts: turnTs,
        clock: turn.clock || clockOf(turn.ts),
        partialEdge: !!turn.partialEdge,
        partialEdgeMissingEvidence: !!turn.partialEdgeMissingEvidence,
        counts,
        damage,
        mobsHit: lines.length,
        lines,
        rpComponentLines: lines,
        spell,
        rune,
        gren,
        grenadeCastInTurn,
        castWithoutHit: findCastWithoutHit(turn, turnTs),
        stanceConversion: turn.stanceConversion || null,
        unifiedStatus: turn.status,
        unifiedReason: turn.reason || null,
        experimentalEvidence: {
          ts: turn.ts,
          lines,
          isRpRegime: unified.vocation === 'paladin',
          uniqueBossTarget: !!((turn.components || []).some(c => c && c.hits && c.hits.some(h => h && h.uniqueBossTarget))),
          spellCast: ((turn.components || []).find(c => c && c.comp === 'spell') || {}).action || null,
          runeUse: ((turn.components || []).find(c => c && c.comp === 'rune') || {}).action || null,
          grenadeCast: ((turn.components || []).find(c => c && c.comp === 'grenade') || {}).action || null,
        },
      };
    });

    const rows = buildRotationRows(turnTrace, null, { tiers: true, context });
    const gravSanRows = buildGravSanRows(turnTrace, context);
    const gravSanComponentStats = buildGravSanComponentStats(turnTrace);

    const temporalSeries = turnTrace.map((tr, i) => ({
      idx: tr.idx || i + 1,
      ts: tr.ts,
      relTime: i,
      mobsHit: tr.mobsHit || 0,
      components: tr.counts || buildCounts(),
      damage: tr.damage || 0,
    }));

    const visibleTurns = turnTrace.filter(t => !t.partialEdge);
    const firstTs = turnTrace.length ? turnTrace[0].ts : 0;
    const lastTs = turnTrace.length ? turnTrace[turnTrace.length - 1].ts : 0;
    const turnDayOffset = turn => {
      const hit = (turn && turn.hits || []).find(h => Number.isFinite(h.ordTs) && Number.isFinite(h.ts));
      return hit ? Math.round((hit.ordTs - hit.ts) / 86400) : 0;
    };
    const elapsedDays = turns.length > 1 ? turnDayOffset(turns[turns.length - 1]) - turnDayOffset(turns[0]) : 0;
    const classifiedSeconds = turnTrace.length > 1 ? Math.max(1, lastTs - firstTs + 86400 * elapsedDays) : 2;
    const mkMetric = (expected, hit) => ({
      expected,
      hit,
      lost: Math.max(0, expected - hit),
      pct: expected ? (hit / expected) * 100 : 0,
      perHour: classifiedSeconds ? hit / (classifiedSeconds / 3600) : 0,
      classifiedSeconds,
      firstTs,
      lastTs,
    });

    const aaExpected = visibleTurns.length;
    const aaHit = visibleTurns.filter(t => t.counts && t.counts.arrow > 0).length;
    const srExpected = visibleTurns.length;
    const srHit = visibleTurns.filter(t => t.counts && (t.counts.spell > 0 || t.counts.rune > 0 || t.counts.grenade > 0 || t.grenadeCastInTurn || t.castWithoutHit)).length;

    return {
      player: unified.selectedSpeaker || 'Unified',
      damageSpells: rows.filter(r => r.kind === 'spell').map(r => r.label),
      grenadeSpells: rows.filter(r => r.kind === 'grenade').map(r => r.label),
      rows,
      gravSanRows,
      gravSanComponentCount: gravSanComponentStats.inWindow,
      gravSanComponentsUsed: gravSanComponentStats.active,
      gravSanBonus: (gravSanSetup && +gravSanSetup.bonus) || 0,
      sorcererStance: unified.sorcererStanceSetup || null,
      turnTrace,
      temporalSeries,
      aaUptime: mkMetric(aaExpected, aaHit),
      spellRuneUptime: mkMetric(srExpected, srHit),
      excludedTurns: rawTurns.filter(t => t && (t.partialEdge || t.partialEdgeMissingEvidence)).length,
      totalTurns: turnTrace.length,
      unifiedVisual: true,
      unifiedSource: unified,
    };
  }

  function classifyWithLocalChat(serverText, localText, opts) {
    const unified = classifyUnified(serverText, localText, opts);
    const compat = adaptUnifiedForClassifierUi(unified);
    root.__lastUnifiedResult = unified;
    root.__lastClassifierResult = compat;
    return compat;
  }

  function clsDetailComponentLabel(hit, turn) {
    const comp = hit && (hit.component || hit.comp);
    if (String(hit && hit.comp || '').indexOf('unresolved_component_') === 0 || comp === 'unresolved') {
      const id = String(hit && hit.comp || 'unresolved_component_1').replace(/^unresolved_component_/, '') || '1';
      const rawReason = (hit && (hit.reason || hit.experimentalReason)) || (turn && turn.unifiedReason) || 'missing_mechanical_resolution';
      const reason = /^(mechanical_|missing_)/.test(String(rawReason)) ? rawReason : 'missing_mechanical_resolution:' + rawReason;
      return 'Componente não resolvido ' + id + ' (' + reason + ')';
    }
    if (comp === 'arrow') return 'auto ataque';
    if (comp === 'spell') return hit && hit.actionLabel || (turn && turn.spell) || 'spell';
    if (comp === 'rune') return hit && hit.actionLabel || (turn && turn.rune) || 'rune';
    if (comp === 'grenade') return hit && hit.actionLabel || (turn && turn.gren) || 'grenade';
    return comp || '';
  }

  root.UnifiedMainClassifier = Object.freeze({
    classifyUnified,
    adaptUnifiedForClassifierUi,
    classifyWithLocalChat,
    clsDetailComponentLabel,
  });
  root.classifyWithLocalChat = classifyWithLocalChat;
  root.clsDetailComponentLabel = clsDetailComponentLabel;
})(typeof globalThis !== 'undefined' ? globalThis : window);
