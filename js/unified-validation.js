(function(root) {
  'use strict';

  const {
    AMBIGUOUS_GRENADE_CAST,
    normalizeName,
    isMainHit,
    intersectInterval,
    mean,
    critKeyForBlock,
    physicalOriginalInterval,
    intersectIntervalTol,
    sortedUnique,
    isTerraBurstBlock,
    isChainSpellAction,
    elementalOriginalCandidates,
    omegaActiveForHit,
    intersectSets,
    elementalStateKey,
    gravSanHitInWindow,
    leechFollowsShownDamage,
    tsToClock,
    leechValueToleranceForN,
    ELEMENTAL_CLUSTER_MAX_TOLERANCE,
    ELEMENTAL_CLUSTER_MIN_TOLERANCE,
    ELEMENTAL_CLUSTER_RATIO,
    PHYSICAL_INTERSECTION_TOLERANCE,
    SPELL_LEECH_BONUS_CANDIDATES,
    TERRA_BURST_BONUS_LEVELS,
    ELEMENTS,
    CUTOFF_KEY,
    PRE_CUTOFF_EXPOSE_WEAKNESS_MANA_LEECH_BONUS,
    sorcererSpellElement,
    sorcererSpellElementCandidates,
    multiStageFractionCloses,
    isBeamAction,
    componentCritState,
    elementalBlockTolerance,
    hitPerkSessionActive,
    COMBAT_MASTERY_STEPS,
    COMBAT_MASTERY_MAX_STEPS,
  } = root.UnifiedFormulas;

  const {
    areaFactor,
    realDamageIntervalFromLeech,
    expectedLeech,
    canUseLeechAsHardReject,
    canScoreLeech,
    leechDamageBasis,
    leechSetupConfidence,
  } = root.UnifiedSetupInference;

  const SessionContext = root.UnifiedSessionContext;
  function effectiveLifeLeech(hit, setup) {
    const base = setup && setup.lifeBase ? setup.lifeBase : 0;
    const withMinor = setup && setup.vampiricMob
      && normalizeName(hit.mob) === normalizeName(setup.vampiricMob)
      ? base + (setup.vampiricBonus || 0)
      : base;
    const bountyLifeBonus = hit && hit.bountyTalisman
      && setup && setup.bountyTalismanLifeConfidence !== 'unknown'
      && setup.bountyTalismanLifeBonus > 0
      ? setup.bountyTalismanLifeBonus
      : 0;
    return root.UnifiedFormulas.applyBountyLifeLeech(withMinor, bountyLifeBonus);
  }
  function effectiveManaLeech(hit, setup) {
    const base = setup && setup.manaBase ? setup.manaBase : 0;
    if (!setup || !setup.voidsMob) return base;
    return normalizeName(hit.mob) === normalizeName(setup.voidsMob) ? base + (setup.voidsBonus || 0) : base;
  }

  function bountyDamageBasisUnknown(hit, context) {
    if (!hit || !hit.bountyTalisman || leechFollowsShownDamage(context)) return false;
    const damage = context && context.bountyTalismanSetup && context.bountyTalismanSetup.damage;
    return !(damage && damage.confidence !== 'unknown' && damage.multiplier > 0);
  }

  const BOUNTY_DAMAGE_MIN_MULTIPLIER = 1 + root.UnifiedFormulas.bountyTalismanBonusForLevel(0);
  function bountyUnknownManaCeilingRefutesN(hit, setup, n, block, context) {
    if (!bountyDamageBasisUnknown(hit, context) || hit.overkill || !(n >= 1)) return false;
    const observed = +hit.manaLeech || 0;
    if (!(observed > 0)) return false;
    const pending = context && context.bountyTalismanSetup && context.bountyTalismanSetup.damage;
    const ceilingBasis = leechDamageBasis(hit, context, true) / BOUNTY_DAMAGE_MIN_MULTIPLIER / (pending && pending.elite ? root.UnifiedFormulas.BOUNTY_ELITE_MULTIPLIER : 1);
    if (!(ceilingBasis > 0)) return false;
    const rates = leechEffectiveRateCandidates(setup, 'mana', block, hit, context);
    if (!rates.length) return false;
    return rates.every(cand => {
      const ceiling = expectedLeech(ceilingBasis, cand.rate, n);
      return ceiling != null && observed > ceiling + leechValueToleranceForN(n, ceiling);
    });
  }

  function bountyLifeLevelUnknown(hit, setup) {
    if (!hit || !hit.bountyTalisman) return false;
    return !(setup && setup.bountyTalismanLifeConfidence
      && setup.bountyTalismanLifeConfidence !== 'unknown'
      && setup.bountyTalismanLifeBonus > 0);
  }

  function hitLeechFit(hit, setup, n, block, context) {
    if (!isMainHit(hit)) return { usable: false, ok: true, reason: 'not_main_hit' };
    const life = +hit.lifeLeech || 0;
    const mana = +hit.manaLeech || 0;
    if (!(life > 0) && !(mana > 0)) return { usable: false, ok: true, reason: 'no_positive_leech_or_cap' };
    if (bountyDamageBasisUnknown(hit, context)) {
      return bountyUnknownManaCeilingRefutesN(hit, setup, n, block, context)
        ? { usable: true, ok: false, n, reason: 'bounty_unknown_mana_ceiling_refutes_n' }
        : { usable: false, ok: true, reason: 'bounty_damage_basis_unknown' };
    }
    if (!setup || (!(setup.lifeBase > 0) && !(setup.manaBase > 0))) return { usable: false, ok: true, reason: 'leech_setup_unknown' };

    const officialFit = hitAcceptsLeechNAnyOfficialRate(hit, setup, n, block, context);
    if (officialFit.usable) {
      return {
        usable: true,
        ok: !!officialFit.ok,
        cappedLow: !!officialFit.cappedLow,
        neutral: !!officialFit.neutral,
        n,
        official: officialFit,
        reason: officialFit.ok ? 'official_rate_accepts_n' : (officialFit.cappedLow ? 'official_rate_capped_low_neutral' : 'official_rate_rejects_n'),
      };
    }

    const out = { usable: true, ok: true, n, channels: {}, interval: null };
    const lifeRate = effectiveLifeLeech(hit, setup);
    const manaRate = effectiveManaLeech(hit, setup);

    if (life > 0 && lifeRate > 0 && !bountyLifeLevelUnknown(hit, setup)) {
      if (hit.overkill) out.channels.life = { interval: realDamageIntervalFromLeech(life, lifeRate, n) };
      else {
        const expected = expectedLeech(hit.dmg, lifeRate, n);
        out.channels.life = { expected, observed: life, ok: expected != null && expected === life };
      }
    }
    if (mana > 0 && manaRate > 0) {
      if (hit.overkill) out.channels.mana = { interval: realDamageIntervalFromLeech(mana, manaRate, n) };
      else {
        const expected = expectedLeech(hit.dmg, manaRate, n);
        out.channels.mana = { expected, observed: mana, ok: expected != null && expected === mana };
      }
    }

    if (hit.overkill) {
      let iv = null;
      if (out.channels.life && out.channels.life.interval) iv = intersectInterval(iv, out.channels.life.interval);
      if (out.channels.mana && out.channels.mana.interval) iv = intersectInterval(iv, out.channels.mana.interval);
      if (!iv) {
        const hadBoth = !!(out.channels.life && out.channels.mana);
        iv = (out.channels.life && out.channels.life.interval) || (out.channels.mana && out.channels.mana.interval) || null;
        if (hadBoth) out.channelIntersectionFailed = true;
      }
      out.interval = iv;
      out.ok = !!iv && (!(hit.dmg > 0) || hit.dmg <= iv[1]) && !out.channelIntersectionFailed;
    } else {
      const checks = [];
      if (out.channels.life && out.channels.life.expected != null) checks.push(out.channels.life.ok);
      if (out.channels.mana && out.channels.mana.expected != null) checks.push(out.channels.mana.ok);
      out.ok = checks.length ? checks.every(Boolean) : true;
    }
    return out;
  }

  function resetConsolidatedActions(context) {
    if (!context) return;
    context.consolidatedGrenadeCasts = new Set();
    context.consolidatedSpellCasts = new Set();
    context.consolidatedRuneUses = new Set();
  }

  function registerConsolidatedActions(context, blocks) {
    if (!context) return;
    for (const b of blocks || []) {
      if (!b || !b.action) continue;
      if (b.comp === 'grenade' && context.consolidatedGrenadeCasts) context.consolidatedGrenadeCasts.add(b.action);
      if (b.comp === 'spell' && context.consolidatedSpellCasts) context.consolidatedSpellCasts.add(b.action);
      if (b.comp === 'rune' && context.consolidatedRuneUses) context.consolidatedRuneUses.add(b.action);
    }
  }

  function actionsNearTurn(turn, facts, context) {
    const firstTs = Math.min(...turn.hits.map(h => h.ts));
    const lastTs = Math.max(...turn.hits.map(h => h.ts));
    const consumedSpells = context && context.consolidatedSpellCasts;
    const consumedRunes = context && context.consolidatedRuneUses;
    const spellCasts = facts.local.spellCasts.filter(c =>
      c.ts >= firstTs - 1
      && c.ts <= lastTs + 1
      && !(consumedSpells && consumedSpells.has(c)));
    const runeUses = facts.server.runeUses.filter(r =>
      r.ts >= firstTs - 1
      && r.ts <= lastTs + 1
      && !r.ignored
      && r.profile
      && r.profile.element !== 'unknown'
      && (r.profile.topology === 'single' || r.profile.topology === 'area')
      && !(consumedRunes && consumedRunes.has(r)));
    const consumed = context && context.consolidatedGrenadeCasts;
    const preassigned = context && context.preassignedGrenadeCasts;
    const grenadeCasts = facts.local.grenadeCasts.filter(c => {
      if (preassigned && preassigned.has(c)) {
        const owner = preassigned.get(c);
        if (owner === AMBIGUOUS_GRENADE_CAST || owner !== turn.ts) return false;
      }
      if (consumed && consumed.has(c)) return false;
      const impactLo = c.ts + 2, impactHi = c.ts + 4;
      return turn.hits.some(h => h.ts >= impactLo && h.ts <= impactHi);
    });
    return { spellCasts, runeUses, grenadeCasts };
  }

  function possibleShapes(actions, lastResort) {
    const base = lastResort ? [['arrow', 'grenade', 'spell']] : [
      ['arrow'], ['spell'], ['rune'], ['grenade'],
      ['arrow', 'spell'], ['arrow', 'rune'], ['arrow', 'grenade'],
      ['grenade', 'spell'], ['grenade', 'rune'],
      ['spell', 'grenade'], ['rune', 'grenade'],
      ['grenade', 'arrow', 'spell'], ['grenade', 'arrow', 'rune'],
      ['arrow', 'spell', 'grenade'], ['arrow', 'rune', 'grenade'],
    ];
    return base.filter(shape => {
      if (shape.includes('spell') && !actions.spellCasts.length) return false;
      if (shape.includes('rune') && !actions.runeUses.length) return false;
      if (shape.includes('grenade') && !actions.grenadeCasts.length) return false;
      return true;
    });
  }

  function segmentations(n, k) {
    const out = [];
    function rec(start, partsLeft, cuts) {
      if (partsLeft === 1) { out.push(cuts.concat(n)); return; }
      for (let end = start + 1; end <= n - partsLeft + 1; end++) rec(end, partsLeft - 1, cuts.concat(end));
    }
    rec(0, k, []);
    return out;
  }

  const GUIDED_MIN_HITS = 6;
  const GUIDED_MAG_TOLERANCE = 0.15;
  const GUIDED_LEECH_TOLERANCE = 0.25;
  const GUIDED_DETERMINISM_TOLERANCE = 0.01;
  const GUIDED_SLACK = 1;

  function guidedCritStateOf(h) {
    if (h.overkill) return 'overkill';
    return (componentCritState(h) ? 'c' : 'n') + (h.onslaught ? 'O' : '');
  }

  function guidedLeechRatioOf(h) {
    if (h.overkill) return null;
    const total = (+h.lifeLeech || 0) + (+h.manaLeech || 0);
    if (!(h.dmg > 0) || !(total > 0)) return null;
    return total / h.dmg;
  }

  function guidedRevertedBreak(a, b) {
    const ea = a && a.evidence && a.evidence.elemental;
    const eb = b && b.evidence && b.evidence.elemental;
    if (!ea || !eb) return null;
    let sawAxis = false;
    for (const el of ELEMENTS) {
      if (el === 'physical') continue;
      const ca = ea[el], cb = eb[el];
      if (!ca || !cb || !ca.known || !cb.known) continue;
      if (!ca.originals || !ca.originals.length || !cb.originals || !cb.originals.length) continue;
      sawAxis = true;
      if (intersectSets([ca.originals, cb.originals], 0).length) return false;
    }
    return sawAxis ? true : null;
  }

  function guidedCutPositions(hits, actions) {
    const n = hits.length;
    if (n < GUIDED_MIN_HITS) return null;
    const positions = new Set();
    const mark = pos => { if (pos >= 1 && pos <= n - 1) positions.add(pos); };

    const lastSeenByMob = new Map();
    for (let i = 0; i < n; i++) {
      const cur = hits[i];
      const mob = normalizeName(cur.mob);
      const prevSameMob = lastSeenByMob.get(mob);
      if (i >= 1) {
        const prevAny = hits[i - 1];
        const revBreak = (!prevAny.overkill && !cur.overkill) ? guidedRevertedBreak(prevAny, cur) : null;
        if (revBreak === true) mark(i);
        else if (revBreak === null && prevSameMob && !prevSameMob.overkill && !cur.overkill) {
          const ma = +prevSameMob.dmg, mb = +cur.dmg;
          if (ma > 0 && mb > 0 && Math.max(ma, mb) / Math.min(ma, mb) - 1 > GUIDED_MAG_TOLERANCE) mark(i);
        }
        const a = hits[i - 1];
        const ca = guidedCritStateOf(a), cb = guidedCritStateOf(cur);
        if (ca !== cb && ca !== 'overkill' && cb !== 'overkill') mark(i);
        const la = guidedLeechRatioOf(a), lb = guidedLeechRatioOf(cur);
        if (la != null && lb != null) {
          const base = Math.max(la, lb);
          if (base > 0 && Math.abs(la - lb) / base > GUIDED_LEECH_TOLERANCE) mark(i);
        }
      }
      lastSeenByMob.set(mob, cur);
    }

    const casts = []
      .concat(actions && actions.spellCasts || [], actions && actions.runeUses || [], actions && actions.grenadeCasts || []);
    for (const cast of casts) {
      const castSeq = +cast.seq || 0;
      if (!(castSeq > 0)) continue;
      for (let i = 0; i < n; i++) {
        if ((+hits[i].seq || 0) > castSeq) { mark(i); break; }
      }
    }

    const lastByMobDet = new Map();
    for (let i = 0; i < n; i++) {
      const cur = hits[i];
      if (cur.overkill) continue;
      const mob = normalizeName(cur.mob);
      const prev = lastByMobDet.get(mob);
      if (prev && guidedRevertedBreak(prev.hit, cur) === null) {
        const ma = +prev.dmg, mb = +cur.dmg;
        if (ma > 0 && mb > 0 && Math.max(ma, mb) / Math.min(ma, mb) - 1 <= GUIDED_DETERMINISM_TOLERANCE) mark(prev.idx);
      }
      lastByMobDet.set(mob, { idx: i, dmg: cur.dmg, overkill: cur.overkill, hit: cur });
    }

    for (let i = 0; i < n; i++) {
      if (!hits[i].overkill) continue;
      mark(i);
      mark(i + 1);
    }

    mark(1);
    mark(n - 1);

    const withSlack = new Set();
    for (const p of positions) {
      for (let d = -GUIDED_SLACK; d <= GUIDED_SLACK; d++) {
        const q = p + d;
        if (q >= 1 && q <= n - 1) withSlack.add(q);
      }
    }
    return [...withSlack].sort((a, b) => a - b);
  }

  function cutsFromPositions(positions, n, k) {
    if (k <= 1) return [[n]];
    const need = k - 1;
    const out = [];
    (function rec(start, acc) {
      if (acc.length === need) { out.push(acc.concat(n)); return; }
      for (let i = start; i <= positions.length - (need - acc.length); i++) rec(i + 1, acc.concat(positions[i]));
    })(0, []);
    return out;
  }

  function candidateFromShape(turn, shape, cuts) {
    let start = 0;
    const components = [];
    for (let i = 0; i < shape.length; i++) {
      const end = cuts[i];
      components.push({ comp: shape[i], start, end, hits: turn.hits.slice(start, end) });
      start = end;
    }
    return { shape, cuts, components };
  }

  function grenadeCandidateWindowInvalid(candidate, actions, context) {
    for (const block of candidate.components) {
      if (block.comp !== 'grenade') continue;
      const action = chooseActionForComponent('grenade', block.hits, actions);
      if (!action) return true;
      const okImpact = block.hits.every(h => h.ts >= action.ts + 2 && h.ts <= action.ts + 4);
      if (!okImpact) return true;
      const timestamps = [...new Set(block.hits.map(h => Number.isFinite(h.ordTs) ? h.ordTs : h.ts))]
        .sort((a, b) => a - b);
      if (!(timestamps.length === 1 || (timestamps.length === 2 && timestamps[1] - timestamps[0] === 1))) return true;
      if (timestamps.length === 2) {
        const setup = context && context.leechSetup;
        if (!setup || (!(setup.lifeBase > 0) && !(setup.manaBase > 0))) return true;
      }
      if (!validateCritHomogeneity(block).ok) return true;
    }
    return false;
  }

  function chooseActionForComponent(comp, hits, actions) {
    if (comp === 'spell') {
      const stageCastTs = sortedUnique(hits.map(h => h.multiStageCastTs).filter(ts => ts != null));
      if (stageCastTs.length === 1) {
        const originCast = actions.spellCasts.find(a => a.ts === stageCastTs[0]);
        if (originCast) return originCast;
      }
      const centerTs = Math.round(mean(hits.map(h => h.ts)));
      const sorted = actions.spellCasts.slice().sort((a, b) =>
        Math.abs(a.ts - centerTs) - Math.abs(b.ts - centerTs)
        || a.ts - b.ts
        || (a.seq || 0) - (b.seq || 0));
      return sorted[0] || null;
    }
    if (comp === 'rune') {
      const main = (hits || []).filter(isMainHit);
      const firstSeq = main.length ? Math.min.apply(null, main.map(h => h.seq || 0)) : null;
      const firstTs = main.length ? Math.min.apply(null, main.map(h => h.ts || 0)) : null;
      const beforeFirst = firstSeq == null ? [] : actions.runeUses.filter(r => (r.seq || 0) < firstSeq);
      if (beforeFirst.length) {
        beforeFirst.sort((a, b) => (firstSeq - (a.seq || 0)) - (firstSeq - (b.seq || 0)) || Math.abs((a.ts || firstTs) - firstTs) - Math.abs((b.ts || firstTs) - firstTs));
        return beforeFirst[0] || null;
      }
      const centerTs = Math.round(mean((hits || []).map(h => h.ts)));
      const sorted = actions.runeUses.slice()
        .sort((a, b) => Math.abs(a.ts - centerTs) - Math.abs(b.ts - centerTs) || a.ts - b.ts);
      return sorted[0] || null;
    }
    if (comp === 'grenade') {
      const sorted = actions.grenadeCasts.slice().sort((a, b) => {
        const da = Math.min(...hits.map(h => Math.min(Math.abs(h.ts - (a.ts + 2)), Math.abs(h.ts - (a.ts + 3)), Math.abs(h.ts - (a.ts + 4)))));
        const db = Math.min(...hits.map(h => Math.min(Math.abs(h.ts - (b.ts + 2)), Math.abs(h.ts - (b.ts + 3)), Math.abs(h.ts - (b.ts + 4)))));
        return da - db || b.ts - a.ts;
      });
      return sorted[0] || null;
    }
    return null;
  }

  function isSingleTargetAction(comp, action) {
    if (comp === 'rune') return action && action.profile && action.profile.topology === 'single';
    if (comp === 'spell') return action && action.profile && action.profile.topology === 'single';
    if (comp === 'grenade') return false;
    return false;
  }

  function validateRuneUsingBoundary(block, action, actions) {
    if (!block || block.comp !== 'rune' || !action) return { ok: true };
    const main = (block.hits || []).filter(isMainHit);
    if (!main.length) return { ok: true };

    const beforeOrAt = main.filter(h => !((h.seq || 0) > (action.seq || 0)));
    if (beforeOrAt.length) {
      return {
        ok: false,
        rule: 'M-017/M-018/M-018a',
        reason: 'rune_component_contains_hits_before_using_line',
        actionClock: action.clock,
        actionSeq: action.seq,
        beforeCount: beforeOrAt.length,
        firstBeforeClock: beforeOrAt[0] && beforeOrAt[0].clock,
      };
    }

    const lastSeq = Math.max.apply(null, main.map(h => h.seq || 0));
    const crossing = (actions && actions.runeUses || []).filter(r => (r.seq || 0) > (action.seq || 0) && (r.seq || 0) < lastSeq);
    if (crossing.length) {
      return {
        ok: false,
        rule: 'M-017/M-018a',
        reason: 'rune_component_crosses_later_using_line',
        actionClock: action.clock,
        nextRuneClock: crossing[0] && crossing[0].clock,
      };
    }
    return { ok: true };
  }


  function validateCritHomogeneity(block) {
    const clean = block.hits.filter(h => !h.virtual && !h.zeroDamageDodge);
    if (clean.length < 2) return { ok: true };
    const first = componentCritState(clean[0]);
    const mixed = clean.some(h => componentCritState(h) !== first);
    return mixed ? { ok: false, rule: 'D-007/S-008', reason: 'mixed_crit_state' } : { ok: true };
  }

  const EMPTY_OMEGA_SET = Object.freeze(new Set());

  function withOmegaAssignment(context, scope, marked, fn) {
    return SessionContext.withHitScopeField(context, '_omegaAssignment', { scope, marked }, fn);
  }

  function findOmegaAssignmentByLevel(hits, candidatesOf, reaches, levelsOf, hullOf, allowUnmarked) {
    const rows = [];
    for (const h of hits) {
      const no = candidatesOf(h, false);
      if (!no) return null;
      rows.push({ hit: h, no, yes: candidatesOf(h, true) });
    }
    if (!rows.length) return null;
    let minLevel = -Infinity;
    let maxLevel = Infinity;
    if (hullOf) {
      for (const r of rows) {
        const a = hullOf(r.no);
        let lo = a[0], hi = a[1];
        if (r.yes) {
          const b = hullOf(r.yes);
          if (b[0] < lo) lo = b[0];
          if (b[1] > hi) hi = b[1];
        }
        if (lo > minLevel) minLevel = lo;
        if (hi < maxLevel) maxLevel = hi;
      }
      if (minLevel > maxLevel) return null;
    }
    const levels = new Set();
    for (const r of rows) {
      for (const v of levelsOf(r.no)) if (v >= minLevel && v <= maxLevel) levels.add(v);
      if (r.yes) for (const v of levelsOf(r.yes)) if (v >= minLevel && v <= maxLevel) levels.add(v);
    }
    const found = [];
    for (const o of [...levels].sort((a, b) => a - b)) {
      const marked = new Set();
      let ok = true;
      for (const r of rows) {
        if (reaches(r.no, o)) continue;
        if (r.yes && reaches(r.yes, o)) { marked.add(r.hit); continue; }
        ok = false; break;
      }
      if (ok && (marked.size || allowUnmarked)) found.push(marked);
    }
    if (!found.length) return null;
    const min = Math.min(...found.map(m => m.size));
    const minimal = found.filter(m => m.size === min);
    const key = m => [...m].map(h => h.seq).sort((a, b) => a - b).join(',');
    const first = key(minimal[0]);
    const byKey = new Map();
    for (const m of found) if (!byKey.has(key(m))) byKey.set(key(m), m);
    return { marked: minimal[0], tied: minimal.some(m => key(m) !== first), candidates: [...byKey.values()] };
  }

  function validatePhysicalBlock(block, context) {
    const base = validatePhysicalBlockUnderAssignment(block, context);
    if (base.ok || !hitPerkSessionActive(context)) return base;
    if (base.reason !== 'physical_intersection_empty') return base;
    const hits = block.hits.filter(h => !h.overkill && !h.zeroDamageDodge);
    if (hits.length < 2) return base;
    const intervalsByHit = new Map();
    const intervalOf = (hit, marked) => {
      let pair = intervalsByHit.get(hit);
      if (pair === undefined) {
        pair = [undefined, undefined];
        intervalsByHit.set(hit, pair);
      }
      const slot = marked ? 1 : 0;
      if (pair[slot] !== undefined) return pair[slot];
      const ev = withOmegaAssignment(context, new Set([hit]), marked ? new Set([hit]) : EMPTY_OMEGA_SET,
        () => SessionContext.withHitScopeField(context, '_activeCritKey', critKeyForBlock(block), () => physicalOriginalInterval(hit, context)));
      pair[slot] = ev && ev.known && ev.interval ? ev.interval : null;
      return pair[slot];
    };
    for (const tolerance of [0, PHYSICAL_INTERSECTION_TOLERANCE]) {
      const found = findOmegaAssignmentByLevel(
        hits,
        intervalOf,
        (iv, o) => o >= iv[0] - tolerance && o <= iv[1] + tolerance,
        iv => [iv[0], iv[1]],
        iv => [iv[0] - tolerance, iv[1] + tolerance],
      );
      if (!found) continue;
      if (found.tied) return base;
      const retry = withOmegaAssignment(context, new Set(hits), found.marked,
        () => validatePhysicalBlockUnderAssignment(block, context));
      if (retry.ok) return Object.assign(retry, { omegaHits: found.marked });
    }
    return base;
  }

  function validatePhysicalBlockUnderAssignment(block, context) {
    return SessionContext.withHitScopeField(context, '_activeCritKey', critKeyForBlock(block), () => {
      const intervals = [];
      let known = 0, unknown = 0;
      for (const h of block.hits.filter(h => !h.overkill)) {
        if (h.zeroDamageDodge) { unknown++; continue; }
        const ev = physicalOriginalInterval(h, context);
        if (!ev || !ev.known) { unknown++; continue; }
        if (!ev.interval) return { ok: false, rule: 'D-004/S-007', reason: 'physical_no_candidate', known, unknown };
        intervals.push(ev.interval); known++;
      }
      let inter = intersectIntervals(intervals, 0);
      let toleranceUsed = 0;
      if (intervals.length && !inter) {
        inter = intersectIntervals(intervals, PHYSICAL_INTERSECTION_TOLERANCE);
        if (inter) toleranceUsed = PHYSICAL_INTERSECTION_TOLERANCE;
      }
      if (intervals.length && !inter) return { ok: false, rule: 'S-004/S-005/S-007', reason: 'physical_intersection_empty', known, unknown };
      return { ok: true, known, unknown, intersection: inter, physicalToleranceUsed: toleranceUsed };
    });
  }

  function intersectIntervals(intervals, tolerance) {
    const list = intervals || [];
    if (!list.length) return null;
    let out = list[0];
    for (let i = 1; i < list.length; i++) {
      out = intersectIntervalTol(out, list[i], tolerance);
      if (!out) return null;
    }
    return out;
  }

  function elementalClusterTolerance(center) {
    const c = Math.max(1, Math.abs(+center || 0));
    return Math.min(ELEMENTAL_CLUSTER_MAX_TOLERANCE, Math.max(ELEMENTAL_CLUSTER_MIN_TOLERANCE, Math.ceil(c * ELEMENTAL_CLUSTER_RATIO)));
  }

  function minimalCandidateCluster(sets) {
    const clean = (sets || [])
      .map((set, idx) => ({ idx, values: sortedUnique((set || []).filter(v => Number.isFinite(v)).map(v => Math.round(v))) }))
      .filter(x => x.values.length);
    if (!clean.length || clean.length !== (sets || []).length) return null;

    let best = null;
    for (const anchor of clean) {
      for (const base of anchor.values) {
        const chosen = [];
        let min = base, max = base;
        for (const item of clean) {
          const vals = item.values;
          let low = 0;
          let high = vals.length;
          while (low < high) {
            const mid = (low + high) >>> 1;
            if (vals[mid] < base) low = mid + 1;
            else high = mid;
          }
          let pick;
          if (low === 0) pick = vals[0];
          else if (low === vals.length) pick = vals[vals.length - 1];
          else {
            const lower = vals[low - 1];
            const upper = vals[low];
            pick = base - lower <= upper - base ? lower : upper;
          }
          chosen[item.idx] = pick;
          if (pick < min) min = pick;
          if (pick > max) max = pick;
        }
        const span = max - min;
        const center = (min + max) / 2;
        if (!best || span < best.span || (span === best.span && Math.abs(center - base) < Math.abs(best.center - base))) {
          best = { min, max, span, center, chosen };
        }
      }
    }
    return best;
  }


  function addCandidateOriginalsForMode(map, ev, mode) {
    if (!ev || !ev.known || !ev.originals || !ev.originals.length) return;
    for (const o of ev.originals) {
      const key = Math.round(o);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(mode);
    }
  }

  function validateTerraBurstBonusBlock(block, element, context) {
    if (!isTerraBurstBlock(block, element)) return null;
    const levels = context && context.terraBurstBonusLevel
      ? [+context.terraBurstBonusLevel]
      : TERRA_BURST_BONUS_LEVELS.slice();
    const results = [];

    for (const level of levels) {
      const sets = [];
      const perHit = [];
      let known = 0, unknown = 0, noCandidate = 0;
      for (const h of (block.hits || []).filter(h => !h.overkill)) {
        const off = elementalOriginalCandidates(h, element, context, { terraBurstBonusMultiplier: 1 });
        const on = elementalOriginalCandidates(h, element, context, { terraBurstBonusMultiplier: level });
        if ((!off || !off.known) && (!on || !on.known)) { unknown++; continue; }
        const map = new Map();
        addCandidateOriginalsForMode(map, off, { active: false, multiplier: 1, ev: off });
        addCandidateOriginalsForMode(map, on, { active: true, multiplier: level, ev: on });
        const originals = Array.from(map.keys()).sort((a, b) => a - b);
        if (!originals.length) { noCandidate++; sets.push([]); perHit.push({ hit: h, originals: [], modesByOriginal: map, off, on }); known++; continue; }
        sets.push(originals);
        perHit.push({ hit: h, originals, modesByOriginal: map, off, on });
        known++;
      }

      if (noCandidate || !sets.length || sets.some(s => !s.length)) {
        results.push({ ok: false, level, known, unknown, noCandidate, reason: 'terra_burst_bonus_no_candidate' });
        continue;
      }

      const inter = intersectSets(sets, 2);
      if (inter.length) {
        const chosen = sets.map(set => set.find(o => inter.includes(o)) || set[0]);
        results.push({ ok: true, level, known, unknown, intersection: inter, chosen, perHit, reason: 'terra_burst_bonus_intersection' });
        continue;
      }

      const cluster = minimalCandidateCluster(sets);
      if (cluster) {
        const clusterTolerance = elementalClusterTolerance(cluster.center);
        if (cluster.span <= clusterTolerance) {
          results.push({ ok: true, level, known, unknown, intersection: [], elementalCluster: true, cluster, perHit, reason: 'terra_burst_bonus_cluster' });
        } else {
          results.push({ ok: false, level, known, unknown, reason: 'terra_burst_bonus_cluster_span_too_wide', cluster, tolerance: clusterTolerance, perHit });
        }
      } else {
        results.push({ ok: false, level, known, unknown, reason: 'terra_burst_bonus_no_cluster' });
      }
    }

    const sorted = results.slice().sort((a, b) => {
      if (!!a.ok !== !!b.ok) return a.ok ? -1 : 1;
      const as = a.cluster ? a.cluster.span : (a.intersection && a.intersection.length ? 0 : Infinity);
      const bs = b.cluster ? b.cluster.span : (b.intersection && b.intersection.length ? 0 : Infinity);
      if (as !== bs) return as - bs;
      return (b.level || 0) - (a.level || 0);
    });
    const best = sorted[0];
    if (best && best.ok) {
      const chosenOriginals = best.cluster ? best.cluster.chosen : best.chosen;
      const perHitDiag = (best.perHit || []).map((x, i) => {
        const original = chosenOriginals[i];
        const modes = (x.modesByOriginal && x.modesByOriginal.get(Math.round(original))) || [];
        const preferred = modes.find(m => m.active) || modes[0] || { active: false, multiplier: 1 };
        recordHitStamp(context, x.hit, {
          terraBurstBonusActive: !!preferred.active,
          terraBurstBonusMultiplier: preferred.multiplier || 1,
        });
        return {
          dmg: x.hit.dmg,
          mob: x.hit.mob,
          original,
          originals: x.originals,
          terraBurstBonusActive: !!preferred.active,
          terraBurstBonusMultiplier: preferred.multiplier || 1,
        };
      });

      for (const h of (block.hits || []).filter(h => h.overkill)) {
        const off = elementalOriginalCandidates(h, element, context, { terraBurstBonusMultiplier: 1 });
        const on = elementalOriginalCandidates(h, element, context, { terraBurstBonusMultiplier: best.level });
        const offOk = !!(off && off.known && off.originals && off.originals.length);
        const onOk = !!(on && on.known && on.originals && on.originals.length);
        if (offOk !== onOk) {
          recordHitStamp(context, h, { terraBurstBonusActive: onOk, terraBurstBonusMultiplier: onOk ? best.level : 1 });
        } else {
          recordHitStamp(context, h, { terraBurstBonusActive: null, terraBurstBonusMultiplier: null });
        }
      }

      return {
        ok: true,
        known: best.known,
        unknown: best.unknown,
        intersection: best.intersection || [],
        element,
        tolerance: 2,
        terraBurstBonus: true,
        terraBurstBonusLevel: best.level,
        terraBurstBonusGlobalLevel: best.level,
        elementalCluster: !!best.elementalCluster,
        cluster: best.cluster ? {
          min: best.cluster.min,
          max: best.cluster.max,
          span: best.cluster.span,
          center: best.cluster.center,
          tolerance: elementalClusterTolerance(best.cluster.center),
          chosenOriginals,
          perHit: perHitDiag,
        } : null,
        terraBurstBonusCandidates: sorted.map(r => ({
          level: r.level,
          ok: !!r.ok,
          reason: r.reason,
          span: r.cluster && r.cluster.span,
          min: r.cluster && r.cluster.min,
          max: r.cluster && r.cluster.max,
          tolerance: r.cluster && elementalClusterTolerance(r.cluster.center),
        })),
        reason: best.reason === 'terra_burst_bonus_intersection' ? 'terra_burst_bonus_intersection' : 'terra_burst_bonus_cluster',
        rule: 'M-044/S-004/S-005',
      };
    }
    return {
      ok: false,
      rule: 'M-044/S-004/S-005',
      reason: 'terra_burst_bonus_failed',
      element,
      terraBurstBonusCandidates: sorted.map(r => ({
        level: r.level,
        ok: !!r.ok,
        reason: r.reason,
        span: r.cluster && r.cluster.span,
        min: r.cluster && r.cluster.min,
        max: r.cluster && r.cluster.max,
        tolerance: r.cluster && elementalClusterTolerance(r.cluster.center),
      })),
    };
  }

  function omegaCrossStateArmed(context) {
    return !!(context && context._omegaCrossStateTolerance && context.omegaSetup && context.omegaSetup.active);
  }

  function omegaCrossStateToleranceFor(group, context) {
    const first = group[0].omegaAssigned;
    return group.some(x => x.omegaAssigned !== first) ? context._omegaCrossStateTolerance : 0;
  }

  function damagesOnCombatMasterySteps(damages, context) {
    if (!context || context.vocation !== 'knight') return false;
    const ladder = context.combatMasteryLadder;
    const step = ladder && ladder.active ? ladder.step : Math.max(...COMBAT_MASTERY_STEPS);
    const base = Math.min(...damages);
    const factors = Array.from({ length: COMBAT_MASTERY_MAX_STEPS + 1 }, (_, n) => 1 + step * n);
    return damages.every(d => factors.some(f => d >= Math.floor(base * f + 1e-9) && d < (base + 1) * f));
  }

  function sameMobStateExactnessViolation(perHit, context) {
    const armed = omegaCrossStateArmed(context);
    const stateGroups = new Map();
    for (const ph of perHit) {
      if (armed) ph.omegaAssigned = !!omegaActiveForHit(ph.hit, context);
      const key = elementalStateKey(ph.hit) + '|' + (ph.hit.multiStageStage || '');
      if (!stateGroups.has(key)) stateGroups.set(key, []);
      stateGroups.get(key).push(ph);
    }
    for (const group of stateGroups.values()) {
      if (group.length < 2) continue;
      const physical = group.every(x => x.interval);
      const tolerance = armed ? omegaCrossStateToleranceFor(group, context) : 0;
      const exact = physical
        ? intersectIntervals(group.map(x => x.interval), tolerance)
        : intersectSets(group.map(x => x.originals), tolerance);
      if (!exact || !exact.length) {
        if (!physical && damagesOnCombatMasterySteps(group.map(x => +x.hit.dmg), context)) continue;
        return {
          violated: true,
          group: group.map(x => ({
            mob: x.hit.mob,
            dmg: x.hit.dmg,
            originals: x.originals,
            interval: x.interval,
          })),
        };
      }
    }
    return { violated: false };
  }

  function sameMobStateExactnessForHits(hits, element, context) {
    if (!element || element === 'unknown') return { known: 0, violated: false };
    const perHit = [];
    for (const h of hits || []) {
      if (h.overkill || h.zeroDamageDodge || h.virtual) continue;
      if (element === 'physical') {
        const physical = physicalOriginalInterval(h, context);
        if (!physical || !physical.known || !physical.interval) continue;
        perHit.push({ hit: h, interval: physical.interval });
        continue;
      }
      const ev = elementalOriginalCandidates(h, element, context);
      if (!ev || !ev.known || !ev.originals || !ev.originals.length) continue;
      perHit.push({ hit: h, originals: ev.originals });
    }
    return Object.assign({ known: perHit.length }, sameMobStateExactnessViolation(perHit, context));
  }

  const BEAM_EFFECTIVE_ELEMENTS = ['death', 'energy', 'fire'];
  const BEAM_MASTERY_STAGES = [
    { stage: 1, sideFraction: 0.25, targetRate: 0.10 },
    { stage: 2, sideFraction: 0.40, targetRate: 0.12 },
    { stage: 3, sideFraction: 0.70, targetRate: 0.14 },
  ];
  const BEAM_STAGE_3_SIDE_FRACTION_70_FROM_KEY = 20260708;
  function beamMasteryStages(context) {
    const dateKey = context && context.sessionDateKey;
    if (!(dateKey > 0) || dateKey >= BEAM_STAGE_3_SIDE_FRACTION_70_FROM_KEY) return BEAM_MASTERY_STAGES;
    return BEAM_MASTERY_STAGES.map(s => s.stage === 3 ? Object.assign({}, s, { sideFraction: 0.80 }) : s);
  }

  function beamSessionStages(context) {
    const sessionStage = context && context.beamMasteryStage ? +context.beamMasteryStage : null;
    return beamMasteryStages(context).filter(s => !sessionStage || s.stage === sessionStage);
  }

  function beamMasteryMultiplier(hitCount, rate) {
    return 1 + (+rate || 0) * Math.min(3, Math.max(0, +hitCount || 0));
  }

  function beamStageHypotheses(stage, sideCount, centralCount, virtualCount) {
    const hypotheses = new Map();
    for (let inSide = 0; inSide <= virtualCount; inSide++) {
      for (let inCentral = 0; inSide + inCentral <= virtualCount; inCentral++) {
        const sideTargets = Math.min(3, sideCount + inSide);
        const centralTargets = Math.min(3, centralCount + inCentral);
        const fraction = stage.sideFraction
          * beamMasteryMultiplier(sideTargets, stage.targetRate)
          / beamMasteryMultiplier(centralTargets, stage.targetRate);
        hypotheses.set(sideTargets + '|' + centralTargets, { fraction, sideTargets, centralTargets });
      }
    }
    return Array.from(hypotheses.values());
  }

  function beamSideLevel(stage, targets, centralLevel) {
    const percent = Math.round(stage.targetRate * 100);
    const centralPercent = 100 + percent * targets.centralTargets;
    const sidePercent = 100 + percent * targets.sideTargets;
    const base = Math.ceil(centralLevel * 100 / centralPercent);
    if (Math.floor(base * centralPercent / 100) !== centralLevel) return null;
    return Math.round(Math.floor(base * sidePercent / 100) * stage.sideFraction);
  }

  function beamLevelsFitExactly(stage, targets, side, central) {
    for (const level of central[0].originals) {
      if (!central.every(x => x.originals.includes(level))) continue;
      const sideLevel = beamSideLevel(stage, targets, level);
      if (sideLevel != null && side.every(x => x.originals.includes(sideLevel))) return true;
    }
    return false;
  }

  function beamLevelPairs(centralLevel, stages) {
    const pairs = [];
    for (const stage of stages) {
      for (let centralTargets = 1; centralTargets <= 3; centralTargets++) {
        for (let sideTargets = 1; sideTargets <= 3; sideTargets++) {
          const sideLevel = beamSideLevel(stage, { centralTargets, sideTargets }, centralLevel);
          if (sideLevel != null) pairs.push([centralLevel, sideLevel]);
        }
      }
    }
    return pairs;
  }

  function representativeOriginal(originals) {
    const vals = (originals || []).filter(v => Number.isFinite(v)).sort((a, b) => a - b);
    if (!vals.length) return null;
    return (vals[0] + vals[vals.length - 1]) / 2;
  }

  const BEAM_MIN_SUBLINE_FRACTION = Math.min(...BEAM_MASTERY_STAGES.map(
    st => st.sideFraction / beamMasteryMultiplier(3, st.targetRate)
  ));

  function beamSublineExplainsSameMobSpread(hits, element, context) {
    const groups = new Map();
    for (const h of hits || []) {
      if (h.overkill || h.zeroDamageDodge || h.virtual) continue;
      const ev = elementalOriginalCandidates(h, element, context);
      if (!ev || !ev.known || !ev.originals || !ev.originals.length) continue;
      const representative = representativeOriginal(ev.originals);
      if (!Number.isFinite(representative) || representative <= 0) continue;
      const key = elementalStateKey(h);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(representative);
    }
    for (const values of groups.values()) {
      if (values.length < 2) continue;
      const min = Math.min(...values);
      const max = Math.max(...values);
      if (!(max > 0)) continue;
      if (min / max < BEAM_MIN_SUBLINE_FRACTION) return false;
    }
    return true;
  }

  function beamSublineLeechOk(hits, action, context) {
    if (!hits || !hits.length) return false;
    const res = validateLeechBlockOfficialRates({ comp: 'spell', hits, action }, context);
    if (!res.usable || res.ok) return true;
    return hasSparseLeechConfirmationWithoutContradiction(res);
  }

  function beamCritStateKey(h) {
    return (h.realCrit ? 1 : 0) + '|' + (h.lowBlow ? 1 : 0) + '|' +
      (h.savageBlow ? 1 : 0) + '|' + (h.onslaught ? 1 : 0);
  }

  function beamElementPlan(action, context) {
    const candidates = sorcererSpellElementCandidates(action, context);
    if (candidates) return { order: candidates, mode: 'ordered' };
    const setup = context && context.sorcererStanceSetup;
    const native = action && action.profile && action.profile.element;
    if (setup && setup.stance === 'not_applicable' && native) return { order: [native], mode: 'ordered' };
    return { order: BEAM_EFFECTIVE_ELEMENTS, mode: 'spread' };
  }

  function beamOriginalsAtDamage(hit, dmg, element, context) {
    const ev = elementalOriginalCandidates(Object.assign({}, hit, { dmg, overkill: false }), element, context);
    return ev && ev.known && ev.originals && ev.originals.length ? ev.originals : null;
  }

  function leechBasisToShownScale(hit, context) {
    const basis = leechDamageBasis(Object.assign({}, hit, { dmg: 1000 }), context);
    return basis > 0 ? 1000 / basis : 1;
  }

  function beamOverkillLeechEvidence(hit, hits, context) {
    const setup = context && context.leechSetup;
    if (!setup || !hit || !hit.overkill || hit.virtual || hit.zeroDamageDodge) return null;
    if (!(setup.lifeBase > 0) && !(setup.manaBase > 0)) return null;
    if (bountyDamageBasisUnknown(hit, context)) return null;
    const life = +hit.lifeLeech || 0;
    const mana = +hit.manaLeech || 0;
    if (!(life > 0) && !(mana > 0)) return null;
    const later = hits.filter(h => (h.seq || 0) > (hit.seq || 0) && !h.virtual && !h.zeroDamageDodge);
    const reserveNeverFilled = (leechField, lossEpochField) => later.length > 0
      && later.every(h => (+h[leechField] || 0) > 0 && h[lossEpochField] === hit[lossEpochField]);
    return {
      life: life > 0 && !bountyLifeLevelUnknown(hit, setup)
        ? { observed: life, reserveNeverFilled: reserveNeverFilled('lifeLeech', 'lifeLossEpoch') }
        : null,
      mana: mana > 0
        ? { observed: mana, reserveNeverFilled: reserveNeverFilled('manaLeech', 'manaLossEpoch') }
        : null,
    };
  }

  function beamLeechRealDamageRange(hit, channel, observed, n, block, context) {
    const rates = leechEffectiveRateCandidates(context.leechSetup, channel, block, hit, context);
    if (!rates.length) return null;
    const tolerance = 0;
    let low = Infinity;
    let high = -Infinity;
    for (const cand of rates) {
      const perDamage = cand.rate * areaFactor(n);
      if (!(perDamage > 0)) continue;
      low = Math.min(low, (observed - tolerance - 1) / perDamage);
      high = Math.max(high, (observed + tolerance) / perDamage);
    }
    if (!(high > low)) return null;
    const scale = leechBasisToShownScale(hit, context);
    return [low * scale, high * scale];
  }

  function beamOverkillOriginalRange(hit, evidence, n, element, block, context, memo) {
    const key = 'range|' + hit.seq + '|' + n + '|' + element + '|' + !!hit.omegaActive;
    if (memo.has(key)) return memo.get(key);
    const life = evidence.life && beamLeechRealDamageRange(hit, 'life', evidence.life.observed, n, block, context);
    const mana = evidence.mana && beamLeechRealDamageRange(hit, 'mana', evidence.mana.observed, n, block, context);
    const proven = [];
    if (life && mana && Math.max(life[0], mana[0]) <= Math.min(life[1], mana[1])) proven.push(life, mana);
    else {
      if (life && evidence.life.reserveNeverFilled) proven.push(life);
      if (mana && evidence.mana.reserveNeverFilled) proven.push(mana);
    }
    let out = null;
    if (proven.length) {
      const low = Math.max(1, Math.ceil(Math.max(...proven.map(r => r[0]))));
      const high = Math.floor(Math.min(...proven.map(r => r[1])));
      if (high >= low) {
        const lowOriginals = beamOriginalsAtDamage(hit, low, element, context);
        const highOriginals = beamOriginalsAtDamage(hit, high, element, context);
        if (lowOriginals && highOriginals) out = [lowOriginals[0], highOriginals[highOriginals.length - 1]];
      }
    }
    memo.set(key, out);
    return out;
  }

  function beamOverkillFloorOriginal(hit, n, element, block, context, memo) {
    const key = 'floor|' + hit.seq + '|' + n + '|' + element + '|' + !!hit.omegaActive;
    if (memo.has(key)) return memo.get(key);
    const shown = beamOriginalsAtDamage(hit, hit.dmg, element, context);
    let floor = shown ? shown[0] : null;
    const setup = context && context.leechSetup;
    if (setup && !bountyDamageBasisUnknown(hit, context)) {
      for (const channel of ['life', 'mana']) {
        const observed = +(channel === 'life' ? hit.lifeLeech : hit.manaLeech) || 0;
        if (!(observed > 0)) continue;
        if (channel === 'life' && bountyLifeLevelUnknown(hit, setup)) continue;
        const range = beamLeechRealDamageRange(hit, channel, observed, n, block, context);
        const minDamage = range ? Math.ceil(range[0]) : 0;
        if (!(minDamage > 0)) continue;
        const originals = beamOriginalsAtDamage(hit, minDamage, element, context);
        if (originals) floor = Math.max(floor == null ? -Infinity : floor, originals[0]);
      }
    }
    memo.set(key, floor);
    return floor;
  }

  function beamOmegaAssignments(block, context) {
    const visible = block.hits.filter(h => isMainHit(h) && !h.overkill && !h.zeroDamageDodge && !h.virtual);
    const stages = beamSessionStages(context);
    const tolerance = elementalBlockTolerance(block, context);
    const reaches = (originals, levels) => originals.some(o => levels.some(level => Math.abs(o - level) <= tolerance));
    const assignments = new Map([['', EMPTY_OMEGA_SET]]);
    for (const element of beamElementPlan(block.action, context).order) {
      const rows = [];
      for (const hit of visible) {
        const originalsOf = marked => {
          const ev = withOmegaAssignment(context, new Set([hit]), marked, () => elementalOriginalCandidates(hit, element, context));
          return ev && ev.known && ev.originals ? ev.originals : [];
        };
        const plain = originalsOf(EMPTY_OMEGA_SET);
        if (plain.length) rows.push({ hit, plain, omega: originalsOf(new Set([hit])) });
      }
      const centralLevels = new Set();
      for (const row of rows) {
        for (const o of row.plain.concat(row.omega)) {
          for (let d = -tolerance; d <= tolerance; d++) centralLevels.add(o + d);
        }
      }
      for (const centralLevel of centralLevels) {
        for (const levels of [[centralLevel]].concat(beamLevelPairs(centralLevel, stages))) {
          const marked = rows.filter(row => !reaches(row.plain, levels));
          if (!marked.every(row => reaches(row.omega, levels))) continue;
          assignments.set(marked.map(row => row.hit.seq).join(','), new Set(marked.map(row => row.hit)));
        }
      }
    }
    return [...assignments.values()];
  }

  function validateBeamSublineBlock(block, context) {
    const base = validateBeamSublineBlockUnderAssignment(block, context);
    if (!base || base.reason !== 'beam_subline_no_mastery_cluster') return base;
    if (!hitPerkSessionActive(context) || context._omegaAssignment) return base;
    const scope = new Set(block.hits);
    const readings = [];
    for (const marked of beamOmegaAssignments(block, context)) {
      const stamps = [];
      const result = SessionContext.withHitScopeField(context, '_hitStampCollector', stamps,
        () => withOmegaAssignment(context, scope, marked, () => validateBeamSublineBlockUnderAssignment(block, context)));
      if (result.ok) readings.push({ result, stamps, marks: result.omegaHits ? result.omegaHits.size : 0 });
    }
    const fewest = Math.min(...readings.map(r => r.marks));
    const minimal = readings.filter(r => r.marks === fewest);
    if (minimal.length !== 1 || !fewest) return base;
    for (const op of minimal[0].stamps) recordHitStamp(context, op.hit, op.set, op.del);
    return minimal[0].result;
  }

  function validateBeamSublineBlockUnderAssignment(block, context) {
    const action = block && block.action;
    if (!isBeamAction(action)) return null;
    const hits = (block.hits || []).filter(isMainHit);
    const visible = hits.filter(h => !h.overkill && !h.zeroDamageDodge && !h.virtual);
    const leechEvidence = new Map();
    for (const h of hits) {
      const evidence = beamOverkillLeechEvidence(h, hits, context);
      if (evidence) leechEvidence.set(h, evidence);
    }
    if (hits.length < 3 || (visible.length < 3 && !leechEvidence.size)) {
      return { ok: false, beam: true, reason: 'beam_subline_not_enough_hits' };
    }
    const omegaAssignment = context && context._omegaAssignment;
    const omegaReadings = new Map();
    for (const h of omegaAssignment ? hits : []) {
      if (!h.overkill || h.virtual) continue;
      const reading = Object.assign({}, h, { omegaActive: true });
      omegaReadings.set(h, reading);
      if (leechEvidence.has(h)) leechEvidence.set(reading, leechEvidence.get(h));
    }
    const virtualCount = (block.hits || []).filter(h => h && h.virtual && !hits.includes(h)).length;
    const plan = beamElementPlan(action, context);
    const stages = beamSessionStages(context);
    const enumerateAssignments = remaining => {
      let assignments = [{ side: [], central: [] }];
      for (const h of remaining) {
        const next = [];
        for (const assignment of assignments) {
          next.push({ side: assignment.side.concat([h]), central: assignment.central });
          next.push({ side: assignment.side, central: assignment.central.concat([h]) });
        }
        assignments = next;
      }
      return assignments;
    };

    const acceptsCount = (h, count) => {
      for (let n = count; n <= count + virtualCount; n++) {
        if (hitAcceptsLeechNAnyOfficialRate(h, context.leechSetup, n, block, context).ok) return true;
      }
      return false;
    };
    const leechKeepsSubline = (own, other) => !omegaAssignment
      || !own.some(h => visible.includes(h) && !acceptsCount(h, own.length) && acceptsCount(h, other.length));

    const results = [];
    for (const element of plan.order) {
      const perHit = [];
      for (const h of visible) {
        const ev = elementalOriginalCandidates(h, element, context);
        if (!ev || !ev.known || !ev.originals || !ev.originals.length) continue;
        const representative = representativeOriginal(ev.originals);
        if (representative == null) continue;
        perHit.push({ hit: h, originals: ev.originals, representative, state: beamCritStateKey(h) });
      }
      const memo = new Map();
      const overkillReading = (h, count, cluster, anchorStates) => {
        if (!h.overkill || h.virtual || !anchorStates.has(beamCritStateKey(h))) return h;
        const tolerance = elementalClusterTolerance(cluster.center);
        return [h].concat(omegaReadings.get(h) || []).find(reading => {
          for (let virtualHits = 0; virtualHits <= virtualCount; virtualHits++) {
            const floor = beamOverkillFloorOriginal(reading, count + virtualHits, element, block, context, memo);
            if (floor != null && floor > cluster.max + tolerance) continue;
            const range = leechEvidence.has(reading)
              ? beamOverkillOriginalRange(reading, leechEvidence.get(reading), count + virtualHits, element, block, context, memo)
              : null;
            if (!range || (range[1] >= cluster.min - tolerance && range[0] <= cluster.max + tolerance)) return true;
          }
          return false;
        });
      };
      const overkillOmegaOf = (...sublines) => new Map(sublines.flatMap(([sublineHits, cluster, anchorStates]) =>
        sublineHits.filter(h => omegaReadings.has(h) && anchorStates.has(beamCritStateKey(h)))
          .map(h => [h, overkillReading(h, sublineHits.length, cluster, anchorStates) !== h])));
      const elementResults = [];
      const tryStages = (sideCluster, centralCluster, sideHits, centralHits, side, central, fields) => {
        for (const stage of stages) {
          for (const hypothesis of beamStageHypotheses(stage, sideHits.length, centralHits.length, virtualCount)) {
            const expectedFraction = hypothesis.fraction;
            let delta;
            let tolerance;
            if (centralCluster.fromOverkill) {
              const low = centralCluster.min * expectedFraction;
              const high = centralCluster.max * expectedFraction;
              tolerance = elementalClusterTolerance((low + high) / 2);
              delta = sideCluster.center < low ? low - sideCluster.center
                : (sideCluster.center > high ? sideCluster.center - high : 0);
            } else {
              const expectedSide = centralCluster.center * expectedFraction;
              tolerance = elementalClusterTolerance(expectedSide);
              delta = Math.abs(sideCluster.center - expectedSide);
            }
            if (delta > tolerance) continue;
            if (!centralCluster.fromOverkill && centralCluster.center - sideCluster.center <= tolerance
              && !beamLevelsFitExactly(stage, hypothesis, side, central)) continue;
            const sideSet = new Set(sideHits);
            elementResults.push(Object.assign({
              ok: true,
              element,
              rate: stage.targetRate,
              stage: stage.stage,
              expectedFraction,
              beamFraction: sideCluster.center / centralCluster.center,
              sideCount: sideHits.length,
              centralCount: centralHits.length,
              sideCluster,
              centralCluster,
              side,
              central,
              sideHits,
              centralHits,
              assignmentSignature: hits.map(h => sideSet.has(h) ? 's' : 'c').join(''),
              delta,
              tolerance,
              reason: 'beam_subline_mastery_cluster',
            }, fields));
          }
        }
      };
      const anchorGroups = perHit.length >= 3 ? [perHit] : [];
      for (let groupIndex = 0; groupIndex < anchorGroups.length; groupIndex++) {
        const anchors = anchorGroups[groupIndex].slice().sort((a, b) => a.representative - b.representative);
        for (let split = 1; split < anchors.length; split++) {
          const side = anchors.slice(0, split);
          const central = anchors.slice(split);
          const sideCluster = minimalCandidateCluster(side.map(x => x.originals));
          const centralCluster = minimalCandidateCluster(central.map(x => x.originals));
          if (!sideCluster || !centralCluster) continue;
          if (sideCluster.span > elementalClusterTolerance(sideCluster.center)) continue;
          if (centralCluster.span > elementalClusterTolerance(centralCluster.center)) continue;
          const sideStates = new Set(side.map(x => x.state));
          const centralStates = new Set(central.map(x => x.state));

          const anchored = new Set(anchors.map(x => x.hit));
          for (const assignment of enumerateAssignments(hits.filter(h => !anchored.has(h)))) {
            const sideHits = side.map(x => x.hit).concat(assignment.side);
            const centralHits = central.map(x => x.hit).concat(assignment.central);
            if (!beamSublineLeechOk(sideHits, action, context)) continue;
            if (!beamSublineLeechOk(centralHits, action, context)) continue;
            if (!leechKeepsSubline(sideHits, centralHits) || !leechKeepsSubline(centralHits, sideHits)) continue;
            if (!sideHits.every(h => overkillReading(h, sideHits.length, sideCluster, sideStates))) continue;
            if (!centralHits.every(h => overkillReading(h, centralHits.length, centralCluster, centralStates))) continue;
            tryStages(sideCluster, centralCluster, sideHits, centralHits, side, central,
              { overkillOmega: overkillOmegaOf([sideHits, sideCluster, sideStates], [centralHits, centralCluster, centralStates]) });
          }
        }

        if (groupIndex === 0 && !elementResults.length) {
          const byState = new Map();
          for (const x of perHit) {
            if (!byState.has(x.state)) byState.set(x.state, []);
            byState.get(x.state).push(x);
          }
          for (const group of byState.values()) {
            if (group.length >= 2 && group.length < perHit.length) anchorGroups.push(group);
          }
        }
      }
      if (!elementResults.length && perHit.length >= 1 && leechEvidence.size) {
        const side = perHit.slice();
        const sideStates = new Set(side.map(x => x.state));
        const sideCluster = minimalCandidateCluster(side.map(x => x.originals));
        if (sideCluster && sideCluster.span <= elementalClusterTolerance(sideCluster.center)) {
          const anchored = new Set(side.map(x => x.hit));
          for (const assignment of enumerateAssignments(hits.filter(h => !anchored.has(h)))) {
            const sideHits = side.map(x => x.hit).concat(assignment.side);
            const centralHits = assignment.central;
            const provenCandidates = centralHits.filter(h => leechEvidence.has(h) && sideStates.has(beamCritStateKey(h)));
            if (!provenCandidates.length) continue;
            if (!beamSublineLeechOk(sideHits, action, context)) continue;
            if (!beamSublineLeechOk(centralHits, action, context)) continue;
            if (!leechKeepsSubline(sideHits, centralHits) || !leechKeepsSubline(centralHits, sideHits)) continue;
            if (!sideHits.every(h => overkillReading(h, sideHits.length, sideCluster, sideStates))) continue;
            const provenReadings = omegaAssignment
              ? enumerateAssignments(provenCandidates).map(({ side: plain, central: withOmega }) =>
                plain.concat(withOmega.map(h => omegaReadings.get(h))))
              : [provenCandidates];
            for (const readings of provenReadings) {
              for (let virtualHits = 0; virtualHits <= virtualCount; virtualHits++) {
                const ranges = readings.map(reading =>
                  beamOverkillOriginalRange(reading, leechEvidence.get(reading), centralHits.length + virtualHits, element, block, context, memo));
                if (ranges.some(range => !range)) continue;
                const low = Math.max(...ranges.map(range => range[0]));
                const high = Math.min(...ranges.map(range => range[1]));
                if (low > high + elementalClusterTolerance((low + high) / 2)) continue;
                const min = Math.min(low, high);
                const max = Math.max(low, high);
                const centralCluster = { min, max, center: (min + max) / 2, span: max - min, fromOverkill: true };
                if (!centralHits.every(h => overkillReading(h, centralHits.length, centralCluster, sideStates))) continue;
                tryStages(sideCluster, centralCluster, sideHits, centralHits, side, [], {
                  centralFromOverkill: true,
                  reason: 'beam_subline_central_from_overkill_leech',
                  overkillOmega: overkillOmegaOf([sideHits, sideCluster, sideStates], [centralHits, centralCluster, sideStates]),
                });
              }
            }
          }
        }
      }
      if (!perHit.length || (perHit.length < 3 && !elementResults.length)) {
        results.push({ ok: false, element, known: perHit.length, reason: 'beam_subline_not_enough_known_hits' });
      }
      results.push(...elementResults);
      if (plan.mode === 'ordered' && elementResults.length) break;
    }

    const profileElement = action && action.profile && action.profile.element;
    const spanOf = r => r.sideCluster.span + r.centralCluster.span;
    const profileFirst = (a, b) => (a.element === profileElement ? -1 : 0) || (b.element === profileElement ? 1 : 0);
    const spreadSearch = plan.mode === 'spread';
    const ok = results.filter(r => r.ok).sort(spreadSearch
      ? (a, b) => spanOf(a) - spanOf(b) || profileFirst(a, b) || a.delta - b.delta
      : (a, b) => a.delta - b.delta || spanOf(a) - spanOf(b) || profileFirst(a, b));
    const best = ok[0];
    if (!best) return { ok: false, beam: true, reason: 'beam_subline_no_mastery_cluster', candidates: results };
    const pool = spreadSearch ? ok.filter(r => r.element === best.element) : ok;

    const omegaHits = new Set(omegaAssignment ? omegaAssignment.marked : []);
    for (const h of omegaReadings.keys()) {
      const read = pool.filter(r => r.overkillOmega.has(h));
      if (read.length && read.every(r => r.overkillOmega.get(h))) omegaHits.add(h);
    }
    const assignmentSignatures = Array.from(new Set(pool.map(r => r.assignmentSignature)));
    const resolvedSideHits = [];
    const resolvedCentralHits = [];
    const ambiguousHits = [];
    for (let i = 0; i < hits.length; i++) {
      const tiers = new Set(assignmentSignatures.map(signature => signature[i]));
      if (tiers.size !== 1) {
        ambiguousHits.push(hits[i]);
        recordHitStamp(context, hits[i], null, ['beamSide', 'beamMasteryTargetRate', 'beamMasteryStage']);
        continue;
      }
      const tier = tiers.values().next().value;
      recordHitStamp(context, hits[i], {
        beamSide: tier === 's' ? 'side' : 'central',
        beamMasteryTargetRate: best.rate,
        beamMasteryStage: best.stage,
      });
      if (tier === 's') resolvedSideHits.push(hits[i]);
      else resolvedCentralHits.push(hits[i]);
    }

    return {
      ok: true,
      beam: true,
      element: best.element,
      beamElement: best.element,
      beamFraction: best.beamFraction,
      beamExpectedFraction: best.expectedFraction,
      beamMasteryTargetRate: best.rate,
      beamMasteryStage: best.stage,
      beamValidStages: Array.from(new Set(pool.map(r => r.stage))),
      beamCentralFromOverkill: !!best.centralFromOverkill,
      omegaHits: omegaHits.size ? omegaHits : null,
      beamSideCount: resolvedSideHits.length,
      beamCentralCount: resolvedCentralHits.length,
      beamAmbiguousCount: ambiguousHits.length,
      sideCluster: {
        min: best.sideCluster.min,
        max: best.sideCluster.max,
        span: best.sideCluster.span,
        center: best.sideCluster.center,
        tolerance: elementalClusterTolerance(best.sideCluster.center),
      },
      centralCluster: {
        min: best.centralCluster.min,
        max: best.centralCluster.max,
        span: best.centralCluster.span,
        center: best.centralCluster.center,
        tolerance: elementalClusterTolerance(best.centralCluster.center),
      },
      reason: best.reason,
      rule: 'M-035/M-035b/D-010a/S-004',
    };
  }

  function withFirstHitInPrimaryStage(hits, action) {
    const [first, ...rest] = hits;
    const stages = action.profile.multiStage;
    if (first.multiStageStage || first.aaManaMarked || !stages || stages.confirmation !== 'elemental') return hits;
    const peer = rest.find(h => h.ts === first.ts && h.multiStageStage === stages.primary.id);
    if (!peer) return hits;
    return [Object.assign({}, first, { multiStageStage: peer.multiStageStage, multiStageCastTs: peer.multiStageCastTs }), ...rest];
  }

  function firstHitSeparationFixesSameMobExactness(hits, action, context) {
    const element = action && action.profile && sorcererSpellElement(action, (hits || []).slice(1), context);
    if (!element || element === 'unknown') return false;
    if (!hits || hits.length < 2) return false;
    if (isChainSpellAction(action)) return false;
    if (isBeamAction(action) && beamSublineExplainsSameMobSpread(hits, element, context)) return false;
    const fusedBlock = { comp: 'spell', hits: hits.slice(), action };
    const terraBurstFused = validateTerraBurstBonusBlock(fusedBlock, element, context);
    if (terraBurstFused) {
      if (terraBurstFused.ok) return false;
      const suffixBlock = { comp: 'spell', hits: hits.slice(1), action };
      const terraBurstSuffix = validateTerraBurstBonusBlock(suffixBlock, element, context);
      return !!(terraBurstSuffix && terraBurstSuffix.ok);
    }
    const fused = sameMobStateExactnessForHits(withFirstHitInPrimaryStage(hits, action), element, context);
    if (!fused.violated) return false;
    const suffix = sameMobStateExactnessForHits(hits.slice(1), element, context);
    return !suffix.violated;
  }

  function specialCritState(h) {
    return componentCritState(h);
  }

  const MAGE_AA_DAMAGE_CEILING = 400;
  function isMageVocation(context) {
    const vocation = context && context.vocation;
    return vocation === 'sorcerer' || vocation === 'druid';
  }

  function mageAaManaMarked(hit, context) {
    return isMageVocation(context) && !!(hit && hit.aaManaMarked);
  }

  function mageAaAboveCeiling(block, context) {
    if (!isMageVocation(context)) return false;
    return !!(block && (block.hits || []).some(h => (+h.dmg || 0) / (h.isPrey ? 1.25 : 1) > MAGE_AA_DAMAGE_CEILING));
  }

  function firstHitCritStateBoundary(hits) {
    const main = (hits || []).filter(isMainHit).filter(h => !h.zeroDamageDodge);
    if (main.length < 2) return false;
    const first = main[0];
    const suffix = main.slice(1);
    if (!suffix.length) return false;
    const suffixState = specialCritState(suffix[0]);
    const uniform = suffix.every(h => specialCritState(h) === suffixState);
    return uniform && specialCritState(first) !== suffixState;
  }

  function validateElementalBlock(block, element, context) {
    const base = validateElementalBlockUnderAssignment(block, element, context);
    if (base.ok || !hitPerkSessionActive(context)) return base;
    if (element === 'physical' || !element || element === 'unknown') return base;
    if (base.reason === 'elemental_no_candidate') return base;
    const hits = block.hits.filter(h => !h.overkill && !h.zeroDamageDodge);
    if (hits.length < 2) return base;
    const originalsOf = (hit, marked) => {
      const ev = withOmegaAssignment(context, new Set([hit]), marked ? new Set([hit]) : EMPTY_OMEGA_SET,
        () => SessionContext.withHitScopeField(context, '_activeCritKey', critKeyForBlock(block), () => elementalOriginalCandidates(hit, element, context)));
      return ev && ev.known && ev.originals && ev.originals.length ? ev.originals : null;
    };
    const tolerance = elementalBlockTolerance(block, context);
    const search = (group, allowUnmarked) => findOmegaAssignmentByLevel(
      group,
      originalsOf,
      (originals, o) => originals.some(v => Math.abs(v - o) <= tolerance),
      originals => originals,
      originals => [originals[0] - tolerance, originals[originals.length - 1] + tolerance],
      allowUnmarked,
    );
    const multiStage = block.action && block.action.profile && block.action.profile.multiStage;
    const stageKey = h => (h.multiStageStage ? h.multiStageStage + '@' + h.multiStageCastTs : '');
    const staged = !!(multiStage && multiStage.confirmation === 'elemental' && hits.some(h => h.multiStageStage));
    if (staged && base.evidence === 'absent') return base;
    const assignWithoutGroupLevel = group => {
      const plain = group.map(hit => ({ hit, originals: originalsOf(hit, false) })).filter(x => x.originals);
      if (!sameMobStateExactnessViolation(plain, context).violated) return undefined;
      const byState = new Map();
      for (const h of group) {
        const key = elementalStateKey(h);
        if (!byState.has(key)) byState.set(key, []);
        byState.get(key).push(h);
      }
      const units = [];
      for (const stateGroup of byState.values()) {
        const found = search(stateGroup, true);
        if (!found) return null;
        units.push(found.candidates);
      }
      return units;
    };
    const deriveAssignment = (units, coherent) => {
      const sorted = units.map(c => c.slice().sort((a, b) => a.size - b.size));
      const floorFrom = sorted.map(() => 0);
      for (let i = sorted.length - 1; i >= 0; i--) floorFrom[i] = sorted[i][0].size + (floorFrom[i + 1] || 0);
      let best = Infinity;
      let winners = [];
      const pick = [];
      const walk = (i, size) => {
        if (size + (floorFrom[i] || 0) > best) return;
        if (i === sorted.length) {
          const union = new Set();
          for (const m of pick) for (const h of m) union.add(h);
          if (coherent && !coherent(union)) return;
          if (size < best) { best = size; winners = [union]; } else winners.push(union);
          return;
        }
        for (const m of sorted[i]) {
          pick.push(m);
          walk(i + 1, size + m.size);
          pick.pop();
        }
      };
      walk(0, 0);
      if (!winners.length) return null;
      return { marked: winners[0], tied: winners.length > 1 };
    };
    let marked;
    let byStateLevel = false;
    if (!staged) {
      const found = search(hits, false);
      let units;
      if (!found) {
        units = assignWithoutGroupLevel(hits);
        if (!units) return base;
        byStateLevel = true;
      } else {
        units = [found.candidates];
      }
      const derived = deriveAssignment(units, null);
      if (!derived || derived.tied || !derived.marked.size) return base;
      marked = derived.marked;
    } else {
      const groups = new Map();
      for (const h of hits) {
        const key = stageKey(h);
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(h);
      }
      const units = [];
      for (const group of groups.values()) {
        const found = search(group, true);
        if (!found) {
          const fallback = assignWithoutGroupLevel(group);
          if (fallback === null) return base;
          if (fallback) units.push(...fallback);
          continue;
        }
        units.push(found.candidates);
      }
      const tiers = (multiStage.delayed && multiStage.delayed.tiers) || [];
      const coherent = union => {
        const assigned = h => originalsOf(h, union.has(h));
        for (const echoHit of hits) {
          if (!multiStage.delayed || echoHit.multiStageStage !== multiStage.delayed.id) continue;
          const eo = assigned(echoHit);
          if (!eo) continue;
          const comparable = hits.filter(p => p.multiStageStage === multiStage.primary.id
            && p.multiStageCastTs === echoHit.multiStageCastTs && elementalStateKey(p) === elementalStateKey(echoHit));
          if (!comparable.length) continue;
          if (!comparable.some(p => tiers.some(tier => multiStageFractionCloses(assigned(p), eo, tier)))) return false;
        }
        return true;
      };
      const derived = deriveAssignment(units, coherent);
      if (!derived || derived.tied || !derived.marked.size) return base;
      marked = derived.marked;
    }
    const retry = withOmegaAssignment(context, new Set(hits), marked,
      () => validateElementalBlockUnderAssignment(block, element, context));
    const accepted = retry.ok || ((staged || byStateLevel) && retry.evidence === 'absent');
    return accepted ? Object.assign(retry, { omegaHits: retry.omegaHits || marked }) : base;
  }

  function validateElementalBlockUnderAssignment(block, element, context) {
    return SessionContext.withHitScopeField(context, '_activeCritKey', critKeyForBlock(block), () => {
    if (!element || element === 'unknown') return { ok: true, known: 0, unknown: block.hits.length, reason: 'unknown_action_element' };
    if (element === 'physical') return validatePhysicalBlock(block, context);
    const beam = validateBeamSublineBlock(block, context);
    if (beam && beam.ok) return beam;
    const terraBurst = validateTerraBurstBonusBlock(block, element, context);
    if (terraBurst && terraBurst.ok) return terraBurst;
    const groups = { reversed: { sets: [], perHit: [] }, shown: { sets: [], perHit: [] } };
    let known = 0, unknown = 0;
    for (const h of block.hits.filter(h => !h.overkill)) {
      if (h.zeroDamageDodge) { unknown++; continue; }
      let ev = elementalOriginalCandidates(h, element, context);
      let group = groups.reversed;
      if (ev && !ev.known && ev.reason === 'bounty_talisman_damage_level_unknown') {
        ev = SessionContext.withHitScopeField(context, 'bountyUnknownAsShown', true, () => elementalOriginalCandidates(h, element, context));
        group = groups.shown;
      }
      if (!ev || !ev.known) { unknown++; continue; }
      if (!ev.originals || !ev.originals.length) return { ok: false, rule: 'D-003/S-004', reason: 'elemental_no_candidate', element, known, unknown };
      group.sets.push(ev.originals);
      group.perHit.push({ hit: h, originals: ev.originals, intermediateToleranceUsed: ev.intermediateToleranceUsed || 0, mod: ev.mod, mitigation: ev.mitigation, post: ev.post });
      known++;
    }
    const verdicts = [groups.reversed, groups.shown].filter(g => g.sets.length).map(g => judgeElementalGroup(g.sets, g.perHit, block, element, context, known, unknown));
    const failed = verdicts.find(v => !v.ok);
    if (failed) return failed;
    return groups.reversed.sets.length ? verdicts[0] : judgeElementalGroup([], [], block, element, context, known, unknown);
    });
  }

  function judgeElementalGroup(sets, perHit, block, element, context, known, unknown) {
    const sameMob = sameMobStateExactnessViolation(perHit, context);
    if (sameMob.violated) {
      return {
        ok: false,
        rule: 'S-004/S-005/D-010a/H-001',
        reason: 'same_mob_state_exact_original_mismatch',
        element, known, unknown,
        group: sameMob.group,
      };
    }
    const tolerance = elementalBlockTolerance(block, context);
    const inter = intersectSets(sets, tolerance);
    if (sets.length && inter.length) return { ok: true, known, unknown, intersection: inter, element, tolerance };

    const concreteAction = !!(block && block.action && (block.comp === 'spell' || block.comp === 'rune' || block.comp === 'grenade'));
    if (sets.length && concreteAction) {
      const cluster = minimalCandidateCluster(sets);
      if (cluster) {
        const clusterTolerance = elementalClusterTolerance(cluster.center);
        if (cluster.span <= clusterTolerance) {
          return {
            ok: true,
            known,
            unknown,
            intersection: [],
            element,
            tolerance,
            elementalCluster: true,
            cluster: {
              min: cluster.min,
              max: cluster.max,
              span: cluster.span,
              center: cluster.center,
              tolerance: clusterTolerance,
              chosenOriginals: cluster.chosen,
              perHit: perHit.map((x, i) => ({
                dmg: x.hit.dmg,
                mob: x.hit.mob,
                original: cluster.chosen[i],
                originals: x.originals,
                intermediateToleranceUsed: x.intermediateToleranceUsed,
              })),
            },
            reason: 'elemental_cluster_concrete_action',
            rule: 'S-004/S-005/H-001-cluster',
          };
        }
        return { ok: false, rule: 'S-004/S-005/H-001', reason: 'elemental_cluster_span_too_wide', evidence: 'absent', evidenceReason: 'cross_mob_dispersion', element, known, unknown, tolerance, cluster: { min: cluster.min, max: cluster.max, span: cluster.span, center: cluster.center, tolerance: clusterTolerance, chosenOriginals: cluster.chosen } };
      }
    }

    if (sets.length && !inter.length) return { ok: false, rule: 'S-004/S-005/H-001', reason: 'elemental_intersection_empty', element, known, unknown, tolerance };
    return { ok: true, known, unknown, intersection: inter, element, tolerance };
  }


  function validateLeechBlock(block, context, turn, allowScoredVirtual) {
    const main = (block.hits || []).filter(isMainHit);
    const k = main.length;
    if (!k) return { ok: true, usable: false, k: 0 };
    const setup = context && context.leechSetup;
    if (leechSetupConfidence(setup) === 'unknown') return { ok: true, usable: false, k, reason: 'leech_setup_unknown' };
    if (!setup || (!(setup.lifeBase > 0) && !(setup.manaBase > 0))) return { ok: true, usable: false, k, reason: 'setup_unknown' };

    const stageIds = Array.from(new Set(main.map(h => h.multiStageStage).filter(Boolean)));
    if (stageIds.length) {
      const groups = [];
      const primaryId = stageIds.includes('primary') ? 'primary' : stageIds[0];
      for (const stageId of stageIds) {
        const stageHits = main.filter(h => h.multiStageStage === stageId || (stageId === primaryId && !h.multiStageStage));
        if (!stageHits.length) continue;
        const stageBlock = Object.assign({}, block, { hits: stageHits });
        groups.push({ stageId, result: validateLeechBlockForN(stageBlock, context, stageHits.length) });
      }
      const fits = groups.flatMap(g => g.result.fits || []);
      const failed = groups.flatMap(g => g.result.failed || []);
      const cappedLow = groups.flatMap(g => g.result.cappedLow || []);
      return {
        ok: groups.every(g => g.result.ok || !g.result.usable),
        usable: groups.some(g => g.result.usable),
        k,
        visibleMainHits: k,
        fits,
        failed,
        cappedLow,
        multiStage: true,
        reason: 'multistage_leech_cardinality_per_explosion',
        rule: groups.every(g => g.result.ok || !g.result.usable) ? null : 'M-016d/D-023/D-024/S-014',
      };
    }

    const base = validateLeechBlockForN(block, context, k);
    if (!base.usable && !allowScoredVirtual) return base;

    const virtualEligible = (canUseLeechAsHardReject(context)
      || (allowScoredVirtual && canScoreLeech(context)))
      ? eligibleVirtualZeroCharmsForBlock(turn, block, context)
      : [];
    if (canUseVirtualZeroForBlock(block) && virtualEligible.length) {
      const maxExtra = Math.min(2, virtualEligible.length);
      let winner = null;
      for (let extra = 1; extra <= maxExtra; extra++) {
        const nMechanical = k + extra;
        const trial = validateLeechBlockForN(block, context, nMechanical);
        if (trial.usable && trial.ok) {
          const action = block.action || (turn && turn.actions && chooseActionForComponent(block.comp, block.hits, turn.actions));
          const virtuals = virtualEligible.slice(0, extra).map((ch, idx) => makeVirtualZeroHitForCharm(turn, action, ch, idx, block));
          trial.visibleMainHits = k;
          trial.kVisible = k;
          trial.kMechanical = nMechanical;
          trial.virtualZeroHits = virtuals;
          trial.virtualZeroSourceCharms = virtualEligible.slice(0, extra);
          trial.reason = 'leech_requires_virtual_zero_hit_explained_by_charm';
          trial.rule = null;
          winner = trial;
        }
      }
      if (winner) return winner;
    }

    return base;
  }

  function validateLeechBlockForN(block, context, n) {
    const main = (block.hits || []).filter(isMainHit);
    const setup = context && context.leechSetup;
    const fits = main.map(h => ({ hit: h, fit: hitLeechFit(h, setup, n, block, context) }));
    const usable = fits.filter(x => x.fit.usable);
    if (!usable.length) return {
      ok: true,
      usable: false,
      k: n,
      visibleMainHits: main.length,
      fits,
      noLeechEvidence: true,
      reason: 'no_leech_evidence_neutral_full_resource_or_no_gain_lines',
    };
    const failed = usable.filter(x => !x.fit.ok && !x.fit.cappedLow);
    const cappedLow = usable.filter(x => !x.fit.ok && x.fit.cappedLow);
    const consensus = leechConsensusVerdictFromFits(fits, n, context);
    const usedSpellLeechBonuses = sortedUnique(fits.flatMap(x => {
      const checks = x && x.fit && x.fit.official && x.fit.official.checks || [];
      return checks.flatMap(ch => (ch.matches || []).map(m => +m.spellBonus || 0).filter(v => v > 0));
    }));
    return {
      ok: consensus.ok,
      usable: true,
      k: n,
      visibleMainHits: main.length,
      fits,
      failed,
      cappedLow,
      consensus,
      spellLeechBonusEntry: spellLeechBonusEntryForBlock(block),
      spellLeechBonusOptions: {
        life: spellLeechBonusOptionsForBlock(block, 'life'),
        mana: spellLeechBonusOptionsForBlock(block, 'mana'),
      },
      usedSpellLeechBonuses,
      rule: consensus.ok ? null : 'D-023/D-024/D-025/S-014/H-003',
    };
  }



  function gravSanModesForBlock(block, context) {
    const setup = context && context.gravSanSetup;
    if (!setup || !(setup.bonus > 0)) return [null];
    const hits = (block && block.hits || []).filter(isMainHit);
    if (!hits.some(h => gravSanHitInWindow(context, h))) return [null];
    return [true, false];
  }

  function withGravSanBlockMode(context, block, active, fn) {
    if (active == null) return fn();
    const next = Object.assign({}, SessionContext.gravSanOverrideOf(context) || {});
    for (const h of (block && block.hits || [])) {
      if (h && h.id != null && gravSanHitInWindow(context, h)) next[h.id] = !!active;
    }
    return SessionContext.withHitScopeField(context, 'gravSanHitOverride', next, fn);
  }

  function blockValidationScoreForMode(result) {
    const det = result && result.deterministic || {};
    const leech = result && result.leech || {};
    const consensus = leech && leech.consensus || {};
    return {
      ok: (det.ok ? 1 : 0) + ((leech.ok || !leech.usable) ? 1 : 0),
      deterministicKnown: det.known || 0,
      leechOk: consensus.okCount || 0,
      leechContradictions: consensus.failedCount || consensus.contradictionCount || 0,
      cappedLow: consensus.cappedLowCount || 0,
    };
  }

  function compareBlockModeResult(a, b, preferActive) {
    const A = blockValidationScoreForMode(a), B = blockValidationScoreForMode(b);
    if (A.ok !== B.ok) return B.ok - A.ok;
    if (A.deterministicKnown !== B.deterministicKnown) return B.deterministicKnown - A.deterministicKnown;
    if (A.leechOk !== B.leechOk) return B.leechOk - A.leechOk;
    if (A.leechContradictions !== B.leechContradictions) return A.leechContradictions - B.leechContradictions;
    if (A.cappedLow !== B.cappedLow) return A.cappedLow - B.cappedLow;
    if (a.gravSanActive !== b.gravSanActive && !preferActive) {
      if (a.gravSanActive === false) return -1;
      if (b.gravSanActive === false) return 1;
    }
    return 0;
  }

  function applyHitStamp(op) {
    if (!op || !op.hit) return;
    if (op.set) for (const field in op.set) op.hit[field] = op.set[field];
    if (op.del) for (const field of op.del) delete op.hit[field];
  }

  function recordHitStamp(context, hit, set, del) {
    const op = { hit, set: set || null, del: del || null };
    const collector = context && context._hitStampCollector;
    if (collector) collector.push(op);
    else applyHitStamp(op);
  }

  const BLOCK_CACHE_MAX_ENTRIES = 50000;

  const actionsFingerprints = new WeakMap();

  function actionsFingerprint(actions) {
    if (!actions) return '0';
    let fingerprint = actionsFingerprints.get(actions);
    if (fingerprint === undefined) {
      const parts = [];
      for (const list of [actions.spellCasts, actions.runeUses, actions.grenadeCasts]) {
        const ids = [];
        for (const action of list || []) ids.push(SessionContext.identityId(action));
        parts.push(ids.join('.'));
      }
      fingerprint = parts.join('/');
      actionsFingerprints.set(actions, fingerprint);
    }
    return fingerprint;
  }

  function blockValidationKey(block, element, context, turn) {
    if (!context || !block) return null;
    if (context._activeCritKey || context._omegaAssignment) return null;
    const setupFingerprint = SessionContext.setupFingerprint(context);
    if (setupFingerprint == null) return null;
    const override = SessionContext.gravSanOverrideOf(context);
    let hitKey = '';
    for (const hit of (block.hits || [])) {
      const id = hit && hit.id != null ? hit.id : ('@' + SessionContext.identityId(hit));
      let state = '?';
      if (override && hit && hit.id != null && Object.prototype.hasOwnProperty.call(override, hit.id)) {
        state = override[hit.id] ? '+' : '-';
      }
      hitKey += id + state + (hit && hit.overkill ? 'K' : '') + ';';
    }
    return setupFingerprint
      + '|' + (block.comp || '')
      + '|' + (element || '')
      + '|' + SessionContext.identityId(block.action)
      + '|' + SessionContext.identityId(turn)
      + '|' + actionsFingerprint(turn && turn.actions)
      + '|' + (+context._omegaCrossStateTolerance || 0)
      + '|' + [...(block.excludedVirtualCharmSeqs || [])].sort((a, b) => a - b).join(',')
      + '|' + hitKey;
  }

  function applyBlockResult(block, result) {
    for (const op of (result && result.hitStamps) || []) applyHitStamp(op);
    block.gravSanActive = result.gravSanActive;
    block.gravSanTested = result.gravSanTested;
    block.gravSanModeCandidates = result.gravSanModeCandidates;
    const det = result.deterministic || {};
    block.deterministic = det;
    block.omegaHits = det.omegaHits || null;
    let leech = result.leech || {};
    if (leech.virtualZeroHits && leech.virtualZeroHits.length) {
      const virtuals = leech.virtualZeroHits.map(hit => Object.assign({}, hit));
      leech = Object.assign({}, leech, { virtualZeroHits: virtuals });
      block.virtualZeroHits = virtuals;
      block.hits = block.hits.concat(virtuals);
    }
    block.leech = leech;
    return { det, leech };
  }

  function validateBlockDeterministicAndLeechWithGravModes(block, element, context, turn) {
    const key = blockValidationKey(block, element, context, turn);
    const cache = key == null ? null : SessionContext.blockCacheFor(context);
    if (cache) {
      const memo = cache.get(key);
      if (memo) {
        cache.hits++;
        return memo;
      }
      cache.misses++;
    }
    const stamps = [];
    const previousCollector = context ? context._hitStampCollector : undefined;
    if (context) context._hitStampCollector = stamps;
    let computed;
    try {
      computed = computeBlockValidation(block, element, context, turn);
    } finally {
      if (context) context._hitStampCollector = previousCollector;
    }
    computed.hitStamps = stamps;
    if (context && context.options && context.options.freezeBlockResults) {
      Object.freeze(computed.deterministic);
      Object.freeze(computed.leech);
    }
    const result = Object.freeze(computed);
    if (cache) {
      if (cache.size >= BLOCK_CACHE_MAX_ENTRIES) {
        let drop = cache.size >> 1;
        for (const oldest of cache.keys()) {
          cache.delete(oldest);
          if (--drop <= 0) break;
        }
        cache.evictions++;
      }
      cache.set(key, result);
    }
    return result;
  }

  function gravSanModeByCharmProof(block, turn, context) {
    const proofs = context && context.gravSanSetup && context.gravSanSetup.charmProofs;
    if (!proofs || !proofs.length || !turn) return true;
    const seqsOf = hits => new Set((hits || []).map(h => h.seq));
    const turnSeqs = seqsOf(turn.hits);
    const owned = proofs.filter(p => turnSeqs.has(p.nextHitSeq));
    const blockSeqs = seqsOf(block.hits);
    const mine = owned.filter(p => blockSeqs.has(p.nextHitSeq));
    if (mine.some(p => p.bonusSeen) && mine.some(p => !p.bonusSeen)) return 'conflict';
    if (!owned.some(p => !p.bonusSeen)) return true;
    if (!owned.some(p => p.bonusSeen)) return false;
    return !mine.some(p => !p.bonusSeen);
  }

  function gravSanModeByOwnCharmProof(block, context) {
    const proofs = context && context.gravSanSetup && context.gravSanSetup.charmProofs;
    if (!proofs || !proofs.length) return null;
    const blockSeqs = new Set((block.hits || []).map(h => h.seq));
    const mine = proofs.filter(p => blockSeqs.has(p.nextHitSeq));
    const withBonus = mine.some(p => p.bonusSeen);
    const withoutBonus = mine.some(p => !p.bonusSeen);
    if (withBonus && withoutBonus) return 'conflict';
    return withBonus ? true : withoutBonus ? false : null;
  }

  function blockHasHitInGravSanCastSecond(block, context) {
    const windows = (context && context.gravSanSetup && context.gravSanSetup.windows) || [];
    return (block.hits || []).filter(isMainHit).some(h => windows.some(w => w.start === h.ts));
  }

  function gravSanModesForTurnBlock(block, context, turn) {
    const modes = gravSanModesForBlock(block, context);
    if (modes.length !== 2) return modes;
    const mode = leechFollowsShownDamage(context) ? gravSanModeByCharmProof(block, turn, context) : gravSanModeByOwnCharmProof(block, context);
    if (mode === 'conflict') return null;
    if (mode === true && leechFollowsShownDamage(context) && gravSanModeByOwnCharmProof(block, context) == null && blockHasHitInGravSanCastSecond(block, context)) return modes;
    return mode == null ? modes : [mode];
  }

  function computeBlockValidation(block, element, context, turn) {
    const modes = gravSanModesForTurnBlock(block, context, turn);
    if (!modes) return { deterministic: { ok: false, reason: 'grav_san_charm_proof_conflict' }, leech: { ok: true, usable: false }, gravSanActive: null, gravSanTested: true, gravSanModeCandidates: [] };
    const results = [];
    for (const mode of modes) {
      const result = withGravSanBlockMode(context, block, mode, () => {
        const aaElement = (context && context.aaElement) || 'physical';
        const det = block.comp === 'arrow'
          ? (aaElement === 'physical' ? validatePhysicalBlock(block, context) : validateElementalBlock(block, aaElement, context))
          : validateElementalBlock(block, element, context);
        const leech = validateLeechBlock(block, context, turn);
        return { deterministic: det, leech, gravSanActive: mode, gravSanTested: mode != null };
      });
      results.push(result);
    }
    const preferActive = leechFollowsShownDamage(context);
    results.sort((a, b) => compareBlockModeResult(a, b, preferActive));
    const best = results[0] || { deterministic: { ok: true }, leech: { ok: true, usable: false }, gravSanActive: null, gravSanTested: false };
    best.gravSanModeCandidates = results.map(r => ({
      active: r.gravSanActive,
      deterministic: r.deterministic,
      leech: r.leech ? {
        ok: r.leech.ok,
        usable: r.leech.usable,
        k: r.leech.k,
        consensus: r.leech.consensus,
        usedSpellLeechBonuses: r.leech.usedSpellLeechBonuses,
      } : null,
    }));
    return best;
  }

  function validateLeechBlockOfficialRates(block, context) {
    const main = (block.hits || []).filter(isMainHit);
    const k = main.length;
    if (!k) return { ok: true, usable: false, k: 0, officialRateMode: true };
    const setup = context && context.leechSetup;
    if (!setup || (!(setup.lifeBase > 0) && !(setup.manaBase > 0))) return { ok: true, usable: false, k, reason: 'setup_unknown', officialRateMode: true };
    const fits = main.map(h => ({ hit: h, fit: hitAcceptsLeechNAnyOfficialRate(h, setup, k, block) }));
    const usable = fits.filter(x => x.fit.usable);
    if (!usable.length) return {
      ok: true,
      usable: false,
      k,
      fits,
      officialRateMode: true,
      noLeechEvidence: true,
      reason: 'no_leech_evidence_neutral_full_resource_or_no_gain_lines',
    };
    const failed = usable.filter(x => !x.fit.ok && !x.fit.cappedLow);
    const cappedLow = usable.filter(x => !x.fit.ok && x.fit.cappedLow);
    const consensus = leechConsensusVerdictFromFits(fits, k, context);
    return {
      ok: consensus.ok,
      usable: true,
      k,
      fits,
      failed,
      cappedLow,
      consensus,
      officialRateMode: true,
      rule: consensus.ok ? null : 'D-023/D-024/D-025/S-014/H-003',
    };
  }

  function overkillOnlyBoundaryUnsupported(candidate, turn, actions) {
    if (!candidate || !candidate.components || candidate.components.length < 2) return false;
    const mainHits = (turn.hits || []).filter(isMainHit);
    if (mainHits.length < 2) return false;
    if (!mainHits.every(h => h.overkill)) return false;

    if (candidate.shape.indexOf('grenade') !== -1) return false;
    if (candidate.shape.indexOf('rune') !== -1 && actions && actions.runeUses && actions.runeUses.length) return false;

    const critKey = h => (componentCritState(h) ? 'c' : 'n') + (h.onslaught ? 'O' : '');
    for (let i = 1; i < candidate.components.length; i++) {
      const prev = candidate.components[i - 1].hits || [];
      const cur = candidate.components[i].hits || [];
      if (!prev.length || !cur.length) continue;
      const last = prev[prev.length - 1], first = cur[0];
      if (last.ts !== first.ts) return false;
      if (critKey(last) !== critKey(first)) return false;
    }
    return true;
  }

  function validateCandidate(candidate, turn, actions, context) {
    const diagnostics = [];
    const violations = [];
    const vocation = context.vocation;
    const isRp = vocation === 'paladin' || context.isRp;
    const isBoss = context.bossMobs && turn.hits.every(h => context.bossMobs.has(normalizeName(h.mob)));

    for (const block of candidate.components) {
      block.action = chooseActionForComponent(block.comp, block.hits, actions);
      if (block.comp === 'spell' && !block.action) violations.push({ rule: 'M-011/N-003', reason: 'spell_without_concrete_cast', block });
      if (block.comp === 'rune') {
        const profile = block.action && block.action.profile;
        const offensiveProfile = block.action
          && !block.action.ignored
          && profile
          && profile.element !== 'unknown'
          && (profile.topology === 'single' || profile.topology === 'area');
        if (!offensiveProfile) {
          violations.push({
            rule: 'M-018/M-022/N-005',
            reason: block.action ? 'rune_profile_not_offensive' : 'rune_without_eligible_using',
            block,
          });
        } else {
          const runeBoundary = validateRuneUsingBoundary(block, block.action, actions);
          if (!runeBoundary.ok) violations.push(Object.assign({ block }, runeBoundary));
        }
      }
      if (block.comp === 'grenade' && !block.action) violations.push({ rule: 'M-023/N-004', reason: 'grenade_without_cast', block });
      if (block.comp === 'grenade' && block.action) {
        const okImpact = block.hits.every(h => h.ts >= block.action.ts + 2 && h.ts <= block.action.ts + 4);
        const timestamps = [...new Set(block.hits.map(h => Number.isFinite(h.ordTs) ? h.ordTs : h.ts))]
          .sort((a, b) => a - b);
        const oneMechanicalImpact = timestamps.length === 1 ||
          (timestamps.length === 2 && timestamps[1] - timestamps[0] === 1);
        if (!okImpact) violations.push({ rule: 'M-023', reason: 'grenade_outside_impact_window', block });
        if (!oneMechanicalImpact) violations.push({ rule: 'M-024/M-025', reason: 'grenade_multiple_impact_timestamps', block });
      }
    }

    if (candidate.shape.includes('spell') && candidate.shape.includes('rune')) violations.push({ rule: 'T-006/M-019', reason: 'spell_and_rune_same_turn' });

    if (overkillOnlyBoundaryUnsupported(candidate, turn, actions)) {
      violations.push({ rule: 'D-011/D-012', reason: 'overkill_only_boundary_without_independent_evidence' });
    }

    for (const [index, block] of candidate.components.entries()) {
      const count = block.hits.length;
      if (block.comp === 'arrow' && count > 1 && (!isRp || isBoss)) violations.push({ rule: 'M-031/M-032/V-006', reason: 'multiple_arrow_hits_not_allowed', block });
      if (block.comp === 'arrow' && mageAaAboveCeiling(block, context)) violations.push({ rule: 'V-016a', reason: 'mage_aa_above_ceiling', block });
      if (block.comp !== 'arrow' && block.hits.some(h => mageAaManaMarked(h, context))) violations.push({ rule: 'V-018b', reason: 'mage_aa_mana_mark_in_action', block });
      if (isBoss && block.comp !== 'arrow' && count > 1) violations.push({ rule: 'M-009/V-006', reason: 'boss_multi_hit_single_action', block });
      const singleHitGrenadeAllowed = candidate.singleHitGrenadeLastResort
        && [candidate.components[index - 1], candidate.components[index + 1]].every(b => !b || b.comp !== 'arrow');
      if (!isBoss && block.comp === 'grenade' && count === 1 && candidate.components.length > 1 && !singleHitGrenadeAllowed) violations.push({ rule: 'M-030/M-026', reason: 'grenade_isolated_single_hit_in_pack', block });
      if (isSingleTargetAction(block.comp, block.action) && count > 1) violations.push({ rule: 'M-006/M-033', reason: 'single_target_multi_hit', block });
    }

    const arrowBlocks = candidate.components.filter(b => b.comp === 'arrow');
    if (arrowBlocks.length > 1) violations.push({ rule: 'M-002/M-003', reason: 'two_arrow_components_same_turn' });

    const elementByBlock = new Map();
    for (const block of candidate.components) {
      const crit = validateCritHomogeneity(block);
      if (!crit.ok) violations.push(Object.assign({ block }, crit));
      const action = block.action;
      let element = 'unknown';
      if (block.comp === 'grenade') element = action && action.profile ? action.profile.element : 'unknown';
      if (block.comp === 'spell') element = action && action.profile ? sorcererSpellElement(action, block.hits, context) : 'unknown';
      if (block.comp === 'rune') element = action && action.profile ? action.profile.element : 'unknown';
      elementByBlock.set(block, element);

      const modeResult = validateBlockDeterministicAndLeechWithGravModes(block, element, context, turn);
      applyBlockResult(block, modeResult);
    }

    const claimants = new Map();
    for (const block of candidate.components) {
      for (const charm of (block.leech && block.leech.virtualZeroSourceCharms) || []) {
        if (!charm || !Number.isFinite(+charm.seq)) continue;
        if (!claimants.has(+charm.seq)) claimants.set(+charm.seq, []);
        claimants.get(+charm.seq).push(block);
      }
    }
    for (const [seq, owners] of claimants) {
      if (owners.length < 2) continue;
      const without = owners.map(block => {
        const excluded = new Set(block.excludedVirtualCharmSeqs || []);
        excluded.add(seq);
        const probe = Object.assign({}, block, { hits: block.hits.filter(h => !h.virtual), excludedVirtualCharmSeqs: excluded });
        delete probe.virtualZeroHits;
        return { probe, result: validateBlockDeterministicAndLeechWithGravModes(probe, elementByBlock.get(block), context, turn) };
      });
      const leechOk = l => !l || !l.usable || l.ok;
      const fit = l => (l && l.usable && l.consensus) ? [l.consensus.okCount || 0, l.consensus.cappedLowCount || 0] : [0, 0];
      const options = owners.map((owner, i) => {
        const leeches = owners.map((block, j) => (j === i ? block.leech : without[j].result.leech));
        return {
          index: i,
          valid: leeches.every(leechOk),
          ok: leeches.reduce((sum, l) => sum + fit(l)[0], 0),
          capped: leeches.reduce((sum, l) => sum + fit(l)[1], 0),
        };
      });
      const better = (a, b) => (a.valid !== b.valid ? (a.valid ? -1 : 1) : (b.ok - a.ok) || (a.capped - b.capped));
      options.sort(better);
      const winner = options.length > 1 && better(options[0], options[1]) === 0 ? null : options[0];
      owners.forEach((block, j) => {
        if (winner && winner.index === j) return;
        block.hits = block.hits.filter(h => !h.virtual);
        block.virtualZeroHits = undefined;
        block.excludedVirtualCharmSeqs = without[j].probe.excludedVirtualCharmSeqs;
        applyBlockResult(block, without[j].result);
      });
    }

    for (const block of candidate.components) {
      const det = block.deterministic;
      const leech = block.leech;
      diagnostics.push({ kind: 'deterministic', block, result: det, gravSanActive: block.gravSanActive, gravSanTested: block.gravSanTested });
      if (!det.ok) violations.push(Object.assign({ block }, det));
      diagnostics.push({ kind: 'leech', block, result: leech, gravSanActive: block.gravSanActive, gravSanTested: block.gravSanTested });
      if (block.comp === 'grenade') {
        const impactTimestamps = new Set(block.hits.map(h => Number.isFinite(h.ordTs) ? h.ordTs : h.ts));
        if (impactTimestamps.size === 2 && (!leech || !leech.usable || !leech.ok)) {
          violations.push({ rule: 'M-024/D-023/D-024/S-014', reason: 'grenade_rollover_without_usable_leech_proof', block, leech });
        }
      }
      if (context.strictLeech !== false && canUseLeechAsHardReject(context) && leech.usable && !leech.ok) {
        if (block.comp === 'rune' && block.action && det.ok) {
          block.leechPrecedenceOverride = true;
          block.leechOverrideReason = 'rune_using_elemental_precedence_over_leech_mismatch';
          block.leech = Object.assign({}, leech, { overriddenByRuneUsingPrecedence: true, overrideReason: block.leechOverrideReason });
        } else if (shouldOverrideSparseLeechForConcreteDeterministicSpell(block, det, leech)) {
          block.leechPrecedenceOverride = true;
          block.leechOverrideReason = 'concrete_deterministic_spell_sparse_leech_without_contradiction';
          block.leech = Object.assign({}, leech, { overriddenByConcreteSpellSparseLeech: true, overrideReason: block.leechOverrideReason });
        } else {
          if (!isBoss) violations.push({ rule: leech.rule, reason: 'leech_cardinality_failed', block, leech });
        }
      }
    }

    if (candidate.shape.join('>') === 'arrow>grenade>spell'
      && elementByBlock.get(candidate.components.find(b => b.comp === 'spell')) === elementByBlock.get(candidate.components.find(b => b.comp === 'grenade'))) {
      violations.push({ rule: 'M-031', reason: 'grenade_before_spell_same_element_undecidable' });
    }

    const blockElement = b => (b && b.action && b.action.profile) ? b.action.profile.element : 'unknown';
    const blockHolyRange = b => {
      const d = b && b.deterministic;
      if (!d) return null;
      if (Array.isArray(d.intersection) && d.intersection.length) return [d.intersection[0], d.intersection[d.intersection.length - 1]];
      if (d.cluster && Number.isFinite(+d.cluster.min) && Number.isFinite(+d.cluster.max)) return [+d.cluster.min, +d.cluster.max];
      return null;
    };
    const spellBlk = candidate.components.find(b => b.comp === 'spell' && blockElement(b) === 'holy');
    const grenBlk = candidate.components.find(b => b.comp === 'grenade' && blockElement(b) === 'holy');
    if (spellBlk && grenBlk) {
      const sr = blockHolyRange(spellBlk), gr = blockHolyRange(grenBlk);
      if (sr && gr && sr[0] <= gr[1] && gr[0] <= sr[1]) {
        const distinctCasts = !!(spellBlk.action && grenBlk.action && spellBlk.action.ts !== grenBlk.action.ts);
        const spellTsSet = new Set(spellBlk.hits.map(h => h.ts));
        const noSharedTs = distinctCasts && !grenBlk.hits.some(h => spellTsSet.has(h.ts));

        let finalDamageDistinct = false;
        if (!noSharedTs) {
          const byKey = hits => {
            const m = new Map();
            for (const h of hits) { if (h.overkill) continue; const k = elementalStateKey(h); if (!m.has(k)) m.set(k, h.dmg); }
            return m;
          };
          const spellByKey = byKey(spellBlk.hits), grenByKey = byKey(grenBlk.hits);
          const sharedKeys = [...spellByKey.keys()].filter(k => grenByKey.has(k));
          finalDamageDistinct = sharedKeys.length > 0 && sharedKeys.every(k => spellByKey.get(k) !== grenByKey.get(k));
        }

        if (!noSharedTs && !finalDamageDistinct) {
          violations.push({ rule: 'M-031', reason: 'grenade_original_not_distinct_from_spell', block: grenBlk });
        }
      }
    }

    if (violations.length) return { ok: false, violations, diagnostics, candidate };

    const score = scoreCandidate(candidate, actions, context);
    return { ok: true, violations, diagnostics, candidate, score };
  }

  function timestampSplitPenalty(candidate) {
    let penalty = 0;
    const cuts = candidate && candidate.cuts || [];
    const components = candidate && candidate.components || [];
    for (let i = 0; i < cuts.length - 1; i++) {
      const left = components[i] && components[i].hits && components[i].hits[components[i].hits.length - 1];
      const right = components[i + 1] && components[i + 1].hits && components[i + 1].hits[0];
      if (left && right && left.ts === right.ts) penalty++;
    }
    return penalty;
  }

  function repeatedMobsTakeEqualDamage(hits, context) {
    if (((context && context.aaElement) || 'physical') !== 'physical' || hits.length < 3) return false;
    const damageByState = new Map();
    let repeated = false;
    for (const h of hits) {
      const key = elementalStateKey(h);
      if (!damageByState.has(key)) { damageByState.set(key, h.dmg); continue; }
      if (damageByState.get(key) !== h.dmg) return false;
      repeated = true;
    }
    return repeated;
  }

  function arrowPrefixIsAbsorbable(comps, context) {
    const arrow = comps[0];
    const next = comps[1];
    if (!arrow || !next || arrow.comp !== 'arrow') return false;
    if (!(next.comp === 'spell' || next.comp === 'rune' || next.comp === 'grenade')) return false;
    const element = !(next.action && next.action.profile) ? 'unknown'
      : (next.comp === 'spell' ? sorcererSpellElement(next.action, next.hits, context) : next.action.profile.element);
    if (!element || element === 'unknown' || element === 'physical') return false;

    const arrowMain = (arrow.hits || []).filter(h => !h.overkill);
    const nextMain = (next.hits || []).filter(h => !h.overkill);
    if (!arrowMain.length || !next.hits.length) return false;
    if (!nextMain.length && !repeatedMobsTakeEqualDamage(arrowMain, context)) return false;
    const nextHits = nextMain.length ? nextMain : next.hits;

    const maxArrowTs = Math.max.apply(null, arrowMain.map(h => h.ts));
    const minNextTs = Math.min.apply(null, nextHits.map(h => h.ts));
    if (maxArrowTs < minNextTs) return false;

    const critOf = h => componentCritState(h);
    if (critOf(arrowMain[0]) !== critOf(nextHits[0])) return false;

    const merged = { comp: next.comp, action: next.action, hits: arrowMain.concat(nextMain), gravSanActive: next.gravSanActive };
    const det = validateElementalBlock(merged, element, context);
    return !!(det && det.ok && det.intersection && det.intersection.length);
  }

  function physicalAxisTimingBlock(comps) {
    for (let i = 1; i < comps.length; i++) {
      const prev = comps[i - 1], b = comps[i];
      if (!prev || prev.comp !== 'arrow' || !b || (b.comp !== 'spell' && b.comp !== 'rune')) continue;
      const profile = b.action && b.action.profile;
      if (profile && profile.element === 'physical' && profile.topology === 'area' && b.action.ts >= 0) return b;
    }
    return null;
  }

  function neutralizePhysicalAxisTimingFamily(candidates) {
    const families = new Map();
    for (const v of candidates || []) {
      const s = v && v.score;
      if (!s) continue;
      s.timing = s.timingRaw;
      if (!s.physicalAxisAction) continue;
      if (!families.has(s.physicalAxisAction)) families.set(s.physicalAxisAction, []);
      families.get(s.physicalAxisAction).push(s);
    }
    for (const members of families.values()) {
      if (!members.every(s => s.physicalAxisTiming > 0)) continue;
      for (const s of members) s.timing = s.timingRaw - s.physicalAxisTiming;
    }
  }

  function physicalAxisSingleBlockAction(comps) {
    if (!comps || comps.length !== 1) return false;
    const b = comps[0];
    if (b.comp === 'arrow') return true;
    if (b.comp !== 'spell') return false;
    const profile = b.action && b.action.profile;
    return !!(profile && profile.element === 'physical' && profile.topology === 'area');
  }

  function physicalAxisSplitIsPhysical(comps) {
    if (!comps || comps.length !== 2 || !comps[0] || comps[0].comp !== 'arrow') return false;
    const b = comps[1];
    if (!b || (b.comp !== 'spell' && b.comp !== 'rune')) return false;
    const profile = b.action && b.action.profile;
    return !!(profile && profile.element === 'physical' && profile.topology === 'area');
  }

  function promotePhysicalAxisSingleBlockByLeech(candidates) {
    const singleCandidates = candidates.filter(v => physicalAxisSingleBlockAction(v.candidate.components));
    if (!singleCandidates.length) return;
    const splitCandidates = candidates.filter(v => physicalAxisSplitIsPhysical(v.candidate.components));
    if (!splitCandidates.length) return;
    if (!splitCandidates.every(v => (v.score.cappedLowHits || 0) > 0)) return;

    const clean = singleCandidates.find(v => {
      const mainHits = (v.candidate.components[0].hits || []).filter(isMainHit);
      return mainHits.length >= 3 && v.score.leechContradictions === 0 && v.score.cappedLowHits === 0;
    });
    if (!clean) return;

    const idx = candidates.indexOf(clean);
    candidates.splice(idx, 1);
    candidates.unshift(clean);
  }

  function elementalSameSecondTimingDemoted(candidate, actions) {
    const comps = candidate.components || [];
    if (comps.length !== 2 || !comps[0] || comps[0].comp !== 'arrow') return false;
    const spellBlock = comps[1];
    if (!spellBlock || spellBlock.comp !== 'spell') return false;
    const action = spellBlock.action;
    const profile = action && action.profile;
    const element = profile && profile.element;
    const topology = profile && profile.topology;
    if (!element || element === 'unknown' || element === 'physical' || topology !== 'area') return false;
    if (!action || !(action.ts >= 0)) return false;
    if (!actions || (actions.runeUses && actions.runeUses.length) || (actions.grenadeCasts && actions.grenadeCasts.length)) return false;
    const attackIncants = new Set((actions.spellCasts || [])
      .filter(c => (c.type || (c.profile && c.profile.type)) === 'attack')
      .map(c => normalizeName(c.text)));
    if (attackIncants.size > 1) return false;
    const allHits = (comps[0].hits || []).concat(spellBlock.hits || []);
    if (!allHits.length) return false;
    let minTs = Infinity, maxTs = -Infinity;
    for (const h of allHits) { if (h.ts < minTs) minTs = h.ts; if (h.ts > maxTs) maxTs = h.ts; }
    return minTs === maxTs && minTs === action.ts;
  }

  function acausalActionHits(candidate) {
    let total = 0;
    for (const b of candidate.components || []) {
      if (!b.action || b.comp === 'grenade') continue;
      const main = (b.hits || []).filter(isMainHit);
      if (!main.length) continue;
      const lastTs = Math.max.apply(null, main.map(h => h.ts || 0));
      if ((b.action.ts || 0) > lastTs) total += main.length;
    }
    return total;
  }

  function scoreCandidate(candidate, actions, context) {
    let deterministicHits = 0, unknownHits = 0, leechFits = 0, timing = 0, mechanicalOrder = 0, virtualZeroHits = 0, cappedLowHits = 0, leechContradictions = 0, actionRecencyPenalty = 0, grenadeRolloverPenalty = 0;
    const tsSplitPenalty = timestampSplitPenalty(candidate);
    const acausalHits = acausalActionHits(candidate);
    const comps = candidate.components || [];
    if (comps.length > 1 && comps[0] && comps[0].comp === 'arrow' && comps.slice(1).some(b => b && (b.comp === 'spell' || b.comp === 'rune' || b.comp === 'grenade')) && !arrowPrefixIsAbsorbable(comps, context)) {
      mechanicalOrder = comps.reduce((sum, b) => sum + ((b.hits || []).filter(isMainHit).length), 0);
    }
    const physicalAxisBlock = physicalAxisTimingBlock(comps);
    let physicalAxisTiming = 0;
    const timingDemoted = elementalSameSecondTimingDemoted(candidate, actions);
    for (const b of candidate.components) {
      if (b.comp === 'grenade') {
        const impactTimestamps = new Set((b.hits || []).map(h => Number.isFinite(h.ordTs) ? h.ordTs : h.ts));
        if (impactTimestamps.size > 1) grenadeRolloverPenalty++;
      }
      const det = b.deterministic || {};
      deterministicHits += det.known || 0;
      unknownHits += det.unknown || 0;
      if (b.leech && b.leech.usable && canScoreLeech(context)) {
        if (b.leech.ok) leechFits += b.leech.fits.filter(x => x.fit.usable).length;
        cappedLowHits += (b.leech.consensus && b.leech.consensus.cappedLowCount) || 0;
        leechContradictions += (b.leech.consensus && b.leech.consensus.failedCount) || 0;
      }
      if (b.leech && b.leech.virtualZeroHits) virtualZeroHits += b.leech.virtualZeroHits.length;
      if (b.action) {
        const centerTs = Math.round(mean(b.hits.map(h => h.ts)));
        actionRecencyPenalty += Math.abs((b.action.ts || centerTs) - centerTs);
        const aligned = (b.comp === 'spell' || b.comp === 'rune') && Math.abs((b.action.ts || centerTs) - centerTs) <= 1;
        if (aligned) timing += b.hits.length;
        if (aligned && b === physicalAxisBlock) physicalAxisTiming = b.hits.length;
        if (b.comp === 'grenade' && b.hits.every(h => h.ts >= b.action.ts + 2 && h.ts <= b.action.ts + 4)) timing += b.hits.length;
      }
    }
    return {
      timing,
      timingRaw: timing,
      physicalAxisAction: physicalAxisBlock ? physicalAxisBlock.action : null,
      physicalAxisTiming,
      mechanicalOrder,
      timestampSplitPenalty: tsSplitPenalty,
      deterministicHits,
      leechFits,
      leechContradictions,
      grenadeRolloverPenalty,
      acausalHits,
      actionRecencyPenalty,
      unknownHits,
      virtualZeroHits,
      cappedLowHits,
      components: candidate.components.length,
      timingDemoted,
      shapeKey: candidate.shape.join('>'),
      cutKey: candidate.cuts.join(','),
    };
  }

  function validatedScoreOrder(demoted) {
    return [
      ['mechanicalOrder', -1],
      ['timing', demoted ? 0 : -1],
      ['deterministicHits', -1],
      ['leechFits', -1],
      ['timestampSplitPenalty', 1],
      ['leechContradictions', 1],
      ['grenadeRolloverPenalty', 1],
      ['acausalHits', 1],
      ['actionRecencyPenalty', 1],
      ['unknownHits', 1],
      ['cappedLowHits', 1],
      ['virtualZeroHits', 1],
      ['components', 1],
      ['timing', demoted ? -1 : 0],
    ];
  }

  function compareValidated(a, b) {
    const A = a.score, B = b.score;
    const boundaryLeech = compareTimestampLeechBoundary(a, b);
    if (boundaryLeech) return boundaryLeech;
    const demoted = A.timingDemoted || B.timingDemoted || sameSecondArrowBoundaryOnly(a.candidate, b.candidate);
    for (const [key, dir] of validatedScoreOrder(demoted)) {
      if (dir !== 0 && A[key] !== B[key]) return dir * (A[key] - B[key]);
    }
    if (A.shapeKey !== B.shapeKey) return A.shapeKey < B.shapeKey ? -1 : 1;
    if (A.cutKey !== B.cutKey) return A.cutKey < B.cutKey ? -1 : 1;
    return 0;
  }

  function sameSecondArrowBoundaryOnly(ca, cb) {
    if (!ca || !cb || !ca.cuts || !cb.cuts) return false;
    if ((ca.shape || []).join('>') !== 'arrow>spell>grenade' || (cb.shape || []).join('>') !== 'arrow>spell>grenade') return false;
    if (ca.cuts[0] === cb.cuts[0] || ca.cuts[1] !== cb.cuts[1]) return false;
    const [arrow, spell, grenade] = ca.components;
    const [, otherSpell, otherGrenade] = cb.components;
    if (!spell.action || spell.action !== otherSpell.action || grenade.action !== otherGrenade.action) return false;
    const profile = spell.action.profile || {};
    if (profile.topology !== 'area' || !profile.element || profile.element === 'unknown' || profile.element === 'physical') return false;
    return arrow.hits.concat(spell.hits).every(h => h.ts === spell.action.ts);
  }

  function compareTimestampLeechBoundary(a, b) {
    const ca = a && a.candidate, cb = b && b.candidate;
    if (!ca || !cb) return 0;
    if ((ca.shape || []).join('>') !== 'arrow>spell') return 0;
    if ((cb.shape || []).join('>') !== 'arrow>spell') return 0;
    if (!ca.cuts || !cb.cuts || ca.cuts.length !== 2 || cb.cuts.length !== 2) return 0;
    if (ca.cuts[1] !== cb.cuts[1]) return 0;
    if (Math.abs(ca.cuts[0] - cb.cuts[0]) !== 1) return 0;

    const spellA = ca.components && ca.components[1];
    const spellB = cb.components && cb.components[1];
    const actionA = spellA && spellA.action;
    const actionB = spellB && spellB.action;
    if (!actionA || !actionB) return 0;
    if (actionA.ts !== actionB.ts || normalizeName(actionA.text || '') !== normalizeName(actionB.text || '')) return 0;
    const profile = actionA.profile || {};
    if (profile.topology !== 'area') return 0;

    const timestampDelta = a.score.timestampSplitPenalty - b.score.timestampSplitPenalty;
    if (!timestampDelta) return 0;
    const cappedDelta = a.score.cappedLowHits - b.score.cappedLowHits;
    if (!cappedDelta || Math.sign(timestampDelta) !== Math.sign(cappedDelta)) return 0;
    if (a.score.leechContradictions > b.score.leechContradictions && timestampDelta < 0) return 0;
    if (b.score.leechContradictions > a.score.leechContradictions && timestampDelta > 0) return 0;
    if (a.score.leechFits < b.score.leechFits && timestampDelta < 0) return 0;
    if (b.score.leechFits < a.score.leechFits && timestampDelta > 0) return 0;

    return timestampDelta;
  }


  function leechPartitionScore(blocks, context, turn) {
    const out = { usable: 0, clean: 0, bad: 0, details: [] };
    for (const block of blocks || []) {
      const leech = validateLeechBlock(
        block,
        context,
        block && block.action ? turn : null,
        !!(block && block.action && turn)
      );
      const usable = leech && leech.fits ? leech.fits.filter(x => x.fit && x.fit.usable) : [];
      const bad = leech && leech.failed ? leech.failed : [];
      const ok = leech && leech.fits ? leech.fits.filter(x => x.fit && x.fit.usable && x.fit.ok) : [];
      out.usable += usable.length;
      out.bad += bad.length;
      out.clean += ok.length;
      out.details.push({ block, leech });
    }
    return out;
  }

  function offensiveSpellCastsForVocation(actions, vocation) {
    return (actions && actions.spellCasts || []).filter(c => {
      if (!c || !c.profile || c.profile.type !== 'attack') return false;
      if (vocation && c.profile.vocation && c.profile.vocation !== vocation) return false;
      return true;
    });
  }

  function componentActionPool(comp, actions, vocation) {
    if (comp === 'spell') return { spellCasts: offensiveSpellCastsForVocation(actions, vocation) };
    if (comp === 'rune') return { runeUses: (actions && actions.runeUses) || [] };
    if (comp === 'grenade') return { grenadeCasts: (actions && actions.grenadeCasts) || [] };
    return actions;
  }

  function nearestSpellCastForTurn(turn, actions, vocation) {
    const hits = turn.hits || [];
    if (!hits.length) return null;
    return chooseActionForComponent('spell', hits, componentActionPool('spell', actions, vocation));
  }

  function nearestRuneUseForTurn(turn, actions) {
    const hits = turn.hits || [];
    if (!hits.length) return null;
    const center = Math.round(mean(hits.map(h => h.ts)));
    const candidates = (actions.runeUses || []).slice()
      .sort((a, b) => Math.abs(a.ts - center) - Math.abs(b.ts - center) || b.ts - a.ts);
    return candidates[0] || null;
  }

  function detectCharmKilledZeroAction(turn, action, facts) {
    if (!turn || !action || !facts || !facts.server) return null;
    const events = facts.server.events || [];
    const charm = events.find(ev => ev && ev.kind === 'charm' && ev.ts === action.ts && (ev.overpowerCharm || ev.woundCharm || /charm/i.test(ev.rawLine || '')));
    if (!charm) return null;
    const xp = events.find(ev => ev && ev.kind === 'xp' && ev.seq > charm.seq && ev.ts - charm.ts <= 1);
    if (!xp) return null;
    return { charm, xp };
  }

  function makeVirtualZeroHit(turn, action, zeroInfo) {
    const last = (turn.hits || [])[turn.hits.length - 1] || {};
    const charm = zeroInfo && zeroInfo.charm;
    return {
      id: 'virtual_zero_' + (action && action.id || action && action.seq || 'spell') + '_' + (turn.id || 'turn'),
      kind: 'virtual_zero_action',
      virtual: true,
      countsAsHit: false,
      zeroDamageAction: true,
      charmKilledBeforeHit: true,
      sourceCharm: charm || null,
      seq: Number.isFinite(+last.seq) ? (+last.seq + 0.1) : 0.1,
      ts: action.ts,
      clock: tsToClock(action.ts),
      mob: charm && charm.mob ? charm.mob : (last.mob || ''),
      dmg: 0,
      type: 'virtual',
      realCrit: false,
      lowBlow: false,
      savageBlow: false,
      onslaught: false,
      isPrey: false,
      bountyTalisman: false,
      exposeWeakness: false,
      overkill: true,
      lifeLeech: 0,
      manaLeech: 0,
      note: 'zero_damage_action_charm_killed_target_before_hit',
    };
  }


  function makeVirtualZeroHitForCharm(turn, action, charm, index, block) {
    const zeroInfo = { charm };
    const v = makeVirtualZeroHit(turn || {}, action || { ts: charm && charm.ts }, zeroInfo);
    const main = ((block && block.hits) || []).filter(h => isMainHit(h) && !h.virtual);
    let impactTs = null, lastSeq = null;
    if (main.length) {
      const counts = new Map();
      for (const h of main) { counts.set(+h.ts, (counts.get(+h.ts) || 0) + 1); lastSeq = Math.max(lastSeq == null ? -Infinity : lastSeq, +h.seq || 0); }
      impactTs = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0];
    }
    const ts = Number.isFinite(impactTs) ? impactTs
      : (charm && Number.isFinite(+charm.ts) ? +charm.ts : v.ts);
    v.id = 'virtual_zero_charm_' + (charm && charm.seq != null ? charm.seq : (index || 0)) + '_' + ((turn && turn.id) || 'turn');
    v.seq = Number.isFinite(lastSeq) ? (lastSeq + 0.01 + (index || 0) / 100)
      : (charm && Number.isFinite(+charm.seq) ? (+charm.seq + 0.01 + (index || 0) / 100) : v.seq);
    v.ts = ts;
    v.clock = tsToClock(ts);
    v.mob = charm && charm.mob ? charm.mob : v.mob;
    v.sourceCharmDamage = charm && charm.dmg;
    v.sourceCharmType = charmTypeName(charm);
    v.note = 'zero_damage_main_hit_explained_by_' + (v.sourceCharmType || 'charm');
    return v;
  }

  function charmTypeName(ev) {
    if (!ev) return 'charm';
    if (ev.overpowerCharm) return 'overpower_charm';
    if (ev.woundCharm) return 'wound_charm';
    const raw = String(ev.rawLine || '').toLowerCase();
    if (raw.indexOf('poison charm') >= 0) return 'poison_charm';
    if (raw.indexOf('curse charm') >= 0) return 'curse_charm';
    if (raw.indexOf('enflame charm') >= 0) return 'enflame_charm';
    if (raw.indexOf('freeze charm') >= 0) return 'freeze_charm';
    if (raw.indexOf('zap charm') >= 0) return 'zap_charm';
    if (raw.indexOf('overflux charm') >= 0) return 'overflux_charm';
    if (raw.indexOf('divine wrath') >= 0) return 'divine_wrath_charm';
    if (raw.indexOf('wound charm') >= 0) return 'wound_charm';
    return 'charm';
  }

  function isEligibleVirtualZeroCharm(ev) {
    if (!ev || ev.kind !== 'charm') return false;
    if (!ev.killedTarget) return false;
    const raw = String(ev.rawLine || '').toLowerCase();
    return !!(ev.overpowerCharm || ev.woundCharm || raw.indexOf('poison charm') >= 0 || raw.indexOf('curse charm') >= 0 || raw.indexOf('enflame charm') >= 0 || raw.indexOf('freeze charm') >= 0 || raw.indexOf('zap charm') >= 0 || raw.indexOf('overflux charm') >= 0 || raw.indexOf('divine wrath') >= 0);
  }

  function canUseVirtualZeroForBlock(block) {
    if (!block) return false;
    if (block.comp === 'arrow') return true;
    if (block.comp !== 'spell' && block.comp !== 'rune' && block.comp !== 'grenade') return false;
    const action = block.action;
    if (action && action.profile && action.profile.topology && action.profile.topology !== 'area') return false;
    return true;
  }

  const eligibleVirtualZeroEventsByContext = new WeakMap();
  function eligibleVirtualZeroCharmsForBlock(turn, block, context) {
    if (!turn || !block || !context || !context.serverEvents) return [];
    const main = (block.hits || []).filter(isMainHit);
    if (!main.length) return [];
    const minTs = Math.min.apply(null, main.map(h => h.ts));
    const maxTs = Math.max.apply(null, main.map(h => h.ts));
    const minSeq = Math.min.apply(null, main.map(h => Number.isFinite(+h.seq) ? +h.seq : 0));
    const maxSeq = Math.max.apply(null, main.map(h => Number.isFinite(+h.seq) ? +h.seq : 0));
    const blockMobs = new Set(main.map(h => normalizeName(h.mob)));
    const turnMain = (turn.hits || []).filter(isMainHit);
    const turnMinSeq = turnMain.length ? Math.min.apply(null, turnMain.map(h => Number.isFinite(+h.seq) ? +h.seq : 0)) : minSeq;
    const turnMaxSeq = turnMain.length ? Math.max.apply(null, turnMain.map(h => Number.isFinite(+h.seq) ? +h.seq : 0)) : maxSeq;

    const sourceEvents = context.serverEvents || [];
    let cachedEligible = eligibleVirtualZeroEventsByContext.get(context);
    if (!cachedEligible || cachedEligible.source !== sourceEvents || cachedEligible.length !== sourceEvents.length) {
      cachedEligible = {
        source: sourceEvents,
        length: sourceEvents.length,
        events: sourceEvents.filter(isEligibleVirtualZeroCharm),
      };
      eligibleVirtualZeroEventsByContext.set(context, cachedEligible);
    }

    return cachedEligible.events
      .filter(ev => {
        if (!Number.isFinite(+ev.ts)) return false;
        const evSeq = Number.isFinite(+ev.seq) ? +ev.seq : null;
        if (evSeq != null && block.excludedVirtualCharmSeqs && block.excludedVirtualCharmSeqs.has(evSeq)) return false;
        const sameTsAsBlock = ev.ts >= minTs && ev.ts <= maxTs;
        const sameTsNearBlock = ev.ts >= minTs - 1 && ev.ts <= maxTs + 1;
        let seqInsideOrAdjacent;
        if (evSeq == null) seqInsideOrAdjacent = true;
        else if (evSeq >= turnMinSeq && evSeq <= turnMaxSeq) {
          let prevSeq = null, nextSeq = null;
          for (const h of turnMain) {
            const s = +h.seq;
            if (h.virtual || !Number.isFinite(s)) continue;
            if (s < evSeq && (prevSeq == null || s > prevSeq)) prevSeq = s;
            if (s > evSeq && (nextSeq == null || s < nextSeq)) nextSeq = s;
          }
          const inBlock = s => s != null && s >= minSeq && s <= maxSeq;
          seqInsideOrAdjacent = inBlock(prevSeq) || inBlock(nextSeq);
        } else seqInsideOrAdjacent = evSeq >= minSeq - 3 && evSeq <= maxSeq + 3;
        if (!sameTsNearBlock || !seqInsideOrAdjacent) return false;
        const mob = normalizeName(ev.mob);
        const pairedVisibleMain = !ev.killedTarget && main.some(h =>
          mob && normalizeName(h.mob) === mob && h.ts === ev.ts &&
          Number.isFinite(+evSeq) && Number.isFinite(+h.seq) && +h.seq > +evSeq && (+h.seq - +evSeq) <= 3
        );
        if (pairedVisibleMain) return false;
        if (mob && blockMobs.has(mob)) return true;
        return sameTsAsBlock;
      })
      .sort((a, b) => {
        const ap = a.overpowerCharm ? 0 : 1;
        const bp = b.overpowerCharm ? 0 : 1;
        if (ap !== bp) return ap - bp;
        const ad = Number.isFinite(+a.seq) ? Math.min(Math.abs(+a.seq - minSeq), Math.abs(+a.seq - maxSeq)) : 9999;
        const bd = Number.isFinite(+b.seq) ? Math.min(Math.abs(+b.seq - minSeq), Math.abs(+b.seq - maxSeq)) : 9999;
        return ad - bd || ((a.seq || 0) - (b.seq || 0));
      });
  }

  function finalizeManualTurn(turn, componentDefs, reason, context) {
    const components = [];
    let componentId = 1;
    for (const def of componentDefs || []) {
      const comp = def.comp;
      const action = def.action || null;
      const label = def.actionLabel || actionLabel(comp, action);
      const id = comp + '_' + componentId;
      const hits = def.hits || [];
      const omegaHits = def.deterministic && def.deterministic.omegaHits;
      for (const h of hits) {
        h.componentId = id;
        h.component = comp;
        h.actionLabel = label;
        if (omegaHits && omegaHits.has(h)) {
          h.omegaActive = true;
          const resolution = root.UnifiedTurnResolution;
          if (resolution && resolution.enrichHitEvidence) resolution.enrichHitEvidence(h, context);
        }
      }
      components.push({
        id,
        index: componentId,
        comp,
        action,
        actionLabel: label,
        hits,
        deterministic: def.deterministic || { ok: true, reason: reason || 'manual_resolver' },
        leech: def.leech || null,
        reason: def.reason || reason,
      });
      componentId++;
    }
    return {
      id: turn.id,
      idx: turn.idx,
      ts: turn.ts,
      clock: turn.clock,
      partialEdge: !!turn.partialEdge,
      status: 'resolved',
      resolver: reason,
      components,
      hits: turn.hits,
      chosen: { resolver: reason, manual: true },
      rejectedCount: 0,
    };
  }


  function allSpellManaLeechHomogeneous(hits) {
    const main = (hits || []).filter(isMainHit);
    const k = main.length;
    if (k < 3) return false;
    const f = areaFactor(k);
    const nonOverManaRates = main
      .filter(h => !h.overkill && h.dmg > 0 && h.manaLeech > 0)
      .map(h => h.manaLeech / (h.dmg * f))
      .filter(Number.isFinite);
    if (nonOverManaRates.length < 2) return false;
    const mn = Math.min.apply(null, nonOverManaRates);
    const mx = Math.max.apply(null, nonOverManaRates);
    const mid = (mn + mx) / 2;
    if (!(mid > 0)) return false;
    const spread = (mx - mn) / mid;
    return spread <= 0.06;
  }


  function spellLeechBonusEntryForBlock(block) {
    if (!block || block.comp !== 'spell') return null;
    const action = block.action || null;
    const inc = normalizeName((action && action.profile && action.profile.incantation) || (action && action.text) || '');
    if (!inc) return null;
    const entry = SPELL_LEECH_BONUS_CANDIDATES[inc];
    return entry ? Object.assign({ incantation: inc }, entry) : null;
  }

  function spellLeechBonusOptionsForBlock(block, channel, resolvedEntry) {
    const entry = arguments.length >= 3 ? resolvedEntry : spellLeechBonusEntryForBlock(block);
    if (!entry) return [0];
    const values = channel === 'mana' ? entry.mana : entry.life;
    return sortedUnique((values && values.length ? values : [0]).map(x => +x || 0));
  }

  function leechMinorBonusOptionsForHit(setup, channel, hit) {
    if (!setup || !hit) return [0];
    const hitMob = normalizeName(hit.mob);
    if (channel === 'mana') {
      if (!setup.voidsMob || !(setup.voidsBonus > 0)) return [0];
      return hitMob === normalizeName(setup.voidsMob) ? [+setup.voidsBonus || 0] : [0];
    }
    if (!setup.vampiricMob || !(setup.vampiricBonus > 0)) return [0];
    return hitMob === normalizeName(setup.vampiricMob) ? [+setup.vampiricBonus || 0] : [0];
  }

  function leechEffectiveRateCandidates(setup, channel, block, hit, context) {
    const base = setup && channel === 'mana' ? (+setup.manaBase || 0) : (+setup.lifeBase || 0);
    const minorBonuses = leechMinorBonusOptionsForHit(setup, channel, hit);
    const exposeWeaknessManaBonus = channel === 'mana'
      && hit && hit.exposeWeakness
      && setup && setup.exposeWeaknessManaPerk === true
      && context && context.sessionDateKey > 0
      && context.sessionDateKey < CUTOFF_KEY
      ? PRE_CUTOFF_EXPOSE_WEAKNESS_MANA_LEECH_BONUS
      : 0;
    let spellBonusEntry = null;
    let spellBonuses = [0];
    if (block && block.comp === 'spell') {
      spellBonusEntry = spellLeechBonusEntryForBlock(block);
      spellBonuses = spellLeechBonusOptionsForBlock(block, channel, spellBonusEntry);
    }
    const out = [];
    for (const minorBonus of minorBonuses || [0]) {
      for (const spellBonus of spellBonuses || [0]) {
        const bountyLifeAddend = channel === 'life'
          && hit && hit.bountyTalisman
          && setup && setup.bountyTalismanLifeConfidence !== 'unknown'
          && setup.bountyTalismanLifeBonus > 0
          ? setup.bountyTalismanLifeBonus
          : 0;
        const rate = root.UnifiedFormulas.applyBountyLifeLeech(base + (+minorBonus || 0), bountyLifeAddend)
          + (+spellBonus || 0)
          + exposeWeaknessManaBonus;
        if (rate > 0) out.push({
          rate: Math.round(rate * 1e6) / 1e6,
          minorBonus: +minorBonus || 0,
          minorMob: +minorBonus ? (channel === 'mana' ? setup.voidsMob : setup.vampiricMob) : null,
          spellBonus: +spellBonus || 0,
          bountyLifeBonus: bountyLifeAddend,
          spellBonusEntry,
        });
      }
    }
    const seen = new Set();
    return out
      .sort((a, b) => a.rate - b.rate || a.spellBonus - b.spellBonus || a.minorBonus - b.minorBonus)
      .filter(x => {
        const key = [x.rate, x.minorBonus, x.spellBonus, x.bountyLifeBonus || 0].join('|');
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
  }

  const LEECH_AREA_FLOOR = 0.1;
  const LEECH_AREA_NUMERATOR = 0.9;

  function leechDeclaredN(hit, setup, block, context) {
    if (!hit || !isMainHit(hit)) return null;
    if (hit.overkill) return null;
    if (bountyDamageBasisUnknown(hit, context)) {
      if (!bountyUnknownManaCeilingRefutesN(hit, setup, 2, block, context)) return null;
      if (bountyUnknownManaCeilingRefutesN(hit, setup, 1, block, context)) return null;
      const only = { channel: 'mana', n: 1, raw: 1, ceiling: true };
      return { n: 1, raw: 1, channel: 'mana', channels: [only], ceiling: true };
    }
    const basis = leechDamageBasis(hit, context);
    if (!(basis > 0)) return null;
    const perChannel = [];
    for (const channel of ['life', 'mana']) {
      const observed = channel === 'mana' ? (+hit.manaLeech || 0) : (+hit.lifeLeech || 0);
      if (!(observed > 0)) continue;
      if (channel === 'life' && bountyLifeLevelUnknown(hit, setup)) continue;
      const rates = leechEffectiveRateCandidates(setup, channel, block, hit, context);
      if (!rates.length) continue;
      let rounded = null;
      let raw = null;
      let ambiguous = false;
      for (const cand of rates) {
        const ratio = observed / (basis * cand.rate);
        if (!(ratio > LEECH_AREA_FLOOR)) { ambiguous = true; break; }
        const n = LEECH_AREA_NUMERATOR / (ratio - LEECH_AREA_FLOOR);
        if (!(n >= 1)) return null;
        const r = Math.round(n);
        if (rounded != null && r !== rounded) { ambiguous = true; break; }
        rounded = r;
        raw = raw == null ? n : Math.min(raw, n);
      }
      if (ambiguous) continue;
      if (rounded != null) perChannel.push({ channel, n: rounded, raw });
    }
    if (!perChannel.length) return null;
    const best = perChannel.reduce((a, b) => (b.raw < a.raw ? b : a));
    return { n: best.n, raw: best.raw, channel: best.channel, channels: perChannel };
  }

  function leechDeclaresN(hit, setup, block, context, n) {
    const declared = leechDeclaredN(hit, setup, block, context);
    return !!(declared && declared.n === n);
  }

  function combatMasteryLeechSteps(context) {
    const ladder = context && context.combatMasteryLadder;
    if (!ladder || !ladder.active || !(ladder.step > 0) || !(ladder.ceiling > 1)) return null;
    return { step: ladder.step, max: Math.round((ladder.ceiling - 1) / ladder.step) };
  }

  function combatMasteryStepsForHit(hit, setup, n, block, context) {
    const cm = combatMasteryLeechSteps(context);
    if (!cm || !hit || !isMainHit(hit) || hit.overkill || !(hit.dmg > 0) || !(n >= 1)) return null;
    if (bountyDamageBasisUnknown(hit, context)) return null;
    let common = null;
    for (const channel of ['life', 'mana']) {
      const observed = channel === 'mana' ? (+hit.manaLeech || 0) : (+hit.lifeLeech || 0);
      if (!(observed > 0)) continue;
      if (channel === 'life' && bountyLifeLevelUnknown(hit, setup)) continue;
      const rates = leechEffectiveRateCandidates(setup, channel, block, hit, context);
      const steps = new Set();
      for (let k = 0; k <= cm.max; k++) {
        const basis = leechDamageBasis(hit, context, false, 1 + cm.step * k);
        if (rates.some(cand => expectedLeech(basis, cand.rate, n) === observed)) steps.add(k);
      }
      if (!steps.size) continue;
      common = common ? new Set([...common].filter(k => steps.has(k))) : steps;
    }
    if (!common || !common.size) return null;
    const steps = [...common].sort((a, b) => a - b);
    const factor = steps.reduce((s, k) => s + (1 + cm.step * k), 0) / steps.length;
    return { steps, step: cm.step, factor };
  }

  function observedLeechAcceptsN(hit, setup, n, channel, block, context) {
    if (!hit || !isMainHit(hit) || !(n >= 1)) return { usable: false, ok: true, reason: 'not_main_or_invalid_n' };
    const observed = channel === 'mana' ? (+hit.manaLeech || 0) : (+hit.lifeLeech || 0);
    if (!(observed > 0)) return { usable: false, ok: true, reason: 'no_' + channel + '_leech' };
    if (bountyDamageBasisUnknown(hit, context)) {
      return channel === 'mana' && bountyUnknownManaCeilingRefutesN(hit, setup, n, block, context)
        ? { usable: true, ok: false, tooHigh: true, channel, observed, n, reason: 'mana_bounty_unknown_ceiling_refutes_n' }
        : { usable: false, ok: true, reason: 'bounty_damage_basis_unknown' };
    }
    if (channel === 'life' && bountyLifeLevelUnknown(hit, setup)) return { usable: false, ok: true, reason: 'bounty_life_level_unknown' };
    const rates = leechEffectiveRateCandidates(setup, channel, block, hit, context);
    if (!rates.length) return { usable: false, ok: true, reason: channel + '_setup_unknown' };
    const matches = [];
    const expectations = [];
    for (const cand of rates) {
      const rate = cand.rate;
      if (hit.overkill) {
        const iv = realDamageIntervalFromLeech(observed, rate, n);
        if (iv) expectations.push(Object.assign({}, cand, { interval: iv }));
        if (iv && (!(leechDamageBasis(hit, context) > 0) || leechDamageBasis(hit, context) <= iv[1])) matches.push(Object.assign({}, cand, { interval: iv }));
      } else if (hit.dmg > 0) {
        const expected = expectedLeech(leechDamageBasis(hit, context), rate, n);
        const tolerance = leechValueToleranceForN(n, expected);
        if (expected != null) expectations.push(Object.assign({}, cand, { expected, observed, delta: observed - expected, tolerance }));
        if (expected != null && expected === observed) matches.push(Object.assign({}, cand, { expected, observed, delta: observed - expected, tolerance }));
      }
    }

    const cmSteps = !matches.length && !hit.overkill && hit.dmg > 0 ? combatMasteryLeechSteps(context) : null;
    if (cmSteps) {
      for (const cand of rates) {
        for (let k = 1; k <= cmSteps.max; k++) {
          const expected = expectedLeech(leechDamageBasis(hit, context, false, 1 + cmSteps.step * k), cand.rate, n);
          if (expected === observed) matches.push(Object.assign({}, cand, { expected, observed, delta: 0, tolerance: 0, combatMasteryStep: k }));
        }
      }
    }

    const out = { usable: true, ok: matches.length > 0, channel, observed, n, matches, expectations };
    if (!out.ok && expectations.length && hit.overkill) {
      const basis = leechDamageBasis(hit, context);
      const intervals = expectations.map(x => x.interval).filter(Boolean);
      const maxIntervalHigh = intervals.length ? Math.max.apply(null, intervals.map(iv => iv[1])) : null;
      const minIntervalLow = intervals.length ? Math.min.apply(null, intervals.map(iv => iv[0])) : null;
      out.damageBasis = basis;
      out.maxIntervalHigh = maxIntervalHigh;
      out.minIntervalLow = minIntervalLow;
      if (basis > 0 && maxIntervalHigh != null && basis > maxIntervalHigh) {
        out.cappedLow = true;
        out.neutral = true;
        out.reason = channel + '_overkill_below_expected_cap_aware';
      } else if (basis > 0 && minIntervalLow != null && basis < minIntervalLow) {
        out.tooHigh = true;
        out.reason = channel + '_overkill_above_expected_contradiction';
      } else {
        out.reason = channel + '_overkill_between_discrete_rate_candidates';
      }
    } else if (!out.ok && expectations.length && !hit.overkill) {
      const expectedValues = expectations.map(x => x.expected).filter(Number.isFinite);
      const minExpected = Math.min.apply(null, expectedValues);
      const maxExpected = Math.max.apply(null, expectedValues);
      const tolerance = Math.max.apply(null, expectedValues.map(v => leechValueToleranceForN(n, v)));
      out.minExpected = minExpected;
      out.maxExpected = maxExpected;
      if (observed < minExpected) {
        out.cappedLow = true;
        out.reason = channel + '_below_expected_cap_aware';
      } else if (observed > maxExpected + tolerance) {
        out.tooHigh = true;
        out.reason = channel + '_above_expected_contradiction';
      } else {
        out.cappedLow = true;
        out.reason = channel + '_within_tolerance_neutral';
      }
    }
    return out;
  }

  function hitAcceptsLeechNAnyOfficialRate(hit, setup, n, block, context) {
    const checks = [];
    const mana = observedLeechAcceptsN(hit, setup, n, 'mana', block, context);
    const life = observedLeechAcceptsN(hit, setup, n, 'life', block, context);
    if (mana.usable) checks.push(mana);
    if (life.usable) checks.push(life);
    if (!checks.length) return { usable: false, ok: true, reason: 'no_usable_leech_channel', n };

    const okChannels = checks.filter(c => c.ok);
    const cappedLowChannels = checks.filter(c => !c.ok && c.cappedLow);
    const contradictoryChannels = checks.filter(c => !c.ok && !c.cappedLow);
    const failedChannels = checks.filter(c => !c.ok);
    if (okChannels.length > 1 && okChannels.every(c => c.matches && c.matches.length && c.matches.every(m => m.combatMasteryStep))) {
      const [first, ...rest] = okChannels.map(c => new Set(c.matches.map(m => m.combatMasteryStep)));
      if (![...first].some(k => rest.every(s => s.has(k)))) {
        return { usable: true, ok: false, n, checks, okChannels: [], cappedLowChannels, contradictoryChannels: okChannels, failedChannels: checks, reason: 'combat_mastery_step_disagreement' };
      }
    }
    if (okChannels.length) {
      return {
        usable: true,
        ok: true,
        n,
        checks,
        okChannels,
        cappedLowChannels,
        contradictoryChannels,
        failedChannels,
        reason: failedChannels.length ? 'one_channel_accepts_n_other_channel_ignored_or_capped' : 'channel_accepts_n',
      };
    }

    if (cappedLowChannels.length && !contradictoryChannels.length) {
      return {
        usable: true,
        ok: false,
        cappedLow: true,
        neutral: true,
        n,
        checks,
        okChannels,
        cappedLowChannels,
        contradictoryChannels,
        failedChannels,
        reason: 'all_usable_channels_below_expected_cap_aware',
      };
    }

    return {
      usable: true,
      ok: false,
      n,
      checks,
      okChannels,
      cappedLowChannels,
      contradictoryChannels,
      failedChannels,
      reason: 'no_channel_accepts_n',
    };
  }


  function hasSparseLeechConfirmationWithoutContradiction(leech) {
    const consensus = leech && leech.consensus;
    if (!leech || !leech.usable || !consensus) return false;
    const okCount = +consensus.okCount || 0;
    const contradictions = (+consensus.contradictionCount || 0) + (+consensus.failedCount || 0);
    return okCount >= 1 && contradictions === 0;
  }

  function killingHitFromAnotherAttack(hit, block) {
    if (!hit || !hit.overkill) return false;
    const key = elementalStateKey(hit);
    const siblings = (block.hits || []).filter(h => isMainHit(h) && !h.virtual && !h.overkill && !h.zeroDamageDodge
      && h.ts === hit.ts && elementalStateKey(h) === key);
    return siblings.length > 0 && ['lifeLeech', 'manaLeech'].every(channel => +hit[channel] > 0
      && siblings.every(h => +h[channel] > 0 && +h[channel] < +hit[channel]));
  }

  function shouldOverrideSparseLeechForConcreteDeterministicSpell(block, det, leech) {
    return !!(block && block.comp === 'spell' && block.action &&
      det && det.ok && leech && leech.usable && !leech.ok &&
      hasSparseLeechConfirmationWithoutContradiction(leech) &&
      leech.fits.some(x => x.fit.usable && x.fit.ok && !killingHitFromAnotherAttack(x.hit, block)));
  }

  function leechConsensusVerdictFromFits(fits, k, context) {
    const usable = (fits || []).filter(x => x.fit && x.fit.usable);
    const okFits = usable.filter(x => x.fit.ok);
    const cappedLowFits = usable.filter(x => !x.fit.ok && x.fit.cappedLow);
    const contradictory = usable.filter(x => !x.fit.ok && !x.fit.cappedLow);
    if (!usable.length) {
      return { ok: true, usable: false, k, okCount: 0, cappedLowCount: 0, contradictionCount: 0, failedCount: 0, minOk: 0, toleratedFailed: 0, reason: 'no_usable_leech' };
    }

    if (k >= 4) {
      const toleratedFailed = Math.max(1, Math.floor(k * 0.15));
      const minOk = Math.max(2, Math.ceil(k * 0.15));
      const noHardContradiction = contradictory.length <= toleratedFailed;
      const confirmed = okFits.length >= minOk && noHardContradiction;
      const fewEnough = context && context.loneLeechConfirms ? okFits.length < minOk : okFits.length === 0;
      const neutralCappedLow = fewEnough && cappedLowFits.length > 0 && contradictory.length === 0;
      const ok = confirmed || neutralCappedLow;
      return {
        ok,
        usable: true,
        k,
        okCount: okFits.length,
        cappedLowCount: cappedLowFits.length,
        contradictionCount: contradictory.length,
        failedCount: contradictory.length,
        neutralLowCount: cappedLowFits.length,
        minOk,
        toleratedFailed,
        neutralOnly: neutralCappedLow,
        reason: confirmed ? 'block_leech_cap_aware_consensus_accepts_n'
          : (neutralCappedLow ? 'block_leech_all_capped_low_neutral_no_hard_contradiction' : 'block_leech_cap_aware_consensus_rejects_n'),
      };
    }

    const confirmed = contradictory.length === 0 && okFits.length >= 1;
    const neutralCappedLow = okFits.length === 0 && cappedLowFits.length > 0 && contradictory.length === 0;
    const ok = confirmed || neutralCappedLow;
    return {
      ok,
      usable: true,
      k,
      okCount: okFits.length,
      cappedLowCount: cappedLowFits.length,
      contradictionCount: contradictory.length,
      failedCount: contradictory.length,
      neutralLowCount: cappedLowFits.length,
      minOk: 1,
      toleratedFailed: 0,
      neutralOnly: neutralCappedLow,
      reason: confirmed ? 'small_block_cap_aware_accepts_n'
        : (neutralCappedLow ? 'block_leech_all_capped_low_neutral_no_hard_contradiction' : 'block_leech_has_hard_contradiction_or_no_confirmation'),
    };
  }

  function hitHasSingleTargetLeechSignature(hit, setup) {
    if (!hit || !isMainHit(hit) || hit.overkill || !(hit.dmg > 0)) return false;
    const n1 = hitAcceptsLeechNAnyOfficialRate(hit, setup, 1);
    return !!(n1.usable && n1.ok);
  }

  function hitRejectsComponentN(hit, setup, n) {
    const fit = hitAcceptsLeechNAnyOfficialRate(hit, setup, n);
    return !!(fit.usable && !fit.ok && !fit.cappedLow);
  }

  function blockLeechSupportForN(hits, setup, n, context) {
    const out = { n, usable: 0, ok: 0, clean: 0, bad: 0, fits: [] };
    for (const h of (hits || []).filter(isMainHit)) {
      const fit = hitAcceptsLeechNAnyOfficialRate(h, setup, n, null, context);
      if (!fit.usable) continue;
      out.usable++;
      if (fit.ok) {
        out.ok++;
        out.clean++;
      } else if (!fit.cappedLow) out.bad++;
      out.fits.push({ hit: h, fit });
    }
    const verdict = leechConsensusVerdictFromFits(out.fits, n, context);
    out.accepted = !!(verdict.usable && verdict.ok);
    out.consensus = verdict;
    return out;
  }

  function shouldForceA1ByLeech(hits, context, action, beamSubline) {
    const main = (hits || []).filter(isMainHit);
    if (main.length < 2) return { force: false, reason: 'not_enough_main_hits' };
    const beam = beamSubline || validateBeamSublineBlock({ comp: 'spell', hits: main, action }, context);
    if (beam && beam.ok) return { force: false, reason: 'beam_subline_leech_not_aa_evidence', beam };
    const setup = context && context.leechSetup;
    if (!setup || (!(setup.lifeBase > 0) && !(setup.manaBase > 0))) return { force: false, reason: 'setup_unknown' };
    const first = main[0];
    const strikeHits = action && action.profile && action.profile.secondStrike && main.some(h => h.multiStageStage === 'echo')
      ? main.filter(h => h.multiStageStage !== 'echo')
      : main;
    if (strikeHits.length < 2) return { force: false, reason: 'first_hit_is_whole_first_strike' };
    const suffix = strikeHits.slice(1);
    const kAll = strikeHits.length;
    const kSuffix = suffix.length;
    const firstN1 = hitAcceptsLeechNAnyOfficialRate(first, setup, 1, null, context);
    const firstAll = hitAcceptsLeechNAnyOfficialRate(first, setup, kAll, null, context);
    const suffixSupport = blockLeechSupportForN(suffix, setup, kSuffix, context);
    const suffixDeclared = suffix.map(h => leechDeclaredN(h, setup, null, context)).filter(Boolean);
    const suffixDeclaredUnanimous = suffixDeclared.length >= Math.min(2, kSuffix)
      && suffixDeclared.every(d => d.n === kSuffix);
    const suffixDeclaredUpward = kSuffix >= 4
      && suffixDeclared.length >= 2
      && suffixDeclared.every(d => d.n >= kSuffix);
    const suffixUsableOk = (suffixSupport.ok >= Math.min(2, kSuffix) && suffixSupport.bad === 0)
      || suffixDeclaredUnanimous
      || suffixDeclaredUpward;
    const firstDeclared = leechDeclaredN(first, setup, null, context);
    const firstRejectsAll = (firstAll.usable && !firstAll.ok)
      || !!(firstDeclared && firstDeclared.n !== kAll);
    const firstSingle = (firstN1.usable && firstN1.ok)
      || !!(firstDeclared && firstDeclared.n === 1);
    const suffixBeam = firstSingle && firstRejectsAll && isBeamAction(action)
      ? validateBeamSublineBlock({ comp: 'spell', hits: suffix, action }, context)
      : null;
    const suffixBeamOk = !!(suffixBeam && suffixBeam.ok);
    const critBoundary = firstHitCritStateBoundary(hits);
    return {
      force: !!(firstSingle && firstRejectsAll && (suffixUsableOk || suffixBeamOk || critBoundary)),
      reason: firstSingle && firstRejectsAll
        ? (suffixBeamOk ? 'first_hit_n1_suffix_validated_beam_sublines' : (suffixUsableOk ? 'first_hit_n1_suffix_accepts_n_minus_1' : (critBoundary ? 'first_hit_n1_plus_crit_boundary' : 'first_hit_n1_but_suffix_weak')))
        : 'no_first_single_target_leech_signature',
      firstN1,
      firstAll,
      suffixSupport,
      suffixBeam,
      critBoundary,
    };
  }

  function hasStrongTimestampAaSpellBoundary(hits, spell) {
    const main = (hits || []).filter(isMainHit);
    if (main.length < 2 || !spell || !Number.isFinite(+spell.ts)) return false;
    const ordered = main.slice().sort((a, b) => (a.ts - b.ts) || ((a.seq || 0) - (b.seq || 0)));
    const first = ordered[0];
    const rest = ordered.slice(1);
    if (!first || !rest.length) return false;
    const restMinTs = Math.min.apply(null, rest.map(h => h.ts));
    const restMaxTs = Math.max.apply(null, rest.map(h => h.ts));
    if (!(first.ts < restMinTs)) return false;
    if (ordered.some((h, i) => i > 0 && h.ts === first.ts)) return false;
    const spellAlignedToRest = Math.abs(spell.ts - restMinTs) <= 1 || (spell.ts >= restMinTs && spell.ts <= restMaxTs);
    const spellNotAlignedToFirst = spell.ts > first.ts || Math.abs(spell.ts - restMinTs) < Math.abs(spell.ts - first.ts);
    return !!(spellAlignedToRest && spellNotAlignedToFirst);
  }

  function hitStateKey(h) {
    return normalizeName(h.mob) + '|' + (h.exposeWeakness ? 1 : 0) + '|' + (h.isPrey ? 1 : 0) + '|' +
      (h.bountyTalisman ? 1 : 0) + '|' + (h.realCrit ? 1 : 0) + '|' + (h.onslaught ? 1 : 0) + '|' +
      (h.lowBlow ? 1 : 0) + '|' + (h.savageBlow ? 1 : 0);
  }
  function firstHitSharesExactOriginalWithRest(hits) {
    const first = hits[0];
    if (!first || first.overkill) return false;
    const firstKey = hitStateKey(first);
    return hits.slice(1).some(h => h
      && hitStateKey(h) === firstKey
      && (+h.dmg) === (+first.dmg)
      && (+h.lifeLeech || 0) === (+first.lifeLeech || 0)
      && (+h.manaLeech || 0) === (+first.manaLeech || 0));
  }

  function actionLabel(comp, action) {
    if (comp === 'arrow') return 'Auto ataque';
    if (!action) return null;
    if (comp === 'spell') return (action.profile && action.profile.label ? action.profile.label : action.text) + ' (' + action.text + ')';
    if (comp === 'rune') return action.profile && action.profile.label ? action.profile.label : action.name;
    if (comp === 'grenade') return 'Divine Grenade (' + action.text + ')';
    return null;
  }
  const API = {
    componentCritState,
    effectiveLifeLeech,
    effectiveManaLeech,
    hitLeechFit,
    actionsNearTurn,
    resetConsolidatedActions,
    registerConsolidatedActions,
    possibleShapes,
    segmentations,
    guidedCutPositions,
    cutsFromPositions,
    candidateFromShape,
    grenadeCandidateWindowInvalid,
    chooseActionForComponent,
    isSingleTargetAction,
    validateRuneUsingBoundary,
    validateCritHomogeneity,
    validatePhysicalBlock,
    isMageVocation,
    intersectIntervals,
    elementalClusterTolerance,
    minimalCandidateCluster,
    addCandidateOriginalsForMode,
    validateTerraBurstBonusBlock,
    validateElementalBlock,
    validateLeechBlock,
    validateLeechBlockForN,
    gravSanModesForTurnBlock,
    withGravSanBlockMode,
    blockValidationScoreForMode,
    compareBlockModeResult,
    validateBlockDeterministicAndLeechWithGravModes,
    gravSanModeByCharmProof,
    computeBlockValidation,
    blockValidationKey,
    applyBlockResult,
    validateLeechBlockOfficialRates,
    validateCandidate,
    timestampSplitPenalty,
    arrowPrefixIsAbsorbable,
    neutralizePhysicalAxisTimingFamily,
    physicalAxisSingleBlockAction,
    physicalAxisSplitIsPhysical,
    promotePhysicalAxisSingleBlockByLeech,
    elementalSameSecondTimingDemoted,
    scoreCandidate,
    compareValidated,
    validatedScoreOrder,
    leechPartitionScore,
    nearestSpellCastForTurn,
    nearestRuneUseForTurn,
    componentActionPool,
    detectCharmKilledZeroAction,
    makeVirtualZeroHit,
    makeVirtualZeroHitForCharm,
    charmTypeName,
    isEligibleVirtualZeroCharm,
    canUseVirtualZeroForBlock,
    eligibleVirtualZeroCharmsForBlock,
    finalizeManualTurn,
    allSpellManaLeechHomogeneous,
    spellLeechBonusEntryForBlock,
    spellLeechBonusOptionsForBlock,
    leechMinorBonusOptionsForHit,
    leechEffectiveRateCandidates,
    leechDeclaredN,
    bountyUnknownManaCeilingRefutesN,
    leechDeclaresN,
    observedLeechAcceptsN,
    hitAcceptsLeechNAnyOfficialRate,
    combatMasteryStepsForHit,
    hasSparseLeechConfirmationWithoutContradiction,
    shouldOverrideSparseLeechForConcreteDeterministicSpell,
    leechConsensusVerdictFromFits,
    hitHasSingleTargetLeechSignature,
    hitRejectsComponentN,
    blockLeechSupportForN,
    shouldForceA1ByLeech,
    hasStrongTimestampAaSpellBoundary,
    hitStateKey,
    firstHitSharesExactOriginalWithRest,
    actionLabel,
    sameMobStateExactnessViolation,
    sameMobStateExactnessForHits,
    firstHitSeparationFixesSameMobExactness,
    firstHitCritStateBoundary,
    mageAaAboveCeiling,
    mageAaManaMarked,
    isBeamAction,
    validateBeamSublineBlock,
    elementalBlockTolerance,
  };

  root.UnifiedValidation = API;
  root.UnifiedSetupInference.bindValidation(API);
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof globalThis !== 'undefined' ? globalThis : window);
