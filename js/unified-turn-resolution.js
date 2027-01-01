(function(root) {
  'use strict';

  const {
    AMBIGUOUS_GRENADE_CAST,
    physicalOriginalInterval,
    elementalOriginalCandidates,
    normalizeName,
    tsToClock,
    isMainHit,
    creatureDiesWithoutXp,
    elementalStateKey,
    cutBySameMobPeer,
    isTerraBurstAction,
    isChainSpellAction,
    mean,
    ELEMENTS,
    SINGLE_TARGET_AA_VOCATIONS,
    BONUS_TIER_ACTIONS,
    OMEGA_CROSS_STATE_TOLERANCE,
    leechValueToleranceForN,
    isExecutionerThrowAction,
    getMobMods,
    RUNE_PROFILES,
    ELEMENTAL_AREA_RUNES,
    mitigationMultiplier,
    effectiveMod,
    pierceForElement,
    perkPierceForElement,
    EXECUTIONER_BONUS_LEVELS,
    EXECUTIONER_MAX_TARGETS,
    SWAPPED_MOB_EXTRA_TARGETS,
    sorcererSpellElement,
    hitPerkSessionActive,
  } = root.UnifiedFormulas;

  const {
    actionsNearTurn,
    registerConsolidatedActions,
    nearestSpellCastForTurn,
    nearestRuneUseForTurn,
    componentActionPool,
    chooseActionForComponent,
    detectCharmKilledZeroAction,
    makeVirtualZeroHit,
    makeVirtualZeroHitForCharm,
    canUseVirtualZeroForBlock,
    eligibleVirtualZeroCharmsForBlock,
    finalizeManualTurn,
    leechPartitionScore,
    hasStrongTimestampAaSpellBoundary,
    shouldForceA1ByLeech,
    firstHitSharesExactOriginalWithRest,
    firstHitCritStateBoundary,
    mageAaAboveCeiling,
    mageAaManaMarked,
    firstHitSeparationFixesSameMobExactness,
    isBeamAction,
    validateBeamSublineBlock,
    isSingleTargetAction,
    validateElementalBlock,
    validatePhysicalBlock,
    isMageVocation,
    validateCritHomogeneity,
    validateLeechBlockForN,
    validateLeechBlockOfficialRates,
    observedLeechAcceptsN,
    possibleShapes,
    segmentations,
    guidedCutPositions,
    cutsFromPositions,
    candidateFromShape,
    grenadeCandidateWindowInvalid,
    validateCandidate,
    promotePhysicalAxisSingleBlockByLeech,
    neutralizePhysicalAxisTimingFamily,
    allSpellManaLeechHomogeneous,
    compareValidated,
    validatedScoreOrder,
    validateTerraBurstBonusBlock,
    actionLabel,
    effectiveLifeLeech,
    effectiveManaLeech,
  } = root.UnifiedValidation;

  const {
    leechDamageBasis,
    expectedLeech,
    areaFactor,
  } = root.UnifiedSetupInference;

  const SessionContext = root.UnifiedSessionContext;

  function firstHitLowBlowSameMobBoundary(hits) {
    const main = (hits || []).filter(h => h && !h.charmOnly && !h.damageReflection);
    if (main.length < 2) return false;
    const first = main[0];
    const mob = String(first.mob || '').toLowerCase();
    if (!mob) return false;
    return main.slice(1).some(h => String(h.mob || '').toLowerCase() === mob
      && !!h.lowBlow !== !!first.lowBlow);
  }

  const H005_MERGED_VETO_JURISDICTION = [
    /^ek_a1_forced_by_leech_cardinality_/,
    /^ek_positional_aa_confirmed_by_leech_cardinality$/,
    /^ek_positional_aa_confirmed_by_same_mob_exactness_boundary$/,
    /^single_target_aa_physical_order_tiebreak_after_clean_leech_tie$/,
  ];
  function enrichHitEvidence(hit, context, burstBonus) {
    const physical = physicalOriginalInterval(hit, context);
    const elemental = {};
    for (const el of ELEMENTS) {
      if (el === 'physical') continue;
      elemental[el] = burstBonus && burstBonus.element === el
        ? elementalOriginalCandidates(hit, el, context, { terraBurstBonusMultiplier: burstBonus.multiplier })
        : elementalOriginalCandidates(hit, el, context);
    }
    hit.evidence = { physical, elemental };
    return hit;
  }

  function executionerMaxTargets(A) {
    const i = EXECUTIONER_BONUS_LEVELS.indexOf(A);
    return i >= 0 ? EXECUTIONER_MAX_TARGETS[i] : null;
  }

  function exactLeechDamageTimesF(hit, context) {
    const setup = context && context.leechSetup;
    const life = +hit.lifeLeech || 0;
    const mana = +hit.manaLeech || 0;
    if (!setup || !(life > 0) || !(mana > 0)) return null;
    const lifeRate = effectiveLifeLeech(hit, setup);
    const manaRate = effectiveManaLeech(hit, setup);
    if (!(lifeRate > 0) || !(manaRate > 0)) return null;
    const lo = Math.max((life - 1) / lifeRate, (mana - 1) / manaRate);
    const hi = Math.min(life / lifeRate, mana / manaRate);
    return hi > lo ? [lo, hi] : null;
  }

  function physicalArmorWidth(hit, context) {
    const mods = getMobMods(hit.mob, context);
    if (!mods || !(mods.armor > 0) || !(mods.physicalDmgMod > 0)) return null;
    const mod = effectiveMod(+mods.physicalDmgMod, pierceForElement('physical', hit, context), perkPierceForElement('physical', hit, context));
    return (mods.armor - 1 - Math.floor(mods.armor / 2)) * mod * mitigationMultiplier(mods, context);
  }

  function executionerSameMobIncompatiblePairs(hits, context, A) {
    const F = areaFactor(hits.length);
    const exact = hits.map(h => ({ h, iv: exactLeechDamageTimesF(h, context) })).filter(x => x.iv);
    const key = h => [normalizeName(h.mob), h.realCrit || h.type === 'crit' ? 1 : 0,
      /expose weakness/i.test(h.rawLine || '') ? 1 : 0, h.bountyTalisman ? 1 : 0, h.isPrey ? 1 : 0].join('|');
    const out = [];
    for (let i = 0; i < exact.length; i++) {
      for (let j = i + 1; j < exact.length; j++) {
        const a = exact[i], b = exact[j];
        if (key(a.h) !== key(b.h)) continue;
        const width = physicalArmorWidth(a.h, context);
        if (width == null) continue;
        const w = width * F;
        const [low, high] = a.iv[0] <= b.iv[0] ? [a, b] : [b, a];
        const gap = high.iv[0] - low.iv[1];
        if (!(gap > w)) continue;
        const ratio = low.iv[1] / high.iv[0];
        if (A > 0 && Math.abs(ratio - 1 / A) <= w / high.iv[0]) continue;
        out.push([a.h, b.h]);
      }
    }
    return out;
  }

  function isDeathEchoAction(action) {
    if (!action) return false;
    return normalizeName(action.words || action.spell || action.name || '') === 'exevo mort ora'
      || normalizeName((action.profile && action.profile.label) || '') === 'death echo';
  }

  function deathEchoExplainsFirstHit(hits, action) {
    if (!hits || hits.length < 2 || !action || !action.profile) return false;
    const multiStage = action.profile.multiStage;
    const primary = multiStage && multiStage.primary;
    const delayed = multiStage && multiStage.delayed;
    if (!primary || !delayed || multiStage.confirmation !== 'elemental') return false;
    if (!isDeathEchoAction(action)) return false;
    const first = hits[0];
    if (!first || first.multiStageStage !== primary.id || first.multiStageCastTs !== action.ts) return false;
    return hits.slice(1).some(h => h && h.multiStageStage === delayed.id && h.multiStageCastTs === action.ts);
  }

  function resolveSingleTargetAaVocationTurn(turn, facts, context) {
    if (!context || !SINGLE_TARGET_AA_VOCATIONS.has(context.vocation)) return null;
    const actions = turn.actions || actionsNearTurn(turn, facts);
    const spell = nearestSpellCastForTurn(turn, actions, context.vocation);
    const rune = spell ? null : nearestRuneUseForTurn(turn, actions);
    const action = spell || rune;
    if (!action) return null;
    const actionComp = spell ? 'spell' : 'rune';
    const actionProfile = action && action.profile || {};
    const concreteAreaActionCanExplainTurn = actionProfile.topology === 'area'
      && !isSingleTargetAction(actionComp, action);
    const hits = turn.hits || [];
    if (!hits.length) return null;
    if (hits.length === 1) {
      const zero = detectCharmKilledZeroAction(turn, action, facts);
      if (zero && action.ts >= hits[0].ts && action.ts <= hits[0].ts + 1) {
        const virtual = makeVirtualZeroHit(turn, action, zero);
        if (concreteAreaActionCanExplainTurn && !mageAaManaMarked(hits[0], context)) {
          const soloDefs = [
            { comp: actionComp, action, hits: [hits[0], virtual], reason: 'single_target_aa_all_action_without_positive_aa_evidence' },
          ];
          registerConsolidatedActions(context, soloDefs);
          return finalizeManualTurn(turn, soloDefs, 'single_target_aa_all_action_without_positive_aa_evidence', context);
        }
        const charmDefs = [
          { comp: 'arrow', hits: [hits[0]], reason: 'ek_single_visible_aa_before_zero_damage_spell' },
          { comp: actionComp, action, hits: [virtual], reason: 'zero_damage_spell_charm_killed_target_before_hit' },
        ];
        registerConsolidatedActions(context, charmDefs);
        return finalizeManualTurn(turn, charmDefs, 'ek_zero_damage_spell_by_charm', context);
      }
      return null;
    }

    const allSpell = [{ comp: actionComp, hits: hits.slice(), action }];
    const split = [
      { comp: 'arrow', hits: [hits[0]] },
      { comp: actionComp, hits: hits.slice(1), action },
    ];
    const runeSeq = rune && Number.isFinite(+rune.seq) ? +rune.seq : null;
    const runeUsingVisibleBefore = runeSeq === null
      ? []
      : hits.filter(hit => Number.isFinite(+hit.seq) && +hit.seq < runeSeq);
    const runeUsingVisibleAfter = runeSeq === null
      ? []
      : hits.filter(hit => Number.isFinite(+hit.seq) && +hit.seq > runeSeq);
    const runeUsingAllVisibleOrdered = runeSeq !== null
      && runeUsingVisibleBefore.length + runeUsingVisibleAfter.length === hits.length
      && runeUsingVisibleAfter.length > 0;
    const runeUsingActionBlock = {
      comp: actionComp,
      hits: runeUsingVisibleAfter,
      action,
    };
    const runeUsingVirtualBefore = runeUsingAllVisibleOrdered && runeUsingVisibleBefore.length === 0
      ? eligibleVirtualZeroCharmsForBlock(turn, runeUsingActionBlock, context)
        .filter(charm => Number.isFinite(+charm.seq) && +charm.seq < runeSeq)
      : [];
    const runeUsingHasVisibleAa = runeUsingAllVisibleOrdered
      && runeUsingVisibleBefore.length === 1;
    const runeUsingHasVirtualAa = runeUsingAllVisibleOrdered
      && runeUsingVisibleBefore.length === 0
      && runeUsingVirtualBefore.length === 1;
    const runeUsingBetweenAaAndSuffix = runeUsingHasVisibleAa || runeUsingHasVirtualAa;
    const runeUsingBoundaryCandidate = runeUsingHasVirtualAa
      ? [
        {
          comp: 'arrow',
          hits: [makeVirtualZeroHitForCharm(turn, null, runeUsingVirtualBefore[0], 0, {
            comp: 'arrow',
            hits: [],
          })],
        },
        runeUsingActionBlock,
      ]
      : split;
    const runeUsingSuffixDeterministic = runeUsingBetweenAaAndSuffix
      ? validateElementalBlock(runeUsingBoundaryCandidate[1], actionProfile.element || 'unknown', context)
      : null;
    const runeUsingSuffixCrit = runeUsingBetweenAaAndSuffix
      ? validateCritHomogeneity(runeUsingBoundaryCandidate[1])
      : null;
    const runeUsingSuffixCrossMobEvidenceAbsent = runeUsingSuffixDeterministic
      && (runeUsingSuffixDeterministic.reason === 'elemental_cluster_span_too_wide'
        || runeUsingSuffixDeterministic.reason === 'elemental_intersection_empty');
    const runeUsingSuffixCompatible = runeUsingSuffixDeterministic
      && (runeUsingSuffixDeterministic.ok || runeUsingSuffixCrossMobEvidenceAbsent);
    const runeUsingBoundaryConfirmed = runeUsingBetweenAaAndSuffix
      && runeUsingSuffixCompatible
      && runeUsingSuffixCrit && runeUsingSuffixCrit.ok;
    const allScore = leechPartitionScore(allSpell, context, turn);
    const splitScore = leechPartitionScore(split, context, turn);
    const runeUsingBoundaryScore = runeUsingBoundaryConfirmed && runeUsingBoundaryCandidate !== split
      ? leechPartitionScore(runeUsingBoundaryCandidate, context, turn)
      : splitScore;
    const allActionLeech = allScore.details.find(detail => detail.block && detail.block.comp === actionComp);
    const splitActionLeech = splitScore.details.find(detail => detail.block && detail.block.comp === actionComp);
    const splitExplainsRequiredVirtualHit = !!(
      !isBeamAction(action)
      && !actionProfile.multiStage
      && splitActionLeech && splitActionLeech.leech
      && splitActionLeech.leech.virtualZeroHits
      && splitActionLeech.leech.virtualZeroHits.length
      && !(allActionLeech && allActionLeech.leech
        && allActionLeech.leech.virtualZeroHits
        && allActionLeech.leech.virtualZeroHits.length)
    );
    const strongTimestampBoundary = hasStrongTimestampAaSpellBoundary(hits, action);
    const beamSubline = isBeamAction(action) ? validateBeamSublineBlock({ comp: actionComp, hits, action }, context) : null;
    const forceA1 = shouldForceA1ByLeech(hits, context, action, beamSubline);
    const deathEchoFirstHitExplained = deathEchoExplainsFirstHit(hits, action);
    const suffixSize = hits.length - 1;
    const evidenceHasMinimalSuffix = suffixSize >= 2;
    const critStateBoundary = evidenceHasMinimalSuffix && firstHitCritStateBoundary(hits);
    const sameMobSeparationEvidence = evidenceHasMinimalSuffix && firstHitSeparationFixesSameMobExactness(hits, action, context);
    const beamLeechForceNeutral = isBeamAction(action)
      && forceA1.force
      && forceA1.reason === 'first_hit_n1_suffix_accepts_n_minus_1'
      && !strongTimestampBoundary
      && !critStateBoundary
      && !sameMobSeparationEvidence;
    const timestampBoundaryConfirmed = strongTimestampBoundary && !deathEchoFirstHitExplained;
    const forceA1Confirmed = forceA1.force
      && !beamLeechForceNeutral
      && (!actionProfile.multiStage || evidenceHasMinimalSuffix);
    const multiStageFirstHitLeechBoundary = evidenceHasMinimalSuffix
      && actionProfile.multiStage
      && forceA1.firstN1
      && forceA1.firstN1.usable
      && forceA1.firstN1.ok
      && forceA1.firstAll
      && forceA1.firstAll.usable
      && !forceA1.firstAll.ok
      && !forceA1.firstAll.cappedLow;
    const physicalActionCleanLeechTie = actionProfile.element === 'physical'
      && allScore.usable > 0
      && splitScore.usable > 0
      && allScore.bad === 0
      && splitScore.bad === 0
      && allScore.clean === allScore.usable
      && splitScore.clean === splitScore.usable;
    let chosen = physicalActionCleanLeechTie ? split : allSpell;
    let reason = physicalActionCleanLeechTie
      ? 'single_target_aa_physical_order_tiebreak_after_clean_leech_tie'
      : 'single_target_aa_all_action_without_positive_aa_evidence';

    const execA = isExecutionerThrowAction(action) && context ? context.executionerTierA : null;
    const execMaxTargets = execA ? executionerMaxTargets(execA) : null;
    const targetCeiling = execMaxTargets != null
      ? { max: execMaxTargets, swapSlack: 0, reason: 'ek_executioner_tier_target_ceiling_splits_aa' }
      : Number.isFinite(actionProfile.maxTargets)
        ? { max: actionProfile.maxTargets, swapSlack: actionProfile.swappedMobTarget ? SWAPPED_MOB_EXTRA_TARGETS : 0, reason: 'ek_area_spell_target_ceiling_splits_aa' }
        : null;
    const targetCeilingSplit = !!targetCeiling
      && hits.length > targetCeiling.max
      && hits.length - 1 <= targetCeiling.max + targetCeiling.swapSlack;
    let execOverkillSameMobSplit = false;
    if (execA && !targetCeilingSplit && hits.length >= 3 && hits.every(h => h.overkill && !h.virtual)) {
      const merged = executionerSameMobIncompatiblePairs(hits, context, execA);
      execOverkillSameMobSplit = merged.length > 0
        && merged.every(pair => pair.includes(hits[0]))
        && executionerSameMobIncompatiblePairs(hits.slice(1), context, execA).length === 0;
    }

    const secondStrikeAssigned = !!actionProfile.secondStrike && hits.some(h => h.multiStageStage === 'echo');
    const firstStrikeSize = secondStrikeAssigned ? hits.filter(h => h.multiStageStage !== 'echo').length : hits.length;
    const firstHitIsWholeFirstStrike = secondStrikeAssigned && firstStrikeSize === 1;

    if (firstHitIsWholeFirstStrike) {
      chosen = allSpell;
      reason = 'second_strike_proves_first_hit_is_spell';
    } else if (runeUsingBoundaryConfirmed) {
      chosen = runeUsingBoundaryCandidate;
      reason = 'single_target_aa_rune_using_boundary';
    } else if (targetCeilingSplit) {
      chosen = split;
      reason = targetCeiling.reason;
    } else if (execOverkillSameMobSplit) {
      chosen = split;
      reason = 'ek_executioner_overkill_same_mob_real_damage_splits_aa';
    } else if (timestampBoundaryConfirmed) {
      chosen = split;
      reason = 'ek_timestamp_boundary_aa_then_spell';
    } else if (deathEchoFirstHitExplained) {
      chosen = allSpell;
      reason = 'ms_death_echo_multistage_not_independent_aa_evidence';
    } else if (beamSubline && beamSubline.ok) {
      chosen = allSpell;
      reason = 'ms_beam_subline_validated_no_a1';
    } else if (beamLeechForceNeutral) {
      chosen = allSpell;
      reason = 'ms_beam_leech_cardinality_not_independent_aa_evidence';
    } else if (critStateBoundary) {
      chosen = split;
      reason = 'ek_positional_aa_confirmed_by_crit_state_boundary';
    } else if (sameMobSeparationEvidence) {
      chosen = split;
      reason = 'ek_positional_aa_confirmed_by_same_mob_exactness_boundary';
    } else if (multiStageFirstHitLeechBoundary) {
      chosen = split;
      reason = 'single_target_aa_multistage_action_first_hit_leech_signature';
    } else if (splitExplainsRequiredVirtualHit) {
      chosen = split;
      reason = 'single_target_aa_split_required_by_virtual_zero_leech_cardinality';
    } else if (forceA1Confirmed) {
      chosen = split;
      reason = 'ek_a1_forced_by_leech_cardinality_' + forceA1.reason;
    } else if (allSpellManaLeechHomogeneous(hits)) {
      chosen = allSpell;
      reason = 'ek_all_spell_mana_leech_homogeneous_N_equals_k_no_a1_signature';
    } else {
      const allHasEvidence = allScore.usable >= 2;
      const splitHasEvidence = splitScore.usable >= 2;
      if (allHasEvidence && !forceA1.force && (allScore.bad < splitScore.bad || (allScore.bad === 0 && splitScore.bad > 0))) {
        chosen = allSpell;
        reason = 'ek_all_spell_validated_by_leech_cardinality';
      } else if (allHasEvidence && splitHasEvidence && allScore.bad === 0 && splitScore.bad === 0 && allScore.clean > splitScore.clean + 1) {
        chosen = allSpell;
        reason = 'ek_all_spell_stronger_leech_cardinality';
      } else if (!isBeamAction(action)
        && evidenceHasMinimalSuffix
        && splitHasEvidence
        && splitScore.bad < allScore.bad
        && splitScore.clean > allScore.clean
        && forceA1.firstN1
        && forceA1.firstN1.usable
        && forceA1.firstN1.ok) {
        chosen = split;
        reason = 'ek_positional_aa_confirmed_by_leech_cardinality';
      }
    }

    const aaAboveCeiling = defs => defs.some(d => d.comp === 'arrow' && mageAaAboveCeiling(d, context));
    if (chosen !== allSpell && aaAboveCeiling(chosen)) {
      chosen = allSpell;
      reason = 'mage_aa_above_ceiling_blocks_split';
    }

    if (chosen === allSpell && mageAaManaMarked(hits[0], context) && !hits.slice(1).some(h => mageAaManaMarked(h, context))) {
      chosen = split;
      reason = 'mage_aa_mana_mark_confirms_split';
    }

    if (chosen === split
      && !runeUsingBoundaryConfirmed
      && firstHitSharesExactOriginalWithRest(hits)) {
      chosen = allSpell;
      reason = 'h005_same_mob_state_exact_match_blocks_aa_split';
    }

    const h005VetoHasJurisdiction = H005_MERGED_VETO_JURISDICTION.some(re => re.test(reason));
    if (chosen === split
      && h005VetoHasJurisdiction
      && !runeUsingBoundaryConfirmed
      && hits.length > 1) {
      const aaCandidate = hits[0];
      const setup = context && context.leechSetup;
      const acceptsExactly = (block, n) => ['life', 'mana'].some(channel => {
        const verdict = observedLeechAcceptsN(aaCandidate, setup, n, channel, block, context);
        return !!(verdict && verdict.usable && verdict.ok);
      });
      const mergedProven = acceptsExactly(allSpell[0], firstStrikeSize);
      const aaProven = acceptsExactly({ comp: 'arrow', hits: [aaCandidate] }, 1);
      if (mergedProven && !aaProven) {
        chosen = allSpell;
        reason = 'h005_merged_leech_exact_blocks_aa_split';
      }
    }

    if (chosen === allSpell
      && !runeUsingBoundaryConfirmed
      && hits.length > 1
      && firstHitLowBlowSameMobBoundary(hits)
      && !forceA1.force) {
      chosen = split;
      reason = 'ek_positional_aa_confirmed_by_low_blow_same_mob_boundary';
    }

    const actionBlock = chosen.find(def => def.comp === actionComp);
    if (actionBlock && isSingleTargetAction(actionComp, action) && actionBlock.hits.length > 1) {
      return null;
    }

    if (chosen === allSpell
      && actionBlock
      && concreteAreaActionCanExplainTurn
      && !actionProfile.multiStage
      && !secondStrikeAssigned
      && !isBeamAction(action)) {
      const areaBlock = { comp: actionComp, hits: actionBlock.hits, action };
      const visibleMain = actionBlock.hits.filter(hit => isMainHit(hit) && !hit.virtual);
      const firstVisibleSeq = visibleMain.length
        ? Math.min(...visibleMain.map(hit => Number.isFinite(+hit.seq) ? +hit.seq : Infinity))
        : Infinity;
      const blockKills = eligibleVirtualZeroCharmsForBlock(turn, areaBlock, context);
      const precedingKills = blockKills
        .filter(charm => Number.isFinite(+charm.seq) && +charm.seq < firstVisibleSeq);
      const visibleN = allActionLeech && allActionLeech.leech;
      let higherNUsable = 0;
      let higherNAccepted = 0;
      if (visibleMain.length) {
        const maxN = visibleMain.length + Math.max(1, blockKills.length);
        for (let n = visibleMain.length + 1; n <= maxN; n += 1) {
          const check = validateLeechBlockForN(areaBlock, context, n);
          if (!check || !check.usable) continue;
          higherNUsable += 1;
          if (check.ok) higherNAccepted += 1;
        }
      }
      if (precedingKills.length === 1
        && visibleN && visibleN.usable && visibleN.ok
        && higherNUsable > 0 && higherNAccepted === 0) {
        const virtualAa = makeVirtualZeroHitForCharm(turn, null, precedingKills[0], 0, {
          comp: 'arrow',
          hits: [],
        });
        chosen = [
          { comp: 'arrow', hits: [virtualAa] },
          actionBlock,
        ];
        reason = 'single_target_aa_virtual_charm_kill_before_area_action';
      }
    }

    if (actionBlock && canUseVirtualZeroForBlock({ comp: actionComp, action })) {
      const chosenScore = runeUsingBoundaryConfirmed && chosen === runeUsingBoundaryCandidate
        ? runeUsingBoundaryScore
        : (chosen === split ? splitScore : allScore);
      const chosenActionLeech = chosenScore.details.find(detail => detail.block && detail.block.comp === actionComp);
      let virtuals = runeUsingBoundaryConfirmed
        ? []
        : (chosenActionLeech && chosenActionLeech.leech
          && chosenActionLeech.leech.virtualZeroHits || []);
      const chosenAaBlock = chosen.find(def => def.comp === 'arrow');
      const chosenHasVisibleAa = !!(chosenAaBlock
        && chosenAaBlock.hits.some(hit => isMainHit(hit) && !hit.virtual));
      if (!virtuals.length
        && (actionProfile.multiStage || isBeamAction(action) || runeUsingBoundaryConfirmed
          || chosenHasVisibleAa)) {
        const areaBlock = { comp: actionComp, hits: actionBlock.hits, action };
        let charms = eligibleVirtualZeroCharmsForBlock(turn, areaBlock, context);
        if (runeUsingBoundaryConfirmed) {
          charms = charms.filter(charm => Number.isFinite(+charm.seq) && +charm.seq > runeSeq);
        }
        virtuals = charms.map((charm, index) => makeVirtualZeroHitForCharm(turn, action, charm, index, areaBlock));
      }
      if (virtuals.length) actionBlock.hits = actionBlock.hits.concat(virtuals);
    }

    function violatesUniqueBossSingleAction(def) {
      const mainHits = (def && def.hits || []).filter(hit => isMainHit(hit) && !hit.virtual);
      if (mainHits.length <= 1) return false;
      const mobs = new Set(mainHits.map(hit => normalizeName(hit.mob || '')));
      if (mobs.size !== 1) return false;
      return !!context.bossMobs && context.bossMobs.has([...mobs][0]);
    }

    function buildValidatedDefs(candidateDefs, candidateReason) {
      const built = candidateDefs.map(def => {
        const componentAction = def.comp === actionComp
          ? (chooseActionForComponent(
            actionComp,
            def.hits.filter(hit => !hit.virtual),
            componentActionPool(actionComp, actions, context.vocation),
          ) || def.action || null)
          : (def.action || null);
        const block = { comp: def.comp, hits: def.hits.slice(), action: componentAction };
        let deterministic;
        let critHomogeneity = { ok: true };
        if (def.comp === actionComp) {
          if (isTerraBurstAction(block.action)) {
            const action = block.action || {};
            const words = normalizeName(action.words || action.spell || action.name || '');
            const label = normalizeName(action.profile && action.profile.label || '');
            const entry = BONUS_TIER_ACTIONS[words] || Object.values(BONUS_TIER_ACTIONS).find(a => a.label === label);
            const el = entry ? entry.element : (action.profile && action.profile.element) || 'unknown';
            deterministic = validateElementalBlock(block, el, context);
            critHomogeneity = validateCritHomogeneity(block);
          } else {
            const el = block.action && block.action.profile && block.action.profile.element;
            if (el === 'physical') {
              deterministic = { ok: true, reason: 'ek_physical_spell_not_hard_gated_by_intersection' };
              critHomogeneity = validateCritHomogeneity(block);
            } else {
              const effective = block.comp === 'spell' ? sorcererSpellElement(block.action, block.hits, context) : el;
              deterministic = validateElementalBlock(block, effective || 'unknown', context);
              critHomogeneity = validateCritHomogeneity(block);
            }
          }
        } else {
          deterministic = isMageVocation(context)
            ? { ok: true, known: 0, unknown: block.hits.length, reason: 'mage_aa_element_unknown' }
            : validatePhysicalBlock(block);
        }
        return Object.assign({}, def, {
          action: componentAction,
          deterministic,
          critHomogeneity,
          leech: validateLeechBlockOfficialRates(block, context),
          reason: candidateReason,
        });
      });
      const actionDef = built.find(d => d.comp === actionComp);
      const ms = actionDef && actionDef.action && actionDef.action.profile && actionDef.action.profile.multiStage;
      const stagesNotYetAssigned = !!(ms && ms.confirmation !== 'elemental');
      const act = actionDef && actionDef.action;
      const declaredMultiLevel = isBeamAction(act) ? 'beam'
        : stagesNotYetAssigned ? 'multi_stage_unassigned'
          : isTerraBurstAction(act) ? 'terra_burst'
            : isChainSpellAction(act) ? 'chain_spell'
              : null;
      const declaredMultiLevelAction = !!declaredMultiLevel;
      if (declaredMultiLevelAction && actionDef && actionDef.deterministic
        && actionDef.deterministic.ok === false
        && actionDef.deterministic.reason === 'same_mob_state_exact_original_mismatch') {
        actionDef.deterministic = Object.assign({}, actionDef.deterministic, {
          evidence: 'absent',
          evidenceReason: 'declared_multi_level_not_yet_labeled',
          declaredMultiLevel,
        });
      }
      const uniqueBossSingleActionViolation = actionDef && violatesUniqueBossSingleAction(actionDef);
      const hardVeto = actionDef && (
        uniqueBossSingleActionViolation
        || (!declaredMultiLevelAction && actionDef.deterministic && actionDef.deterministic.ok === false && actionDef.deterministic.reason === 'same_mob_state_exact_original_mismatch')
        || (actionDef.critHomogeneity && actionDef.critHomogeneity.ok === false)
      );
      const vetoReason = hardVeto
        ? (uniqueBossSingleActionViolation
          ? 'boss_unique_target_single_action_multi_hit'
          : ((actionDef.critHomogeneity && actionDef.critHomogeneity.ok === false) ? actionDef.critHomogeneity.reason : actionDef.deterministic.reason))
        : null;
      return { defs: built, hardVeto, vetoReason };
    }

    let picked = buildValidatedDefs(chosen, reason);
    if (picked.hardVeto) {
      const chosenHasAaBoundary = chosen === split
        || (runeUsingBoundaryConfirmed && chosen === runeUsingBoundaryCandidate);
      const alternate = chosenHasAaBoundary ? allSpell : split;
      const alternateReason = (chosenHasAaBoundary ? 'ek_all_spell' : 'ek_positional_aa_first_hit')
        + '_confirmed_by_deterministic_validation_after_hard_veto';
      const altPicked = buildValidatedDefs(alternate, alternateReason);
      if (altPicked && !altPicked.hardVeto && !aaAboveCeiling(alternate)) {
        picked = altPicked;
        reason = alternateReason;
      } else {
        return unresolvedTurn(turn, [{ candidate: null, violations: [{ reason: picked.vetoReason, detail: picked.defs.find(d => d.comp === actionComp).deterministic }] }], picked.vetoReason);
      }
    }
    const defs = picked.defs;

    registerConsolidatedActions(context, defs);

    return finalizeManualTurn(turn, defs, reason, context);
  }

  const CONSUMED_ACTION_KEYS = ['consolidatedSpellCasts', 'consolidatedRuneUses', 'consolidatedGrenadeCasts'];

  function hiddenKillLeechRate(hit, channel, context) {
    const basis = leechDamageBasis(hit, context);
    return basis > 0 ? (+hit[channel] || 0) / basis : 0;
  }

  function isBossHit(hit, context) {
    return !!(context && context.bossMobs && context.bossMobs.has(normalizeName(hit.mob)));
  }

  function componentProvesHiddenKill(components, hit, context) {
    const component = (components || []).find(c => c.hits.includes(hit));
    if (!component) return false;
    return ['manaLeech', 'lifeLeech'].some(channel => {
      const whole = component.hits.filter(q => q !== hit && !q.overkill && isMainHit(q) && !isBossHit(q, context)
        && hiddenKillLeechRate(q, channel, context) > 0);
      const sameMob = q => elementalStateKey(q) === elementalStateKey(hit);
      const hitsAt = ts => component.hits.filter(q => q.ts === ts).length;
      const sameSecond = whole.filter(q => q.ts === hit.ts);
      const peers = [
        sameSecond.filter(sameMob),
        sameSecond,
        whole.filter(q => sameMob(q) && hitsAt(q.ts) === hitsAt(hit.ts)),
      ].find(group => group.length);
      if (!peers) return false;
      const leech = +hit[channel] || 0;
      const lowestRate = hiddenKillLeechRate(hit, channel, context) * (leech - 1) / (leech || 1);
      return peers.every(q => lowestRate > hiddenKillLeechRate(q, channel, context));
    });
  }

  function subsetsOfSize(items, size) {
    if (size === 0) return [[]];
    return items.flatMap((item, i) => subsetsOfSize(items.slice(i + 1), size - 1).map(rest => [item].concat(rest)));
  }

  const STAGE_LABEL_KEYS = ['multiStageStage', 'multiStageCastTs', 'multiStageTierStage'];

  function resolveTurn(turn, facts, context) {
    const labels = turn.hits.filter(h => h.hiddenKill && h.multiStageStage).map(h => [h, STAGE_LABEL_KEYS.map(key => h[key])]);
    for (const [h] of labels) for (const key of STAGE_LABEL_KEYS) delete h[key];
    const result = resolveTurnFromScratch(turn, facts, context);
    for (const [h, values] of labels) if (h.hiddenKill) STAGE_LABEL_KEYS.forEach((key, i) => { if (values[i] !== undefined) h[key] = values[i]; });
    return result;
  }

  function markHiddenKill(hits, killed) {
    for (const h of hits) h.overkill = h.hiddenKill = killed;
  }

  function killsProvedByLeechWithoutXp(turn, context) {
    const xpLines = context && context.serverFacts && context.serverFacts.xpLines;
    if (!xpLines || xpLines.length || !context.leechSetup) return [];
    return turn.hits.filter(h => isMainHit(h) && !h.overkill && h.dmg > 0
      && ['life', 'mana'].some(channel => observedLeechAcceptsN(h, context.leechSetup, 1, channel, null, context).tooHigh));
  }

  function isHiddenKillSuspect(turn, direct, hit) {
    if (!isMainHit(hit) || hit.overkill || !(hit.dmg > 0)) return false;
    if (creatureDiesWithoutXp(hit.mob)) return true;
    return direct.reason === 'same_mob_state_exact_original_mismatch' && (hit.xpAfterLoss || cutBySameMobPeer(turn.hits, hit));
  }

  function leechlessKillInsideDeathEcho(turn, suspects, resolveWith) {
    const leechless = ts => turn.hits.every(q => q.ts !== ts || !(q.lifeLeech > 0 || q.manaLeech > 0));
    const closing = [];
    for (const h of suspects.filter(s => creatureDiesWithoutXp(s.mob) && leechless(s.ts))) {
      const retry = resolveWith([h]);
      markHiddenKill([h], false);
      if (retry.status !== 'resolved') continue;
      const echo = retry.components.find(c => c.hits.includes(h) && isDeathEchoAction(c.action));
      const whole = echo ? echo.hits.filter(q => q !== h && isMainHit(q) && !q.overkill) : [];
      if (!whole.some(q => q.ts !== h.ts && elementalStateKey(q) === elementalStateKey(h))) continue;
      const sameBlast = whole.filter(q => q.ts === h.ts);
      closing.push({ hit: h, inside: sameBlast.some(q => q.seq < h.seq) && sameBlast.some(q => q.seq > h.seq) });
    }
    return closing.length === 1 && closing[0].inside ? closing[0].hit : null;
  }

  function resolveTurnFromScratch(turn, facts, context) {
    markHiddenKill(turn.hits.filter(h => h.hiddenKill), false);
    const direct = resolveTurnAsMarked(turn, facts, context);
    if (direct.status === 'resolved') return direct;
    const suspects = turn.hits
      .filter(h => isHiddenKillSuspect(turn, direct, h))
      .sort((a, b) => hiddenKillLeechRate(b, 'manaLeech', context) - hiddenKillLeechRate(a, 'manaLeech', context));
    const provenKills = killsProvedByLeechWithoutXp(turn, context);
    if (!suspects.length && !provenKills.length) return direct;
    const consumed = CONSUMED_ACTION_KEYS.map(key => [key, context[key]]);
    const resolveWith = killed => {
      markHiddenKill(killed, true);
      for (const [key, set] of consumed) if (set) context[key] = new Set(set);
      return resolveTurnAsMarked(turn, facts, context);
    };
    if (provenKills.length) {
      const retry = resolveWith(provenKills);
      if (retry.status === 'resolved') return retry;
      markHiddenKill(provenKills, false);
    }
    const combinable = suspects.filter(h => creatureDiesWithoutXp(h.mob) || h.xpAfterLoss);
    for (let size = 1; size <= suspects.length; size++) {
      for (const killed of subsetsOfSize(size === 1 ? suspects : combinable, size)) {
        const retry = resolveWith(killed);
        if (retry.status === 'resolved' && killed.every(h => componentProvesHiddenKill(retry.components, h, context))) return retry;
        markHiddenKill(killed, false);
      }
    }
    const leechlessKill = leechlessKillInsideDeathEcho(turn, suspects, resolveWith);
    if (leechlessKill) markHiddenKill([leechlessKill], true);
    for (const [key, set] of consumed) context[key] = set;
    return resolveTurnAsMarked(turn, facts, context);
  }

  function resolveTurnAsMarked(turn, facts, context) {
    const strict = resolveTurnInner(turn, facts, context);
    if (!context || !context.omegaSetup || !context.omegaSetup.active) return strict;
    if (strict && strict.status === 'resolved') return strict;
    const relaxed = SessionContext.withHitScopeField(
      context, '_omegaCrossStateTolerance', OMEGA_CROSS_STATE_TOLERANCE,
      () => resolveTurnInner(turn, facts, context));
    if (relaxed && relaxed.status === 'resolved') {
      relaxed.omegaCrossStateToleranceUsed = OMEGA_CROSS_STATE_TOLERANCE;
      return relaxed;
    }
    return resolveTurnInner(turn, facts, context);
  }

  function resolveTurnInner(turn, facts, context) {
    turn.actions = actionsNearTurn(turn, facts, context);
    if (hitPerkSessionActive(context)) {
      for (const h of turn.hits) h.omegaActive = false;
    }
    turn.hits.forEach(h => enrichHitEvidence(h, context));

    const singleTargetAaTurn = resolveSingleTargetAaVocationTurn(turn, facts, context);
    if (singleTargetAaTurn) {
      if (singleTargetAaTurn.status === 'unresolved'
        && isPartialEdgeMissingEvidence(turn, singleTargetAaTurn.rejected, context)) {
        return partialEdgeMissingEvidenceTurn(turn, singleTargetAaTurn.rejected);
      }
      return singleTargetAaTurn;
    }

    let candidates = [];
    let rejected = [];
    const valCache = new Map();
    const runShapes = (useGuided, lastResortMode) => {
      const outCandidates = [];
      const outRejected = [];
      for (const shape of possibleShapes(turn.actions, lastResortMode === 'arrowGrenadeSpell')) {
        const hasGrenade = shape.indexOf('grenade') !== -1;
        if (lastResortMode === 'singleHitGrenade' && !hasGrenade) continue;
        const cutsList = useGuided
          ? cutsFromPositions(useGuided, turn.hits.length, shape.length)
          : segmentations(turn.hits.length, shape.length);
        const shapeKey = shape.join('>');
        for (const cuts of cutsList) {
          const cacheKey = (lastResortMode ? lastResortMode + '|' : '') + shapeKey + '|' + cuts.join(',');
          let val = valCache.get(cacheKey);
          if (val === undefined) {
            const cand = candidateFromShape(turn, shape, cuts);
            if (lastResortMode === 'singleHitGrenade') cand.singleHitGrenadeLastResort = true;
            if (hasGrenade && grenadeCandidateWindowInvalid(cand, turn.actions, context)) { valCache.set(cacheKey, null); continue; }
            val = validateCandidate(cand, turn, turn.actions, context);
            valCache.set(cacheKey, val);
          } else if (val === null) {
            continue;
          }
          if (val.ok) outCandidates.push(val);
          else if (!(context && context.grenadeAssignmentOnly)) outRejected.push(val);
        }
      }
      return { candidates: outCandidates, rejected: outRejected };
    };
    const guidedPositions = guidedCutPositions(turn.hits, turn.actions);
    let usedGuided = !!guidedPositions;
    let pass = runShapes(guidedPositions || null);
    if (usedGuided && !pass.candidates.length) { pass = runShapes(null); usedGuided = false; }
    if (!pass.candidates.length) {
      const lastResortPass = runShapes(null, 'arrowGrenadeSpell');
      pass = { candidates: lastResortPass.candidates, rejected: pass.rejected.concat(lastResortPass.rejected) };
    }
    if (!pass.candidates.length) {
      pass = { candidates: runShapes(null, 'singleHitGrenade').candidates, rejected: pass.rejected };
    }
    candidates = pass.candidates;
    rejected = pass.rejected;

    if (!candidates.length) {
      if (isPartialEdgeMissingEvidence(turn, rejected, context)) return partialEdgeMissingEvidenceTurn(turn, rejected);
      return unresolvedTurn(turn, rejected, 'no_valid_partition');
    }
    neutralizePhysicalAxisTimingFamily(candidates);
    candidates.sort(compareValidated);
    promotePhysicalAxisSingleBlockByLeech(candidates);
    if (usedGuided && ((candidates[0].score.leechContradictions || 0) > 0 || (candidates[0].score.cappedLowHits || 0) > 0)) {
      pass = runShapes(null);
      candidates = pass.candidates;
      rejected = pass.rejected;
      neutralizePhysicalAxisTimingFamily(candidates);
      candidates.sort(compareValidated);
      promotePhysicalAxisSingleBlockByLeech(candidates);
    }
    const best = candidates[0];
    const second = candidates[1] || null;

    if (second && best.score.timestampSplitPenalty === second.score.timestampSplitPenalty &&
        best.score.mechanicalOrder === second.score.mechanicalOrder &&
        best.score.timing === second.score.timing &&
        best.score.deterministicHits === second.score.deterministicHits &&
        best.score.leechFits === second.score.leechFits &&
        best.score.leechContradictions === second.score.leechContradictions &&
        best.score.grenadeRolloverPenalty === second.score.grenadeRolloverPenalty &&
        best.score.acausalHits === second.score.acausalHits &&
        best.score.actionRecencyPenalty === second.score.actionRecencyPenalty &&
        best.score.virtualZeroHits === second.score.virtualZeroHits &&
        best.score.unknownHits === second.score.unknownHits &&
        best.score.cappedLowHits === second.score.cappedLowHits &&
        best.score.components === second.score.components &&
        (best.candidate.shape.join('>') !== second.candidate.shape.join('>') || best.candidate.cuts.join(',') !== second.candidate.cuts.join(','))) {
      const bracketWinner = sameMobLeechBracketWinner(turn, best, second);
      if (bracketWinner) {
        registerConsolidatedActions(context, bracketWinner.candidate.components);
        return withValidPartitions(finalizeTurn(turn, bracketWinner, rejected.concat([best, second].filter(c => c !== bracketWinner)), context), candidates, context);
      }
      return withValidPartitions(unresolvedTurn(turn, rejected.concat([best, second]), 'ambiguous_equal_best_partitions'), candidates, context);
    }

    registerConsolidatedActions(context, best.candidate.components);

    return withValidPartitions(finalizeTurn(turn, best, rejected, context), candidates, context);
  }

  function withValidPartitions(result, candidates, context) {
    if (!result || !(context && context.options && context.options.diagnoseValidPartitions)) return result;
    const demoted = candidates.some(v => v.score.timingDemoted);
    result.validPartitions = candidates.map(v => Object.assign({}, v.score));
    result.tieBreakKeys = validatedScoreOrder(demoted).filter(([, dir]) => dir !== 0).map(([key]) => key).concat(['shapeKey', 'cutKey']);
    return result;
  }

  function turnHasEligibleGrenadeCast(turn, facts) {
    const casts = facts && facts.local && facts.local.grenadeCasts || [];
    if (!casts.length || !turn || !turn.hits || !turn.hits.length) return false;
    const firstTs = Math.min(...turn.hits.map(h => h.ts));
    const lastTs = Math.max(...turn.hits.map(h => h.ts));
    return casts.some(c => {
      const impactLo = c.ts + 2, impactHi = c.ts + 4;
      return lastTs >= impactLo && firstTs <= impactHi;
    });
  }

  function componentIsResidue(components, index, setup) {
    const comp = components[index];
    if (!comp) return false;
    const mainHits = (comp.hits || []).filter(h => isMainHit(h) && !h.overkill);
    const k = mainHits.length;
    if (!k || k >= 3) return false;
    if (!setup || (!(setup.lifeBase > 0) && !(setup.manaBase > 0))) return false;
    const neighbors = [components[index - 1], components[index + 1]].filter(Boolean);
    for (const neighbor of neighbors) {
      const n = k + (neighbor.hits || []).filter(isMainHit).length;
      if (n <= k) continue;
      let anyChannel = false;
      let allCloserToFolded = true;
      for (const hit of mainHits) {
        const life = +hit.lifeLeech || 0, mana = +hit.manaLeech || 0;
        const lifeRate = effectiveLifeLeech(hit, setup), manaRate = effectiveManaLeech(hit, setup);
        let hitHasChannel = false, hitAgrees = true;
        if (life > 0 && lifeRate > 0) {
          const expAlone = expectedLeech(hit.dmg, lifeRate, k);
          const expFolded = expectedLeech(hit.dmg, lifeRate, n);
          if (expAlone != null && expFolded != null) {
            hitHasChannel = true;
            if (!(Math.abs(life - expFolded) < Math.abs(life - expAlone))) hitAgrees = false;
          }
        }
        if (mana > 0 && manaRate > 0) {
          const expAlone = expectedLeech(hit.dmg, manaRate, k);
          const expFolded = expectedLeech(hit.dmg, manaRate, n);
          if (expAlone != null && expFolded != null) {
            hitHasChannel = true;
            if (!(Math.abs(mana - expFolded) < Math.abs(mana - expAlone))) hitAgrees = false;
          }
        }
        if (!hitHasChannel) continue;
        anyChannel = true;
        if (!hitAgrees) { allCloserToFolded = false; break; }
      }
      if (anyChannel && allCloserToFolded) return true;
    }
    return false;
  }

  function turnCandidateHasResidue(t, context) {
    const components = (t && t.components) || [];
    const setup = context && context.leechSetup;
    for (let i = 0; i < components.length; i++) {
      if (componentIsResidue(components, i, setup)) return true;
    }
    return false;
  }

  function turnResolvesWithoutCast(turn, cast, facts, context) {
    if (!context) return true;
    return SessionContext.withOnlyConsolidatedGrenadeCast(context, cast, () => {
      const t = resolveTurn(turn, facts, context);
      return !!(t && t.status === 'resolved');
    });
  }

  function buildGrenadeCastAssignments(turns, facts, context) {
    const savedProbeState = SessionContext.enterProbeResolutionState(context);
    const candidatesByCast = new Map();
    const resolvedAssignmentTurns = new Map();
    const assigned = new Map();
    const winningCandidates = new Map();
    try {
      for (const turn of turns || []) {
        if (!turnHasEligibleGrenadeCast(turn, facts)) continue;
        const t = resolveTurn(turn, facts, context);
        resolvedAssignmentTurns.set(turn, t);
        if (!t || t.status !== 'resolved') continue;
        const hasResidue = turnCandidateHasResidue(t, context);
        for (const b of t.components || []) {
          if (!b || b.comp !== 'grenade' || !b.action) continue;
          if (!candidatesByCast.has(b.action)) candidatesByCast.set(b.action, []);
          candidatesByCast.get(b.action).push({ turn, turnTs: t.ts, hasResidue, rollover: null });
        }
      }

      const leechSetup = context && context.leechSetup;
      const canProveRollover = leechSetup && (leechSetup.lifeBase > 0 || leechSetup.manaBase > 0);
      if (canProveRollover) {
        for (let turnIndex = 0; turnIndex + 1 < (turns || []).length; turnIndex++) {
          const origin = turns[turnIndex], next = turns[turnIndex + 1];
          if (!turnHasEligibleGrenadeCast(origin, facts) || !next || !next.hits || next.hits.length < 2) continue;
          const resolvedOrigin = resolvedAssignmentTurns.get(origin);
          if (!resolvedOrigin || resolvedOrigin.status !== 'resolved') continue;

          for (const grenade of resolvedOrigin.components || []) {
            if (!grenade || grenade.comp !== 'grenade' || !grenade.action) continue;
            const cast = grenade.action;
            const impactOrdTs = [...new Set((grenade.hits || []).map(h => Number.isFinite(h.ordTs) ? h.ordTs : h.ts))]
              .sort((a, b) => a - b);
            if (impactOrdTs.length !== 1) continue;
            const rolloverOrdTs = impactOrdTs[0] + 1;
            let prefixLimit = 0;
            while (prefixLimit < next.hits.length &&
                   (Number.isFinite(next.hits[prefixLimit].ordTs) ? next.hits[prefixLimit].ordTs : next.hits[prefixLimit].ts) === rolloverOrdTs) {
              prefixLimit++;
            }
            if (!prefixLimit) continue;
            if (turnResolvesWithoutCast(next, cast, facts, context)) continue;

            const validPrefixes = [];
            const observedGrenadeHits = (grenade.hits || []).filter(h => origin.hits.includes(h));
            const rolloverActions = actionsNearTurn(
              Object.assign({}, origin, { hits: origin.hits.concat(next.hits.slice(0, 1)) }),
              facts,
              context
            );
            for (let prefixLength = 1; prefixLength <= prefixLimit && prefixLength < next.hits.length; prefixLength++) {
              const prefix = next.hits.slice(0, prefixLength);
              const originWithPrefix = Object.assign({}, origin, { hits: origin.hits.concat(prefix) });
              const nextWithoutPrefix = Object.assign({}, next, { hits: next.hits.slice(prefixLength) });
              const probeHits = observedGrenadeHits.concat(prefix);
              const probeCandidate = {
                shape: ['grenade'],
                cuts: [probeHits.length],
                components: [{ comp: 'grenade', start: 0, end: probeHits.length, hits: probeHits }],
              };
              const probeValidation = validateCandidate(probeCandidate, originWithPrefix, rolloverActions, context);
              if (!probeValidation.ok) continue;
              const resolvedWithPrefix = resolveTurn(originWithPrefix, facts, context);
              if (!resolvedWithPrefix || resolvedWithPrefix.status !== 'resolved') continue;
              const combinedGrenade = (resolvedWithPrefix.components || []).find(b =>
                b && b.comp === 'grenade' && b.action === cast &&
                prefix.every(h => (b.hits || []).includes(h)) &&
                (grenade.hits || []).filter(h => origin.hits.includes(h)).every(h => (b.hits || []).includes(h))
              );
              if (!combinedGrenade || !turnResolvesWithoutCast(nextWithoutPrefix, cast, facts, context)) continue;
              validPrefixes.push({
                turn: originWithPrefix,
                actualTurn: origin,
                nextTurn: next,
                prefix,
                turnTs: resolvedWithPrefix.ts,
                hasResidue: turnCandidateHasResidue(resolvedWithPrefix, context),
                rollover: { prefixLength },
              });
            }

            if (validPrefixes.length !== 1) continue;
            if (!candidatesByCast.has(cast)) candidatesByCast.set(cast, []);
            candidatesByCast.get(cast).push(validPrefixes[0]);
          }
        }
      }

      for (const [cast, cands] of candidatesByCast) {
        const distinctTs = new Set(cands.map(c => c.turnTs));
        if (distinctTs.size === 1) {
          const turnTs = cands[0].turnTs;
          assigned.set(cast, turnTs);
          const rollovers = cands.filter(c => c.turnTs === turnTs && c.rollover);
          if (rollovers.length === 1) winningCandidates.set(cast, rollovers[0]);
          else if (!rollovers.length) winningCandidates.set(cast, cands[0]);
          continue;
        }

        const noResidueTs = new Set(cands.filter(c => !c.hasResidue).map(c => c.turnTs));
        if (noResidueTs.size === 1) {
          const turnTs = [...noResidueTs][0];
          assigned.set(cast, turnTs);
          const winners = cands.filter(c => c.turnTs === turnTs);
          const rollovers = winners.filter(c => c.rollover);
          if (rollovers.length === 1) winningCandidates.set(cast, rollovers[0]);
          else if (!rollovers.length) winningCandidates.set(cast, winners[0]);
          continue;
        }

        const dependentTs = new Set(
          cands.filter(c => !turnResolvesWithoutCast(c.turn, cast, facts, context)).map(c => c.turnTs)
        );
        if (dependentTs.size === 1) {
          const turnTs = [...dependentTs][0];
          assigned.set(cast, turnTs);
          const winners = cands.filter(c => c.turnTs === turnTs);
          const rollovers = winners.filter(c => c.rollover);
          if (rollovers.length === 1) winningCandidates.set(cast, rollovers[0]);
          else if (!rollovers.length) winningCandidates.set(cast, winners[0]);
          continue;
        }

        assigned.set(cast, AMBIGUOUS_GRENADE_CAST);
      }

      const claimedRolloverHits = new Map();
      for (const [cast, winner] of winningCandidates) {
        if (!winner.rollover || assigned.get(cast) !== winner.turnTs) continue;
        for (const h of winner.prefix) {
          if (!claimedRolloverHits.has(h)) claimedRolloverHits.set(h, []);
          claimedRolloverHits.get(h).push(cast);
        }
      }
      for (const [cast, winner] of winningCandidates) {
        if (!winner.rollover || assigned.get(cast) !== winner.turnTs) continue;
        const conflicted = winner.prefix.some(h => (claimedRolloverHits.get(h) || []).length !== 1);
        const prefixStillPresent = winner.prefix.every((h, i) => winner.nextTurn.hits[i] === h);
        if (conflicted || !prefixStillPresent) {
          assigned.set(cast, AMBIGUOUS_GRENADE_CAST);
          continue;
        }
        winner.actualTurn.hits.push(...winner.prefix);
        winner.actualTurn.hits.sort((a, b) =>
          ((Number.isFinite(a.ordTs) ? a.ordTs : a.ts) - (Number.isFinite(b.ordTs) ? b.ordTs : b.ts)) ||
          ((a.seq || 0) - (b.seq || 0))
        );
        winner.nextTurn.hits.splice(0, winner.prefix.length);
      }
    } finally {
      SessionContext.exitProbeResolutionState(context, savedProbeState);
    }
    return assigned;
  }

  function resolveSpellRollovers(turns, resolved, facts, context) {
    const ordOf = h => (Number.isFinite(h.ordTs) ? h.ordTs : h.ts);
    const setFor = b => context[b.comp === 'spell' ? 'consolidatedSpellCasts' : b.comp === 'rune' ? 'consolidatedRuneUses' : 'consolidatedGrenadeCasts'];
    const snapshot = () => CONSUMED_ACTION_KEYS.map(k => new Set(context[k] || []));
    const restore = snap => CONSUMED_ACTION_KEYS.forEach((k, idx) => { context[k] = new Set(snap[idx]); });
    const blocksOf = r => ((r && r.components) || []).filter(b => b && b.action && (b.comp === 'spell' || b.comp === 'rune' || b.comp === 'grenade'));
    const resolveWith = (turn, base, released, kept) => {
      restore(base);
      for (const b of released) setFor(b).delete(b.action);
      for (const b of kept) setFor(b).add(b.action);
      return resolveTurn(turn, facts, context);
    };
    for (let i = 0; i + 1 < turns.length; i++) {
      if (!resolved[i] || resolved[i].status !== 'resolved' || !resolved[i + 1] || resolved[i + 1].status === 'resolved') continue;
      const origin = turns[i], next = turns[i + 1];
      if (!origin.hits.length || !next.hits.length) continue;
      const lastOrd = Math.max(...origin.hits.map(ordOf));
      const actionComps = (resolved[i].components || []).filter(b => b && (b.comp === 'spell' || b.comp === 'rune') && b.action
        && (b.hits || []).some(h => ordOf(h) === lastOrd));
      if (actionComps.length !== 1) continue;
      const comp = actionComps[0];
      let prefixLimit = 0;
      while (prefixLimit < next.hits.length && ordOf(next.hits[prefixLimit]) === lastOrd + 1) prefixLimit++;
      if (!prefixLimit) continue;
      const base = snapshot();
      const released = blocksOf(resolved[i]).concat(blocksOf(resolved[i + 1]));
      const valid = [];
      for (let len = 1; len <= prefixLimit; len++) {
        const prefix = next.hits.slice(0, len);
        const r = resolveWith(Object.assign({}, origin, { hits: origin.hits.concat(prefix) }), base, released, []);
        if (!r || r.status !== 'resolved') continue;
        const combined = (r.components || []).find(b => b && b.action === comp.action
          && prefix.concat(comp.hits || []).every(h => (b.hits || []).includes(h)));
        if (!combined) continue;
        const rest = next.hits.slice(len);
        const rn = rest.length ? resolveWith(Object.assign({}, next, { hits: rest }), base, released, blocksOf(r)) : null;
        if (rn && rn.status !== 'resolved') continue;
        valid.push(len);
      }
      if (valid.length !== 1) { restore(base); continue; }
      origin.hits.push(...next.hits.splice(0, valid[0]));
      resolved[i] = resolveWith(origin, base, released, []);
      resolved[i + 1] = next.hits.length ? resolveWith(next, base, released, blocksOf(resolved[i])) : null;
      restore(base);
      for (const b of released) setFor(b).delete(b.action);
      for (const b of blocksOf(resolved[i]).concat(blocksOf(resolved[i + 1]))) setFor(b).add(b.action);
    }
    return resolved.filter((r, idx) => turns[idx].hits.length);
  }

  const HIT_VERDICT_KEYS = ['overkill', 'hiddenKill'].concat(STAGE_LABEL_KEYS);

  function splitTurnsWithTwoCasts(turns, resolved, facts, context) {
    const setFor = b => context[b.comp === 'spell' ? 'consolidatedSpellCasts' : b.comp === 'rune' ? 'consolidatedRuneUses' : 'consolidatedGrenadeCasts'];
    const blocksOf = r => ((r && r.components) || []).filter(b => b.action && b.comp !== 'arrow');
    const aaSeconds = r => r.components.filter(b => b.comp === 'arrow').flatMap(b => b.hits).map(h => h.ts);
    const live = turns.filter(t => t.hits.length);
    const hasTwoCasts = t => !t.partialEdge && t.hits.length > 1
      && new Set(facts.local.spellCasts.filter(c => c.ts >= t.ts - 1 && c.ts <= t.ts + 3).map(c => c.ts)).size > 1;
    const startingAt = (turn, hits) => Object.assign({}, turn, { ts: hits[0].ts, clock: tsToClock(hits[0].ts), hits });
    const byLogOrder = (a, b) => a.ts - b.ts || (a.seq || 0) - (b.seq || 0);
    const impactsFollowCast = r => blocksOf(r).every(b => b.hits.every(h => b.action.ts - h.ts <= 1));
    const stagesStayWithCast = r => r.components.every(b => b.hits.every(h => h.multiStageCastTs == null || (b.action && b.action.ts === h.multiStageCastTs)));
    const out = [];
    for (let i = 0; i < live.length; i++) {
      const turn = live[i];
      if (resolved[i].status === 'resolved' || !hasTwoCasts(turn)) { out.push(resolved[i]); continue; }
      const consumed = CONSUMED_ACTION_KEYS.map(key => [key, context[key]]);
      const resolvePart = (part, released, kept) => {
        for (const [key, set] of consumed) context[key] = new Set(set || []);
        for (const b of released) setFor(b).delete(b.action);
        for (const b of kept) setFor(b).add(b.action);
        const result = resolveTurn(part, facts, context);
        return result.status === 'resolved' && blocksOf(result).length && impactsFollowCast(result) && stagesStayWithCast(result) ? result : null;
      };
      const next = live[i + 1];
      const hitStates = turn.hits.concat(next ? next.hits : []).map(h => [h, HIT_VERDICT_KEYS.map(key => h[key])]);
      const restoreHits = () => { for (const [h, values] of hitStates) HIT_VERDICT_KEYS.forEach((key, k) => { if (values[k] === undefined) delete h[key]; else h[key] = values[k]; }); };
      const divisionsAt = cut => {
        const rest = turn.hits.slice(cut);
        const head = Object.assign({}, turn, { hits: turn.hits.slice(0, cut) });
        if (rest.some(h => h.multiStageCastTs != null && head.hits.some(q => q.multiStageCastTs === h.multiStageCastTs))) return [];
        const tails = [{ part: startingAt(Object.assign({}, turn, { id: turn.id + 'b' }), rest), released: [], turnsUsed: 1 }];
        if (next && next.ts >= rest[0].ts && next.ts - rest[0].ts <= 2) {
          tails.push({ part: startingAt(next, rest.concat(next.hits).sort(byLogOrder)), released: blocksOf(resolved[i + 1]), turnsUsed: 2 });
        }
        return tails.flatMap(({ part, released, turnsUsed }) => {
          const first = resolvePart(head, released, []);
          const second = first && resolvePart(part, released, blocksOf(first));
          if (!second) return [];
          const [before, after] = [aaSeconds(first), aaSeconds(second)];
          if (before.length && after.length && Math.min(...after) - Math.max(...before) <= 1) return [];
          const independent = part.hits.filter(h => h.multiStageCastTs == null);
          const fitsTurnWindow = turnsUsed === 2 && independent.every(h => h.ts - part.ts <= 1);
          return [{ cut, turnsUsed, fitsTurnWindow, resolve: () => { const start = resolvePart(head, released, []); return [start, resolvePart(part, released, blocksOf(start))]; } }];
        });
      };
      const cuts = turn.hits.map((h, k) => k).slice(1);
      const atSecondChange = k => turn.hits[k].ts !== turn.hits[k - 1].ts;
      let divisions = cuts.filter(atSecondChange).flatMap(divisionsAt);
      if (!divisions.length) divisions = cuts.filter(k => !atSecondChange(k)).flatMap(divisionsAt);
      if (new Set(divisions.map(d => d.cut)).size === 1) divisions = [divisions.find(d => d.fitsTurnWindow) || divisions[0]];
      restoreHits();
      for (const [key, set] of consumed) context[key] = set;
      if (divisions.length !== 1) { out.push(resolved[i]); continue; }
      const results = divisions[0].resolve();
      for (const b of results.flatMap(blocksOf)) setFor(b).add(b.action);
      out.push(...results);
      i += divisions[0].turnsUsed - 1;
    }
    return out.length === resolved.length && out.every((r, i) => r === resolved[i]) ? resolved : out;
  }

  function attackCastsReachingTurn(turn, facts) {
    const firstTs = Math.min(...turn.hits.map(h => h.ts));
    const lastTs = Math.max(...turn.hits.map(h => h.ts));
    const direct = facts.local.spellCasts.some(c => c.ts >= firstTs - 1 && c.ts <= lastTs + 1);
    const delayedElements = facts.local.spellCasts
      .filter(c => c.profile && c.profile.multiStage && c.profile.multiStage.delayed.delays.some(d => c.ts + d >= firstTs && c.ts + d <= lastTs))
      .map(c => c.profile.element);
    return { direct, delayedElements };
  }

  function componentProvesUnloggedRune(result, rune, delayedElements, context) {
    if (!result || result.status !== 'resolved') return false;
    const component = result.components.find(c => c.action === rune);
    if (!component || !component.leech || !component.leech.usable || !component.leech.ok) return false;
    const visible = component.hits.filter(h => !h.virtual);
    const uncritical = visible.filter(h => h.type !== 'crit');
    const block = { comp: 'rune', action: rune, hits: uncritical.length ? uncritical : visible };
    const closesIn = element => {
      const verdict = validateElementalBlock(block, element, context);
      return verdict.ok && verdict.known > 0;
    };
    return closesIn(rune.profile.element) && !delayedElements.some(closesIn);
  }

  function componentProvesUnloggedSingleTargetRune(result, rune) {
    if (!result || result.status !== 'resolved') return false;
    const component = result.components.find(c => c.action === rune);
    return !!(component && component.leech && component.leech.usable && component.leech.ok
      && component.hits.length === 1 && !component.hits[0].virtual);
  }

  function resolveUnloggedAreaRunes(turns, resolved, facts, context) {
    if (facts.server.itemUseLogged) return resolved;
    const live = turns.filter(t => t.hits.length);
    const pending = [];
    resolved.forEach((result, i) => {
      const turn = live[i];
      if (result.status === 'resolved' || turn.partialEdge) return;
      const casts = attackCastsReachingTurn(turn, facts);
      if (casts.direct) return;
      const first = turn.hits[0];
      const offer = name => ({
        kind: 'runeUse', seq: first.seq - 0.5, ts: first.ts, clock: first.clock, name, profile: RUNE_PROFILES[name], ignored: false, unlogged: true,
      });
      const candidates = ELEMENTAL_AREA_RUNES.map(offer);
      const single = offer('sudden death');
      const resolveWith = rune => {
        for (const other of candidates.concat(single)) context.consolidatedRuneUses.delete(other);
        return resolveTurn(turn, Object.assign({}, facts, {
          server: Object.assign({}, facts.server, { runeUses: rune ? [rune] : [] }),
        }), context);
      };
      const proven = candidates.filter(rune => componentProvesUnloggedRune(resolveWith(rune), rune, casts.delayedElements, context));
      const singleTarget = !casts.delayedElements.length && componentProvesUnloggedSingleTargetRune(resolveWith(single), single) ? single : null;
      resolveWith(null);
      if (proven.length || singleTarget) pending.push({ i, proven, singleTarget, resolveWith });
    });
    const sessionRunes = new Set(pending.filter(p => p.proven.length === 1).map(p => p.proven[0].name));
    for (const { i, proven, singleTarget, resolveWith } of pending) {
      const known = proven.filter(rune => sessionRunes.has(rune.name));
      if (known.length === 1) resolved[i] = resolveWith(known[0]);
      else if (!known.length && singleTarget) resolved[i] = resolveWith(singleTarget);
    }
    return resolved;
  }

  function sameMobLeechBracketWinner(turn, best, second) {
    if (!best || !second) return null;
    const shapeA = best.candidate.shape, shapeB = second.candidate.shape;
    if (shapeA.length !== 2 || shapeB.length !== 2 || shapeA.join('>') !== shapeB.join('>')) return null;
    const cutA = best.candidate.cuts[0], cutB = second.candidate.cuts[0];
    if (Math.abs(cutA - cutB) !== 1) return null;
    const lo = Math.min(cutA, cutB), hi = Math.max(cutA, cutB);
    const hits = turn.hits || [];
    const d = hits[lo];
    if (!d || !isMainHit(d)) return null;

    const channels = ['lifeLeech', 'manaLeech'];
    const dVals = {};
    for (const ch of channels) { const v = +d[ch] || 0; if (v > 0) dVals[ch] = v; }
    if (!Object.keys(dVals).length) return null;

    const nDisputed = Math.max(hits.length - lo, hi);
    const channelIsDiscriminating = (db, da, observed) =>
      Math.abs(db - da) > leechValueToleranceForN(nDisputed, observed);

    const mob = normalizeName(d.mob);
    const ew = !!d.exposeWeakness;
    function findAnchor(list) {
      let fallback = null;
      for (const h of list) {
        if (!h || !isMainHit(h)) continue;
        if (normalizeName(h.mob) !== mob) continue;
        if (!((+h.lifeLeech || 0) > 0) && !((+h.manaLeech || 0) > 0)) continue;
        if (!!h.exposeWeakness === ew) return h;
        if (!fallback) fallback = h;
      }
      return fallback;
    }
    const afterCandidate = cutA === lo ? best : second;
    const beforeCandidate = cutA === lo ? second : best;
    function voteToCandidate(voteBefore, voteAfter) {
      if (voteBefore === 0 && voteAfter === 0) return null;
      if (voteBefore > 0 && voteAfter > 0) return null;
      return voteAfter > 0 ? afterCandidate : beforeCandidate;
    }

    const anchorBefore = findAnchor(hits.slice(0, lo).slice().reverse());
    const anchorAfter = findAnchor(hits.slice(hi));
    if (anchorBefore && anchorAfter) {
      let voteBefore = 0, voteAfter = 0;
      for (const ch of channels) {
        const dv = dVals[ch];
        if (!(dv > 0)) continue;
        const bv = +anchorBefore[ch] || 0, av = +anchorAfter[ch] || 0;
        if (!(bv > 0) || !(av > 0)) continue;
        const db = Math.abs(dv - bv), da = Math.abs(dv - av);
        if (!channelIsDiscriminating(db, da, dv)) continue;
        if (db < da) voteBefore++;
        else if (da < db) voteAfter++;
      }
      return voteToCandidate(voteBefore, voteAfter);
    }

    const beforeCore = hits.slice(0, lo).filter(h => h && isMainHit(h));
    const afterCore = hits.slice(hi).filter(h => h && isMainHit(h));
    let voteBefore = 0, voteAfter = 0;
    for (const ch of channels) {
      const dv = dVals[ch];
      if (!(dv > 0)) continue;
      const beforeVals = beforeCore.map(h => +h[ch] || 0).filter(v => v > 0);
      const afterVals = afterCore.map(h => +h[ch] || 0).filter(v => v > 0);
      if (!beforeVals.length || !afterVals.length) continue;
      const db = Math.min(...beforeVals.map(v => Math.abs(dv - v)));
      const da = Math.min(...afterVals.map(v => Math.abs(dv - v)));
      if (!channelIsDiscriminating(db, da, dv)) continue;
      if (db < da) voteBefore++;
      else voteAfter++;
    }
    return voteToCandidate(voteBefore, voteAfter);
  }


  function burstBonusElement(block) {
    if (block.comp !== 'spell' || !isTerraBurstAction(block.action)) return null;
    const words = normalizeName(block.action.words || block.action.spell || block.action.name || '');
    const entry = BONUS_TIER_ACTIONS[words] ||
      Object.values(BONUS_TIER_ACTIONS).find(a => a.label === normalizeName(block.action.profile && block.action.profile.label || ''));
    return entry && entry.element || null;
  }

  function finalizeTurn(turn, validated, rejected, context) {
    const keepRejected = context && context.options && context.options.includeResolvedRejected;
    const components = [];
    let componentId = 1;
    for (const b of validated.candidate.components) {
      const label = actionLabel(b.comp, b.action);
      const unresolved = (b.comp !== 'arrow' && !label) ? true : false;
      const id = unresolved ? 'unresolved_component_' + componentId : b.comp + '_' + componentId;
      const bonusElement = burstBonusElement(b);
      for (const h of b.hits) {
        h.componentId = id;
        h.component = unresolved ? 'unresolved' : b.comp;
        h.actionLabel = unresolved ? ('Componente não resolvido ' + componentId) : label;
        const omega = !!(b.omegaHits && b.omegaHits.has(h));
        if (omega) h.omegaActive = true;
        if (omega || (bonusElement && h.evidence && h.evidence.elemental)) {
          enrichHitEvidence(h, context, bonusElement ? { element: bonusElement, multiplier: h.terraBurstBonusMultiplier || 1 } : null);
        }
      }
      components.push({
        id,
        index: componentId,
        comp: unresolved ? 'unresolved' : b.comp,
        action: b.action || null,
        actionLabel: unresolved ? ('Componente não resolvido ' + componentId) : label,
        hits: b.hits,
        deterministic: b.deterministic,
        leech: b.leech,
        gravSanActive: b.gravSanActive,
        gravSanTested: b.gravSanTested,
        gravSanModeCandidates: b.gravSanModeCandidates,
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
      components,
      hits: turn.hits,
      chosen: validated.score,
      rejectedCount: rejected.length,
      rejected: keepRejected ? rejected : [],
    };
  }

  function unresolvedTurn(turn, rejected, reason) {
    const components = [{
      id: 'unresolved_component_1',
      index: 1,
      comp: 'unresolved',
      actionLabel: 'Componente não resolvido 1',
      hits: turn.hits,
      reason,
    }];
    for (const h of turn.hits) {
      h.componentId = 'unresolved_component_1';
      h.component = 'unresolved';
      h.actionLabel = 'Componente não resolvido 1';
    }
    return { id: turn.id, idx: turn.idx, ts: turn.ts, clock: turn.clock, partialEdge: !!turn.partialEdge, status: 'unresolved', reason, components, hits: turn.hits, rejected };
  }

  function hasConcreteOffensiveAction(actions) {
    return !!(actions && (
      (actions.spellCasts && actions.spellCasts.length) ||
      (actions.runeUses && actions.runeUses.length) ||
      (actions.grenadeCasts && actions.grenadeCasts.length)
    ));
  }

  function isPartialEdgeMissingEvidence(turn, rejected, context) {
    return !!(turn && turn.partialEdge);
  }

  function partialEdgeMissingEvidenceTurn(turn, rejected) {
    const reason = 'partial_edge_missing_evidence';
    const result = unresolvedTurn(turn, rejected, reason);
    result.partialEdgeMissingEvidence = true;
    result.status = 'unresolved';
    for (const c of result.components || []) {
      c.reason = reason;
      c.partialEdgeMissingEvidence = true;
    }
    for (const h of result.hits || []) h.partialEdgeMissingEvidence = true;
    return result;
  }

  function aggregateRows(resolvedTurns) {
    const map = new Map();
    for (const t of resolvedTurns || []) {
      if (t && t.partialEdge) continue;
      for (const c of t.components || []) {
        if (c.comp === 'unresolved') continue;
        const key = c.comp + '|' + c.actionLabel;
        if (!map.has(key)) map.set(key, { label: c.actionLabel, kind: c.comp, turns: 0, hits: [], dmgBase: [], dmgEff: [] });
        const row = map.get(key);
        row.turns++;
        row.hits.push(c.hits.length);
        for (const h of c.hits) {
          if (h.countsAsHit !== false && (!h.overkill || c.hits.every(x => x.overkill))) {
          row.dmgEff.push(h.dmg);
          if (c.comp === 'arrow' && h.evidence && h.evidence.physical && h.evidence.physical.interval) row.dmgBase.push(Math.round((h.evidence.physical.interval[0] + h.evidence.physical.interval[1]) / 2));
          else row.dmgBase.push(h.dmg);
          }
        }
      }
    }
    return Array.from(map.values()).map(r => ({
      label: r.label,
      kind: r.kind,
      turns: r.turns,
      hitsMean: mean(r.hits),
      dmgBase: Math.round(mean(r.dmgBase)),
      dmgEff: Math.round(mean(r.dmgEff)),
      hitsPerTurn: r.hits,
    }));
  }
  const API = {
    exactLeechDamageTimesF,
    enrichHitEvidence,
    firstHitLowBlowSameMobBoundary,
    H005_MERGED_VETO_JURISDICTION,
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
  };

  root.UnifiedTurnResolution = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof globalThis !== 'undefined' ? globalThis : window);
