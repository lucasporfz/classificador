(function(root) {
  'use strict';

  const {
    VERSION,
    CUTOFF_KEY,
    mobModsRegimeKey,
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
    BOUNTY_ELITE_MULTIPLIER,
    bountyDamageFact,
    hitPerkSessionActive,
    bountyTalismanLevelsWithinBonus,
    bountyCharmStep,
    bountyCharmRowVerdict,
    bountyCharmSessionLevels,
    WEAPON_LEECH_BONUS,
    MAX_WEAPON_LEECH_BONUSES,
    SPELL_LEECH_BONUS_CANDIDATES,
    GRAV_SAN_INCANTATION,
    GRAV_SAN_DURATION_SECONDS,
    GRAV_SAN_BONUS_CANDIDATES,
    BESTIARY_CLASS_DAMAGE_BONUS_CANDIDATES,
    bestiaryClassBonusCandidates,
    bestiaryClassMultiplierForHit,
    SINISTER_EMBRACE_MULTIPLIER,
    OMEGA_MULTIPLIER,
    NATURAL_OMEGA_BONUS,
    OMEGA_BONUS_CANDIDATES,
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
    effectiveMod,
    invFloor,
    invCeil,
    invRound,
    modTieForms,
    withPierceTieProbe,
    intersectInterval,
    intersectIntervalTol,
    intervalWidth,
    rangeArray,
    intersectSets,
    mitigationMultiplier,
    creatureDiesWithoutXp,
    critKeyForBlock,
    scanExactCriticalMultipliers,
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
    pierceForElement,
    perkPierceForElement,
    explicitBmPierceOption,
    distinctMainMobCount,
    getMobMods,
    inverseFinalBonusIntervals,
    finalBonusStep,
    multiStageFractionCloses,
    VIRTUE_OF_JUSTICE_MULTIPLIERS,
    elementalOriginalCandidates,
    physicalOriginalInterval,
    isMainHit,
      gravSanHitInWindow,
    gravSanMultiplierAtTs,
    leechFollowsShownDamage,
    isKnightStanceKnownAt,
    knightStanceAtTs,
    knightStanceMultiplierAtTs,
    knightStanceMultiplierForStance,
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
    combatMasteryCeiling,
    spellHitsCloseAcrossMobs,
    NATURAL_ALPHA_BONUS,
    ALPHA_BONUS_CANDIDATES,
    ALPHA_KILL_FOLLOW_SECONDS,
    ALPHA_KILL_SIGNIFICANCE,
  } = root.UnifiedFormulas;

  const {
    normalizeRuneName,
    runeProfile,
    spellProfile,
    parseServerFacts,
    extractQuotedTarget,
    isSelfHealCastCandidate,
    inferSelectedSpeakerBySelfHealing,
    parseLocalChat,
    buildTurns,
    reconsolidateMultiStageWithLeech,
  } = root.UnifiedParsing;

  const {
    areaFactor,
    realDamageIntervalFromLeech,
    expectedLeech,
    leechDamageBasis,
    inferLeechSetup,
    unknownLeechSetup,
    unknownBountyTalismanSetup,
    leechSetupConfidence,
    canUseLeechAsHardReject,
    canScoreLeech,
    isLeechChannelContaminated,
    cloneHitForGoldObservation,
    componentGoldSource,
    componentGoldN,
    collectGoldLeechObservations,
    countOfficialLeechSources,
    scoreGoldBase,
    compareGoldBaseScores,
    scoreGoldBaseWithMobException,
    isMobEligibleForMinorCharm,
    detectCharmCandidateMobsFromColocatedTurns,
    inferLeechSetupJointBaseAndCharm,
    inferLeechSetupFromGoldObservations,
    inferBountyDamageFromFrozenComponents,
    inferLeechSetupFallback,
    inferAaElementForSession,
    collectTrustedLeechObservationsFromRuneUses,
    isTrustedLeechVoteCredible,
    buildEmpiricalLeechBaseCandidates,
    inferTrustedLeechChannel,
    compareTrustedLeechScores,
    scoreTrustedLeechSetup,
    applyExclusiveTrustedMinorLeechCharms,
    applyExclusiveMinorLeechCharms,
    inferLeechBaseMultiN,
    inferMinorLeechCharm,
    snapToClosest,
    isHolyRpPierceProbeBlock,
    deterministicWidth,
    bmDeterministicVerdict,
    scoreBmPierceCandidate,
    bmProbeBlockKey,
    physicalRpPierceProbeSubset,
    bmPhysicalDeterministicVerdict,
    scorePhysicalBmPierceCandidate,
    collectPhysicalBmProbeData,
    collectHolyBmProbeData,
    emptyBmPierceScore,
    inferBmPierceFromCrossMobEvidence,
    inferWeaponHolyPierce,
  } = root.UnifiedSetupInference;

  const {
    effectiveLifeLeech,
    effectiveManaLeech,
    hitLeechFit,
    actionsNearTurn,
    possibleShapes,
    segmentations,
    candidateFromShape,
    grenadeCandidateWindowInvalid,
    chooseActionForComponent,
    isSingleTargetAction,
    validateRuneUsingBoundary,
    validateCritHomogeneity,
    validatePhysicalBlock,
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
    leechPartitionScore,
    nearestSpellCastForTurn,
    nearestRuneUseForTurn,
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
    observedLeechAcceptsN,
    hitAcceptsLeechNAnyOfficialRate,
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
    isBeamAction,
    elementalBlockTolerance,
    combatMasteryStepsForHit,
  } = root.UnifiedValidation;

  const SessionContext = root.UnifiedSessionContext;

  const {
    enrichHitEvidence,
    resolveSingleTargetAaVocationTurn,
    resolveTurn,
    turnHasEligibleGrenadeCast,
    buildGrenadeCastAssignments,
    resolveSpellRollovers,
    resolveUnloggedAreaRunes,
    splitTurnsWithTwoCasts,
    CONSUMED_ACTION_KEYS,
    sameMobLeechBracketWinner,
    finalizeTurn,
    unresolvedTurn,
    hasConcreteOffensiveAction,
    isPartialEdgeMissingEvidence,
    partialEdgeMissingEvidenceTurn,
    aggregateRows,
    exactLeechDamageTimesF,
  } = root.UnifiedTurnResolution;






























  function inferVocation(context, facts) {
    if (context.options && context.options.vocation) return normalizeName(context.options.vocation);
    const casts = facts.local.spellCasts || [];
    const counts = {};
    for (const c of casts) {
      const v = c.profile && c.profile.vocation;
      if (v) counts[v] = (counts[v] || 0) + 1;
    }
    const best = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    return best ? best[0] : null;
  }

  function bossNameSet(hits, context) {
    const seen = new Map();
    for (const h of (hits || []).filter(isMainHit)) {
      const name = normalizeName(h.mob);
      const e = seen.get(name) || { total: 0, articleless: 0 };
      e.total++;
      if (h.articleless) e.articleless++;
      seen.set(name, e);
    }
    const bosses = new Set();
    for (const [name, e] of seen) {
      if (e.total > 0 && e.articleless === e.total && !(getMobMods(name, context) || {}).bestiaryClass) bosses.add(name);
    }
    return bosses;
  }



  function isWithinAnyWindow(ts, windows) {
    return (windows || []).some(w => Number.isFinite(+ts) && ts >= w.start && ts <= w.end);
  }

  function charmSignature(ev) {
    const raw = normalizeName(ev && ev.rawLine || '');
    if (ev && ev.overpowerCharm || raw.includes('overpower charm')) return 'overpower';
    if (ev && ev.woundCharm || raw.includes('wound charm')) return 'wound';
    if (raw.includes('poison charm')) return 'poison';
    if (raw.includes('enflame charm')) return 'enflame';
    if (raw.includes('freeze charm')) return 'freeze';
    if (raw.includes('zap charm')) return 'zap';
    if (raw.includes('overflux charm')) return 'overflux';
    if (raw.includes('divine wrath')) return 'divine_wrath';
    if (raw.includes('curse charm')) return 'curse';
    if (raw.includes('low blow')) return 'low_blow';
    if (raw.includes('savage blow')) return 'savage_blow';
    return raw.includes('charm') ? 'charm' : 'proc';
  }

  function comparableCharmRepresentative(
    events,
    minimumSamples,
    strategy,
    excludeKilledTarget,
  ) {
    const usable = (events || []).filter(ev =>
      ev && ev.dmg > 0 && (!excludeKilledTarget || !ev.killedTarget)
    );
    if (usable.length < minimumSamples) return null;
    if (strategy === 'median') {
      return {
        damage: median(usable.map(ev => ev.dmg)),
        count: usable.length,
        events: usable,
      };
    }
    const counts = new Map();
    for (const ev of usable) counts.set(ev.dmg, (counts.get(ev.dmg) || 0) + 1);
    const ranked = Array.from(counts, ([damage, count]) => ({ damage, count }))
      .sort((a, b) => b.count - a.count || a.damage - b.damage);
    if (!ranked.length || ranked[0].count < minimumSamples) return null;
    if (ranked[1] && ranked[1].count === ranked[0].count) return null;
    return {
      damage: ranked[0].damage,
      count: ranked[0].count,
      events: usable.filter(ev => ev.dmg === ranked[0].damage),
    };
  }

  function evaluateComparableCharmWitnesses(events, {
    keyOf,
    isAffected,
    minimumControlSamples = 1,
    minimumAffectedSamples = 1,
    representative = 'mode',
    excludeKilledTarget = true,
    candidatesForRows,
    matchCandidate,
  }) {
    const groups = new Map();
    for (const ev of events || []) {
      if (!ev || ev.dmg <= 0 || (excludeKilledTarget && ev.killedTarget)) continue;
      const key = keyOf(ev);
      if (!groups.has(key)) groups.set(key, { key, control: [], affected: [] });
      groups.get(key)[isAffected(ev) ? 'affected' : 'control'].push(ev);
    }
    const rows = [];
    for (const group of groups.values()) {
      const control = comparableCharmRepresentative(
        group.control,
        minimumControlSamples,
        representative === 'affected_each' ? 'median' : representative,
        excludeKilledTarget,
      );
      if (representative === 'affected_each') {
        if (!control) continue;
        for (const ev of group.affected.filter(item =>
          item && item.dmg > 0 && (!excludeKilledTarget || !item.killedTarget)
        )) {
          rows.push({
            key: group.key,
            controlDamage: control.damage,
            affectedDamage: ev.dmg,
            controlCount: control.count,
            affectedCount: 1,
            controlEvents: control.events,
            affectedEvents: [ev],
          });
        }
        continue;
      }
      const affected = comparableCharmRepresentative(
        group.affected,
        minimumAffectedSamples,
        representative,
        excludeKilledTarget,
      );
      if (!control || !affected) continue;
      rows.push({
        key: group.key,
        controlDamage: control.damage,
        affectedDamage: affected.damage,
        controlCount: control.count,
        affectedCount: affected.count,
        controlEvents: control.events,
        affectedEvents: affected.events,
      });
    }
    const candidates = candidatesForRows(rows) || [];
    const ranked = candidates.map(candidate => {
      const matches = rows.map(row => matchCandidate(row, candidate));
      return {
        candidate,
        votes: matches.filter(match => match && match.ok).length,
        error: matches.reduce((sum, match) => sum + (match && match.error || 0), 0),
        matches,
      };
    }).sort((a, b) => b.votes - a.votes || a.error - b.error);
    const unanimous = ranked.filter(entry => rows.length > 0 && entry.votes === rows.length);
    return { rows, ranked, unanimous };
  }

  const BOUNTY_CHARM_GRAV_SAN_RESOLVED_SOURCES = new Set([
    'option_gravSanBonus',
    'inferred_from_charm_damage_in_grav_san_windows',
  ]);

  function buildBountyCharmRows(events, context) {
    const gravSan = context && context.gravSanSetup;
    const windows = (gravSan && gravSan.windows) || [];
    const gravSanResolved = !!(gravSan && gravSan.bonus > 0
      && BOUNTY_CHARM_GRAV_SAN_RESOLVED_SOURCES.has(gravSan.source));
    const rows = new Map();
    for (const ev of events || []) {
      if (!ev || ev.kind !== 'charm' || !(ev.dmg > 0) || ev.killedTarget || ev.isPrey) continue;
      const charm = charmSignature(ev);
      const element = CHARM_ELEMENT_MAP[charm];
      if (!element || charm === 'overpower') continue;
      if (!isKnightStanceKnownAt(context, ev.ts) || swiftFootMultiplierAtTs(context, ev.ts) !== 1) continue;
      const inWindow = isWithinAnyWindow(ev.ts, windows);
      if (inWindow && !gravSanResolved) continue;
      const mob = normalizeName(ev.mob);
      if (!mob) continue;
      const ew = !!ev.exposeWeakness || /expose weakness/i.test(ev.rawLine || '');
      const amp = !!ev.elementalAmplification;
      const stance = knightStanceAtTs(context, ev.ts);
      const key = [mob, charm, element, ew ? 'ew' : 'no_ew', amp ? 'amplified' : 'not_amplified', stance].join('|');
      if (!rows.has(key)) rows.set(key, { key, mob, charm, element, ew, amp, stance, procs: [] });
      rows.get(key).procs.push({
        dmg: ev.dmg,
        marked: !!ev.bountyTalisman,
        gravSanMultiplier: inWindow ? (1 + gravSan.bonus) : 1,
        ts: ev.ts,
      });
    }
    return Array.from(rows.values());
  }

  function bountyCharmHpBaseA0(row, context) {
    const mods = getMobMods(row.mob, context);
    if (!mods || !(mods.hitpoints > 0)) return null;
    const key = ELEMENT_KEYS[row.element];
    if (!key || !(mods[key] > 0)) return null;
    const state = { exposeWeakness: row.ew, elementalAmplification: row.amp };
    const raw = mods.hitpoints * 0.05 * effectiveMod(+mods[key], pierceForElement(row.element, state, context), perkPierceForElement(row.element, state, context));
    const mit = mitigationMultiplier(mods, context);
    const bases = new Set();
    for (const e of [Math.ceil(raw - 1e-9), Math.floor(raw + 1e-9)]) {
      for (const a of bountyCharmStep([Math.floor(e * mit + 1e-9)], knightStanceMultiplierForStance(row.stance))) bases.add(a);
    }
    return Array.from(bases).sort((a, b) => a - b);
  }

  function bountyCharmClassBonuses(row, context) {
    const mods = getMobMods(row.mob, context);
    const cls = mods && mods.bestiaryClass ? normalizeName(mods.bestiaryClass) : null;
    const known = context && context.bestiaryClassBonus;
    if (cls && known && known.class && normalizeName(known.class) === cls && known.multiplier > 1) {
      return [known.multiplier - 1];
    }
    return [0].concat(cls ? bestiaryClassBonusCandidates(cls) : BESTIARY_CLASS_DAMAGE_BONUS_CANDIDATES);
  }

  function bountyCharmModal(procs) {
    const counts = new Map();
    for (const p of procs) counts.set(p.dmg, (counts.get(p.dmg) || 0) + 1);
    const ranked = Array.from(counts).sort((a, b) => b[1] - a[1] || a[0] - b[0]);
    return ranked.length ? { damage: ranked[0][0], count: ranked[0][1] } : null;
  }

  function inferBountyTalismanDamageSetup(serverFacts, context) {
    const rows = buildBountyCharmRows((serverFacts && serverFacts.events) || [], context);
    if (!rows.some(row => row.procs.some(p => p.marked))) {
      return unknownBountyTalismanSetup('no_bounty_talisman_damage_fact');
    }
    let maxBonus = -Infinity;
    for (const row of rows) {
      row.hpBaseA0 = bountyCharmHpBaseA0(row, context);
      row.classBonuses = bountyCharmClassBonuses(row, context);
      const marked = row.procs.filter(p => p.marked);
      if (!marked.length) continue;
      const lowerBases = row.procs.filter(p => !p.marked).map(p => Math.floor(p.dmg / p.gravSanMultiplier) - 2)
        .concat(row.hpBaseA0 ? [row.hpBaseA0[0] - 2] : []);
      if (!lowerBases.length) continue;
      const minBase = Math.max(1, Math.min(...lowerBases));
      const maxMarked = Math.max(...marked.map(p => (p.dmg + 1) / p.gravSanMultiplier));
      maxBonus = Math.max(maxBonus, maxMarked / minBase - 1);
    }
    const levels = bountyTalismanLevelsWithinBonus(maxBonus);
    const verdicts = rows.map(row => Object.assign({ row }, bountyCharmRowVerdict(row, levels)));
    const sessionLevels = bountyCharmSessionLevels(verdicts);
    const discriminating = verdicts.filter(v => Array.isArray(v.allowedLevels));
    const diagnostics = verdicts.map(v => ({
      key: v.row.key,
      procs: v.row.procs.length,
      marked: v.row.procs.filter(p => p.marked).length,
      unmarked: v.row.procs.filter(p => !p.marked).length,
      excluded: v.excluded.map(p => p.dmg),
      hpBaseA0: v.row.hpBaseA0,
      commonBaseLevels: v.commonBaseLevels,
      hpAnchorVote: v.hpAnchorVote,
      hpAnchorPairs: v.hpAnchorPairs.slice(0, 12),
      allowedLevels: v.allowedLevels,
    }));
    if (!sessionLevels || sessionLevels.length !== 1) {
      const setup = unknownBountyTalismanSetup(discriminating.length
        ? 'comparable_charm_damage_conflict'
        : 'comparable_charm_damage_insufficient');
      setup.damage.evidenceCount = discriminating.length;
      setup.damage.candidateLevels = sessionLevels;
      const combinedByMob = {};
      const separableMobs = new Set(verdicts.filter(v => v.row.procs.some(p => !p.marked)).map(v => normalizeName(v.row.mob)));
      for (const v of verdicts) {
        const mob = normalizeName(v.row.mob);
        if (v.hpAnchorVote !== 'abstain' || !v.hpAnchorPairs.length || separableMobs.has(mob)) continue;
        const pair = v.hpAnchorPairs[0];
        if (!combinedByMob[mob]) combinedByMob[mob] = { classBonus: pair.classBonus, level: pair.level };
      }
      setup.damage.combinedByMob = combinedByMob;
      setup.damage.rows = diagnostics;
      return setup;
    }
    const level = sessionLevels[0];
    const bonus = bountyTalismanBonusForLevel(level);
    const witnesses = [];
    for (const v of verdicts) {
      if (!v.commonBaseDiscriminating) continue;
      const excluded = new Set(v.excluded);
      const kept = v.row.procs.filter(p => !excluded.has(p));
      for (const gravSanMultiplier of new Set(kept.map(p => p.gravSanMultiplier))) {
        const control = bountyCharmModal(kept.filter(p => !p.marked && p.gravSanMultiplier === gravSanMultiplier));
        const affected = bountyCharmModal(kept.filter(p => p.marked && p.gravSanMultiplier === gravSanMultiplier));
        if (!control || !affected) continue;
        witnesses.push({
          key: v.row.key,
          gravSanMultiplier,
          controlDamage: control.damage,
          affectedDamage: affected.damage,
          controlCount: control.count,
          affectedCount: affected.count,
        });
      }
    }
    const setup = unknownBountyTalismanSetup('comparable_charm_damage');
    setup.damage = {
      level,
      bonus,
      multiplier: 1 + bonus,
      confidence: 'strong',
      source: verdicts.some(v => v.commonBaseDiscriminating && v.commonBaseLevels.includes(level))
        ? 'comparable_charm_damage'
        : 'charm_damage_hp_anchor',
      evidenceCount: discriminating.length,
      contradictions: 0,
      witnesses,
      rows: diagnostics,
    };
    return setup;
  }

  function swiftFootWindowsFromCasts(localFacts) {
    return ((localFacts && localFacts.playerCasts) || [])
      .filter(c => String((c && c.text) || '').trim().toLowerCase() === SWIFT_FOOT_INCANTATION)
      .map(c => ({ start: +c.ts + 1, end: +c.ts + SWIFT_FOOT_LAST_SECOND }));
  }

  function inferKnightStanceSetup(localFacts) {
    const casts = ((localFacts && localFacts.playerCasts) || [])
      .filter(c => {
        const text = String((c && c.text) || '').trim().toLowerCase();
        return text === KNIGHT_PROTECTOR_INCANTATION || text === KNIGHT_BLOOD_RAGE_INCANTATION;
      })
      .sort((a, b) => (+a.ts || 0) - (+b.ts || 0));
    if (!casts.length) return { hasStanceCasts: false, timeline: [], source: 'no_knight_stance_cast' };

    const timeline = [];
    let state = 'unknown';
    for (const c of casts) {
      const text = String(c.text).trim().toLowerCase();
      state = text === KNIGHT_BLOOD_RAGE_INCANTATION
        ? 'blood_rage'
        : (state === 'protector' ? 'neutral' : 'protector');
      timeline.push({ ts: +c.ts, incantation: text, state });
    }
    return { hasStanceCasts: true, timeline, source: 'stance_casts_from_owner' };
  }

  const SORCERER_STANCE_INCANTATIONS = Object.freeze({ 'uteta flam': 'fire', 'uteta mort': 'death', 'uteta vis': 'energy' });
  const SORCERER_STANCE_CANDIDATES = Object.freeze(['fire', 'death', 'energy']);
  const SORCERER_STANCE_INCANTATIONS_BY_ELEMENT = Object.freeze({ fire: 'uteta flam', death: 'uteta mort', energy: 'uteta vis' });

  function observedSpellElements(hits, action, elements, context) {
    if (!action || isBeamAction(action)) return null;
    const tolerance = elementalBlockTolerance({ comp: 'spell', action });
    const fits = [];
    for (const element of elements) {
      const closes = spellHitsCloseAcrossMobs(hits, element, context, tolerance);
      if (closes === null) return null;
      if (closes) fits.push(element);
    }
    if (!fits.length || fits.length === elements.length) return null;
    return fits;
  }

  function runSorcererConversion(casts, stance) {
    let armed = null;
    let contradictions = 0, confirmations = 0;
    const states = casts.map(c => {
      const observed = c.observed;
      if (c.nativeElement === stance) {
        const state = armed === null ? 'unknown' : (armed ? 'rearm' : 'arm');
        if (observed) {
          if (observed.includes(stance)) confirmations++;
          else contradictions++;
        }
        armed = true;
        return { state, effectiveElement: stance };
      }
      let state;
      if (armed === null) {
        if (observed && observed.includes(stance) && !observed.includes(c.nativeElement)) state = 'converted';
        else if (observed && observed.includes(c.nativeElement) && !observed.includes(stance)) state = 'native';
        else state = 'unknown';
      } else {
        state = armed ? 'converted' : 'native';
        const predicted = state === 'converted' ? stance : c.nativeElement;
        if (observed) {
          if (observed.includes(predicted)) confirmations++;
          else contradictions++;
        }
      }
      armed = false;
      return { state, effectiveElement: state === 'converted' ? stance : (state === 'native' ? c.nativeElement : null) };
    });
    return { states, contradictions, confirmations };
  }

  function observedCastElementsFromRawHits(mainHits, cast, elements, context) {
    const win = mainHits.filter(h => h.ts >= cast.ts && h.ts <= cast.ts + 1)
      .sort((a, b) => (a.seq || 0) - (b.seq || 0));
    if (!win.length) return null;
    return observedSpellElements(win, cast, elements, context)
      || observedSpellElements(win.slice(1), cast, elements, context);
  }

  function inferSorcererStanceSetup(serverFacts, localFacts, context) {
    const notApplicable = source => ({ stance: 'not_applicable', source, timeline: [], segments: [], candidates: [], casts: [], summary: null });
    if (!context || context.vocation !== 'sorcerer') return notApplicable('vocation_not_sorcerer');
    const regime = String(context.mobModsRegime || mobModsRegimeKey(context) || '');
    if (!regime.startsWith('post')) return notApplicable('before_stance_update');

    const playerCasts = ((localFacts && localFacts.playerCasts) || []).slice().sort((a, b) => (+a.ts || 0) - (+b.ts || 0));
    const timeline = playerCasts
      .filter(c => SORCERER_STANCE_INCANTATIONS[String((c && c.text) || '').trim().toLowerCase()])
      .map(c => {
        const incantation = String(c.text).trim().toLowerCase();
        return { ts: +c.ts, incantation, stance: SORCERER_STANCE_INCANTATIONS[incantation] };
      });

    const mainHits = ((serverFacts && serverFacts.hits) || []).filter(isMainHit);
    const offensive = playerCasts
      .filter(c => {
        const p = c && c.profile;
        return p && p.type === 'attack' && p.element && p.element !== 'unknown' && p.element !== 'physical';
      })
      .map(c => {
        const nativeElement = c.profile.element;
        const elements = Array.from(new Set(SORCERER_STANCE_CANDIDATES.concat(nativeElement)));
        return {
          id: c.id,
          ts: +c.ts,
          incantation: String(c.profile.incantation || c.text || '').trim().toLowerCase(),
          label: c.profile.label || null,
          nativeElement,
          observed: observedCastElementsFromRawHits(mainHits, c, elements, context),
        };
      });

    const bounds = [{ from: -Infinity, stance: null, source: null }]
      .concat(timeline.map(e => ({ from: e.ts, stance: e.stance, source: 'owner_cast_timeline' })));
    const segments = bounds.map((b, i) => {
      const to = i + 1 < bounds.length ? bounds[i + 1].from : Infinity;
      return { from: b.from, to, stance: b.stance, source: b.source, casts: offensive.filter(c => c.ts >= b.from && c.ts < to) };
    }).filter((s, i) => i > 0 || s.casts.length);

    let candidates = [];
    for (const seg of segments) {
      if (seg.stance) continue;
      const evaluated = SORCERER_STANCE_CANDIDATES.map(stance => {
        const run = runSorcererConversion(seg.casts, stance);
        return { stance, contradictions: run.contradictions, confirmations: run.confirmations };
      });
      const clean = evaluated.filter(e => e.contradictions === 0);
      const adopted = clean.length === 1 && evaluated.every(e => e === clean[0] || e.contradictions > 0) ? clean[0] : null;
      seg.stance = adopted ? adopted.stance : 'unknown';
      seg.source = adopted ? 'inferred_from_damage' : 'no_discriminating_evidence';
      seg.candidates = evaluated;
      if (!candidates.length) candidates = evaluated;
    }

    const casts = [];
    for (const seg of segments) {
      const run = seg.stance === 'unknown' ? null : runSorcererConversion(seg.casts, seg.stance);
      seg.casts.forEach((c, i) => {
        const r = run ? run.states[i] : { state: 'unknown', effectiveElement: null };
        casts.push({
          id: c.id, ts: c.ts, incantation: c.incantation, label: c.label,
          nativeElement: c.nativeElement, stance: seg.stance,
          state: r.state, effectiveElement: r.effectiveElement,
          observedElements: c.observed,
        });
      });
    }

    const publicSegments = segments.map(s => ({ from: Number.isFinite(s.from) ? s.from : null, to: Number.isFinite(s.to) ? s.to : null,
      stance: s.stance, source: s.source, candidates: s.candidates || null }));
    const main = displayedStanceSegment(publicSegments, casts,
      mainHits.length ? mainHits[0].ts : null, mainHits.length ? mainHits[mainHits.length - 1].ts : null);
    return { stance: main.stance, source: main.source, timeline, segments: publicSegments, candidates, casts, summary: null };
  }

  function displayedStanceSegment(segments, casts, firstTs, lastTs) {
    const inSpan = seg => (casts || []).filter(c => (seg.from == null || c.ts >= seg.from) && (seg.to == null || c.ts < seg.to)
      && firstTs != null && c.ts >= firstTs - 1 && c.ts <= lastTs + 2).length;
    return segments.slice().sort((a, b) => inSpan(b) - inSpan(a))[0] || { stance: 'unknown', source: 'no_offensive_cast' };
  }

  function sealSorcererStanceConversions(setup, resolvedTurns, context) {
    if (!setup || setup.stance === 'not_applicable') return setup;
    const componentByAction = new Map();
    for (const turn of resolvedTurns || []) {
      for (const comp of turn.components || []) {
        if (comp && comp.comp === 'spell' && comp.action && comp.action.id != null) componentByAction.set(comp.action.id, { turn, comp });
      }
    }
    const casts = (setup.casts || []).map(cast => {
      const c = Object.assign({}, cast);
      const resolved = componentByAction.get(c.id);
      const elements = Array.from(new Set(SORCERER_STANCE_CANDIDATES.concat(c.nativeElement)));
      c.resolvedObservedElements = resolved ? observedSpellElements(resolved.comp.hits, resolved.comp.action, elements, context) : null;
      c.turnTs = resolved ? resolved.turn.ts : null;
      c.result = null;
      c.proven = false;
      c.vetoed = false;
      if (c.state !== 'converted' && c.state !== 'native') return c;
      const predicted = c.state === 'converted' ? c.stance : c.nativeElement;
      const alternative = c.state === 'converted' ? c.nativeElement : c.stance;
      const obs = c.resolvedObservedElements;
      if (obs && !obs.includes(predicted)) { c.vetoed = true; return c; }
      c.result = c.state === 'converted' ? 'used' : 'lost';
      c.proven = !!(obs && !obs.includes(alternative));
      return c;
    });

    const turnsList = resolvedTurns || [];
    const firstTs = turnsList.length ? turnsList[0].ts : null;
    const lastTs = turnsList.length ? turnsList[turnsList.length - 1].ts : null;
    const summary = { used: 0, lost: 0, usedProven: 0, lostProven: 0, vetoed: 0, opportunities: 0 };
    for (const c of casts) {
      if (firstTs == null || c.ts < firstTs - 1 || c.ts > lastTs + 2) continue;
      if (!c.result) {
        if (c.vetoed) summary.vetoed++;
        continue;
      }
      summary[c.result]++;
      if (c.proven) summary[c.result + 'Proven']++;
      const turn = (c.turnTs != null && turnsList.find(t => t.ts === c.turnTs))
        || turnsList.find(t => c.ts >= t.ts && c.ts <= t.ts + 1)
        || null;
      if (!turn) continue;
      const mark = { result: c.result, proven: c.proven, state: c.state, stance: c.stance, incantation: c.incantation, label: c.label,
        castTs: c.ts, nativeElement: c.nativeElement, effectiveElement: c.result === 'used' ? c.stance : c.nativeElement };
      if (!turn.stanceConversion || (c.result === 'lost' && turn.stanceConversion.result !== 'lost')) turn.stanceConversion = mark;
    }
    summary.opportunities = summary.used + summary.lost;

    const main = displayedStanceSegment(setup.segments || [], casts, firstTs, lastTs);
    return Object.assign({}, setup, {
      stance: main.stance,
      source: main.source,
      casts,
      summary,
    });
  }

  function voteGravSanTierByWindowResolution(turns, facts, context) {
    const setup = context.gravSanSetup;
    if (!setup || setup.source !== 'utevo_grav_san_no_charm_witness_leech_follows_damage') return setup;
    const windows = setup.windows || [];
    const windowTurns = turns.filter(t => (t.hits || []).some(h => isWithinAnyWindow(h.ts, windows)));
    if (!windowTurns.length) return setup;
    const resolvedWith = bonus => {
      context.gravSanSetup = Object.assign({}, setup, { bonus, multiplier: 1 + bonus });
      SessionContext.invalidateReversalCache(context);
      SessionContext.beginResolutionPass(context, buildGrenadeCastAssignments(turns, facts, context));
      return windowTurns.filter(t => resolveTurn(t, facts, context).status === 'resolved').length;
    };
    const base = resolvedWith(0);
    const votes = GRAV_SAN_BONUS_CANDIDATES.map(bonus => ({ bonus, resolved: resolvedWith(bonus) }));
    context.gravSanSetup = setup;
    SessionContext.invalidateReversalCache(context);
    const best = Math.max(...votes.map(v => v.resolved));
    const winners = votes.filter(v => v.resolved === best);
    const windowResolutionVote = { windowTurns: windowTurns.length, base, votes };
    if (winners.length !== 1 || best <= base) return Object.assign({}, setup, { windowResolutionVote });
    return Object.assign({}, setup, {
      bonus: winners[0].bonus,
      multiplier: 1 + winners[0].bonus,
      source: 'utevo_grav_san_window_resolution_vote',
      windowResolutionVote,
    });
  }

  function inferGravSanSetup(serverFacts, localFacts, options, fallbackState) {
    if (options && options.gravSanBonus != null) {
      const bonus = +options.gravSanBonus || 0;
      const castsOpt = ((localFacts && localFacts.playerCasts) || []).filter(c => normalizeName(c.text) === GRAV_SAN_INCANTATION);
      return {
        bonus,
        multiplier: 1 + bonus,
        source: 'option_gravSanBonus',
        casts: castsOpt,
        windows: castsOpt.map(c => ({ start: c.ts, end: c.ts + GRAV_SAN_DURATION_SECONDS, cast: c })),
      };
    }
    const playerCasts = (localFacts && localFacts.playerCasts) || [];
    const casts = playerCasts.filter(c => normalizeName((c.profile && c.profile.incantation) || c.text) === GRAV_SAN_INCANTATION);
    const windows = casts.map(c => ({ start: c.ts, end: c.ts + GRAV_SAN_DURATION_SECONDS, cast: c }));
    if (!casts.length) return { bonus: 0, multiplier: 1, source: 'no_utevo_grav_san_cast', casts: [], windows: [] };

    const charmEvents = ((serverFacts && serverFacts.events) || [])
      .filter(ev => ev && (ev.kind === 'charm' || ev.kind === 'reflect') && ev.dmg > 0)
      .filter(ev => /charm/i.test(ev.rawLine || '') || ev.overpowerCharm || ev.woundCharm);
    const keyOf = ev => [
      normalizeName(ev.mob),
      ev.isPrey ? 'prey' : 'no_prey',
      ev.bountyTalisman ? 'bounty' : 'no_bounty',
      charmSignature(ev),
    ].join('|');
    const evaluation = evaluateComparableCharmWitnesses(charmEvents, {
      keyOf,
      isAffected: ev => isWithinAnyWindow(ev.ts, windows),
      representative: 'affected_each',
      excludeKilledTarget: false,
      candidatesForRows: () => GRAV_SAN_BONUS_CANDIDATES.map(bonus => ({
        bonus,
        multiplier: 1 + bonus,
      })),
      matchCandidate: (row, candidate) => {
        const expected = row.controlDamage * candidate.multiplier;
        const delta = Math.abs(row.affectedDamage - expected);
        const ok = row.affectedDamage === Math.floor(expected + 1e-9);
        return { ok, error: ok ? delta : 0, expected };
      },
    });
    const inside = charmEvents.filter(ev => isWithinAnyWindow(ev.ts, windows));
    const comparableCharmCount = evaluation.rows
      .reduce((sum, row) => sum + row.affectedCount, 0);
    const scores = evaluation.ranked.map(entry => ({
      bonus: entry.candidate.bonus,
      multiplier: entry.candidate.multiplier,
      votes: entry.votes,
      error: entry.error,
      examples: evaluation.rows.flatMap((row, index) => {
        const match = entry.matches[index];
        if (!match || !match.ok) return [];
        const ev = row.affectedEvents[0];
        return [{
          ts: ev.ts,
          clock: ev.clock,
          mob: ev.mob,
          charm: charmSignature(ev),
          prey: !!ev.isPrey,
          observed: row.affectedDamage,
          baseline: row.controlDamage,
          expected: Math.round(match.expected * 1000) / 1000,
          ratio: Math.round((row.affectedDamage / row.controlDamage) * 10000) / 10000,
          rawLine: ev.rawLine,
        }];
      }).slice(0, 8),
    }));
    scores.sort((a, b) => b.votes - a.votes || a.error - b.error || b.bonus - a.bonus);
    const best = scores[0];
    if (comparableCharmCount > 0) {
      const tied = best && best.votes > 0
        ? scores.filter(c => c.votes === best.votes && Math.abs(c.error - best.error) <= Number.EPSILON)
        : [];
      if (!best || best.votes <= 0 || tied.length !== 1) {
        return {
          bonus: 0,
          multiplier: 1,
          source: 'utevo_grav_san_comparable_charm_conflict',
          casts,
          windows,
          ranked: scores,
          insideCharmCount: inside.length,
          comparableCharmCount,
        };
      }
      const hitSeqs = ((serverFacts && serverFacts.hits) || []).filter(isMainHit).map(h => h.seq).filter(Number.isFinite).sort((a, b) => a - b);
      const charmProofs = evaluation.rows
        .filter(row => !row.affectedEvents[0].killedTarget)
        .map(row => {
          const ev = row.affectedEvents[0];
          const withBonus = Math.floor(row.controlDamage * best.multiplier + 1e-9);
          const bonusSeen = row.affectedDamage === row.controlDamage ? false : row.affectedDamage === withBonus ? true : null;
          const nextHitSeq = hitSeqs.find(seq => seq > ev.seq);
          return bonusSeen == null || nextHitSeq == null ? null : { ts: ev.ts, mob: ev.mob, seq: ev.seq, nextHitSeq, dmg: row.affectedDamage, bonusSeen };
        })
        .filter(Boolean);
      return {
        bonus: best.bonus,
        multiplier: best.multiplier,
        charmProofs,
        source: 'inferred_from_charm_damage_in_grav_san_windows',
        casts,
        windows,
        ranked: scores,
        examples: best.examples,
        insideCharmCount: inside.length,
        comparableCharmCount,
      };
    }

    if (leechFollowsShownDamage(serverFacts)) {
      return {
        bonus: 0,
        multiplier: 1,
        source: 'utevo_grav_san_no_charm_witness_leech_follows_damage',
        casts,
        windows,
        ranked: scores,
        insideCharmCount: inside.length,
        comparableCharmCount: 0,
      };
    }

    const pending = {
      bonus: 0,
      multiplier: 1,
      source: 'utevo_grav_san_pending_damage_leech_fallback',
      casts,
      windows,
      ranked: scores,
      insideCharmCount: inside.length,
      comparableCharmCount: 0,
      pendingDamageLeechFallback: true,
    };
    const context = fallbackState && fallbackState.context;
    const resolvedTurns = fallbackState && fallbackState.resolvedTurns;
    if (!context || !Array.isArray(resolvedTurns)) return pending;

    const ranked = GRAV_SAN_BONUS_CANDIDATES.map(bonus => ({
      bonus,
      multiplier: 1 + bonus,
      votes: 0,
      eligibleComponents: 0,
      fits: 0,
      exact: 0,
      tolerated: 0,
      cappedLow: 0,
      contradictions: 0,
      residual: 0,
      examples: [],
    }));
    const rankedByBonus = new Map(ranked.map(x => [x.bonus, x]));
    const componentVotes = [];
    const abstentions = [];
    const previousSetup = context.gravSanSetup;
    const compareFit = (a, b) => {
      if (a.contradictions !== b.contradictions) return a.contradictions - b.contradictions;
      if (a.fits !== b.fits) return b.fits - a.fits;
      if (a.exact !== b.exact) return b.exact - a.exact;
      return a.residual - b.residual;
    };
    const scoreMode = (comp, main, nLeech, active) => {
      const out = {
        active,
        fits: 0,
        exact: 0,
        tolerated: 0,
        cappedLow: 0,
        contradictions: 0,
        residual: 0,
        absent: 0,
        scoredHitCount: 0,
        exactManaObserved: [],
        examples: [],
      };
      const scoredHits = new Set();
      withGravSanBlockMode(context, comp, active, () => {
        for (const hit of main) {
          if (hit.overkill) continue;
          for (const channel of ['life', 'mana']) {
            const observed = channel === 'mana' ? (+hit.manaLeech || 0) : (+hit.lifeLeech || 0);
            if (!(observed > 0)) {
              out.absent++;
              continue;
            }
            const check = observedLeechAcceptsN(hit, context.leechSetup, nLeech, channel, comp, context);
            if (!check.usable) {
              out.absent++;
              continue;
            }
            scoredHits.add(hit.id);
            if (check.ok) {
              const match = (check.matches || []).slice().sort((a, b) => Math.abs(a.delta || 0) - Math.abs(b.delta || 0))[0];
              const residual = Math.abs(match && match.delta || 0);
              out.fits++;
              out.residual += residual;
              if (residual === 0) {
                out.exact++;
                if (channel === 'mana') out.exactManaObserved.push(observed);
              } else {
                out.tolerated++;
              }
              if (out.examples.length < 12) out.examples.push({
                ts: hit.ts,
                seq: hit.seq,
                mob: hit.mob,
                channel,
                observed,
                expected: match && match.expected,
                delta: match && match.delta,
                nLeech,
              });
            } else if (check.cappedLow) {
              out.cappedLow++;
            } else {
              out.contradictions++;
            }
          }
        }
      });
      out.scoredHitCount = scoredHits.size;
      return out;
    };

    try {
      for (const turn of resolvedTurns) {
        if (!turn || turn.status !== 'resolved' || turn.partialEdge) {
          abstentions.push({ turn: turn && (turn.clock || turn.ts), reason: 'turn_not_resolved_without_leech' });
          continue;
        }
        for (const comp of turn.components || []) {
          const componentRef = {
            turn: turn.clock || turn.ts,
            component: comp.id || comp.comp,
            comp: comp.comp,
            actionLabel: comp.actionLabel || actionLabel(comp.comp, comp.action),
          };
          if (!comp || comp.comp === 'unresolved' || (comp.comp !== 'arrow' && !comp.action)) {
            abstentions.push(Object.assign(componentRef, { reason: 'mechanical_action_not_concrete' }));
            continue;
          }
          const main = (comp.hits || []).filter(h => isMainHit(h) && !h.virtual);
          if (!main.length) {
            abstentions.push(Object.assign(componentRef, { reason: 'no_main_hits' }));
            continue;
          }
          if (!main.some(h => isWithinAnyWindow(h.ts, windows))) {
            abstentions.push(Object.assign(componentRef, { reason: 'outside_grav_san_window' }));
            continue;
          }
          const measurable = main.filter(h => !h.overkill && ((+h.lifeLeech || 0) > 0 || (+h.manaLeech || 0) > 0));
          if (!measurable.length) {
            abstentions.push(Object.assign(componentRef, { reason: 'no_positive_non_overkill_leech' }));
            continue;
          }
          let indeterminateActionBonus = false;
          let setupUnknown = false;
          for (const hit of measurable) {
            for (const channel of ['life', 'mana']) {
              const observed = channel === 'mana' ? (+hit.manaLeech || 0) : (+hit.lifeLeech || 0);
              if (!(observed > 0)) continue;
              const rates = leechEffectiveRateCandidates(context.leechSetup, channel, comp, hit, context);
              if (!rates.length) setupUnknown = true;
              else if (rates.length !== 1) indeterminateActionBonus = true;
            }
          }
          if (setupUnknown) {
            abstentions.push(Object.assign(componentRef, { reason: 'leech_setup_unknown' }));
            continue;
          }
          if (indeterminateActionBonus) {
            abstentions.push(Object.assign(componentRef, { reason: 'indeterminate_action_leech_bonus' }));
            continue;
          }

          const nLeech = main.length;
          const tiers = [];
          for (const aggregate of ranked) {
            context.gravSanSetup = Object.assign({}, pending, {
              bonus: aggregate.bonus,
              multiplier: aggregate.multiplier,
              pendingDamageLeechFallback: false,
            });
            const inactive = scoreMode(comp, main, nLeech, false);
            const active = scoreMode(comp, main, nLeech, true);
            const eligible = active.contradictions === 0 && active.fits > 0 && compareFit(active, inactive) < 0;
            const tier = {
              bonus: aggregate.bonus,
              active,
              inactive,
              eligible,
              exactManaObserved: active.exactManaObserved,
            };
            tiers.push(tier);
            aggregate.eligibleComponents++;
            aggregate.fits += active.fits;
            aggregate.exact += active.exact;
            aggregate.tolerated += active.tolerated;
            aggregate.cappedLow += active.cappedLow;
            aggregate.contradictions += active.contradictions;
            aggregate.residual += active.residual;
            for (const example of active.examples) {
              if (aggregate.examples.length >= 12) break;
              aggregate.examples.push(Object.assign({}, componentRef, example));
            }
          }

          const eligible = tiers.filter(x => x.eligible).sort((a, b) => compareFit(a.active, b.active));
          const winners = eligible.length
            ? eligible.filter(x => compareFit(x.active, eligible[0].active) === 0)
            : [];
          const vote = winners.length === 1 ? winners[0].bonus : null;
          if (vote != null) rankedByBonus.get(vote).votes++;
          const voteRow = Object.assign(componentRef, {
            nLeech,
            scoredHitCount: measurable.length,
            vote,
            reason: vote != null ? 'unique_best_tier' : (winners.length > 1 ? 'local_tier_tie' : 'active_not_better_than_inactive'),
            tiers,
          });
          componentVotes.push(voteRow);
          if (vote == null) abstentions.push(Object.assign({}, componentRef, { reason: voteRow.reason }));
        }
      }
    } finally {
      context.gravSanSetup = previousSetup;
    }

    const discriminatingComponentCount = componentVotes.filter(x => x.vote != null).length;
    const leaders = ranked.slice().sort((a, b) => b.votes - a.votes);
    const winner = leaders[0] && leaders[0].votes > discriminatingComponentCount / 2 ? leaders[0] : null;
    const source = winner
      ? 'inferred_from_damage_leech_in_grav_san_windows'
      : (discriminatingComponentCount ? 'utevo_grav_san_damage_leech_no_majority' : 'utevo_grav_san_damage_leech_no_evidence');
    return {
      bonus: winner ? winner.bonus : 0,
      multiplier: winner ? winner.multiplier : 1,
      source,
      casts,
      windows,
      ranked,
      insideCharmCount: inside.length,
      comparableCharmCount: 0,
      pendingDamageLeechFallback: false,
      discriminatingComponentCount,
      componentVotes,
      abstentions,
    };
  }

  const CHARM_ELEMENT_MAP = {
    freeze: 'ice',
    enflame: 'fire',
    curse: 'death',
    poison: 'earth',
    zap: 'energy',
    divine_wrath: 'holy',
    overpower: 'physical',
    wound: 'physical',
  };

  function inFloorProductInterval(v, a, q) { return v >= Math.floor(a * q + 1e-9) && v < (a + 1) * q; }
  function snapBestiaryClassMultiplier(x, cls) { let best = 1; for (const b of [0, ...(cls ? bestiaryClassBonusCandidates(cls) : BESTIARY_CLASS_DAMAGE_BONUS_CANDIDATES)]) if (Math.abs(1 + b - x) < Math.abs(best - x)) best = 1 + b; return best; }
  function exactCharmDamageCandidates(mob, element, ew, amp, stance, context, extraPierce, classMult, pierceCtx, omega) {
    const mods = getMobMods(mob, context);
    if (!mods || !(mods.hitpoints > 0)) return [];
    const key = ELEMENT_KEYS[element];
    if (!key || !(mods[key] > 0)) return [];
    const state = { exposeWeakness: ew, elementalAmplification: amp };
    const m = effectiveMod(+mods[key], pierceForElement(element, state, pierceCtx) + (extraPierce || 0), perkPierceForElement(element, state, pierceCtx) + (extraPierce || 0));
    let O = Math.round(mods.hitpoints * 0.05);
    if (omega) { const W = Math.round((omega === true ? OMEGA_MULTIPLIER : omega) * 10000); O = Math.floor((O * W + 5000) / 10000); }
    const M = mitigationMultiplier(mods, context);
    const rawMitigation = +mods.mitigation || 0;
    const factors = rawMitigation > 0 ? [M, 1 - (rawMitigation - 0.005) / 100, 1 - (rawMitigation + 0.005) / 100] : [M];
    const levels = (extraPierce > 0 ? modTieForms(m) : [m]).flatMap(x => factors.map(f => Math.floor(Math.round(O * x) * f + 1e-9)));
    const lo = Math.min(...levels);
    const hi = Math.max(...levels);
    const s = knightStanceMultiplierForStance(stance);
    const out = [];
    for (let a = lo; a <= hi; a++) {
      let x = a;
      if (classMult !== 1) x = Math.floor(x * classMult + 1e-9);
      if (s !== 1) x = Math.floor(x * s + 1e-9);
      out.push(x);
    }
    if (s !== 1) out.push(Math.floor(O * m * M * classMult * s + 1e-9));
    return out;
  }
  const BM_WITNESS_CHARMS = new Set(['wound', 'divine_wrath']);
  const BM_PIERCE_HYPOTHESIS = 0.04;
  const CHARM_WITNESS_MIN_PROCS = 3;

  function inferBmPierceFromCharmDamage(serverFacts, context) {
    const ladderActive = !!(context && context.combatMasteryLadder && context.combatMasteryLadder.active);
    const windows = (context && context.gravSanSetup && context.gravSanSetup.windows) || [];
    const events = (serverFacts && serverFacts.events) || [];
    const byKey = new Map();
    for (const ev of events) {
      if (!ev || ev.kind !== 'charm' || !(ev.dmg > 0) || ev.isPrey || ev.bountyTalisman) continue;
      if (isWithinAnyWindow(ev.ts, windows)) continue;
      if (!isKnightStanceKnownAt(context, ev.ts) || swiftFootMultiplierAtTs(context, ev.ts) !== 1) continue;
      const sig = charmSignature(ev);
      const element = CHARM_ELEMENT_MAP[sig];
      if (!element) continue;
      const isWitness = BM_WITNESS_CHARMS.has(sig);
      const bmSensitive = element === 'holy' || element === 'physical';
      if (bmSensitive && !isWitness) continue;
      const mob = normalizeName(ev.mob);
      if (!mob) continue;
      const ew = /expose weakness/i.test(ev.rawLine || '');
      const amp = !!ev.elementalAmplification;
      const stance = knightStanceAtTs(context, ev.ts);
      const key = mob + '|' + sig + '|' + element + '|' + (ew ? 1 : 0) + '|' + (amp ? 1 : 0) + '|' + stance;
      if (!byKey.has(key)) byKey.set(key, { mob, sig, element, ew, amp, stance, bmSensitive, values: [] });
      byKey.get(key).values.push(ev.dmg);
    }

    const rows = [];
    for (const r of byKey.values()) {
      if (r.values.length < CHARM_WITNESS_MIN_PROCS) continue;
      const mods = getMobMods(r.mob, context);
      if (!mods || !(mods.hitpoints > 0)) continue;
      const key = ELEMENT_KEYS[r.element];
      if (!key || !(mods[key] > 0)) continue;
      const mit = mitigationMultiplier(mods, context);
      const stanceMultiplier = knightStanceMultiplierForStance(r.stance);
      const base = mods.hitpoints * 0.05 * mit * stanceMultiplier;
      const pierceObserved = pierceForElement(
        r.element,
        { exposeWeakness: r.ew, elementalAmplification: r.amp },
        null,
      );
      const expectedNoBm = base * effectiveMod(+mods[key], pierceObserved);
      const expectedBm = r.bmSensitive
        ? base * effectiveMod(+mods[key], pierceObserved + BM_PIERCE_HYPOTHESIS, BM_PIERCE_HYPOTHESIS)
        : expectedNoBm;
      if (!(expectedNoBm > 0)) continue;
      const levels = charmWitnessLevels(r.values);
      rows.push({
        mob: r.mob, charm: r.sig, element: r.element, ew: r.ew, amp: r.amp, stance: r.stance, n: r.values.length,
        cls: normalizeName(mods.bestiaryClass || ''), observed: median(r.values),
        expectedNoBm, expectedBm, bmSensitive: r.bmSensitive,
        levels, minLevel: levels.length ? levels[0] : null,
      });
    }
    if (!rows.length) return { pierce: null, source: 'no_charm_witness_rows', rows: [] };

    const immuneRatiosByClass = new Map();
    for (const r of rows) {
      if (r.bmSensitive || !r.cls) continue;
      const ratio = ladderActive
        ? (r.minLevel != null ? r.minLevel / r.expectedNoBm : null)
        : r.observed / r.expectedNoBm;
      if (ratio == null) continue;
      const arr = immuneRatiosByClass.get(r.cls) || [];
      arr.push(ratio);
      immuneRatiosByClass.set(r.cls, arr);
    }

    let votesNoBm = 0, votesBm = 0;
    const witnesses = [];
    for (const r of rows) {
      if (!r.bmSensitive) continue;
      const immune = r.cls ? immuneRatiosByClass.get(r.cls) : null;
      if (!immune || !immune.length) {
        witnesses.push(Object.assign({}, r, { vote: null, reason: 'class_without_bm_immune_witness' }));
        continue;
      }
      const classMult = ladderActive ? Math.min(...immune) : snapBestiaryClassMultiplier(median(immune), r.cls);
      const eNo = r.expectedNoBm * classMult, eBm = r.expectedBm * classMult;
      let fitsNo, fitsBm;
      if (ladderActive) {
        if (r.minLevel == null) {
          witnesses.push(Object.assign({}, r, { vote: null, reason: 'no_level_above_proc_floor', classMult }));
          continue;
        }
        fitsNo = Math.floor(eNo + 1e-9) <= r.minLevel;
        fitsBm = Math.floor(eBm + 1e-9) <= r.minLevel;
      } else {
        fitsNo = exactCharmDamageCandidates(r.mob, r.element, r.ew, r.amp, r.stance, context, 0, classMult, null).includes(r.observed);
        fitsBm = exactCharmDamageCandidates(r.mob, r.element, r.ew, r.amp, r.stance, context, BM_PIERCE_HYPOTHESIS, classMult, null).includes(r.observed);
      }
      let vote = null, reason = 'fits_neither_hypothesis';
      if (fitsNo && !fitsBm) { vote = 0; votesNoBm++; reason = 'fits_no_bm_only'; }
      else if (fitsBm && !fitsNo) { vote = BM_PIERCE_HYPOTHESIS; votesBm++; reason = 'fits_bm_only'; }
      else if (fitsNo && fitsBm) { reason = 'hypotheses_indistinguishable'; }
      witnesses.push(Object.assign({}, r, { vote, reason, classMult, expectedNoBmCorrected: eNo, expectedBmCorrected: eBm }));
    }

    if (votesBm > 0 && votesNoBm > 0) return { pierce: null, source: 'charm_witnesses_conflict', rows: witnesses };
    if (votesBm > 0) return { pierce: BM_PIERCE_HYPOTHESIS, source: 'confirmed_by_charm_damage', rows: witnesses };
    if (votesNoBm > 0) return { pierce: 0, source: 'confirmed_by_charm_damage', rows: witnesses };
    return { pierce: null, source: 'no_discriminating_charm_witness', rows: witnesses };
  }

  const OMEGA_WITNESS_MIN_PROCS = CHARM_WITNESS_MIN_PROCS;

  const RATIO_WITNESS_CHARMS = new Set(['overpower', 'overflux']);

  function omegaCharmWitness(ev, windows, context) {
    if (!ev || ev.kind !== 'charm' || !(ev.dmg > 0) || ev.isPrey || ev.bountyTalisman) return null;
    if (isWithinAnyWindow(ev.ts, windows)) return null;
    if (!isKnightStanceKnownAt(context, ev.ts) || swiftFootMultiplierAtTs(context, ev.ts) !== 1) return null;
    const sig = charmSignature(ev);
    if (RATIO_WITNESS_CHARMS.has(sig)) return ev.killedTarget ? null : { sig, element: null, ratio: true };
    const element = CHARM_ELEMENT_MAP[sig];
    return element ? { sig, element, ratio: false } : null;
  }

  const WEAPON_PHYSICAL_PIERCE_TIERS = Object.freeze([0, 0.09]);
  const WEAPON_PIERCE_MIN_BLOCK_HITS = 3;
  const WEAPON_PIERCE_MIN_BLOCK_MOBS = 2;
  const WEAPON_PIERCE_MIN_BLOCKS = 3;

  const WEAPON_DEATH_PIERCE_TIERS = Object.freeze([0, 0.04]);
  const WEAPON_DEATH_PIERCE_MIN_CONTRADICTIONS = 3;
  const WEAPON_DEATH_PIERCE_MIN_MOBS = 2;
  const WEAPON_DEATH_PIERCE_MIN_SECONDS = 2;

  function deathDamageReachable(dmg, mod, mit, rawMitigation) {
    const aIv = rawMitigation > 0
      ? [Math.ceil(dmg / (1 - (rawMitigation - 0.005) / 100)),
         Math.ceil((dmg + 1) / (1 - (rawMitigation + 0.005) / 100)) - 1]
      : invFloor(dmg, mit);
    if (!aIv) return false;
    for (let e = aIv[0]; e <= aIv[1]; e++) {
      if (modTieForms(mod).some(m => { const oIv = invRound(e, m); return oIv && oIv[1] >= oIv[0]; })) return true;
    }
    return false;
  }

  function bonusAwareReachable(hit, mod, mit, rawMitigation, context) {
    for (const iv of inverseFinalBonusIntervals(+hit.dmg, hit, context)) {
      for (let a = iv[0]; a <= iv[1]; a++) if (deathDamageReachable(a, mod, mit, rawMitigation)) return true;
    }
    return false;
  }

  const JUSTICE_MIN_SECONDS = 3;

  function anotherMonkInChat(local) {
    return (local.casts || []).some(c => c.profile.vocation === 'monk' && normalizeName(c.speaker) !== local.selectedSpeaker);
  }

  function inferJusticeBonusBySecond(server, local, context) {
    if (context.vocation !== 'sorcerer') return { source: 'vocation_not_sorcerer' };
    if (!anotherMonkInChat(local)) return { source: 'no_other_monk_in_chat' };
    const byTs = new Map();
    for (const h of server.hits.filter(h => isMainHit(h) && !h.overkill && !creatureDiesWithoutXp(h.mob) && h.dmg > 0 && !h.aaManaLine)) {
      if (!byTs.has(h.ts)) byTs.set(h.ts, []);
      byTs.get(h.ts).push(h);
    }
    const hitsAt = ts => byTs.get(ts) || [];
    const originalsWith = (h, element, multiplier) => elementalOriginalCandidates(Object.assign({}, h, { justiceBonus: multiplier }), element, context);
    const casts = context.sorcererStanceSetup.casts.filter(c => c.effectiveElement);
    const actionTs = new Set(local.spellCasts.concat(server.runeUses).map(a => a.ts));
    const seconds = casts.map(c => ({ ts: c.ts, element: c.effectiveElement, beam: isBeamAction({ text: c.incantation }) }))
      .concat(server.runeUses.filter(r => r.profile.topology === 'area' && ELEMENT_KEYS[r.profile.element]).map(r => ({ ts: r.ts, element: r.profile.element })));
    const echoes = [];
    for (const cast of local.spellCasts) {
      const stages = cast.profile && cast.profile.multiStage;
      const effective = casts.find(c => c.id === cast.id);
      if (!stages || !effective) continue;
      for (const delay of stages.delayed.delays) {
        const ts = cast.ts + delay;
        if (actionTs.has(ts) || !hitsAt(ts).length) continue;
        seconds.push({ ts, element: effective.effectiveElement });
        echoes.push({ blast: cast.ts, echo: ts, element: effective.effectiveElement, tier: stages.delayed.tiers[0] });
      }
    }
    const closesAcrossMobs = (hits, element, multiplier) => {
      const sets = hits.map(h => originalsWith(h, element, multiplier)).filter(r => r.known).map(r => r.originals);
      return sets.length > 1 && sets.reduce((a, b) => a.filter(o => b.includes(o))).length > 0;
    };
    const judge = (pierce, multiplier) => {
      context.weaponDeathPierce = pierce;
      SessionContext.invalidateReversalCache(context);
      const states = new Map();
      let boosted = 0, open = 0;
      for (const { ts, element, beam } of seconds) {
        const hits = hitsAt(ts).filter(h => h.type === 'normal');
        if (beam || new Set(hits.map(h => h.mob)).size < 2) continue;
        const plain = closesAcrossMobs(hits, element, 1);
        const withBonus = closesAcrossMobs(hits, element, multiplier);
        if (!plain && !withBonus) open++;
        if (plain === withBonus) continue;
        states.set(ts, plain ? 1 : multiplier);
        if (withBonus) boosted++;
      }
      return { pierce, multiplier, states, boosted, open };
    };
    const pierceBefore = context.weaponDeathPierce;
    let best = null;
    for (const pierce of WEAPON_DEATH_PIERCE_TIERS) {
      for (const multiplier of VIRTUE_OF_JUSTICE_MULTIPLIERS) {
        const judged = judge(pierce, multiplier);
        if (!best || judged.open < best.open) best = judged;
      }
    }
    const { multiplier, states } = best;
    const summary = { multiplier, boosted: best.boosted, plain: states.size - best.boosted, open: best.open, pierce: best.pierce };
    const found = best.boosted >= JUSTICE_MIN_SECONDS && best.open < best.boosted;
    context.weaponDeathPierce = best.pierce;
    SessionContext.invalidateReversalCache(context);
    if (found) {
      const statesOf = ts => (states.has(ts) ? [states.get(ts)] : [1, multiplier]);
      const links = [];
      for (const { blast, echo, element, tier } of echoes) {
        const pairs = hitsAt(blast).flatMap(p => hitsAt(echo).filter(e => elementalStateKey(p) === elementalStateKey(e)).map(e => [p, e]));
        if (!pairs.length) continue;
        const fitting = [1, multiplier].flatMap(a => [1, multiplier].map(b => [a, b])).filter(([a, b]) => pairs.every(([p, e]) =>
          multiStageFractionCloses(originalsWith(p, element, a).originals, originalsWith(e, element, b).originals, tier)));
        if (fitting.length) links.push({ stages: [blast, echo], fitting });
      }
      const propagate = () => {
        for (const { stages, fitting } of links) {
          const open = fitting.filter(f => stages.every((ts, i) => statesOf(ts).includes(f[i])));
          stages.forEach((ts, i) => { if (open.length && open.every(f => f[i] === open[0][i])) states.set(ts, open[0][i]); });
        }
      };
      propagate();
      for (const { ts, element } of seconds) {
        const hits = hitsAt(ts).filter(h => h.type === 'normal');
        if (states.has(ts) || !hits.length) continue;
        const reachable = [1, multiplier].filter(m => hits.every(h => {
          const r = originalsWith(h, element, m);
          return !r.known || (r.originals.length > 0 && !r.intermediateToleranceUsed);
        }));
        if (reachable.length === 1) states.set(ts, reachable[0]);
      }
      propagate();
      const decided = [...states.keys()].sort((a, b) => a - b);
      const nearestState = ts => states.get(decided.reduce((a, b) => (Math.abs(b - ts) < Math.abs(a - ts) ? b : a)));
      for (const { stages } of links) {
        if (!states.has(stages[0])) states.set(stages[0], nearestState(stages[0]));
        propagate();
      }
      for (const h of server.hits) {
        if (!h.aaManaLine) h.justiceBonus = states.has(h.ts) ? states.get(h.ts) : nearestState(h.ts);
      }
    }
    context.weaponDeathPierce = pierceBefore;
    SessionContext.invalidateReversalCache(context);
    return Object.assign(summary, { decided: states.size, source: found ? 'inferred_by_second' : 'no_evidence' });
  }

  function resolvePaladinAaWithJustice(turns, resolved, facts, context) {
    if (context.vocation !== 'paladin' || !anotherMonkInChat(facts.local)) return resolved;
    const live = turns.filter(t => t.hits.length);
    return resolved.map((result, i) => {
      const turn = live[i];
      if (result.status === 'resolved' || turn.partialEdge) return result;
      const consumed = CONSUMED_ACTION_KEYS.map(key => [key, context[key]]);
      const restoreConsumed = () => { for (const [key, set] of consumed) context[key] = set && new Set(set); };
      for (const multiplier of VIRTUE_OF_JUSTICE_MULTIPLIERS) {
        for (let count = turn.hits.length; count >= JUSTICE_MIN_SECONDS; count--) {
          turn.hits.forEach((h, n) => { h.justiceBonus = n < count ? multiplier : 1; });
          restoreConsumed();
          const retry = resolveTurn(turn, facts, context);
          const arrow = retry.status === 'resolved' && retry.components.find(c => c.comp === 'arrow');
          if (arrow && arrow.leech && arrow.leech.usable && arrow.leech.ok
            && arrow.hits.filter(h => !h.virtual).length === count && arrow.hits.every(h => h.virtual || h.justiceBonus === multiplier)) return retry;
        }
      }
      for (const h of turn.hits) h.justiceBonus = 1;
      restoreConsumed();
      return resolveTurn(turn, facts, context);
    });
  }

  function resolveWithLoneLeech(turns, resolved, facts, context) {
    const out = resolved.map(result => {
      if (result.status === 'resolved') return result;
      const turn = turns.find(t => t.id === result.id);
      if (!turn || turn.partialEdge) return result;
      const consumed = CONSUMED_ACTION_KEYS.map(key => [key, context[key]]);
      const restoreConsumed = () => { for (const [key, set] of consumed) context[key] = set && new Set(set); };
      const attempt = lone => {
        restoreConsumed();
        context.loneLeechConfirms = lone;
        SessionContext.invalidateReversalCache(context);
        return resolveTurn(turn, facts, context);
      };
      const retry = attempt(true);
      if (retry.status !== 'resolved') { attempt(false); return result; }
      context.loneLeechConfirms = false;
      SessionContext.invalidateReversalCache(context);
      return retry;
    });
    return out.every((r, i) => r === resolved[i]) ? resolved : out;
  }

  function inferWeaponDeathPierce(serverFacts, context) {
    const result = (pierce, source, tiers, witnesses) => ({ pierce, active: pierce > 0, source, candidates: WEAPON_DEATH_PIERCE_TIERS, tiers: tiers || null, witnesses: witnesses || 0 });
    const stance = context && context.sorcererStanceSetup;
    const deathCasts = ((stance && stance.casts) || []).filter(c => c.effectiveElement === 'death');
    if (!deathCasts.length) return result(0, 'no_death_cast');
    const mainHits = ((serverFacts && serverFacts.hits) || []).filter(isMainHit);
    const seen = new Set();
    const witnesses = [];
    for (const cast of deathCasts) {
      const win = mainHits.filter(h => h.ts >= cast.ts && h.ts <= cast.ts + 1)
        .sort((a, b) => (a.seq || 0) - (b.seq || 0)).slice(1);
      for (const h of win) {
        if (seen.has(h.seq)) continue;
        if (h.overkill || creatureDiesWithoutXp(h.mob) || h.realCrit || h.onslaught || !(h.dmg > 0) || h.isPrey || h.bountyTalisman || h.perfectShot) continue;
        const post = postMultiplier(h, context);
        if (post == null) continue;
        const mods = getMobMods(h.mob, context);
        if (!mods || !(mods.deathDmgMod > 0)) continue;
        seen.add(h.seq);
        witnesses.push({ hit: h, mods });
      }
    }
    if (!witnesses.length) return result(0, 'no_death_witness');
    const tiers = WEAPON_DEATH_PIERCE_TIERS.map(tier => {
      const bad = witnesses.filter(({ hit, mods }) => !bonusAwareReachable(hit,
        effectiveMod(+mods.deathDmgMod, pierceForElement('death', hit, context) + tier, perkPierceForElement('death', hit, context) + tier),
        mitigationMultiplier(mods, context), +mods.mitigation || 0, context));
      return {
        tier,
        contradictions: bad.length,
        mobs: new Set(bad.map(b => normalizeName(b.hit.mob))).size,
        seconds: new Set(bad.map(b => b.hit.ts)).size,
      };
    });
    const corroborated = t => t.contradictions >= WEAPON_DEATH_PIERCE_MIN_CONTRADICTIONS
      && t.mobs >= WEAPON_DEATH_PIERCE_MIN_MOBS && t.seconds >= WEAPON_DEATH_PIERCE_MIN_SECONDS;
    const perk = tiers.find(t => t.tier > 0);
    const none = tiers.find(t => t.tier === 0);
    if (perk.contradictions === 0 && corroborated(none)) return result(perk.tier, 'exact_reachability_of_death_hits', tiers, witnesses.length);
    return result(0, perk.contradictions === 0 && none.contradictions === 0 ? 'no_discriminating_evidence' : 'abstain_not_unique', tiers, witnesses.length);
  }

  const WEAPON_ELEMENT_PIERCE_TIERS = Object.freeze({
    sorcerer: Object.freeze({ energy: Object.freeze([0, 0.02, 0.04, 0.06]), fire: Object.freeze([0, 0.04]) }),
    druid: Object.freeze({ earth: Object.freeze([0, 0.02, 0.04, 0.06]), ice: Object.freeze([0, 0.04]) }),
  });

  function inferWeaponElementPierce(serverFacts, localFacts, context) {
    const byVocation = WEAPON_ELEMENT_PIERCE_TIERS[context && context.vocation] || null;
    const out = { pierce: {}, elements: {}, source: byVocation ? 'tested' : 'vocation_without_element_pierce' };
    if (!byVocation) return out;
    const stance = context.sorcererStanceSetup;
    const stanceCasts = (stance && stance.casts) || [];
    const spellCasts = (localFacts && localFacts.spellCasts) || [];
    const mainHits = ((serverFacts && serverFacts.hits) || []).filter(isMainHit);
    for (const [element, candidates] of Object.entries(byVocation)) {
      const key = ELEMENT_KEYS[element];
      const effectiveElement = c => { const st = stanceCasts.find(x => x.ts === c.ts && x.text === c.text); return (st && st.effectiveElement) || (c.profile && c.profile.element); };
      const casts = spellCasts.filter(c => c.type === 'attack' && effectiveElement(c) === element);
      if (!casts.length) { out.elements[element] = { pierce: 0, source: 'no_cast', candidates }; continue; }
      const seen = new Set();
      const witnesses = [];
      for (const cast of casts) {
        const win = mainHits.filter(h => h.ts >= cast.ts && h.ts <= cast.ts + 1)
          .sort((a, b) => (a.seq || 0) - (b.seq || 0)).slice(1);
        for (const h of win) {
          if (seen.has(h.seq)) continue;
          if (h.overkill || creatureDiesWithoutXp(h.mob) || h.realCrit || h.onslaught || !(h.dmg > 0) || h.isPrey || h.bountyTalisman || h.perfectShot) continue;
          const post = postMultiplier(h, context);
          if (post == null) continue;
          const mods = getMobMods(h.mob, context);
          if (!mods || !(mods[key] > 0)) continue;
          seen.add(h.seq);
          witnesses.push({ hit: h, mods });
        }
      }
      if (!witnesses.length) { out.elements[element] = { pierce: 0, source: 'no_witness', candidates }; continue; }
      const tiers = candidates.map(tier => {
        const bad = witnesses.filter(({ hit, mods }) => !bonusAwareReachable(hit,
          effectiveMod(+mods[key], pierceForElement(element, hit, context) + tier, perkPierceForElement(element, hit, context) + tier),
          mitigationMultiplier(mods, context), +mods.mitigation || 0, context));
        return { tier, contradictions: bad.length, mobs: new Set(bad.map(b => normalizeName(b.hit.mob))).size, seconds: new Set(bad.map(b => b.hit.ts)).size };
      });
      const none = tiers.find(t => t.tier === 0);
      const clean = tiers.filter(t => t.tier > 0 && t.contradictions === 0);
      const corroborated = none.contradictions >= WEAPON_DEATH_PIERCE_MIN_CONTRADICTIONS
        && none.mobs >= WEAPON_DEATH_PIERCE_MIN_MOBS && none.seconds >= WEAPON_DEATH_PIERCE_MIN_SECONDS;
      let pierce = 0, source;
      if (corroborated && clean.length === 1) { pierce = clean[0].tier; source = 'exact_reachability'; }
      else if (none.contradictions === 0) source = 'no_discriminating_evidence';
      else source = 'abstain_not_unique';
      if (pierce > 0) out.pierce[element] = pierce;
      out.elements[element] = { pierce, source, candidates, tiers, witnesses: witnesses.length };
    }
    return out;
  }

  function inferWeaponPhysicalPierce(turns, facts, context) {
    const inactive = source => ({ pierce: 0, active: false, source, tiers: WEAPON_PHYSICAL_PIERCE_TIERS, corroboration: null });
    if (!context || !context.isRp) return inactive('vocation_not_paladin');
    if (context.aaElement !== 'physical') return inactive('aa_element_not_physical');
    const savedProbeState = SessionContext.enterProbeResolutionState(context);
    const previousPierce = context.weaponPhysicalPierce;
    const previousPreassigned = context.preassignedGrenadeCasts;
    try {
      const assignments = WEAPON_PHYSICAL_PIERCE_TIERS.map(tier => {
        context.weaponPhysicalPierce = tier;
        SessionContext.invalidateReversalCache(context);
        const probeTurns = (turns || []).map(t => Object.assign({}, t, {
          hits: (t.hits || []).map(h => Object.assign({}, h, { omegaActive: false })),
        }));
        return buildGrenadeCastAssignments(probeTurns, facts, context);
      });
      context.weaponPhysicalPierce = previousPierce;
      SessionContext.invalidateReversalCache(context);
      context.preassignedGrenadeCasts = new Map(
        [...(assignments[0] || [])].filter(([cast, ts]) => assignments[1] && assignments[1].get(cast) === ts),
      );

      const evidence = [];
      for (const input of turns || []) {
        const turn = Object.assign({}, input, {
          hits: (input.hits || []).map(h => Object.assign({}, h, { omegaActive: false })),
        });
        const actions = actionsNearTurn(turn, facts, context);
        turn.actions = actions;
        if (actions.spellCasts.length !== 1 || actions.runeUses.length || actions.grenadeCasts.length) continue;
        if (turn.hits.some(h => h.lowBlow)) continue;

        const supportModes = block => {
          block.action = chooseActionForComponent(block.comp, block.hits, actions);
          if (!validateCritHomogeneity(block).ok) return [];
          const result = (gravSanModesForTurnBlock(block, context, turn) || []).filter(mode => withGravSanBlockMode(context, block, mode, () => {
            const verdict = validateLeechBlock(block, context, turn);
            const clean = block.hits.filter(h => !h.overkill && !h.virtual && !h.zeroDamageDodge);
            const channels = clean.flatMap(h => ['life', 'mana'].map(channel => ({
              observed: channel === 'life' ? h.lifeLeech : h.manaLeech,
              fit: observedLeechAcceptsN(h, context.leechSetup, block.hits.length, channel, block, context),
            })));
            return verdict.ok
              && !verdict.virtualZeroHits?.length
              && channels.some(x => x.observed > 0 && x.fit.usable && x.fit.ok)
              && !channels.some(x => x.fit.tooHigh);
          }));
          return result;
        };

        if (['arrow', 'spell'].some(comp =>
          supportModes(candidateFromShape(turn, [comp], [turn.hits.length]).components[0]).length,
        )) continue;

        const cuts = [];
        for (let n = 1; n < turn.hits.length; n++) {
          const candidate = candidateFromShape(turn, ['arrow', 'spell'], [n, turn.hits.length]);
          const modes = candidate.components.map(supportModes);
          if (modes.every(m => m.length)) cuts.push({ components: candidate.components, modes, n });
        }
        if (!cuts.length) continue;

        let chosen = cuts[0];
        if (cuts.length > 1) {
          chosen = {
            components: [cuts[0].components[0]],
            modes: [[...new Set(cuts.flatMap(c => c.modes[0]))]],
          };
        }
        for (let i = 0; i < chosen.components.length; i++) {
          const block = chosen.components[i];
          if (block.comp !== 'arrow' && block.action?.profile?.element !== 'physical') continue;
          const hits = block.hits.filter(h => !h.overkill && !h.isPrey && !h.virtual && !h.zeroDamageDodge && h.dmg != null);
          const mobs = new Set(hits.map(h => normalizeName(h.mob)).filter(Boolean));
          if (hits.length < WEAPON_PIERCE_MIN_BLOCK_HITS || mobs.size < WEAPON_PIERCE_MIN_BLOCK_MOBS) continue;
          const tests = WEAPON_PHYSICAL_PIERCE_TIERS.map(tier => {
            context.weaponPhysicalPierce = tier;
            SessionContext.invalidateReversalCache(context);
            return chosen.modes[i].some(mode => withGravSanBlockMode(context, block, mode, () =>
              withPierceTieProbe(context, () => validatePhysicalBlock(Object.assign({}, block, { hits }), context).ok),
            ));
          });
          evidence.push({ ts: turn.ts, hits: hits.length, mobs, tests });
        }
      }

      if (evidence.length < WEAPON_PIERCE_MIN_BLOCKS) return inactive('insufficient_eligible_blocks');
      const evaluations = WEAPON_PHYSICAL_PIERCE_TIERS.map((tier, index) => ({
        tier,
        measured: evidence.length,
        empty: evidence.filter(e => !e.tests[index]),
        qualifies: evidence.every(e => e.tests[index]),
      }));
    const qualifying = evaluations.filter(e => e.qualifies);
    if (qualifying.length !== 1) {
      return inactive(qualifying.length === 0 ? 'no_tier_without_empty_block' : 'ambiguous_no_discriminating_evidence');
    }
    const chosen = qualifying[0];
    if (!(chosen.tier > 0)) return inactive('baseline_tier_selected');

    const baseline = evaluations.find(e => e.tier === 0);
    const unlocked = baseline ? baseline.empty.filter(e => e.tests[1]) : [];
    const corroboration = {
      blocks: unlocked.length,
      turns: new Set(unlocked.map(b => b.ts)).size,
      mobs: new Set(unlocked.flatMap(b => Array.from(b.mobs))).size,
      eligibleBlocks: evidence.length,
    };
    return {
      pierce: chosen.tier,
      active: true,
      source: 'evidence_unique_tier_without_empty_physical_block',
      tiers: WEAPON_PHYSICAL_PIERCE_TIERS,
      corroboration,
    };
    } finally {
      context.weaponPhysicalPierce = previousPierce;
      context.preassignedGrenadeCasts = previousPreassigned;
      SessionContext.exitProbeResolutionState(context, savedProbeState);
    }
  }

  function charmWitnessLevels(values) {
    const counts = new Map();
    for (const v of values) counts.set(v, (counts.get(v) || 0) + 1);
    return [...counts.entries()]
      .filter(([, n]) => n >= CHARM_WITNESS_MIN_PROCS)
      .map(([value]) => value)
      .sort((a, b) => a - b);
  }

  function combatMasteryLadderForLevels(levels) {
    if (!levels || levels.length < COMBAT_MASTERY_MIN_LEVELS) return null;
    const base = levels[0];
    if (!(base > 0)) return null;
    let best = null;
    for (const step of COMBAT_MASTERY_STEPS) {
      const ceiling = combatMasteryCeiling(step);
      const onGrid = levels.filter(value => {
        if (value / base > ceiling) return false;
        const n = Math.round((value / base - 1) / step);
        if (n < 0 || n > COMBAT_MASTERY_MAX_STEPS) return false;
        return value >= Math.floor(base * (1 + step * n) + 1e-9) && value < (base + 1) * (1 + step * n);
      });
      if (onGrid.length < COMBAT_MASTERY_MIN_LEVELS) continue;
      if (!best || onGrid.length >= best.onGrid.length) best = { step, ceiling, base, onGrid };
    }
    return best;
  }

  function inferCombatMasteryLadder(serverFacts, context) {
    const windows = (context && context.gravSanSetup && context.gravSanSetup.windows) || [];
    const events = (serverFacts && serverFacts.events) || [];
    const byKey = new Map();
    for (const ev of events) {
      const witness = omegaCharmWitness(ev, windows, context);
      if (!witness) continue;
      const { sig, element } = witness;
      const mob = normalizeName(ev.mob);
      if (!mob) continue;
      const ew = /expose weakness/i.test(ev.rawLine || '');
      const amp = !!ev.elementalAmplification;
      const stance = knightStanceAtTs(context, ev.ts);
      const key = mob + '|' + sig + '|' + element + '|' + (ew ? 1 : 0) + '|' + (amp ? 1 : 0) + '|' + stance;
      if (!byKey.has(key)) byKey.set(key, { mob, charm: sig, element, ew, amp, stance, values: [], wholeProcs: [] });
      byKey.get(key).values.push(ev.dmg);
      if (!ev.killedTarget) byKey.get(key).wholeProcs.push(ev.dmg);
    }

    const witnessRows = [...byKey.values()].filter(r => r.values.length >= CHARM_WITNESS_MIN_PROCS);
    const repeatedLadder = witnessRows.some(r => combatMasteryLadderForLevels(charmWitnessLevels(r.values)));
    const rows = [];
    for (const r of witnessRows) {
      const levels = charmWitnessLevels(r.values);
      const ladder = combatMasteryLadderForLevels(repeatedLadder ? levels : [...new Set(r.wholeProcs)].sort((a, b) => a - b));
      if (!levels.length && !ladder) continue;
      rows.push({
        mob: r.mob, charm: r.charm, element: r.element, ew: r.ew, amp: r.amp, stance: r.stance,
        n: r.values.length, levels, ladder: !!ladder,
        step: ladder ? ladder.step : null,
        span: levels.length > 1 ? levels[levels.length - 1] / levels[0] : 1,
      });
    }

    const ladders = rows.filter(r => r.ladder);
    if (!ladders.length) {
      return { active: false, step: null, ceiling: null, rows, source: rows.length ? 'no_ladder_in_charm_witness' : 'no_charm_witness_rows' };
    }
    const step = ladders.reduce((acc, r) => Math.max(acc, r.step), 0);
    return { active: true, step, ceiling: combatMasteryCeiling(step), rows, ladderRows: ladders.length, source: 'ladder_in_charm_witness' };
  }

  function oneSidedFisherTail(kills, procs, otherKills, otherProcs, lower) {
    const logFactorial = n => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
    const total = procs + otherProcs, killed = kills + otherKills;
    const prob = x => Math.exp(logFactorial(procs) + logFactorial(otherProcs) + logFactorial(killed) + logFactorial(total - killed)
      - logFactorial(x) - logFactorial(procs - x) - logFactorial(killed - x) - logFactorial(otherProcs - killed + x) - logFactorial(total));
    let p = 0;
    for (let x = Math.max(0, killed - otherProcs); x <= Math.min(procs, killed); x++) {
      if (lower ? x <= kills : x >= kills) p += prob(x);
    }
    return p;
  }

  function inferAlphaPerk(rows, procsByRow, events, ladder, context) {
    const xpTs = events.filter(e => e.kind === 'xp').map(e => e.ts);
    const precedesKill = ts => xpTs.some(t => t >= ts && t - ts <= ALPHA_KILL_FOLLOW_SECONDS);
    const fallbackValues = NATURAL_ALPHA_BONUS.filter(v => !NATURAL_OMEGA_BONUS.includes(v));
    const levels = [];
    for (const r of rows) {
      if (r.baseLevel == null) continue;
      const procs = procsByRow.get(r.key) || [];
      for (const L of r.levels) {
        if (L.value <= r.baseLevel) continue;
        if (ladder && ladder.active && L.value / r.baseLevel <= ladder.ceiling) continue;
        const classMultiplier = r.witness === 'ratio' ? null : bestiaryClassMultiplierForHit({ mob: r.mob }, context);
        const fits = ALPHA_BONUS_CANDIDATES.filter(a => (r.witness === 'ratio'
          ? inFloorProductInterval(L.value, r.baseLevel, 1 + a)
          : exactCharmDamageCandidates(r.mob, r.element, r.ew, r.amp, r.stance, context, 0, classMultiplier, context, 1 + a).includes(L.value)));
        if (!fits.length) continue;
        const atLevel = procs.filter(p => p.dmg === L.value);
        const others = procs.filter(p => p.dmg !== L.value && !p.killedTarget);
        const kills = atLevel.filter(p => precedesKill(p.ts)).length;
        const otherKills = others.filter(p => precedesKill(p.ts)).length;
        let verdict = 'undecided';
        if (atLevel.length >= OMEGA_WITNESS_MIN_PROCS && others.length) {
          if (oneSidedFisherTail(kills, atLevel.length, otherKills, others.length, true) < ALPHA_KILL_SIGNIFICANCE) verdict = 'alpha';
          else if (oneSidedFisherTail(kills, atLevel.length, otherKills, others.length, false) < ALPHA_KILL_SIGNIFICANCE) verdict = 'omega';
        }
        const accepted = verdict === 'alpha' ? fits : verdict === 'undecided' ? fits.filter(a => fallbackValues.includes(a)) : [];
        levels.push({ key: r.key, mob: r.mob, charm: r.charm, level: L.value, base: r.baseLevel, fits, verdict, kills, procs: atLevel.length, otherKills, otherProcs: others.length, accepted });
      }
    }
    const acceptedByRow = new Map();
    for (const l of levels) {
      if (!l.accepted.length) continue;
      const own = acceptedByRow.get(l.key) || new Set();
      for (const v of l.accepted) own.add(v);
      acceptedByRow.set(l.key, own);
    }
    let values = null;
    for (const own of acceptedByRow.values()) values = values ? values.filter(v => own.has(v)) : [...own];
    let bonus = null;
    if (values && values.length === 1) bonus = values[0];
    else if (values && values.length > 1) {
      const naturals = values.filter(v => NATURAL_ALPHA_BONUS.includes(v));
      if (naturals.length === 1) bonus = naturals[0];
    }
    const claimed = new Set(bonus == null ? [] : levels.filter(l => l.accepted.includes(bonus)).map(l => l.key + '|' + l.level));
    const source = bonus != null ? 'confirmed_by_charm_damage_and_kills' : values && values.length ? 'alpha_value_ambiguous' : 'no_alpha_level';
    return { active: bonus != null, bonus, multiplier: bonus != null ? Math.round((1 + bonus) * 10000) / 10000 : 1, candidates: values, levels, claimed, source };
  }

  function inferOmegaPerk(serverFacts, context) {
    const ladder = context && context.combatMasteryLadder;
    const windows = (context && context.gravSanSetup && context.gravSanSetup.windows) || [];
    const events = (serverFacts && serverFacts.events) || [];
    const byKey = new Map();
    for (const ev of events) {
      const witness = omegaCharmWitness(ev, windows, context);
      if (!witness) continue;
      const { sig, element, ratio } = witness;
      const mob = normalizeName(ev.mob);
      if (!mob) continue;
      const ew = /expose weakness/i.test(ev.rawLine || '');
      const amp = !!ev.elementalAmplification;
      const stance = knightStanceAtTs(context, ev.ts);
      const key = mob + '|' + sig + '|' + element + '|' + (ew ? 1 : 0) + '|' + (amp ? 1 : 0) + '|' + stance;
      if (!byKey.has(key)) byKey.set(key, { key, mob, charm: sig, element, ratio, ew, amp, stance, values: [], procs: [] });
      byKey.get(key).values.push(ev.dmg);
      byKey.get(key).procs.push(ev);
    }
    if (!byKey.size) return { active: false, multiplier: 1, source: 'no_elemental_charm_evidence_outside_grav_san', rows: [] };

    const rows = [];
    for (const r of byKey.values()) {
      if (r.values.length < OMEGA_WITNESS_MIN_PROCS) continue;
      const counts = new Map();
      for (const v of r.values) counts.set(v, (counts.get(v) || 0) + 1);
      const levels = [...counts.entries()]
        .filter(([, n]) => n >= OMEGA_WITNESS_MIN_PROCS)
        .map(([value, n]) => ({ value, n }))
        .sort((a, b) => a.value - b.value);

      let expected = null;
      let anchor = null;
      if (r.ratio) {
        anchor = levels[0] || null;
      } else {
        const mods = getMobMods(r.mob, context);
        if (!mods || !(mods.hitpoints > 0)) continue;
        const key = ELEMENT_KEYS[r.element];
        if (!key || !(mods[key] > 0)) continue;
        const state = { exposeWeakness: r.ew, elementalAmplification: r.amp };
        const mod = effectiveMod(+mods[key], pierceForElement(r.element, state, context), perkPierceForElement(r.element, state, context));
        const mit = mitigationMultiplier(mods, context);
        const classMultiplier = bestiaryClassMultiplierForHit({ mob: r.mob }, context);
        const stanceMultiplier = knightStanceMultiplierForStance(r.stance);
        expected = mods.hitpoints * 0.05 * mit * mod * classMultiplier * stanceMultiplier;
        if (!(expected > 0)) continue;
        anchor = levels.find(L => exactCharmDamageCandidates(r.mob, r.element, r.ew, r.amp, r.stance, context, 0, classMultiplier, context).includes(L.value)) || null;
      }
      const row = {
        key: r.key, mob: r.mob, charm: r.charm, element: r.element, ew: r.ew, amp: r.amp, stance: r.stance,
        witness: r.ratio ? 'ratio' : 'formula',
        n: r.values.length, expected, levels,
        baseLevel: anchor ? anchor.value : null, omegaLevel: null,
      };
      row.fits = [];
      if (anchor) {
        if (ladder && ladder.active) {
          for (const v of NATURAL_OMEGA_BONUS) {
            const q = 1 + v;
            const omegas = levels.filter(L => {
              if (L.value === anchor.value) return false;
              const ratio = L.value / anchor.value;
              if (ratio <= ladder.ceiling) return false;
              for (let n = 0; n <= COMBAT_MASTERY_MAX_STEPS; n++) {
                const wanted = anchor.value * (1 + ladder.step * n) * q;
                if (L.value >= Math.floor(wanted + 1e-9) && L.value < (anchor.value + 1) * (1 + ladder.step * n) * q) return true;
              }
              return false;
            });
            for (const omega of omegas) row.fits.push({ v, level: omega.value });
          }
        } else {
          const classMultiplier = bestiaryClassMultiplierForHit({ mob: r.mob }, context);
          for (const v of OMEGA_BONUS_CANDIDATES) {
            const q = 1 + v;
            const exact = r.ratio ? null : exactCharmDamageCandidates(r.mob, r.element, r.ew, r.amp, r.stance, context, 0, classMultiplier, context, q);
            const omegas = levels.filter(L => L.value !== anchor.value && (r.ratio ? inFloorProductInterval(L.value, anchor.value, q) : exact.includes(L.value)));
            for (const omega of omegas) row.fits.push({ v, level: omega.value });
          }
        }
      }
      rows.push(row);
    }

    const alpha = inferAlphaPerk(rows, new Map([...byKey.values()].map(r => [r.key, r.procs])), events, ladder, context);
    for (const r of rows) {
      r.fits = r.fits.filter(f => !alpha.claimed.has(r.key + '|' + f.level))
        .filter((f, i, all) => all.findIndex(x => x.v === f.v) === i);
    }
    const withAlpha = result => Object.assign(result, { alpha });
    const anchored = rows.filter(r => r.witness === 'formula' && r.baseLevel != null);
    const withFits = rows.filter(r => r.fits && r.fits.length);
    let values = null;
    for (const r of withFits) {
      const own = r.fits.map(f => f.v);
      values = values ? values.filter(v => own.includes(v)) : own;
    }
    let chosen = null;
    if (values && values.length === 1) chosen = values[0];
    else if (values && values.length > 1) {
      const naturals = values.filter(v => NATURAL_OMEGA_BONUS.includes(v));
      if (naturals.length === 1) chosen = naturals[0];
    }
    if (chosen != null) {
      for (const r of withFits) {
        const f = r.fits.find(x => x.v === chosen);
        r.omegaLevel = f.level; r.ratio = f.level / r.baseLevel;
      }
    }
    const confirmed = rows.filter(r => r.omegaLevel != null);
    if (confirmed.length) {
      return withAlpha({ active: true, multiplier: Math.round((1 + chosen) * 10000) / 10000, bonus: chosen, candidates: values, source: 'confirmed_by_charm_damage', rows, confirmedRows: confirmed.length, anchoredRows: anchored.length });
    }
    if (values && values.length) {
      return withAlpha({ active: false, multiplier: 1, source: 'omega_value_ambiguous', candidates: values, rows, anchoredRows: anchored.length });
    }
    if (alpha.active) {
      return withAlpha({ active: false, multiplier: 1, source: 'level_above_base_is_alpha', rows, anchoredRows: anchored.length });
    }
    if (ladder && ladder.active) {
      return withAlpha({ active: false, multiplier: 1, source: 'combat_mastery_ladder_without_level_above_ceiling', rows, anchoredRows: anchored.length, ladderStep: ladder.step });
    }
    if (!anchored.length) return withAlpha({ active: false, multiplier: 1, source: 'no_anchored_charm_witness_row', rows });
    return withAlpha({ active: false, multiplier: 1, source: 'charm_witness_without_omega_level', rows, anchoredRows: anchored.length });
  }

  const OMEGA_PAIR_TOLERANCE = 1.5;
  const OMEGA_PAIR_MIN_DAMAGE = 200;
  const OMEGA_PAIR_MIN_MOBS = 2;

  const ELITE_PAIR_TOLERANCE = 0.008;
  const ELITE_PAIR_MIN_DAMAGE = 150;

  function singleElementSeconds(server, local, context) {
    const bySecond = new Map();
    const add = (ts, element) => { if (!bySecond.has(ts)) bySecond.set(ts, new Set()); bySecond.get(ts).add(element); };
    if (context.vocation === 'sorcerer' || context.vocation === 'druid') {
      const stanceCasts = (context.sorcererStanceSetup && context.sorcererStanceSetup.casts) || [];
      for (const c of local.spellCasts) {
        if (c.type !== 'attack') continue;
        const stance = stanceCasts.find(x => x.ts === c.ts && x.text === c.text);
        add(c.ts, (stance && stance.effectiveElement) || (c.profile && c.profile.element));
      }
    }
    if (context.vocation === 'paladin') {
      for (const c of local.spellCasts) if (c.type === 'attack' && c.profile && c.profile.element === 'holy' && c.profile.topology === 'area') add(c.ts, 'holy');
    }
    for (const r of server.runeUses) add(r.ts, r.profile && r.profile.element);
    return new Map([...bySecond].filter(([, els]) => els.size === 1 && ELEMENT_KEYS[[...els][0]] && ![...els].includes('physical')).map(([ts, els]) => [ts, [...els][0]]));
  }

  function inferBountyEliteWindow(server, local, context) {
    const elements = singleElementSeconds(server, local, context);
    const byTs = new Map();
    for (const h of server.hits.filter(isMainHit)) {
      if (!elements.has(h.ts) || h.overkill || h.isPrey || h.onslaught || h.perfectShot || !(h.dmg >= ELITE_PAIR_MIN_DAMAGE)) continue;
      if (!byTs.has(h.ts)) byTs.set(h.ts, []);
      byTs.get(h.ts).push(h);
    }
    const original = h => {
      const r = elementalOriginalCandidates(h, elements.get(h.ts), context);
      return r && r.known && r.originals.length ? r.originals[r.originals.length >> 1] : null;
    };
    const byMob = new Map();
    for (const [ts, hits] of byTs) {
      const ordered = hits.sort((a, b) => a.seq - b.seq);
      for (let i = 0; i + 1 < ordered.length; i++) {
        const a = ordered[i], b = ordered[i + 1];
        if (a.bountyTalisman || b.bountyTalisman || normalizeName(a.mob) === normalizeName(b.mob) || !!a.realCrit !== !!b.realCrit) continue;
        const oa = original(a), ob = original(b);
        if (!oa || !ob) continue;
        for (const [h, ratio] of [[a, oa / ob], [b, ob / oa]]) {
          const mob = normalizeName(h.mob);
          if (!byMob.has(mob)) byMob.set(mob, { pairs: 0, reduced: 0, seconds: new Set(), normal: new Set() });
          const row = byMob.get(mob);
          row.pairs++;
          if (Math.abs(ratio - BOUNTY_ELITE_MULTIPLIER) <= ELITE_PAIR_TOLERANCE) { row.reduced++; row.seconds.add(ts); }
          else if (Math.abs(ratio - 1) <= ELITE_PAIR_TOLERANCE) row.normal.add(ts);
        }
      }
    }
    const proven = [...byMob].filter(([, r]) => r.reduced * 2 > r.pairs && r.seconds.size >= OMEGA_WITNESS_MIN_PROCS);
    if (proven.length !== 1) return null;
    const [mob, row] = proven[0];
    const active = [...row.seconds, ...server.hits.filter(h => h.bountyTalisman && normalizeName(h.mob) === mob).map(h => h.ts)];
    const first = Math.min(...active), last = Math.max(...active);
    const normal = [...row.normal];
    return {
      mob,
      from: normal.some(ts => ts < first) ? first : Math.min(first, server.hits[0].ts),
      to: normal.some(ts => ts > last) ? last : Math.max(last, server.hits[server.hits.length - 1].ts),
      pairs: row.pairs, reduced: row.reduced, seconds: row.seconds.size,
    };
  }

  function applyEliteBountyDamage(server, local, context) {
    if (context.bountyTalismanSetup.damage.confidence !== 'unknown') return;
    const marked = server.hits.filter(h => h.bountyTalisman);
    if (!marked.length) return;
    const damage = inferEliteDamageFromPairs(server, local, context);
    if (!damage) return;
    context.bountyTalismanSetup = Object.assign({}, context.bountyTalismanSetup, { damage });
    const mobs = new Set(marked.map(h => normalizeName(h.mob)));
    if (!context.bountyEliteWindow && mobs.size === 1) {
      context.bountyEliteWindow = { mob: [...mobs][0], from: marked[0].ts, to: marked[marked.length - 1].ts };
    }
  }

  function inferEliteDamageFromPairs(server, local, context) {
    const elements = singleElementSeconds(server, local, context);
    const byTs = new Map();
    for (const h of server.hits.filter(isMainHit)) {
      if (!elements.has(h.ts) || h.overkill || h.isPrey || h.realCrit || h.onslaught || h.perfectShot || !(h.dmg >= ELITE_PAIR_MIN_DAMAGE)) continue;
      if (!byTs.has(h.ts)) byTs.set(h.ts, []);
      byTs.get(h.ts).push(h);
    }
    const pairs = new Map();
    for (const [ts, hits] of byTs) {
      const ordered = hits.sort((a, b) => a.seq - b.seq);
      for (let i = 0; i + 1 < ordered.length; i++) {
        const [marked, control] = ordered[i].bountyTalisman ? [ordered[i], ordered[i + 1]] : [ordered[i + 1], ordered[i]];
        if (!marked.bountyTalisman || control.bountyTalisman || normalizeName(marked.mob) === normalizeName(control.mob)) continue;
        const element = elements.get(ts);
        const key = [element, elementalStateKey(marked), marked.dmg, elementalStateKey(control), control.dmg, gravSanMultiplierAtTs(context, ts, marked), marked.justiceBonus].join('|');
        if (!pairs.has(key)) pairs.set(key, { element, marked, control, count: 0, seconds: new Set() });
        const pair = pairs.get(key);
        pair.count++; pair.seconds.add(ts);
      }
    }
    const originals = (hit, element) => {
      const states = hitPerkSessionActive(context) ? [[], [hit]] : [[]];
      const out = new Set();
      for (const marked of states) {
        const r = SessionContext.withHitScopeField(context, '_omegaAssignment', { scope: new Set([hit]), marked: new Set(marked) }, () => elementalOriginalCandidates(hit, element, context));
        if (r && r.known) for (const o of r.originals) out.add(o);
      }
      return out;
    };
    const rows = [...pairs.values()].map(p => Object.assign(p, { base: originals(p.control, p.element) })).filter(p => p.base.size);
    const total = rows.reduce((n, p) => n + p.count, 0);
    const previous = context.bountyTalismanSetup;
    const ranked = [];
    const maxBonus = Math.max(0, ...rows.map(p => p.marked.dmg / p.control.dmg)) / BOUNTY_ELITE_MULTIPLIER - 1;
    try {
      for (const elite of [true, false]) {
        for (const level of bountyTalismanLevelsWithinBonus(maxBonus)) {
          context.bountyTalismanSetup = Object.assign({}, previous, { damage: Object.assign(bountyDamageFact(level, elite), { confidence: 'weak', source: 'pair_candidate' }) });
          SessionContext.invalidateReversalCache(context);
          const fits = rows.filter(p => [...originals(p.marked, p.element)].some(o => p.base.has(o)));
          ranked.push({ elite, level, fits: fits.reduce((n, p) => n + p.count, 0), seconds: new Set(fits.flatMap(p => [...p.seconds])).size });
        }
      }
    } finally {
      context.bountyTalismanSetup = previous;
      SessionContext.invalidateReversalCache(context);
    }
    ranked.sort((a, b) => b.fits - a.fits);
    const [best, second] = ranked;
    const evidence = { pairs: total, ranked: ranked.slice(0, 6) };
    context.bountyEliteEvidence = evidence;
    if (!best || !best.elite || !(best.fits * 2 > total) || best.seconds < OMEGA_WITNESS_MIN_PROCS || (second && second.fits === best.fits)) return null;
    return Object.assign(bountyDamageFact(best.level, true), { confidence: 'strong', source: 'elite_same_cast_pairs', evidenceCount: best.fits, contradictions: total - best.fits }, evidence);
  }

  const AREA_BLOCK_MIN_ANCHORS = 3;

  function inferOmegaFromAreaBlocks(server, local, context, values) {
    const elements = singleElementSeconds(server, local, context);
    const byTs = new Map();
    for (const h of server.hits.filter(isMainHit)) {
      if (!elements.has(h.ts) || h.onslaught || h.perfectShot) continue;
      if (!byTs.has(h.ts)) byTs.set(h.ts, []);
      byTs.get(h.ts).push(h);
    }
    let misfits = 0;
    const tally = new Map(values.map(v => [v, { hits: 0, seconds: new Set(), mobs: new Set() }]));
    for (const [ts, hits] of byTs) {
      if (hits.some(h => h.realCrit)) continue;
      const rows = hits.sort((a, b) => a.seq - b.seq).map(h => {
        const r = h.overkill ? null : elementalOriginalCandidates(h, elements.get(ts), context);
        return { h, originals: r && r.known ? r.originals : [] };
      });
      const count = new Map();
      rows.forEach((row, i) => { for (const o of row.originals) { if (!count.has(o)) count.set(o, []); count.get(o).push(i); } });
      let block = null;
      for (const [original, at] of count) {
        for (let a = 0; a < at.length; a++) {
          for (let b = a + AREA_BLOCK_MIN_ANCHORS - 1; b < at.length; b++) {
            const anchors = b - a + 1;
            const score = 2 * anchors - (at[b] - at[a] + 1);
            if (score > 0 && (!block || score > block.score || (score === block.score && anchors > block.anchors))) block = { original, from: at[a], to: at[b], anchors, score };
          }
        }
      }
      if (!block) continue;
      const plainMobs = new Set(rows.slice(block.from, block.to + 1).filter(r => r.originals.includes(block.original)).map(r => normalizeName(r.h.mob)));
      for (let i = block.from + 1; i < block.to; i++) {
        const row = rows[i];
        if (row.h.overkill || !row.originals.length || !plainMobs.has(normalizeName(row.h.mob)) || row.originals.some(o => Math.abs(o - block.original) <= ELEMENTAL_INTERMEDIATE_TOLERANCE)) continue;
        misfits++;
        for (const v of values) {
          const raised = o => Math.floor(o * (1 + v) + 0.5 + 1e-9);
          if (!row.originals.includes(raised(block.original)) && !row.originals.some(o => raised(o) === block.original)) continue;
          const own = tally.get(v);
          own.hits++; own.seconds.add(ts); own.mobs.add(normalizeName(row.h.mob));
        }
      }
    }
    const ranked = [...tally.entries()].sort((a, b) => b[1].hits - a[1].hits);
    context.omegaRuneEvidence = { misfits, ranked: ranked.slice(0, 5).map(([v, r]) => [v, r.hits, r.seconds.size, r.mobs.size]) };
    const [[bonus, best], second] = ranked;
    if (second && second[1].hits === best.hits) return null;
    if (!(best.hits * 2 > misfits) || best.seconds.size < OMEGA_WITNESS_MIN_PROCS || best.mobs.size < OMEGA_PAIR_MIN_MOBS) return null;
    return { active: true, multiplier: Math.round((1 + bonus) * 10000) / 10000, bonus, candidates: [bonus], source: 'confirmed_by_area_blocks', rows: [], misfits, explained: best.hits };
  }

  function inferOmegaFromSameCastPairs(serverFacts, values) {
    const maxRatio = 1 + Math.max(...NATURAL_ALPHA_BONUS) + 0.005;
    const groups = new Map();
    for (const h of ((serverFacts && serverFacts.hits) || []).filter(isMainHit)) {
      if (h.overkill || h.zeroDamageDodge || !(h.dmg >= OMEGA_PAIR_MIN_DAMAGE)) continue;
      const key = h.ts + '|' + elementalStateKey(h);
      if (!groups.has(key)) groups.set(key, { ts: h.ts, mob: normalizeName(h.mob), levels: new Set() });
      groups.get(key).levels.add(h.dmg);
    }
    let pairs = 0;
    const tally = new Map(values.map(v => [v, { pairs: 0, seconds: new Set(), mobs: new Set() }]));
    for (const g of groups.values()) {
      const levels = [...g.levels].sort((a, b) => a - b);
      for (let i = 0; i < levels.length; i++) {
        for (let j = i + 1; j < levels.length && levels[j] / levels[i] <= maxRatio; j++) {
          pairs++;
          for (const v of values) {
            if (Math.abs(levels[j] - levels[i] * (1 + v)) > OMEGA_PAIR_TOLERANCE) continue;
            const own = tally.get(v);
            own.pairs++; own.seconds.add(g.ts); own.mobs.add(g.mob);
          }
        }
      }
    }
    const [[bonus, best], second] = [...tally.entries()].sort((a, b) => b[1].pairs - a[1].pairs);
    if (second && second[1].pairs === best.pairs) return null;
    if (!(best.pairs * 2 > pairs) || best.seconds.size < OMEGA_WITNESS_MIN_PROCS || best.mobs.size < OMEGA_PAIR_MIN_MOBS) return null;
    return { active: true, multiplier: Math.round((1 + bonus) * 10000) / 10000, bonus, candidates: [bonus], source: 'confirmed_by_same_cast_pairs', rows: [], pairs, explained: best.pairs };
  }

  const FINAL_RESIDUE_MIN_DAMAGE = 20;
  const FINAL_RESIDUE_MIN_CHANCE_MISSES = 3;

  function finalResidueSurvivors(values, cls, prey) {
    const max = Math.max(...values);
    const preyFactor = prey ? 1.25 : 1;
    const complete = [];
    for (const bonus of bestiaryClassBonusCandidates(cls)) {
      const reach = new Set();
      for (let x = 1; x * preyFactor * (1 + bonus) <= max + 3; x++) reach.add(finalBonusStep(finalBonusStep(x, preyFactor), 1 + bonus));
      if (!values.every(v => reach.has(v))) continue;
      let reachable = 0;
      for (let y = 1; y <= max; y++) if (reach.has(y)) reachable++;
      complete.push({ bonus, chance: (1 - reachable / max) * values.length });
    }
    if (!prey && complete.length !== 1) return [];
    return complete.filter(c => c.chance >= FINAL_RESIDUE_MIN_CHANCE_MISSES).map(c => c.bonus);
  }

  function inferBestiaryClassBonusFromFinalResidue(serverFacts, context, prey) {
    const windows = (context && context.gravSanSetup && context.gravSanSetup.windows) || [];
    const byClass = new Map();
    for (const ev of (serverFacts && serverFacts.events) || []) {
      if (!ev || ev.kind !== 'hit' || !!ev.isPrey !== prey || ev.realCrit || ev.overkill || ev.perfectShot || ev.bountyTalisman || ev.onslaught) continue;
      if (!(ev.dmg >= FINAL_RESIDUE_MIN_DAMAGE) || isWithinAnyWindow(ev.ts, windows)) continue;
      if (knightStanceMultiplierAtTs(context, ev.ts) !== 1 || swiftFootMultiplierAtTs(context, ev.ts) !== 1) continue;
      const mods = getMobMods(ev.mob, context);
      if (!mods || !mods.bestiaryClass) continue;
      const cls = normalizeName(mods.bestiaryClass);
      if (!byClass.has(cls)) byClass.set(cls, new Set());
      byClass.get(cls).add(ev.dmg);
    }
    const perClass = [];
    for (const [cls, set] of byClass) {
      const values = [...set];
      if (prey && !values.some(v => v % 5 === 4)) continue;
      perClass.push({ class: cls, values: values.length, survivors: finalResidueSurvivors(values, cls, prey) });
    }
    const decided = perClass.filter(c => c.survivors.length === 1);
    if (decided.length !== 1) return null;
    const bonus = decided[0].survivors[0];
    return { bonus, multiplier: 1 + bonus, class: decided[0].class, source: prey ? 'confirmed_by_prey_residue' : 'confirmed_by_final_floor_residue', perClass };
  }

  function inferBestiaryClassDamageBonus(serverFacts, context) {
    const ladder = context && context.combatMasteryLadder;
    const windows = (context && context.gravSanSetup && context.gravSanSetup.windows) || [];
    const events = (serverFacts && serverFacts.events) || [];
    const charmEvents = events
      .filter(ev => ev && ev.kind === 'charm' && ev.dmg > 0 && !ev.isPrey && !ev.bountyTalisman)
      .filter(ev => !isWithinAnyWindow(ev.ts, windows))
      .filter(ev => isKnightStanceKnownAt(context, ev.ts) && swiftFootMultiplierAtTs(context, ev.ts) === 1)
      .filter(ev => charmSignature(ev) !== 'overpower')
      .map(ev => ({ ev, element: CHARM_ELEMENT_MAP[charmSignature(ev)], ew: /expose weakness/i.test(ev.rawLine || '') }))
      .filter(x => !!x.element);
    if (!charmEvents.length) return { bonus: 0, multiplier: 1, class: null, source: 'no_elemental_charm_evidence_outside_grav_san' };

    const byKey = new Map();
    for (const { ev, element, ew } of charmEvents) {
      const mob = normalizeName(ev.mob);
      if (!mob) continue;
      const amp = !!ev.elementalAmplification;
      const stance = knightStanceAtTs(context, ev.ts);
      const key = mob + '|' + element + '|' + (ew ? 1 : 0) + '|' + (amp ? 1 : 0) + '|' + stance;
      if (!byKey.has(key)) byKey.set(key, { mob, element, ew, amp, stance, values: [] });
      byKey.get(key).values.push(ev.dmg);
    }

    const rows = [];
    for (const { mob, element, ew, amp, stance, values } of byKey.values()) {
      if (values.length < 3) continue;
      const mods = getMobMods(mob, context);
      if (!mods || !mods.bestiaryClass || !(mods.hitpoints > 0)) continue;
      const key = ELEMENT_KEYS[element];
      if (!key || !(mods[key] > 0)) continue;
      const state = { exposeWeakness: ew, elementalAmplification: amp };
      const mod = effectiveMod(+mods[key], pierceForElement(element, state, context), perkPierceForElement(element, state, context));
      const mit = mitigationMultiplier(mods, context);
      const stanceMultiplier = knightStanceMultiplierForStance(stance);
      const expected = mods.hitpoints * 0.05 * mit * mod * stanceMultiplier;
      if (!(expected > 0)) continue;
      let observed = median(values);
      const levels = charmWitnessLevels(values);
      if (!(ladder && ladder.active)) {
        const anchor = levels.find(level =>
          exactCharmDamageCandidates(mob, element, ew, amp, stance, context, 0, 1, context).includes(level));
        if (anchor != null && levels.some(level => level !== anchor && NATURAL_OMEGA_BONUS.some(v => inFloorProductInterval(level, anchor, 1 + v)))) {
          observed = anchor;
        }
        if (values.filter(value => value === observed).length < 3) continue;
      }
      rows.push({ mob, element, ew, amp, stance, class: normalizeName(mods.bestiaryClass), observed, expected, ratio: observed / expected, n: values.length, levels, minLevel: levels.length ? levels[0] : null });
    }
    if (!rows.length) return { bonus: 0, multiplier: 1, class: null, source: 'no_mob_with_bestiary_class_and_hitpoints', rows };

    const allByClass = new Map();
    for (const r of rows) {
      const arr = allByClass.get(r.class) || [];
      arr.push(r);
      allByClass.set(r.class, arr);
    }

    if (ladder && ladder.active) {
      const perClass = [];
      for (const [cls, clsRows] of allByClass) {
        const voting = clsRows.filter(r => r.minLevel != null);
        if (!voting.length) { perClass.push({ class: cls, verdict: 'no_voting_row', surviving: [] }); continue; }
        let surviving = bestiaryClassBonusCandidates(cls).slice();
        for (const r of voting) {
          surviving = surviving.filter(b => Math.floor(r.expected * (1 + b) + 1e-9) <= r.minLevel);
        }
        perClass.push({
          class: cls,
          surviving,
          verdict: surviving.length === 0 ? 'no_bonus_proved' : surviving.length === 1 ? 'unique' : 'ambiguous',
          ceilings: voting.map(r => r.minLevel / r.expected),
        });
      }
      const unique = perClass.filter(p => {
        if (p.verdict !== 'unique') return false;
        return (allByClass.get(p.class) || []).some(
          r => r.element !== 'holy' && r.element !== 'physical',
        );
      });
      if (unique.length === 1) {
        const p = unique[0];
        return { bonus: p.surviving[0], multiplier: 1 + p.surviving[0], class: p.class, source: 'confirmed_by_charm_ceiling_under_ladder', rows, perClass };
      }
      return { bonus: 0, multiplier: 1, class: null, source: 'charm_ceiling_under_ladder', rows, perClass };
    }

    const classWitnessRows = rows.filter(r => r.element !== 'holy' && r.element !== 'physical');
    if (!classWitnessRows.length) {
      return {
        bonus: 0,
        multiplier: 1,
        class: null,
        source: 'no_bm_immune_bestiary_class_witness',
        rows,
      };
    }
    const byClass = new Map();
    for (const r of classWitnessRows) {
      const arr = byClass.get(r.class) || [];
      arr.push(r);
      byClass.set(r.class, arr);
    }

    let best = null;
    for (const [cls, clsRows] of byClass) {
      const scores = [0, ...bestiaryClassBonusCandidates(cls)].map(b => ({ bonus: b, multiplier: 1 + b, votes: 0, error: 0 }));
      for (const r of clsRows) {
        for (const cand of scores) {
          const expected = r.expected * cand.multiplier;
          const delta = Math.abs(r.observed - expected);
          if (exactCharmDamageCandidates(r.mob, r.element, r.ew, r.amp, r.stance, context, 0, cand.multiplier, context).includes(r.observed)) { cand.votes++; cand.error += delta; }
        }
      }
      if (scores[0].votes === clsRows.length) continue;
      scores.sort((a, b) => b.votes - a.votes || a.error - b.error);
      const top = scores[0];
      if (top && top.votes === clsRows.length && (!best || top.votes > best.votes)) {
        best = { class: cls, bonus: top.bonus, multiplier: top.multiplier, votes: top.votes, rows: clsRows };
      }
    }
    if (!best) return { bonus: 0, multiplier: 1, class: null, source: 'charm_evidence_inconclusive', rows };
    return {
      bonus: best.bonus,
      multiplier: best.multiplier,
      class: best.class,
      source: 'confirmed_by_charm_damage',
      rows: best.rows,
    };
  }

  const CRIT_WITNESS_MIN_BLOCKS = 3;

  function inferCritByComponent(labeledHits, options, context) {
    const MIN = (options && options.minSamples) || CRIT_BUCKET_MIN_SAMPLES;
    const gravSetup = context && context.gravSanSetup;
    const gravBonus = gravSetup && gravSetup.bonus > 0 ? gravSetup.bonus : 0;
    const groups = new Map();
    for (const h of labeledHits || []) {
      if (!h || h.overkill) continue;
      if (h.savageBlow) continue;
      if (h.onslaught && h.realCrit) continue;
      if (h.realCrit && isTranscendenceActiveAt(context, transcendenceTsForHit(h))) continue;
      const key = h.compKey;
      let dmg = +h.dmg || 0;
      if (!key || !(dmg > 0)) continue;
      if (h.isPrey) dmg /= 1.25;
      if (h.bountyTalisman) {
        const damage = context && context.bountyTalismanSetup && context.bountyTalismanSetup.damage;
        if (!damage || damage.confidence === 'unknown' || !(damage.multiplier > 0)) continue;
        dmg /= damage.multiplier;
      }
      if (gravBonus > 0 && h.gravSanActive !== false && gravSanHitInWindow(context, h.ts)) dmg /= 1 + gravBonus;
      if (h.onslaught && !h.realCrit) dmg /= ONSLAUGHT_DAMAGE_MULTIPLIER;
      if (!groups.has(key)) groups.set(key, new Map());
      const byStratum = groups.get(key);
      const stratum = (h.mob || '-') + '|' + (h.exposeWeakness ? 'ew' : 'no-ew');
      if (!byStratum.has(stratum)) byStratum.set(stratum, { crit: [], noncrit: [] });
      (h.realCrit ? byStratum.get(stratum).crit : byStratum.get(stratum).noncrit).push(dmg);
    }
    const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
    const median = a => {
      if (!a.length) return null;
      const s = a.slice().sort((x, y) => x - y);
      const m = s.length >> 1;
      return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
    };
    const byComponent = {};
    const evidence = {};
    const allMults = [];
    for (const [key, byStratum] of groups) {
      const ratios = [];
      let nc = 0, cr = 0;
      for (const [, b] of byStratum) {
        if (b.crit.length < MIN || b.noncrit.length < MIN) continue;
        ratios.push(mean(b.crit) / mean(b.noncrit));
        nc += b.noncrit.length; cr += b.crit.length;
      }
      if (!ratios.length) continue;
      const mult = median(ratios);
      byComponent[key] = mult;
      evidence[key] = { multiplier: mult, strata: ratios.length, spread: ratios.length > 1 ? Math.max.apply(null, ratios) - Math.min.apply(null, ratios) : 0, noncrit: nc, crit: cr };
      allMults.push(mult);
    }
    const fallback = median(allMults) || 1;
    return { byComponent, fallback, evidence, source: allMults.length ? 'bucket_mean_ratio' : 'no_bucket_samples' };
  }

  function lowBlowAutoAttackWitnesses(turns) {
    const blocks = [];
    for (const turn of turns) {
      const hits = turn.hits.filter(h => isMainHit(h) && !h.zeroDamageDodge);
      const charmed = h => h.lowBlow && h.realCrit;
      const first = hits.findIndex(charmed);
      if (first < 0) continue;
      const mob = hits[first].mob;
      const nextAttack = hits.findIndex((h, i) => i > first && h.mob === mob && !charmed(h));
      if (nextAttack < 0 || hits.slice(0, first).some(h => h.mob === mob)) continue;
      const last = hits.slice(0, nextAttack).findLastIndex(charmed);
      const block = hits.slice(0, last + 1);
      const shown = block.filter(h => !h.overkill);
      if (!shown.some(charmed) || !shown.some(h => !h.realCrit) || shown.some(h => h.realCrit && !h.lowBlow)) continue;
      blocks.push(block);
    }
    return blocks;
  }

  function measureAutoAttackCrit(turns, context) {
    const setup = context.critSetup;
    const estimate = setup && setup.byComponent && setup.byComponent.physical;
    if (context.vocation !== 'paladin' || context.aaElement !== 'physical' || !(estimate > 1)) return null;
    const blocks = lowBlowAutoAttackWitnesses(turns);
    if (blocks.length < CRIT_WITNESS_MIN_BLOCKS) return null;
    const closing = k => {
      const scoped = Object.create(context);
      scoped.critSetup = Object.assign({}, setup, { byComponent: Object.assign({}, setup.byComponent, { physical: k }) });
      SessionContext.invalidateReversalCache(context);
      return blocks.filter(hits => {
        const check = validatePhysicalBlock({ comp: 'arrow', hits }, scoped);
        return check.ok && check.known >= 2 && !check.physicalToleranceUsed;
      }).length;
    };
    const current = closing(estimate);
    let best = [];
    let bestCount = 0;
    for (let step = 260; step <= 520; step++) {
      const k = step / 200;
      const count = closing(k);
      if (count > bestCount) { best = [k]; bestCount = count; } else if (count === bestCount) best.push(k);
    }
    SessionContext.invalidateReversalCache(context);
    if (bestCount - current < CRIT_WITNESS_MIN_BLOCKS) return null;
    const known = Object.keys(setup.byComponent).filter(key => key !== 'physical').map(key => setup.byComponent[key]);
    const shared = best.filter(k => known.includes(k));
    return (shared.length ? shared : best).reduce((a, b) => (Math.abs(b - estimate) < Math.abs(a - estimate) ? b : a));
  }

  function applyMeasuredAutoAttackCrit(turns, context) {
    const measured = measureAutoAttackCrit(turns, context);
    if (measured == null) return;
    const byComponent = Object.assign({}, context.critSetup.byComponent, { physical: measured });
    SessionContext.replaceSetup(context, { critSetup: Object.assign({}, context.critSetup, { byComponent }) });
    SessionContext.invalidateReversalCache(context);
  }

  function inferCoarseGlobalCrit(hits) {
    const byMob = new Map();
    for (const h of hits || []) {
      if (!isMainHit(h) || h.overkill || h.isPrey || h.bountyTalisman) continue;
      if (h.savageBlow) continue;
      const d = +h.dmg || 0; if (!(d > 0)) continue;
      const mob = normalizeName(h.mob);
      if (!byMob.has(mob)) byMob.set(mob, { crit: [], noncrit: [] });
      (h.realCrit ? byMob.get(mob).crit : byMob.get(mob).noncrit).push(d);
    }
    const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
    const ratios = [];
    for (const [, b] of byMob) if (b.crit.length >= CRIT_BUCKET_MIN_SAMPLES && b.noncrit.length >= CRIT_BUCKET_MIN_SAMPLES) ratios.push(mean(b.crit) / mean(b.noncrit));
    if (!ratios.length) return 1;
    ratios.sort((a, b) => a - b);
    const m = ratios.length >> 1;
    const med = ratios.length % 2 ? ratios[m] : (ratios[m - 1] + ratios[m]) / 2;
    return Math.min(Math.max(med, 1), CRIT_BOOTSTRAP_MAX);
  }

  function labeledHitsFromTurns(resolvedTurns) {
    const out = [];
    for (const t of resolvedTurns || []) {
      for (const comp of (t && t.components) || []) {
        if (!comp || comp.comp === 'unresolved') continue;
        const key = critKeyForBlock(comp);
        if (!key) continue;
        for (const h of comp.hits || []) {
          if (!h) continue;
          out.push({
            compKey: key, mob: h.mob, dmg: h.dmg, realCrit: !!h.realCrit,
            overkill: !!h.overkill, isPrey: !!h.isPrey, bountyTalisman: !!h.bountyTalisman, ts: h.ts,
            onslaught: !!h.onslaught, savageBlow: !!h.savageBlow, exposeWeakness: !!h.exposeWeakness,
            multiStageStage: h.multiStageStage || null, multiStageCastTs: h.multiStageCastTs,
            gravSanActive: comp.gravSanActive,
          });
        }
      }
    }
    return out;
  }

  const SINISTER_PAIR_MIN_SECONDS = 3;

  function markSinisterEmbraceHits(serverFacts, vocation) {
    if (vocation !== 'sorcerer' && vocation !== 'druid') return;
    const groups = new Map();
    for (const h of (serverFacts.hits || []).filter(isMainHit)) {
      if (h.zeroDamageDodge || !(h.dmg >= OMEGA_PAIR_MIN_DAMAGE)) continue;
      const key = h.ts + '|' + elementalStateKey(h);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(h);
    }
    const marked = [];
    for (const hits of groups.values()) {
      marked.push(...hits.filter(h => hits.some(base => !base.overkill && base.manaLeech > 0
        && base.manaLeech === h.manaLeech && finalBonusStep(base.dmg, SINISTER_EMBRACE_MULTIPLIER) === h.dmg)));
    }
    if (new Set(marked.map(h => h.ts)).size < SINISTER_PAIR_MIN_SECONDS) return;
    for (const h of marked) h.sinisterEmbrace = true;
  }

  function buildContext(serverFacts, localFacts, options) {
    const context = SessionContext.create(Object.assign({}, options || {}));
    context.options = options || {};
    context.sessionDateKey = serverFacts.sessionDateKey;
    context.mobModsPre = options && options.mobModsPre;
    context.mobModsPost = options && options.mobModsPost;
    context.getMobMods = options && options.getMobMods;
    const explicitBm = explicitBmPierceOption(options);
    context.bmPierce = explicitBm == null ? 0 : explicitBm;
    context.strictLeech = options && options.strictLeech !== undefined ? options.strictLeech : true;
    context.useFloat16Mitigation = options && options.useFloat16Mitigation !== undefined ? options.useFloat16Mitigation : true;
    context.maxOriginal = options && options.maxOriginal ? options.maxOriginal : 6000;
    context.serverEvents = serverFacts.events || [];
    context.serverFacts = serverFacts;
    context.localFacts = localFacts;
    markSinisterEmbraceHits(serverFacts, inferVocation(context, { local: localFacts }));
    const explicitBountyTalismanSetup = (options && options.bountyTalismanSetup)
      || (options && options.leechSetup && options.leechSetup.bountyTalismanSetup)
      || null;
    context.bountyTalismanSetup = explicitBountyTalismanSetup
      || unknownBountyTalismanSetup('first_pass_without_bounty_setup');
    context.transcendenceWindows = (serverFacts.transcendenceTriggers || []).map(t => [t.ts, t.ts + TRANSCENDENCE_WINDOW_SECONDS]);
    context.stanceSetup = inferKnightStanceSetup(localFacts);
    context.swiftFootWindows = swiftFootWindowsFromCasts(localFacts);
    context.gravSanSetup = inferGravSanSetup(serverFacts, localFacts, options || {});
    context.combatMasteryLadder = inferCombatMasteryLadder(serverFacts, context);
    context.bestiaryClassBonus = inferBestiaryClassDamageBonus(serverFacts, context);
    if (/^no_/.test(context.bestiaryClassBonus.source || '')) {
      context.bestiaryClassBonus = inferBestiaryClassBonusFromFinalResidue(serverFacts, context, true)
        || inferBestiaryClassBonusFromFinalResidue(serverFacts, context, false)
        || context.bestiaryClassBonus;
    }
    if (!explicitBountyTalismanSetup) {
      context.bountyTalismanSetup = inferBountyTalismanDamageSetup(serverFacts, context);
    }
    context.omegaSetup = inferOmegaPerk(serverFacts, context);
    context.alphaSetup = context.omegaSetup.alpha || { active: false, bonus: null, multiplier: 1, source: context.omegaSetup.source };
    const critOverride = options && options.critMultiplier != null ? (+options.critMultiplier || 1) : null;
    const coarse = critOverride != null ? critOverride : inferCoarseGlobalCrit(serverFacts.hits);
    context.critSetup = { byComponent: {}, fallback: coarse, source: critOverride != null ? 'option_critMultiplier' : 'bootstrap_coarse_global', evidence: {} };
    context.leechSetup = (options && options.leechSetup) ||
      ((options && options.deferLeechSetupInference) ? unknownLeechSetup('first_pass_without_leech') : inferLeechSetup(serverFacts, context));
    context.bossMobs = bossNameSet(serverFacts.hits, context);
    context.isRp = false;
    const facts = { server: serverFacts, local: localFacts };
    context.vocation = inferVocation(context, facts);
    context.isRp = context.vocation === 'paladin';
    if ((context.vocation === 'sorcerer' || context.vocation === 'druid')
      && !context.omegaSetup.active && !context.alphaSetup.active) {
      const natural = NATURAL_OMEGA_BONUS.filter(v => !NATURAL_ALPHA_BONUS.includes(v));
      const withReshape = OMEGA_BONUS_CANDIDATES.filter(v => !ALPHA_BONUS_CANDIDATES.includes(v) && v <= RESHAPE_OMEGA_PAIR_MAX_BONUS);
      const charmsRefuteNatural = context.omegaSetup.anchoredRows > 0;
      context.omegaSetup = (!charmsRefuteNatural && inferOmegaFromSameCastPairs(serverFacts, natural))
        || inferOmegaFromSameCastPairs(serverFacts, withReshape)
        || context.omegaSetup;
    }
    if (context.vocation === 'paladin' && !context.omegaSetup.active && !context.alphaSetup.active && !(context.omegaSetup.anchoredRows > 0)) {
      const withReshape = OMEGA_BONUS_CANDIDATES.filter(v => !ALPHA_BONUS_CANDIDATES.includes(v) && v <= RESHAPE_OMEGA_PAIR_MAX_BONUS);
      const natural = NATURAL_OMEGA_BONUS.filter(v => !NATURAL_ALPHA_BONUS.includes(v));
      context.omegaSetup = inferOmegaFromAreaBlocks(serverFacts, localFacts, context, natural)
        || inferOmegaFromAreaBlocks(serverFacts, localFacts, context, withReshape)
        || context.omegaSetup;
    }
    return context;
  }

  function summarizeResolutionStatuses(turns) {
    const out = {
      resolved_without_leech: 0,
      ambiguous_without_leech: 0,
      unresolved_without_leech: 0,
    };
    for (const t of turns || []) {
      if (t && t.status === 'resolved') out.resolved_without_leech++;
      else if (t && t.status === 'ambiguous') out.ambiguous_without_leech++;
      else out.unresolved_without_leech++;
    }
    return out;
  }

  const EXEC_LEECH_GAP = 1.55;

  function execBimodalHighSet(pairs, threshold) {
    const pts = pairs.filter(p => p.v > 0).sort((a, b) => a.v - b.v);
    if (pts.length < 2) return null;
    let bestRatio = 1, splitAt = -1;
    for (let i = 1; i < pts.length; i++) {
      const r = pts[i].v / pts[i - 1].v;
      if (r > bestRatio) { bestRatio = r; splitAt = i; }
    }
    if (bestRatio < threshold || splitAt < 0) return null;
    const high = new Set();
    for (let i = splitAt; i < pts.length; i++) high.add(pts[i].idx);
    return high;
  }

  function executionerHitKey(h) {
    return [normalizeName(h.mob), h.realCrit || h.type === 'crit' ? 1 : 0,
      /expose weakness/i.test(h.rawLine || '') ? 1 : 0, h.bountyTalisman ? 1 : 0, h.isPrey ? 1 : 0].join('|');
  }

  function executionerTierFromLeech(turns, context) {
    const inverseRatios = [];
    for (const turn of turns || []) {
      for (const comp of turn.components || []) {
        if (!isExecutionerThrowAction(comp.action)) continue;
        const hits = (comp.hits || []).filter(h => !h.virtual && h.dmg > 0);
        const exact = hits.map(h => ({ h, iv: exactLeechDamageTimesF(h, context) })).filter(x => x.iv);
        const key = executionerHitKey;
        for (const base of exact) {
          if (base.h.overkill) continue;
          const declared = root.UnifiedValidation.leechDeclaredN(base.h, context.leechSetup, comp, context);
          if (!declared || declared.n !== (comp.hits || []).length) continue;
          for (const amped of exact) {
            if (amped === base || key(amped.h) !== key(base.h)) continue;
            const r = ((amped.iv[0] + amped.iv[1]) / 2) / ((base.iv[0] + base.iv[1]) / 2);
            if (r >= EXEC_LEECH_GAP) inverseRatios.push(r);
          }
        }
      }
    }
    if (!inverseRatios.length) return null;
    const raw = median(inverseRatios);
    return EXECUTIONER_BONUS_LEVELS.reduce((best, lv) => Math.abs(lv - raw) < Math.abs(best - raw) ? lv : best, EXECUTIONER_BONUS_LEVELS[0]);
  }

  function detectExecutionerTiers(turns, leechTierA, context) {
    const execComps = [];
    for (const turn of turns || []) {
      for (const comp of (turn.components || [])) {
        if (isExecutionerThrowAction(comp.action)) execComps.push(comp);
      }
    }
    if (!execComps.length) return;

    for (const comp of execComps) {
      const hits = comp.hits || [];
      const manaHigh = execBimodalHighSet(hits.map((h, i) => ({ idx: i, v: +h.manaLeech || 0 })), EXEC_LEECH_GAP);
      const lifeHigh = execBimodalHighSet(hits.map((h, i) => ({ idx: i, v: +h.lifeLeech || 0 })), EXEC_LEECH_GAP);
      hits.forEach((h, i) => {
        const mana = +h.manaLeech || 0;
        const life = +h.lifeLeech || 0;
        let active = null;
        if (manaHigh && mana > 0) {
          active = manaHigh.has(i);
        } else if (lifeHigh && life > 0) {
          active = lifeHigh.has(i);
        }
        h.executionerBonusActive = active;
      });
    }

    const confBaseMana = [], confAmpedMana = [];
    for (const comp of execComps) for (const h of comp.hits || []) {
      const mana = +h.manaLeech || 0;
      if (mana <= 0) continue;
      if (h.executionerBonusActive === false) confBaseMana.push(mana);
      else if (h.executionerBonusActive === true) confAmpedMana.push(mana);
    }
    if (confBaseMana.length >= 2 && confAmpedMana.length >= 2) {
      const baseLvl = median(confBaseMana), ampedLvl = median(confAmpedMana);
      if (baseLvl > 0 && ampedLvl / baseLvl >= EXEC_LEECH_GAP) {
        for (const comp of execComps) for (const h of comp.hits || []) {
          if (h.executionerBonusActive != null) continue;
          const mana = +h.manaLeech || 0;
          if (mana <= 0) continue;
          if (mana <= baseLvl * 1.12) h.executionerBonusActive = false;
          else if (mana >= ampedLvl * 0.88) h.executionerBonusActive = true;
        }
      }
    }

    const sameCastRatios = [];
    const cleanBase = [], cleanAmped = [];
    for (const comp of execComps) {
      const base = [], amped = [];
      for (const h of comp.hits || []) {
        if (h.overkill) continue;
        const dmg = +h.dmg || 0;
        if (!(dmg > 0)) continue;
        if (h.executionerBonusActive === true) { amped.push(dmg); cleanAmped.push(dmg); }
        else if (h.executionerBonusActive === false) { base.push(dmg); cleanBase.push(dmg); }
      }
      if (base.length && amped.length) sameCastRatios.push(median(amped) / median(base));
    }
    let rawA = null;
    if (sameCastRatios.length) rawA = median(sameCastRatios);
    else if (cleanBase.length && cleanAmped.length) rawA = median(cleanAmped) / median(cleanBase);
    const maxBlockHits = execComps.reduce((m, comp) => Math.max(m, (comp.hits || []).length), 0);
    const allowed = EXECUTIONER_BONUS_LEVELS.filter((lv, i) => EXECUTIONER_MAX_TARGETS[i] >= maxBlockHits);
    const levels = allowed.length ? allowed : EXECUTIONER_BONUS_LEVELS;
    const A = leechTierA != null ? leechTierA : (rawA != null
      ? levels.reduce((best, lv) => Math.abs(lv - rawA) < Math.abs(best - rawA) ? lv : best, levels[0])
      : null);

    for (const comp of execComps) {
      const hits = comp.hits || [];
      for (const h of hits) if (h.overkill && !h.virtual) h.executionerBonusActive = true;
      const F = areaFactor(hits.length);
      for (const h of hits) {
        if (h.overkill || h.virtual || !(h.dmg > 0) || (+h.manaLeech || 0) > 0) continue;
        const own = leechDamageBasis(h, context) * F;
        if (!(own > 0)) continue;
        const votes = new Set();
        for (const s of hits) {
          if (s === h || s.virtual || s.executionerBonusActive == null || executionerHitKey(s) !== executionerHitKey(h)) continue;
          const iv = exactLeechDamageTimesF(s, context);
          if (!iv) continue;
          const r = own / ((iv[0] + iv[1]) / 2);
          if (r < EXEC_LEECH_GAP && r > 1 / EXEC_LEECH_GAP) votes.add(s.executionerBonusActive);
          else if (r >= EXEC_LEECH_GAP && s.executionerBonusActive === false) votes.add(true);
          else if (r <= 1 / EXEC_LEECH_GAP && s.executionerBonusActive === true) votes.add(false);
          else votes.add(null);
        }
        if (votes.size === 1 && !votes.has(null)) h.executionerBonusActive = Array.from(votes)[0];
      }
      let anyResolved = false;
      for (const h of hits) {
        h.executionerBonusMultiplier = h.executionerBonusActive === true ? (A || null)
          : (h.executionerBonusActive === false ? 1 : null);
        if (h.executionerBonusActive != null) anyResolved = true;
      }
      if (anyResolved && A != null) {
        comp.deterministic = Object.assign({}, comp.deterministic, { executionerBonusLevel: A });
      }
    }
  }

  function inferBeamMasteryStageFromResolved(resolved) {
    const discriminatingStages = [];
    for (const turn of resolved || []) {
      for (const component of turn.components || []) {
        const beam = component.deterministic;
        if (!beam || !beam.beam || !beam.ok || !Array.isArray(beam.beamValidStages)) continue;
        if (beam.beamValidStages.length === 1) discriminatingStages.push(beam.beamValidStages[0]);
      }
    }
    const stages = Array.from(new Set(discriminatingStages));
    return {
      stage: stages.length === 1 ? stages[0] : null,
      evidence: { discriminating: discriminatingStages.length, stages },
    };
  }

  function inferTerraBurstBonusLevelFromResolved(resolved) {
    const votes = new Map();
    let blocks = 0;
    for (const turn of resolved || []) {
      for (const component of turn.components || []) {
        const det = component.deterministic;
        if (!det || !det.ok || !det.terraBurstBonus || !Array.isArray(det.terraBurstBonusCandidates)) continue;
        blocks++;
        for (const candidate of det.terraBurstBonusCandidates) {
          if (candidate.ok) votes.set(candidate.level, (votes.get(candidate.level) || 0) + 1);
        }
      }
    }
    const ranked = Array.from(votes.entries()).sort((a, b) => b[1] - a[1] || b[0] - a[0]);
    return {
      level: ranked.length ? ranked[0][0] : null,
      evidence: { blocks, votes: ranked.map(([level, count]) => ({ level, count })) },
    };
  }

  function critSetupFromFinalScan(critSetup, finalCrit) {
    const byComponent = Object.assign({}, critSetup.byComponent);
    for (const k of Object.keys(finalCrit.out)) byComponent[k] = Math.round(finalCrit.out[k] * 1000) / 1000;
    const measuredSpells = Object.keys(finalCrit.out).filter(k => k.startsWith('spell:')).map(k => byComponent[k]);
    return Object.assign({}, critSetup, {
      byComponent,
      fallback: measuredSpells.length ? Math.min(...measuredSpells) : critSetup.fallback,
      source: 'bucket_two_pass',
      savageBonus: finalCrit.savageBonus,
      savageVotes: finalCrit.savageVotes,
    });
  }

  function classifyUnifiedParsed(server, local, options, bmDetection) {
    const shouldGoldInferLeech = !(options && options.leechSetup) && !(options && options.disableGoldLeechPipeline);
    const context = buildContext(server, local, Object.assign({}, options || {}, shouldGoldInferLeech ? { deferLeechSetupInference: true } : {}));
    context.sorcererStanceSetup = inferSorcererStanceSetup(server, local, context);
    const justiceBonusSetup = inferJusticeBonusBySecond(server, local, context);
    context.bountyEliteWindow = inferBountyEliteWindow(server, local, context);
    const weaponDeathPierceDetection = inferWeaponDeathPierce(server, context);
    context.weaponDeathPierce = weaponDeathPierceDetection.pierce;
    const weaponElementPierceDetection = inferWeaponElementPierce(server, local, context);
    context.weaponElementPierce = weaponElementPierceDetection.pierce;
    SessionContext.invalidateReversalCache(context);
    applyEliteBountyDamage(server, local, context);
    if (options && options.weaponHolyPierce) context.weaponElementPierce.holy = options.weaponHolyPierce;
    SessionContext.invalidateReversalCache(context);
    if (options && options.stopAfterSetup) {
      const stopped = { version: VERSION, stoppedAfterSetup: true, bmPierce: context.bmPierce || 0, bmPierceDetection: bmDetection, weaponDeathPierceDetection, weaponElementPierceDetection };
      Object.defineProperty(stopped, '_context', { value: context, enumerable: false, configurable: true });
      return stopped;
    }
    let turns = buildTurns(server.hits, local.spellCasts, context, server.runeUses);
    const cutSignature = list => list.map(t => t.ts + ':' + t.hits.map(h => h.seq + (h.multiStageStage || '') + (h.multiStageCastTs || '') + (h.overkill ? 'k' : '')).join(',')).join('|');
    const rebuildTurnsWithInferredCrit = pass => {
      const by = context.critSetup.byComponent || {};
      const separated = (local.spellCasts || []).some(c => c && c.profile && c.profile.multiStage && c.profile.multiStage.confirmation === 'elemental'
        && by[critKeyForBlock({ comp: 'spell', action: c })] > 1);
      if (!separated) return pass;
      const before = cutSignature(turns);
      SessionContext.invalidateReversalCache(context);
      turns = buildTurns(server.hits, local.spellCasts, context, server.runeUses);
      if (cutSignature(turns) === before) return pass;
      SessionContext.beginResolutionPass(context, buildGrenadeCastAssignments(turns, facts, context));
      const again = turns.map(t => resolveTurn(t, facts, context));
      refineCritByComponent(again);
      return again;
    };
    const facts = { server, local };
    let resolvedTurns;
    let resolvedWithoutLeech = null;
    let goldLeechObservations = [];
    let aaElementDetection = null;
    const resolveWithExecutionerTier = resolved => {
      const leechTierA = executionerTierFromLeech(resolved, context);
      if (leechTierA != null) {
        context.executionerTierA = leechTierA;
        SessionContext.beginResolutionPass(context, buildGrenadeCastAssignments(turns, facts, context));
        resolved = turns.map(t => resolveTurn(t, facts, context));
      }
      detectExecutionerTiers(resolved, leechTierA, context);
      return resolved;
    };
    let weaponPhysicalPierceDetection = null;
    let beamMasteryStageEvidence = null;
    const lockBeamMasteryStage = resolved => {
      const inferred = inferBeamMasteryStageFromResolved(resolved);
      context.beamMasteryStage = inferred.stage;
      beamMasteryStageEvidence = inferred.evidence;
    };
    let terraBurstBonusLevelEvidence = null;
    const lockTerraBurstBonusLevel = resolved => {
      const inferred = inferTerraBurstBonusLevelFromResolved(resolved);
      context.terraBurstBonusLevel = inferred.level;
      terraBurstBonusLevelEvidence = inferred.evidence;
    };
    const stageLeechClosesWith = (hits, n, profile) => {
      const fits = hits.map(h => hitLeechFit(h, context.leechSetup, n, { comp: 'spell', action: { type: 'spell', profile }, hits }, context)).filter(f => f.usable);
      return fits.length > 0 && fits.every(f => f.ok);
    };
    const refineCritByComponent = pass1 => {
      const est = inferCritByComponent(labeledHitsFromTurns(pass1), null, context);
      const exactCrit = scanExactCriticalMultipliers(pass1, context, Object.assign({}, est.byComponent));
      for (const k of Object.keys(exactCrit.out)) if (!est.byComponent[k]) est.byComponent[k] = exactCrit.out[k];
      if (est && est.byComponent && Object.keys(est.byComponent).length) {
        for (const key of Object.keys(est.byComponent)) est.byComponent[key] = snapCritMultiplier(est.byComponent[key]);
        if (est.byComponent.physical > CRIT_BOOTSTRAP_MAX) est.byComponent.physical = CRIT_BOOTSTRAP_MAX;
        for (const k of Object.keys(exactCrit.out)) est.byComponent[k] = Math.round(exactCrit.out[k] * 1000) / 1000;
        SessionContext.replaceSetup(context, {
          critSetup: Object.assign({}, context.critSetup, {
            byComponent: est.byComponent,
            evidence: est.evidence,
            source: 'bucket_scan_prelim',
          }),
        });
      }
    };
    if (shouldGoldInferLeech) {
      SessionContext.beginResolutionPass(context, buildGrenadeCastAssignments(turns, facts, context));
      resolvedWithoutLeech = turns.map(t => resolveTurn(t, facts, context));
      refineCritByComponent(resolvedWithoutLeech);
      resolvedWithoutLeech = rebuildTurnsWithInferredCrit(resolvedWithoutLeech);
      const frozenBountyDamage = inferBountyDamageFromFrozenComponents(
        resolvedWithoutLeech,
        context,
      );
      if (context.bountyTalismanSetup.damage.confidence === 'unknown'
        && frozenBountyDamage.confidence !== 'unknown') {
        context.bountyTalismanSetup = Object.assign({}, context.bountyTalismanSetup, { damage: frozenBountyDamage });
        SessionContext.invalidateReversalCache(context);
        SessionContext.beginResolutionPass(context, buildGrenadeCastAssignments(turns, facts, context));
        resolvedWithoutLeech = turns.map(t => resolveTurn(t, facts, context));
        refineCritByComponent(resolvedWithoutLeech);
      } else {
        context.bountyTalismanSetup = Object.assign({}, context.bountyTalismanSetup, {
          damage: Object.assign({}, context.bountyTalismanSetup.damage, { fallbackConfirmation: frozenBountyDamage }),
        });
      }
      goldLeechObservations = collectGoldLeechObservations(resolvedWithoutLeech, context);
      const charmCandidates = detectCharmCandidateMobsFromColocatedTurns(resolvedWithoutLeech, context);
      context.leechSetup = inferLeechSetupFromGoldObservations(
        goldLeechObservations,
        context,
        charmCandidates,
        resolvedWithoutLeech,
      );
      context.bountyTalismanSetup = context.leechSetup.bountyTalismanSetup
        || unknownBountyTalismanSetup('gold_observations_without_bounty_setup');
      SessionContext.invalidateReversalCache(context);
      if (context.bountyTalismanSetup.damage
        && context.bountyTalismanSetup.damage.source === 'frozen_mana_leech_ceiling') {
        SessionContext.beginResolutionPass(context, buildGrenadeCastAssignments(turns, facts, context));
        resolvedWithoutLeech = turns.map(t => resolveTurn(t, facts, context));
        refineCritByComponent(resolvedWithoutLeech);
        goldLeechObservations = collectGoldLeechObservations(resolvedWithoutLeech, context);
        context.leechSetup = inferLeechSetupFromGoldObservations(
          goldLeechObservations,
          context,
          detectCharmCandidateMobsFromColocatedTurns(resolvedWithoutLeech, context),
          resolvedWithoutLeech,
        );
        context.bountyTalismanSetup = context.leechSetup.bountyTalismanSetup
          || unknownBountyTalismanSetup('gold_observations_without_bounty_setup');
        SessionContext.invalidateReversalCache(context);
      }
      context.gravSanSetup = inferGravSanSetup(server, local, options || {}, {
        context,
        resolvedTurns: resolvedWithoutLeech,
      });
      if (context.gravSanSetup.source === 'inferred_from_damage_leech_in_grav_san_windows') {
        SessionContext.beginResolutionPass(context, buildGrenadeCastAssignments(turns, facts, context));
        refineCritByComponent(turns.map(t => resolveTurn(t, facts, context)));
      }
      aaElementDetection = inferAaElementForSession(turns, local, context);
      context.aaElement = aaElementDetection.element;
      applyMeasuredAutoAttackCrit(turns, context);
      weaponPhysicalPierceDetection = inferWeaponPhysicalPierce(turns, facts, context);
      context.weaponPhysicalPierce = weaponPhysicalPierceDetection.pierce;
      context.gravSanSetup = voteGravSanTierByWindowResolution(turns, facts, context);
      SessionContext.invalidateReversalCache(context);
      lockBeamMasteryStage(resolvedWithoutLeech);
      lockTerraBurstBonusLevel(resolvedWithoutLeech);
      reconsolidateMultiStageWithLeech(turns, local.spellCasts, context, stageLeechClosesWith);
      SessionContext.beginResolutionPass(context, buildGrenadeCastAssignments(turns, facts, context));
      resolvedTurns = resolveWithExecutionerTier(turns.map(t => resolveTurn(t, facts, context)));
      if (context.critSetup && context.critSetup.source === 'bucket_scan_prelim') {
        const finalCrit = scanExactCriticalMultipliers(resolvedTurns, context, context.critSetup.byComponent);
        SessionContext.replaceSetup(context, { critSetup: critSetupFromFinalScan(context.critSetup, finalCrit) });
        SessionContext.invalidateReversalCache(context);
        SessionContext.beginResolutionPass(context, buildGrenadeCastAssignments(turns, facts, context));
        resolvedTurns = resolveWithExecutionerTier(turns.map(t => resolveTurn(t, facts, context)));
      }
    } else {
      SessionContext.beginResolutionPass(context, buildGrenadeCastAssignments(turns, facts, context));
      let pass1 = turns.map(t => resolveTurn(t, facts, context));
      refineCritByComponent(pass1);
      pass1 = rebuildTurnsWithInferredCrit(pass1);
      context.gravSanSetup = inferGravSanSetup(server, local, options || {}, {
        context,
        resolvedTurns: pass1,
      });
      if (context.gravSanSetup.source === 'inferred_from_damage_leech_in_grav_san_windows') {
        SessionContext.beginResolutionPass(context, buildGrenadeCastAssignments(turns, facts, context));
        refineCritByComponent(turns.map(t => resolveTurn(t, facts, context)));
      }
      aaElementDetection = inferAaElementForSession(turns, local, context);
      context.aaElement = aaElementDetection.element;
      applyMeasuredAutoAttackCrit(turns, context);
      weaponPhysicalPierceDetection = inferWeaponPhysicalPierce(turns, facts, context);
      context.weaponPhysicalPierce = weaponPhysicalPierceDetection.pierce;
      context.gravSanSetup = voteGravSanTierByWindowResolution(turns, facts, context);
      SessionContext.invalidateReversalCache(context);
      lockBeamMasteryStage(pass1);
      lockTerraBurstBonusLevel(pass1);
      reconsolidateMultiStageWithLeech(turns, local.spellCasts, context, stageLeechClosesWith);
      SessionContext.beginResolutionPass(context, buildGrenadeCastAssignments(turns, facts, context));
      resolvedTurns = resolveWithExecutionerTier(turns.map(t => resolveTurn(t, facts, context)));
      if (context.critSetup && context.critSetup.source === 'bucket_scan_prelim') {
        const finalCrit = scanExactCriticalMultipliers(resolvedTurns, context, context.critSetup.byComponent);
        SessionContext.replaceSetup(context, { critSetup: critSetupFromFinalScan(context.critSetup, finalCrit) });
        SessionContext.invalidateReversalCache(context);
        SessionContext.beginResolutionPass(context, buildGrenadeCastAssignments(turns, facts, context));
        resolvedTurns = resolveWithExecutionerTier(turns.map(t => resolveTurn(t, facts, context)));
      }
    }
    resolvedTurns = resolveSpellRollovers(turns, resolvedTurns, facts, context);
    resolvedTurns = resolveUnloggedAreaRunes(turns, resolvedTurns, facts, context);
    resolvedTurns = resolvePaladinAaWithJustice(turns, resolvedTurns, facts, context);
    const resultFor = resolvedTurns => {
      if (context.vocation === 'sorcerer') {
        for (const h of resolvedTurns.flatMap(t => t.components.filter(c => c.comp === 'arrow')).flatMap(c => c.hits)) h.justiceBonus = 1;
      }
      annotateCombatMasterySteps(resolvedTurns, context);
      annotateInvisibleTargets(resolvedTurns, context);
      const result = {
        version: VERSION,
        status: resolvedTurns.some(t => t.status === 'unresolved' && !t.partialEdgeMissingEvidence) ? 'partial' : 'resolved',
        sessionDateKey: server.sessionDateKey,
        selectedSpeaker: local.selectedSpeaker,
        selectedSpeakerMethod: local.selectedSpeakerMethod,
        selectedSpeakerScores: local.selectedSpeakerScores,
        vocation: context.vocation,
        mobModsRegime: context.mobModsRegime || mobModsRegimeKey(context),
        mobModsStats: context.mobModsStats || null,
        bmPierce: context.bmPierce || 0,
        bmPierceDetection: bmDetection || { pierce: context.bmPierce || 0, active: !!(context.bmPierce > 0), source: explicitBmPierceOption(options) == null ? 'not_run' : 'option_bmPierce' },
        leechSetup: context.leechSetup,
        bountyTalismanSetup: context.bountyTalismanSetup,
        resolvedWithoutLeech: resolvedWithoutLeech ? summarizeResolutionStatuses(resolvedWithoutLeech) : null,
        goldLeechObservationCount: goldLeechObservations.length,
        goldLeechObservationTurns: Array.from(new Set(
          goldLeechObservations.map(observation => observation.clock).filter(Boolean),
        )).sort(),
        goldLeechObservationsSample: goldLeechObservations.slice(0, 20),
        gravSanSetup: context.gravSanSetup,
        stanceSetup: context.stanceSetup,
        beamMasteryStage: context.beamMasteryStage == null ? null : context.beamMasteryStage,
        beamMasteryStageEvidence,
        terraBurstBonusLevel: context.terraBurstBonusLevel == null ? null : context.terraBurstBonusLevel,
        terraBurstBonusLevelEvidence,
        aaElement: context.aaElement || 'physical',
        aaElementDetection: aaElementDetection || { element: 'physical', source: 'not_run', counts: null, eligible: 0 },
        weaponPhysicalPierce: context.weaponPhysicalPierce || 0,
        weaponPhysicalPierceDetection: weaponPhysicalPierceDetection || { pierce: 0, active: false, source: 'not_run', tiers: WEAPON_PHYSICAL_PIERCE_TIERS, corroboration: null },
        weaponDeathPierce: context.weaponDeathPierce || 0,
        weaponDeathPierceDetection,
        justiceBonusSetup,
        weaponElementPierce: context.weaponElementPierce || {},
        weaponElementPierceDetection,
        bestiaryClassDamageBonus: context.bestiaryClassBonus,
        critSetup: context.critSetup,
        spellLeechBonusCandidates: SPELL_LEECH_BONUS_CANDIDATES,
        turns: resolvedTurns,
        rows: aggregateRows(resolvedTurns),
        facts: { server, local },
        formulas: {
          invFloor: 'FLOOR(x*q)=y => [CEIL(y/q), CEIL((y+1)/q)-1]',
          invCeil: 'CEIL(x*q)=y => [FLOOR((y-1)/q)+1, FLOOR(y/q)]',
          elemental: 'F = ROUND_POST(FLOOR(CEIL(O*modEff)*mitigationMultiplier)*postMultiplier), ROUND_POST accepts FLOOR/CEIL hypotheses',
          physical: 'F = ROUND_POST(FLOOR(FLOOR(MAX(CEIL(O*physicalModEff)-armorRoll,0)*critMultiplier)*mitigationMultiplier)*postMultiplier), postMultiplier includes active prey and the selected per-component utevo grav san hypothesis; ROUND_POST accepts FLOOR/CEIL hypotheses',
          critical: 'critical multiplier is inferred per log and inverted before mitigation for original-damage reconstruction',
          leechBasis: 'damage shown divided by active prey and by utevo grav san only when the per-component gravSanActive hypothesis is selected; critical is not divided out for leech',
          areaFactor: '0.1 + 0.9/N_leech',
          leechTolerance: 'individual observed leech accepts expected +/- 3 for N<=3 and +/- 1 for N>=4; overkill below expected is capped_low/neutral; concrete deterministic spell can survive sparse leech with >=1 confirmation and 0 contradictions',
          pierce: 'effectiveMod(baseMod, pierce, perkPierce): fill resistance toward neutral first; remaining pierce is halved upward by 1% steps; Expose Weakness adds +8% to that hit and BM adds +4% to RP holy/physical when inferred',
          elementalIntermediateTolerance: 'if exact elemental inversion has no original, retry post/pre-mitigation intermediate damage at +/- ' + ELEMENTAL_INTERMEDIATE_TOLERANCE,
          elementalCluster: 'concrete spell/rune action may pass with a small original cluster: min ' + ELEMENTAL_CLUSTER_MIN_TOLERANCE + ', ratio ' + ELEMENTAL_CLUSTER_RATIO + ', max ' + ELEMENTAL_CLUSTER_MAX_TOLERANCE,
          terraBurstBonus: 'exevo ulus tera tests one global bonus level from ' + TERRA_BURST_BONUS_LEVELS.join('/') + ' with active/inactive per hit; bonus is modeled as pre-mitigation damage and leech stays on shown damage',
        },
      };
      result.sorcererStanceSetup = sealSorcererStanceConversions(context.sorcererStanceSetup, resolvedTurns, context);
      Object.defineProperty(result, '_context', { value: context, enumerable: false, configurable: true });
      return result;
    };
    const result = resultFor(resolvedTurns);
    const withTwoCastsSplit = () => {
      const split = resolveWithLoneLeech(turns, splitTurnsWithTwoCasts(turns, resolvedTurns, facts, context), facts, context);
      return split === resolvedTurns ? result : Object.assign(resultFor(split), { bmPierceDetection: result.bmPierceDetection });
    };
    Object.defineProperty(result, '_withTwoCastsSplit', { value: withTwoCastsSplit, enumerable: false });
    return result;
  }

  function annotateCombatMasterySteps(turns, context) {
    for (const turn of turns || []) for (const c of (turn && turn.components) || []) for (const h of c.hits || []) delete h.combatMasteryStep;
    const ladder = context && context.combatMasteryLadder;
    if (!ladder || !ladder.active) return;
    for (const turn of turns || []) {
      if (!turn || turn.status !== 'resolved') continue;
      for (const c of turn.components || []) {
        const fits = (c.leech && c.leech.fits) || [];
        const n = fits.length && fits[0].fit ? fits[0].fit.n : null;
        if (!n) continue;
        for (const h of c.hits || []) {
          const cm = combatMasteryStepsForHit(h, context.leechSetup, n, c, context);
          if (cm) h.combatMasteryStep = cm;
        }
      }
    }
  }

  function blockLeechExactAtN(c, n, context) {
    let used = 0;
    for (const h of c.hits || []) {
      if (!isMainHit(h) || h.virtual || h.overkill || !(h.dmg > 0)) continue;
      const channels = ['life', 'mana'].map(ch => observedLeechAcceptsN(h, context.leechSetup, n, ch, c, context)).filter(x => x.usable);
      if (!channels.length) continue;
      used++;
      if (!channels.every(x => (x.matches || []).some(m => m.delta === 0))) return { used, exact: false };
    }
    return { used, exact: used > 0 };
  }
  function annotateInvisibleTargets(turns, context) {
    for (const turn of turns || []) for (const c of (turn && turn.components) || []) delete c.invisibleTarget;
    if (!context || !context.leechSetup) return;
    for (const turn of turns || []) {
      if (!turn || turn.status !== 'resolved') continue;
      for (const c of turn.components || []) {
        if (!canUseVirtualZeroForBlock(c) || (c.hits || []).some(h => h.virtual)) continue;
        const k = (c.hits || []).filter(isMainHit).length;
        if (!k || blockLeechExactAtN(c, k, context).exact) continue;
        if (!blockLeechExactAtN(c, k + 1, context).exact) continue;
        c.invisibleTarget = { nLeech: k + 1 };
        if (globalThis.__audit && globalThis.__audit.session) globalThis.__audit.session('invisibleTargetMark', { clock: turn.clock, comp: c.comp, k });
      }
    }
  }

  const WEAPON_HOLY_PIERCE_TIERS = Object.freeze([0, 0.02, 0.03, 0.04, 0.05, 0.07, 0.08, 0.1]);

  function parseSession(serverLogText, localChatText, options) {
    const server = parseServerFacts(serverLogText);
    const local = parseLocalChat(localChatText, Object.assign({}, options || {}, { serverFacts: server }));
    const { fireElementalSummons } = local;
    return { server: fireElementalSummons.length ? parseServerFacts(serverLogText, { fireElementalSummons }) : server, local };
  }

  function classifySession(serverLogText, localChatText, options) {
    const result = classifySessionWithoutHolyPierce(serverLogText, localChatText, options);
    if (!result || !result._context || result.stoppedAfterSetup) return result;
    const detection = inferWeaponHolyPierce(result, result._context, WEAPON_HOLY_PIERCE_TIERS);
    if (!(detection.pierce > 0)) return result;
    const { server, local } = parseSession(serverLogText, localChatText, options);
    return classifyUnifiedParsed(server, local, Object.assign({}, options || {}, { bmPierce: result.bmPierce || 0, weaponHolyPierce: detection.pierce }), result.bmPierceDetection);
  }

  function classifySessionWithoutHolyPierce(serverLogText, localChatText, options) {
    const { server, local } = parseSession(serverLogText, localChatText, options);
    if (server.hits.length < 4) {
      return { version: VERSION, error: 'log_too_short', attackCount: server.hits.length, facts: { server, local } };
    }

    const explicitBm = explicitBmPierceOption(options);
    const shouldAutoDetectBm = explicitBm == null && !(options && options.autoDetectBmPierce === false);

    if (shouldAutoDetectBm) {
      const charmProbeContext = {
        sessionDateKey: server.sessionDateKey,
        mobModsPre: options && options.mobModsPre,
        mobModsPost: options && options.mobModsPost,
        getMobMods: options && options.getMobMods,
        useFloat16Mitigation: options && options.useFloat16Mitigation !== undefined ? options.useFloat16Mitigation : true,
        gravSanSetup: inferGravSanSetup(server, local, options || {}),
        stanceSetup: inferKnightStanceSetup(local),
        swiftFootWindows: swiftFootWindowsFromCasts(local),
      };
      charmProbeContext.combatMasteryLadder = inferCombatMasteryLadder(server, charmProbeContext);
      const charmBm = inferBmPierceFromCharmDamage(server, charmProbeContext);
      if (charmBm && charmBm.pierce != null) {
        const detection = {
          pierce: charmBm.pierce,
          active: charmBm.pierce > 0,
          source: 'confirmed_by_charm_damage',
          charmRows: charmBm.rows,
        };
        const charmResult = classifyUnifiedParsed(
          server, local,
          Object.assign({}, options || {}, { bmPierce: charmBm.pierce }),
          detection
        );
        return charmResult;
      }
    }

    const baseOptions = Object.assign({}, options || {}, { bmPierce: explicitBm == null ? 0 : explicitBm });
    const baseResult = classifyUnifiedParsed(server, local, baseOptions, explicitBm == null ? { pierce: 0, active: false, source: 'pending_auto_detection' } : { pierce: explicitBm, active: explicitBm > 0, source: 'option_bmPierce' });

    if (!shouldAutoDetectBm || (options && options.stopAfterSetup)) return baseResult;

    let altResult = null;
    if ((baseResult.turns || []).some(t => t && t.status === 'unresolved')) {
      const { server: server2, local: local2 } = parseSession(serverLogText, localChatText, options);
      altResult = classifyUnifiedParsed(server2, local2, Object.assign({}, options || {}, { bmPierce: 0.04 }), { pierce: 0.04, active: true, source: 'bm_probe_hypothesis' });
    }

    const detection = inferBmPierceFromCrossMobEvidence(baseResult, baseResult._context, altResult);
    if (detection && detection.pierce > 0) {
      if (altResult && Math.abs((altResult.bmPierce || 0) - detection.pierce) < 1e-9) {
        altResult.bmPierceDetection = detection;
        return altResult;
      }
      return classifyUnifiedParsed(server, local, Object.assign({}, options || {}, { bmPierce: detection.pierce }), detection);
    }
    baseResult.bmPierceDetection = detection;
    return baseResult;
  }

  function classifyUnified(serverLogText, localChatText, options) {
    const result = classifySession(serverLogText, localChatText, options);
    return result._withTwoCastsSplit ? result._withTwoCastsSplit() : result;
  }

  const API = {
    VERSION,
    ELEMENTS,
    SPELL_PROFILES,
    RUNE_PROFILES,
    SPELL_LEECH_BONUS_CANDIDATES,
    LEECH_VALUE_TOLERANCE_SMALL_BLOCK,
    LEECH_VALUE_TOLERANCE_LARGE_BLOCK,
    ELEMENTAL_INTERMEDIATE_TOLERANCE,
    ELEMENTAL_CLUSTER_MIN_TOLERANCE,
    ELEMENTAL_CLUSTER_MAX_TOLERANCE,
    ELEMENTAL_CLUSTER_RATIO,
    TERRA_BURST_BONUS_LEVELS,
    classifyUnified,
    parseServerFacts,
    parseLocalChat,
    inferGravSanSetup,
    inferKnightStanceSetup,
    inferBestiaryClassDamageBonus,
    inferCombatMasteryLadder,
    inferOmegaPerk,
    WEAPON_PHYSICAL_PIERCE_TIERS,
    WEAPON_HOLY_PIERCE_TIERS,
    WEAPON_DEATH_PIERCE_TIERS,
    WEAPON_ELEMENT_PIERCE_TIERS,
    buildBountyCharmRows,
    inferBountyTalismanDamageSetup,
    inferBmPierceFromCharmDamage,
    exactCharmDamageCandidates,
    inferCritByComponent,
    inferBmPierceFromCrossMobEvidence,
    inferWeaponHolyPierce,
    inferBeamMasteryStageFromResolved,
    buildTurns,
    reconsolidateMultiStageWithLeech,
    buildContext,
    resolveTurn,
    formulas: {
      effectiveMod,
      invFloor,
      invCeil,
      elementalOriginalCandidates,
      physicalOriginalInterval,
      areaFactor,
      realDamageIntervalFromLeech,
      expectedLeech,
      hitLeechFit,
      inferLeechSetup,
    },
  };

  root.UnifiedClassificationEngine = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof globalThis !== 'undefined' ? globalThis : window);
