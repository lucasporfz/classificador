(function(root) {
  'use strict';

  const {
    normalizeName,
    tsToClock,
    sessionDateKey,
    distinctMainMobCount,
    isMainHit,
    elementalOriginalCandidates,
    elementalStateKey,
    cutBySameMobPeer,
    noXpCreatureCutByRate,
    multiStageFractionCloses,
    OMEGA_CROSS_STATE_TOLERANCE,
    IGNORED_RUNE_RE,
    NO_XP_CREATURE_HITPOINTS,
    creatureDiesWithoutXp,
    fieldDamageLevels,
    unloggedFieldHits,
    summonedFireHits,
    isFieldDamageHit,
    RUNE_PROFILES,
    IGNORED_SPELL_RE,
    SPELL_PROFILES,
    SUPPORT_OR_HEAL_RE,
    sorcererCastStance,
    sorcererSpellElementCandidates,
    componentCritState,
    critKeyForBlock,
    elementalBlockTolerance,
    hitPerkSessionActive,
  } = root.UnifiedFormulas;
  function normalizeRuneName(name) {
    return normalizeName(String(name || '').replace(/\s+rune$/, ''));
  }
  function runeProfile(name) {
    const n = normalizeRuneName(name);
    if (IGNORED_RUNE_RE.test(n)) return null;
    if (RUNE_PROFILES[n]) return RUNE_PROFILES[n];
    if (/avalanche|icicle|great icicle/.test(n)) return RUNE_PROFILES[n.includes('icicle') ? 'icicle' : 'avalanche'];
    if (/great fireball|fireball/.test(n)) return RUNE_PROFILES['great fireball'];
    if (/thunderstorm/.test(n)) return RUNE_PROFILES.thunderstorm;
    if (/stone\s*shower|stoneshower/.test(n)) return RUNE_PROFILES['stone shower'];
    if (/sudden death/.test(n)) return RUNE_PROFILES['sudden death'];
    if (/holy missile/.test(n)) return RUNE_PROFILES['holy missile'];
    if (/explosion/.test(n)) return RUNE_PROFILES.explosion;
    return { element: 'unknown', topology: 'unknown', label: name || 'Unknown Rune' };
  }

  function spellProfile(text) {
    const key = normalizeName(text).replace(/"[^"]*"/g, '').replace(/\s+/g, ' ').trim();
    if (IGNORED_SPELL_RE.test(key)) return null;
    if (SPELL_PROFILES[key]) return Object.assign({ incantation: key }, SPELL_PROFILES[key]);
    if (SUPPORT_OR_HEAL_RE.test(key) && !/^exori\b|^exevo\b/.test(key)) return { incantation: key, label: key, type: 'support', element: 'unknown', topology: 'unknown' };
    return null;
  }

  const RUNE_COOLDOWN_SECONDS = 2;

  function consumedRuneUses(attempts, firstTs) {
    return attempts.filter((use, i) => {
      if (use.ts - firstTs < RUNE_COOLDOWN_SECONDS) return true;
      const later = attempts.slice(i + 1).filter(other => other.name === use.name);
      const change = later.findIndex(other => other.count !== use.count);
      if (change < 0 || later[change].count > use.count) return true;
      return !later.slice(0, change).some(other => other.ts - use.ts >= RUNE_COOLDOWN_SECONDS);
    });
  }

  const FIRE_ELEMENTAL_SUMMON_RE = /^utevo res\b.*\bfire elemental/;

  function parseServerFacts(serverText, { fireElementalSummons } = {}) {
    const events = [];
    const hits = [];
    const runeAttempts = [];
    const xpLines = [];
    const leechLines = [];
    const selfHealLines = [];
    const externalHealLines = [];
    const transcendenceTriggers = [];
    const tsPattern = /^(\d{2}):(\d{2}):(\d{2})\s+(.*)$/;
    const attackPattern = /(?:(?:A|An|The)\s+)?([A-Za-z][A-Za-z\s'\-]+?)\s+loses\s+(\d+)\s+hitpoints\s+due to your\s+(critical attack|attack)\b\.?\s*(\([^)]*\))?/i;
    const hazardDodgePattern = /(?:(?:A|An|The)\s+)?([A-Za-z][A-Za-z\s'\-]+?)\s+dodged your attack\.\s*(\([^)]*\))?/i;
    const runeUsePattern = /Using one of\s+(\d+)\s+(.+?)\s+runes?\b/i;
    const xpPattern = /You gained\s+(\d+)\s+experience(?:\s+points?)?/i;
    const transcendencePattern = /^Transcendence was triggered\.?/i;
    const lifeLeechPattern = /^You were healed for\s+(\d+)\s+hitpoints\./i;
    const manaLeechPattern = /^You gained\s+(\d+)\s+mana\./i;
    const selfHealPattern = /^You healed yourself for\s+(\d+)\s+hitpoints\./i;
    const externalHealPattern = /^You were healed by\s+(.+?)\s+for\s+(\d+)\s+hitpoints\./i;
    const potionUsePattern = /^Using one of\s+\d+\s+.+?\s+potions?\b/i;
    const itemUsePattern = /^Using (?:one of|the last)\b/i;
    const resourceLossPattern = /^You lose\s+\d+\s+(hitpoints|mana)\b/i;
    let pendingLeechHit = null;
    let aaLineHit = null;
    let lastPotionTs = null;
    let hasFieldRuneUse = false;
    let itemUseLogged = false;
    let seq = 0;
    const rawOrderByEvent = new Map();
    let rawLineOrdinal = 0;
    let barrierEpoch = 0;
    let lifeLossEpoch = 0;
    let manaLossEpoch = 0;

    for (const rawLine of String(serverText || '').split(/\r?\n/)) {
      const m = tsPattern.exec(rawLine);
      if (!m) continue;
      const lineOrdinal = rawLineOrdinal++;
      const ts = (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]);
      const body = m[4];
      if (aaLineHit && !(manaLeechPattern.test(body) || xpPattern.test(body) || resourceLossPattern.test(body))) aaLineHit = null;
      if (itemUsePattern.test(body)) itemUseLogged = true;
      if (potionUsePattern.test(body)) {
        lastPotionTs = ts;
        barrierEpoch++;
        continue;
      }
      const a = attackPattern.exec(body);
      if (a) {
        const suffix = a[4] || '';
        const hasCharm = /charm/i.test(suffix);
        const hasLowBlow = /low blow/i.test(suffix);
        const hasSavageBlow = /savage blow/i.test(suffix);
        const hasCritCharm = hasLowBlow || hasSavageBlow;
        const hasOnslaught = /\bOnslaught\b/i.test(suffix);
        const isReflection = /damage reflection/i.test(suffix);
        const isCrit = /critical/i.test(a[3]);
        const ev = {
          id: 'h' + seq,
          kind: 'hit',
          seq: seq++,
          ts,
          clock: tsToClock(ts),
          mob: normalizeName(a[1]),
          articleless: !/^\s*(?:A|An|The)\s/i.test(body),
          dmg: +a[2],
          type: isCrit || hasCritCharm || hasOnslaught ? 'crit' : 'normal',
          realCrit: isCrit || hasLowBlow,
          lowBlow: hasLowBlow,
          savageBlow: hasSavageBlow,
          onslaught: hasOnslaught,
          perfectShot: /perfect shot/i.test(suffix),
          isPrey: /\bactive prey bonus\b/i.test(suffix),
          bountyTalisman: /Bounty Talisman Effect:\s*More Damage Dealt/i.test(suffix),
          exposeWeakness: /Expose Weakness/i.test(suffix),
          elementalAmplification: /active elemental amplification/i.test(suffix),
          damageReflection: isReflection && !hasCharm,
          woundCharm: hasCharm && /wound/i.test(suffix),
          overpowerCharm: hasCharm && /overpower/i.test(suffix),
          rawLine,
          lifeLeech: 0,
          manaLeech: 0,
          overkill: false,
          lifeLossEpoch,
          manaLossEpoch,
        };
        rawOrderByEvent.set(ev, { lineOrdinal, barrierEpoch });
        events.push(ev);
        if (ev.damageReflection || (hasCharm && !hasCritCharm && !hasOnslaught)) {
          ev.kind = ev.damageReflection ? 'reflect' : 'charm';
          pendingLeechHit = null;
        } else {
          hits.push(ev);
          pendingLeechHit = ev;
        }
        continue;
      }

      const hd = hazardDodgePattern.exec(body);
      if (hd) {
        const suffix = hd[2] || '';
        const ev = {
          id: 'h' + seq,
          kind: 'hit',
          seq: seq++,
          ts,
          clock: tsToClock(ts),
          mob: normalizeName(hd[1]),
          articleless: !/^\s*(?:A|An|The)\s/i.test(body),
          dmg: 0,
          type: 'normal',
          realCrit: false,
          lowBlow: false,
          savageBlow: false,
          onslaught: false,
          perfectShot: false,
          isPrey: /\bactive prey bonus\b/i.test(suffix),
          bountyTalisman: /Bounty Talisman Effect:\s*More Damage Dealt/i.test(suffix),
          exposeWeakness: /Expose Weakness/i.test(suffix),
          elementalAmplification: /active elemental amplification/i.test(suffix),
          hazardDodge: true,
          zeroDamageDodge: true,
          rawLine,
          lifeLeech: 0,
          manaLeech: 0,
          overkill: false,
          lifeLossEpoch,
          manaLossEpoch,
        };
        rawOrderByEvent.set(ev, { lineOrdinal, barrierEpoch });
        events.push(ev);
        hits.push(ev);
        pendingLeechHit = null;
        continue;
      }

      const lh = lifeLeechPattern.exec(body);
      if (lh) {
        const line = { kind: 'lifeLeech', seq: seq++, ts, clock: tsToClock(ts), value: +lh[1], rawLine };
        events.push(line); leechLines.push(line);
        if (pendingLeechHit && pendingLeechHit.ts === ts && !(pendingLeechHit.lifeLeech > 0)) pendingLeechHit.lifeLeech = +lh[1];
        continue;
      }
      const ml = manaLeechPattern.exec(body);
      if (ml) {
        const line = { kind: 'manaLeech', seq: seq++, ts, clock: tsToClock(ts), value: +ml[1], rawLine };
        events.push(line); leechLines.push(line);
        if (pendingLeechHit && pendingLeechHit.ts === ts && !(pendingLeechHit.manaLeech > 0)) { pendingLeechHit.manaLeech = +ml[1]; aaLineHit = pendingLeechHit; }
        else if (aaLineHit && aaLineHit.ts === ts && !(aaLineHit.aaManaLine > 0)) { aaLineHit.aaManaLine = +ml[1]; aaLineHit = null; }
        pendingLeechHit = null;
        continue;
      }

      const sh = selfHealPattern.exec(body);
      if (sh) {
        pendingLeechHit = null;
        const line = { kind: 'selfHeal', seq: seq++, ts, clock: tsToClock(ts), value: +sh[1], sharedConservation: /\bShared Conservation\b/i.test(body), potionInduced: lastPotionTs === ts, rawLine };
        events.push(line); selfHealLines.push(line);
        continue;
      }
      const eh = externalHealPattern.exec(body);
      if (eh) {
        pendingLeechHit = null;
        const line = { kind: 'externalHeal', seq: seq++, ts, clock: tsToClock(ts), healer: String(eh[1] || '').trim(), healerKey: normalizeName(eh[1]), value: +eh[2], sharedConservation: /\bShared Conservation\b/i.test(body), rawLine };
        events.push(line); externalHealLines.push(line);
        continue;
      }
      pendingLeechHit = null;

      const ru = runeUsePattern.exec(body);
      if (ru) {
        const name = normalizeRuneName(ru[2]);
        const profile = runeProfile(name);
        const ev = { kind: 'runeUse', seq: seq++, ts, clock: tsToClock(ts), name, count: +ru[1], profile, ignored: !profile, rawLine };
        if (IGNORED_RUNE_RE.test(name)) hasFieldRuneUse = true;
        events.push(ev); if (profile) runeAttempts.push(ev);
        continue;
      }
      if (transcendencePattern.test(body)) {
        const ev = { kind: 'transcendence', seq: seq++, ts, clock: tsToClock(ts), rawLine };
        events.push(ev); transcendenceTriggers.push(ev);
        continue;
      }
      const xp = xpPattern.exec(body);
      if (xp) {
        const ev = { kind: 'xp', seq: seq++, ts, clock: tsToClock(ts), xp: +xp[1], rawLine };
        rawOrderByEvent.set(ev, { lineOrdinal, barrierEpoch });
        events.push(ev); xpLines.push(ev);
        continue;
      }
      const loss = resourceLossPattern.exec(body);
      if (loss) {
        if (loss[1].toLowerCase() === 'mana') manaLossEpoch++;
        else lifeLossEpoch++;
        barrierEpoch++;
      }
    }

    const runeUses = consumedRuneUses(runeAttempts, events.length ? events[0].ts : 0);
    const fieldLevels = fieldDamageLevels(hits, { hasFieldRuneUse });
    if (!hasFieldRuneUse && !runeAttempts.length) {
      for (const h of unloggedFieldHits(hits)) { h.kind = 'field'; hits.splice(hits.indexOf(h), 1); }
    }
    for (const h of summonedFireHits(hits, fireElementalSummons)) { h.kind = 'field'; hits.splice(hits.indexOf(h), 1); }
    if (fieldLevels.size) {
      const remaining = [];
      for (const h of hits) {
        if (isFieldDamageHit(h, fieldLevels)) h.kind = 'field';
        else remaining.push(h);
      }
      hits.length = 0;
      for (const h of remaining) hits.push(h);
    }

    for (const cev of events) {
      if (cev.kind !== 'charm') continue;
      let next = null;
      for (const ev of events) {
        if ((ev.seq || 0) <= cev.seq) continue;
        if (ev.ts - cev.ts > 1) break;
        if (ev.kind === 'field' && ev.mob !== cev.mob) break;
        if (ev.kind === 'field' || ev.kind === 'lifeLeech' || ev.kind === 'manaLeech') continue;
        next = ev; break;
      }
      const charmOrder = rawOrderByEvent.get(cev);
      const nextOrder = rawOrderByEvent.get(next);
      const causallyContinuous = !!(charmOrder && nextOrder && charmOrder.barrierEpoch === nextOrder.barrierEpoch);
      cev.killedTarget = !!(next && next.kind === 'xp' && next.ts - cev.ts <= 1 && causallyContinuous);
    }

    for (const h of hits) {
      let next = null;
      for (const ev of events) {
        if ((ev.seq || 0) <= h.seq) continue;
        if (ev.ts - h.ts > 1) break;
        if (ev.kind === 'charm' && ev.killedTarget) { next = ev; break; }
        if ((ev.kind === 'reflect' || ev.kind === 'field') && ev.mob !== h.mob) break;
        if (ev.kind === 'charm' || ev.kind === 'reflect' || ev.kind === 'field' || ev.kind === 'lifeLeech' || ev.kind === 'manaLeech') continue;
        next = ev; break;
      }
      const hOrder = rawOrderByEvent.get(h);
      const nextOrder = rawOrderByEvent.get(next);
      const causallyContinuous = !!(hOrder && nextOrder && hOrder.barrierEpoch === nextOrder.barrierEpoch);
      h.overkill = !!(next && next.kind === 'xp' && next.ts - h.ts <= 1 && causallyContinuous) || killsCreatureWithoutXp(h);
      h.xpAfterLoss = !h.overkill && !!(next && next.kind === 'xp' && next.ts - h.ts <= 1);
    }

    return { events, hits, runeUses, itemUseLogged, xpLines, leechLines, selfHealLines, externalHealLines, transcendenceTriggers, sessionDateKey: sessionDateKey(serverText), distinctMobs: distinctMainMobCount(hits) };
  }

  function killsCreatureWithoutXp(hit) {
    return creatureDiesWithoutXp(hit.mob)
      && (hit.dmg === NO_XP_CREATURE_HITPOINTS[hit.mob] || hit.lifeLeech + hit.manaLeech > hit.dmg);
  }

  function extractQuotedTarget(rawLine) {
    const m = /"([^"]+)"/.exec(String(rawLine || ''));
    return m ? normalizeName(m[1]) : null;
  }

  function isSelfHealCastCandidate(c) {
    if (!c || !c.profile || c.profile.type !== 'support') return false;
    const text = normalizeName(c.text || '');
    if (!/^exura\b/.test(text)) return false;
    if (/^exura\s+sio\b/.test(text)) {
      const target = extractQuotedTarget(c.rawLine || '');
      if (!target) return false;
      return target === normalizeName(c.speaker);
    }
    return true;
  }

  function wilsonLowerBound(hits, total) {
    if (!total) return 0;
    const z = 1.96, p = hits / total, z2 = z * z;
    return (p + z2 / (2 * total) - z * Math.sqrt(p * (1 - p) / total + z2 / (4 * total * total))) / (1 + z2 / total);
  }

  function inferSelectedSpeakerBySelfHealing(casts, serverFacts) {
    const scores = new Map();
    const details = new Map();
    const add = (speaker, delta, reason, ev, cast) => {
      const k = normalizeName(speaker);
      if (!k) return;
      scores.set(k, (scores.get(k) || 0) + delta);
      const d = details.get(k) || { speaker: k, score: 0, positive: 0, negative: 0, examples: [] };
      d.score += delta;
      if (delta > 0) d.positive += delta;
      if (delta < 0) d.negative += delta;
      if (d.examples.length < 8) d.examples.push({ reason, delta, clock: ev && ev.clock, castClock: cast && cast.clock, cast: cast && cast.text, line: ev && ev.rawLine, local: cast && cast.rawLine });
      details.set(k, d);
    };

    const healCasts = (casts || []).filter(isSelfHealCastCandidate);
    const selfHeals = (serverFacts && serverFacts.selfHealLines) || [];
    const selfSharedHeals = selfHeals.filter(h => h.sharedConservation && !h.potionInduced);
    if (selfSharedHeals.length) {
      const ownerSignal = selfSharedHeals[0];
      for (const c of (casts || [])) {
        if (!c || !c.profile || c.profile.vocation !== 'druid') continue;
        add(c.speaker, 1, 'druid_spell_evidence_after_self_shared_conservation', ownerSignal, c);
      }
      const ranked = Array.from(details.values()).sort((a, b) => b.score - a.score || b.positive - a.positive || a.speaker.localeCompare(b.speaker));
      const best = ranked.find(r => r.score > 0 && r.positive > 0) || null;
      const tied = best && ranked.some(r => r !== best && r.score === best.score && r.positive === best.positive);
      if (tied) return { selectedSpeaker: null, method: 'self_shared_conservation_ambiguous_druid_candidate', ranked };
      return { selectedSpeaker: best ? best.speaker : null, method: best ? 'self_shared_conservation_druid_identity' : 'self_shared_conservation_no_druid_candidate', ranked };
    }

    for (const h of selfHeals) {
      if (h.potionInduced) continue;
      const exact = healCasts.filter(c => c.ts === h.ts);
      const candidates = exact.length ? exact : healCasts.filter(c => Math.abs(c.ts - h.ts) <= 1);
      const weight = exact.length ? 10 : 3;
      const reason = exact.length ? 'self_heal_exact_second' : 'self_heal_nearby_second';
      for (const c of candidates) add(c.speaker, weight, reason, h, c);
    }

    for (const h of ((serverFacts && serverFacts.externalHealLines) || [])) {
      if (h.healerKey) add(h.healerKey, -20, h.sharedConservation ? 'external_shared_conservation_healer_not_owner' : 'external_heal_negative', h, null);
    }

    const ownHeals = selfHeals.filter(h => !h.potionInduced);
    if (ownHeals.length) {
      const healSeconds = new Set(ownHeals.map(h => h.ts));
      const lo = Math.min(...ownHeals.map(h => h.ts));
      const hi = Math.max(...ownHeals.map(h => h.ts));
      for (const d of details.values()) {
        const own = healCasts.filter(c => normalizeName(c.speaker) === d.speaker && c.ts >= lo && c.ts <= hi);
        d.healCasts = own.length;
        d.exactHits = own.filter(c => healSeconds.has(c.ts)).length;
        d.precision = wilsonLowerBound(d.exactHits, d.healCasts);
      }
    }
    const ranked = Array.from(details.values()).sort((a, b) => (b.precision || 0) - (a.precision || 0) || b.score - a.score || b.positive - a.positive || a.speaker.localeCompare(b.speaker));
    const best = ranked.find(r => r.score > 0 && r.positive > 0) || null;
    return { selectedSpeaker: best ? best.speaker : null, method: best ? 'self_heal_precision' : 'self_heal_score_no_positive_candidate', ranked };
  }

  const HALF_DAY_SECONDS = 43200;

  function secondsAfter(ts, reference) {
    return ((ts - reference + HALF_DAY_SECONDS) % 86400 + 86400) % 86400 - HALF_DAY_SECONDS;
  }

  function chatSavedTs(localText) {
    const seconds = m => (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]);
    const saved = Array.from(String(localText || '').matchAll(/^\uFEFF?Channel .+ saved .*?(\d{2}):(\d{2}):(\d{2}) \d{4}/gm)).pop();
    const lastLine = Array.from(String(localText || '').matchAll(/^(\d{2}):(\d{2}):(\d{2}) /gm)).pop();
    if (!saved || !lastLine) return null;
    return secondsAfter(seconds(saved), seconds(lastLine)) >= 0 ? seconds(saved) : null;
  }

  const SAVE_HEADER_RE = /^\uFEFF?Channel .+ saved /;

  function linesWithoutEarlierSaves(text) {
    const savedBefore = new Set();
    let currentSave = [];
    const lines = [];
    for (const line of String(text || '').split(/\r?\n/)) {
      if (SAVE_HEADER_RE.test(line)) {
        for (const saved of currentSave) savedBefore.add(saved);
        currentSave = [];
      } else if (!savedBefore.has(line)) {
        currentSave.push(line);
        lines.push(line);
      }
    }
    return lines;
  }

  function parseLocalChat(localText, options) {
    const casts = [];
    const fireSummons = [];
    const chatRe = /^(\d{2}):(\d{2}):(\d{2})\s+(.+?)(?:\s+\[(\d+)\])?:\s?(.*)$/;
    let seq = 0;
    for (const rawLine of linesWithoutEarlierSaves(localText)) {
      const m = chatRe.exec(rawLine);
      if (!m) continue;
      const ts = (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]);
      const speaker = String(m[4] || '').trim();
      const text = normalizeName(m[6]);
      if (FIRE_ELEMENTAL_SUMMON_RE.test(text)) fireSummons.push({ ts, speaker: normalizeName(speaker) });
      const prof = spellProfile(text);
      if (!prof) continue;
      casts.push({
        id: 'c' + seq,
        seq: seq++,
        ts,
        clock: tsToClock(ts),
        speaker,
        text: prof.incantation || text,
        profile: prof,
        type: prof.type,
        rawLine,
      });
    }
    const playerName = options && options.playerName ? normalizeName(options.playerName) : null;
    const speakerInference = playerName
      ? { selectedSpeaker: playerName, method: 'manual_playerName', ranked: [] }
      : inferSelectedSpeakerBySelfHealing(casts, options && options.serverFacts);
    const selectedSpeaker = speakerInference.selectedSpeaker || null;
    const playerCasts = selectedSpeaker ? casts.filter(c => normalizeName(c.speaker) === selectedSpeaker) : [];
    return {
      casts,
      fireElementalSummons: fireSummons.filter(s => s.speaker === selectedSpeaker).map(s => s.ts),
      savedTs: chatSavedTs(localText),
      selectedSpeaker,
      selectedSpeakerMethod: speakerInference.method,
      selectedSpeakerScores: speakerInference.ranked,
      playerCasts,
      spellCasts: playerCasts.filter(c => c.type === 'attack'),
      grenadeCasts: playerCasts.filter(c => c.type === 'grenade'),
      supportCasts: playerCasts.filter(c => c.type === 'support'),
    };
  }

  const CLOCK_WRAP_MIN_DROP = 300;
  function assignOrderingTs(hits) {
    let dayOffset = 0, prevTs = null;
    for (const h of hits || []) {
      if (prevTs != null && h.ts < prevTs - CLOCK_WRAP_MIN_DROP) dayOffset++;
      h.ordTs = h.ts + 86400 * dayOffset;
      prevTs = h.ts;
    }
  }

  function hitsCutByDeath(hitsByTs) {
    const cut = new Set();
    for (const block of hitsByTs.values()) {
      for (const h of block) if (cutBySameMobPeer(block, h, true) || noXpCreatureCutByRate(block, h)) cut.add(h);
    }
    return cut;
  }

  function echoStartInCastSecond(primaryWindow, castSecondHits, castTs) {
    const before = primaryWindow.filter(h => h.ts === castTs - 1);
    if (!before.length) return -1;
    const whole = h => primaryWindow.includes(h);
    const halvesOneOf = (echo, blast) => blast.some(p => elementalStateKey(p) === elementalStateKey(echo)
      && Math.abs(echo.dmg - p.dmg / 2) <= (echo.realCrit ? 2 : 1));
    return castSecondHits.findIndex((h, i) => {
      if (!whole(h)) return false;
      const blast = before.concat(castSecondHits.slice(0, i).filter(whole));
      const echo = castSecondHits.slice(i).filter(whole);
      return echo.length > 1 && echo.every(e => halvesOneOf(e, blast));
    });
  }

  function buildTurns(hits, spellCasts, context, runeUses) {
    assignOrderingTs(hits);
    const sorted = (hits || []).filter(isMainHit).slice().sort((a, b) => (a.ordTs - b.ordTs) || ((a.seq || 0) - (b.seq || 0)));
    const turns = [];
    if (!sorted.length) return turns;
    for (const h of sorted) {
      if (h.halfEchoUnmarked) { h.overkill = true; delete h.halfEchoUnmarked; }
      delete h.multiStageStage; delete h.multiStageCastTs; delete h.multiStageTierStage;
      h.omegaActive = false;
    }
    const delayedByHit = new Map();
    const assignments = [];
    const casts = (spellCasts || []).filter(c => c && c.profile && c.profile.multiStage).slice().sort((a, b) => a.ts - b.ts);
    const hitsByTs = new Map();
    for (const h of sorted) {
      if (!hitsByTs.has(h.ts)) hitsByTs.set(h.ts, []);
      hitsByTs.get(h.ts).push(h);
    }
    const aaManaCounts = new Map();
    for (const h of sorted) if (h.aaManaLine > 0 && !h.overkill) aaManaCounts.set(h.aaManaLine, (aaManaCounts.get(h.aaManaLine) || 0) + 1);
    const aaManaValue = aaManaCounts.size ? Array.from(aaManaCounts).sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0] : null;
    for (const h of sorted) h.aaManaMarked = aaManaValue != null && h.aaManaLine === aaManaValue;
    const cut = hitsCutByDeath(hitsByTs);
    const retried = new Set();
    for (const cast of casts) {
      const profile = cast.profile;
      const stages = profile.multiStage;
      const delayed = stages && stages.delayed;
      const delays = delayed && Array.isArray(delayed.delays) ? delayed.delays.filter(d => d >= 1) : null;
      const tiers = delayed && Array.isArray(delayed.tiers) ? delayed.tiers.filter(tier => tier && tier.denominator > 0) : null;
      if (!delayed || !delays || !delays.length || !tiers || !tiers.length) continue;
      if (!stages || stages.confirmation !== 'elemental') continue;
      const aaMarked = h => h.aaManaMarked;
      const primaryWindow = [cast.ts - 1, cast.ts]
        .flatMap(ts => hitsByTs.get(ts) || [])
        .filter(h => !delayedByHit.has(h.id) && !h.overkill && !cut.has(h) && !h.zeroDamageDodge && !aaMarked(h));
      if (!primaryWindow.length) {
        primaryWindow.push(...[cast.ts - 1, cast.ts]
          .flatMap(ts => hitsByTs.get(ts) || [])
          .filter(h => !delayedByHit.has(h.id) && !h.zeroDamageDodge && h.overkill
            && [1, 2].some(d => (hitsByTs.get(h.ts + d) || []).some(e => !e.overkill && !e.zeroDamageDodge
              && (e.seq || 0) > (h.seq || 0)
              && normalizeName(e.mob) === normalizeName(h.mob) && elementalStateKey(e) === elementalStateKey(h)
              && Math.abs(e.dmg - h.dmg / 2) <= 1))));
      }
      if (!primaryWindow.length) continue;
      const primaryTerminal = Math.max(...primaryWindow.map(h => h.ts));
      let echoTs = null, echoBlock = null, echoCandidates = null;
      let overkillOnlyEcho = null;
      const castSecondHits = (hitsByTs.get(cast.ts) || []).filter(h => !delayedByHit.has(h.id) && !aaMarked(h));
      const echoStart = echoStartInCastSecond(primaryWindow, castSecondHits, cast.ts);
      if (echoStart >= 0) {
        echoTs = cast.ts;
        echoBlock = castSecondHits.slice(echoStart);
        echoCandidates = echoBlock.filter(h => primaryWindow.includes(h));
        for (const h of echoCandidates) primaryWindow.splice(primaryWindow.indexOf(h), 1);
      }
      for (const delayCandidate of echoTs == null ? delays : []) {
        const ts = primaryTerminal + delayCandidate;
        const block = (hitsByTs.get(ts) || []).filter(h => !delayedByHit.has(h.id) && !aaMarked(h));
        const candidates = block.filter(h => !h.overkill && !cut.has(h) && !h.zeroDamageDodge);
        if (candidates.length) { echoTs = ts; echoBlock = block; echoCandidates = candidates; break; }
        if (!overkillOnlyEcho && block.length && block.every(h => h.overkill)) {
          overkillOnlyEcho = { ts, block };
        }
      }
      if (echoTs == null && overkillOnlyEcho) {
        echoTs = overkillOnlyEcho.ts;
        echoBlock = overkillOnlyEcho.block;
        echoCandidates = [];
      }
      if (echoTs == null) continue;
      const halfEchoBlast = echoCandidates.length
        ? [cast.ts - 1, cast.ts].flatMap(ts => hitsByTs.get(ts) || [])
          .filter(h => !delayedByHit.has(h.id) && !h.zeroDamageDodge && h.overkill
            && echoBlock.some(e => !e.zeroDamageDodge && (e.seq || 0) > (h.seq || 0)
              && normalizeName(e.mob) === normalizeName(h.mob) && elementalStateKey(e) === elementalStateKey(h)
              && Math.abs(e.dmg - h.dmg / 2) <= 1))
        : [];
      const unmarkHalfEchoBlast = () => { for (const h of halfEchoBlast) { const po = knownOriginals(elementalOriginalCandidates(h, stageElements[0], stageContext)); if (po && echoBlock.some(e => !e.zeroDamageDodge && (e.seq || 0) > (h.seq || 0) && normalizeName(e.mob) === normalizeName(h.mob) && elementalStateKey(e) === elementalStateKey(h) && (knownOriginals(elementalOriginalCandidates(Object.assign({}, e, { multiStageStage: delayed.id, multiStageCastTs: cast.ts }), stageElements[0], stageContext)) || []).some(eo => po.some(p => eo === Math.floor(p / 2) || eo === Math.ceil(p / 2))))) { h.overkill = false; h.halfEchoUnmarked = true; } } };
      const echoSecondSharedWithOtherCast = (runeUses || []).some(r => !r.ignored && r.profile && r.profile.element !== 'unknown'
        && (r.profile.topology === 'single' || r.profile.topology === 'area')
        && Number.isFinite(+r.ts) && Math.abs(r.ts - echoTs) <= 1) || (spellCasts || []).some(other => other !== cast
        && other && other.profile && other.profile.type === 'attack'
        && Number.isFinite(+other.ts) && Math.abs(other.ts - echoTs) <= 1);
      const stageContext = root.UnifiedSessionContext.deriveWithFreshReversalCache(context, { bountyUnknownAsShown: true, _activeCritKey: critKeyForBlock({ comp: 'spell', action: cast }) });
      const castStance = sorcererCastStance(cast, context);
      const stageElements = sorcererSpellElementCandidates(cast, context) || [profile.element];
      const omegaSession = hitPerkSessionActive(context);
      const omegaOriginals = (h, element) => root.UnifiedSessionContext.withHitScopeField(stageContext, '_omegaAssignment',
        { scope: new Set([h]), marked: new Set([h]) }, () => elementalOriginalCandidates(h, element, stageContext));
      const asEcho = new Map(echoCandidates.map(h => [h.id, Object.assign({}, h, { multiStageStage: delayed.id, multiStageCastTs: cast.ts })]));
      const evidenceIn = element => ({
        primary: new Map(primaryWindow.map(h => [h.id, elementalOriginalCandidates(h, element, stageContext)])),
        echo: new Map(echoCandidates.map(h => [h.id, elementalOriginalCandidates(asEcho.get(h.id), element, stageContext)])),
        primaryOmega: omegaSession ? new Map(primaryWindow.map(h => [h.id, omegaOriginals(h, element)])) : null,
        echoOmega: omegaSession ? new Map(echoCandidates.map(h => [h.id, omegaOriginals(asEcho.get(h.id), element)])) : null,
      });
      const knownOriginals = ev => (ev && ev.known && ev.originals && ev.originals.length) ? ev.originals : null;
      const pairClosesPlain = (evidence, p, echoHit, tier) => multiStageFractionCloses(
        knownOriginals(evidence.primary.get(p.id)), knownOriginals(evidence.echo.get(echoHit.id)), tier);
      const pairClosesWithOmega = (evidence, p, echoHit, tier) => {
        if (!evidence.primaryOmega) return false;
        const po = knownOriginals(evidence.primary.get(p.id));
        const eo = knownOriginals(evidence.echo.get(echoHit.id));
        const pw = knownOriginals(evidence.primaryOmega.get(p.id));
        const ew = knownOriginals(evidence.echoOmega.get(echoHit.id));
        return multiStageFractionCloses(pw, eo, tier) || multiStageFractionCloses(po, ew, tier) || multiStageFractionCloses(pw, ew, tier);
      };
      const closingPrimary = (evidence, comparable, echoHit, tier) => comparable.find(p => pairClosesPlain(evidence, p, echoHit, tier))
        || comparable.find(p => pairClosesWithOmega(evidence, p, echoHit, tier));
      const comparableEvidence = evidenceIn(stageElements[0]);
      let excludedFirst = null;
      if (castStance) {
        const first = [cast.ts - 1, cast.ts].flatMap(ts => hitsByTs.get(ts) || [])
          .filter(h => !delayedByHit.has(h.id))
          .sort((a, b) => (a.seq || 0) - (b.seq || 0))[0];
        if (first && primaryWindow.includes(first)) {
          const tolerance = elementalBlockTolerance({ comp: 'spell', action: cast });
          const rest = primaryWindow.filter(h => h !== first);
          const blastLevel = [];
          for (const h of rest) {
            for (const v of knownOriginals(comparableEvidence.primary.get(h.id)) || []) {
              const mobs = new Set(rest
                .filter(q => (knownOriginals(comparableEvidence.primary.get(q.id)) || []).some(x => Math.abs(x - v) <= tolerance))
                .map(q => normalizeName(q.mob)));
              if (mobs.size >= 2) blastLevel.push(v);
            }
          }
          const firstOriginals = knownOriginals(comparableEvidence.primary.get(first.id)) || [];
          if (blastLevel.length && !firstOriginals.some(x => blastLevel.some(v => Math.abs(x - v) <= tolerance))) excludedFirst = first;
        }
      }
      const comparableTo = echoHit => primaryWindow.filter(p => p !== excludedFirst
        && elementalStateKey(p) === elementalStateKey(echoHit) && knownOriginals(comparableEvidence.primary.get(p.id)));
      const allComparablePairsClose = evidence => tiers.some(tier => {
        let matched = 0;
        for (const echoHit of echoCandidates) {
          if (!knownOriginals(comparableEvidence.echo.get(echoHit.id))) continue;
          const comparable = comparableTo(echoHit);
          if (!comparable.length) continue;
          if (!closingPrimary(evidence, comparable, echoHit, tier)) return false;
          matched++;
        }
        return matched > 0;
      });
      let stageEvidence = comparableEvidence;
      if (stageElements.length > 1 && !allComparablePairsClose(stageEvidence)) {
        const alternative = evidenceIn(stageElements[1]);
        if (allComparablePairsClose(alternative)) stageEvidence = alternative;
      }
      let winningTier = null, matchedPrimary = null, matchedEcho = null, otherCastHits = null;
      const proveStage = comparableOf => {
        for (const tier of tiers) {
          const mp = new Set();
          const me = [];
          const other = new Set();
          let contradicted = false;
          for (const echoHit of echoCandidates) {
            if (!knownOriginals(comparableEvidence.echo.get(echoHit.id))) continue;
            const comparable = comparableOf(echoHit);
            if (!comparable.length) continue;
            const primaryHit = closingPrimary(stageEvidence, comparable, echoHit, tier);
            if (!primaryHit) {
              if (!echoSecondSharedWithOtherCast) { contradicted = true; break; }
              other.add(echoHit);
              continue;
            }
            mp.add(primaryHit);
            me.push(echoHit);
          }
          const opening = primaryWindow.reduce((a, b) => (b.ts - a.ts || (b.seq || 0) - (a.seq || 0)) < 0 ? b : a);
          if (!mp.has(opening)) {
            const echoOriginals = h => knownOriginals(stageEvidence.echo.get(h.id)) || [];
            const sharesProvenLevel = h => me.some(m => critStateOf(m) === critStateOf(h)
              && echoOriginals(m).some(v => echoOriginals(h).includes(v)));
            for (const h of [...other]) if (comparableOf(h).every(p => p === opening) && sharesProvenLevel(h)) other.delete(h);
          }
          if (!contradicted && me.length) {
            const critOf = componentCritState;
            const explosionCrit = critOf(me[0]);
            if (me.every(h => critOf(h) === explosionCrit)) {
              for (const echoHit of echoCandidates) {
                if (me.includes(echoHit) || other.has(echoHit) || critOf(echoHit) === explosionCrit) continue;
                if (!echoSecondSharedWithOtherCast) { contradicted = true; break; }
                other.add(echoHit);
              }
            }
          }
          if (!contradicted && me.length) {
            const levelTolerance = elementalBlockTolerance({ comp: 'spell', action: cast });
            const candidatesOf = h => {
              const plain = knownOriginals(stageEvidence.echo.get(h.id));
              const omega = stageEvidence.echoOmega ? knownOriginals(stageEvidence.echoOmega.get(h.id)) : null;
              return [plain && { omega: false, originals: plain }, omega && { omega: true, originals: omega }].filter(Boolean);
            };
            const near = (a, b, tolerance) => a.originals.some(v => b.originals.some(x => Math.abs(v - x) <= tolerance));
            const atLevel = h => me.includes(h) || me.some(m => candidatesOf(m).some(a => candidatesOf(h).some(b => near(a, b, levelTolerance))));
            const sameOriginal = (p, q) => candidatesOf(p).some(a => candidatesOf(q).some(b =>
              near(a, b, a.omega === b.omega ? 0 : OMEGA_CROSS_STATE_TOLERANCE)));
            for (const echoHit of echoCandidates) {
              if (me.includes(echoHit) || other.has(echoHit) || atLevel(echoHit)) continue;
              const refuted = echoCandidates.some(q => q !== echoHit && !other.has(q)
                && elementalStateKey(q) === elementalStateKey(echoHit) && atLevel(q) && !sameOriginal(q, echoHit));
              if (!refuted) continue;
              if (!echoSecondSharedWithOtherCast) { contradicted = true; break; }
              other.add(echoHit);
            }
          }
          if (!contradicted && me.length) return { tier, matchedPrimary: mp, matchedEcho: me, otherCastHits: other };
        }
        return null;
      };
      const critStateOf = h => [h.type || '', h.realCrit ? 1 : 0, h.lowBlow ? 1 : 0, h.savageBlow ? 1 : 0, h.onslaught ? 1 : 0].join('|');
      const echoContinuation = ts => {
        const next = (hitsByTs.get(ts) || []).filter(h => !delayedByHit.has(h.id)).sort((a, b) => (a.seq || 0) - (b.seq || 0));
        const element = stageEvidence === comparableEvidence ? stageElements[0] : stageElements[1];
        const closes = h => {
          const asEchoHit = Object.assign({}, h, { multiStageStage: delayed.id, multiStageCastTs: cast.ts });
          stageEvidence.echo.set(h.id, elementalOriginalCandidates(asEchoHit, element, stageContext));
          if (stageEvidence.echoOmega) stageEvidence.echoOmega.set(h.id, omegaOriginals(asEchoHit, element));
          const comparable = comparableTo(h);
          const counterparts = comparable.length ? comparable
            : primaryWindow.filter(p => p !== excludedFirst && critStateOf(p) === critStateOf(h));
          return !!closingPrimary(stageEvidence, counterparts, h, winningTier);
        };
        const evaluable = h => !h.overkill && !cut.has(h) && !h.zeroDamageDodge;
        const firstOther = next.findIndex(h => evaluable(h)
          && (aaMarked(h) || componentCritState(h) !== componentCritState(matchedEcho[0]) || !closes(h)));
        const run = firstOther < 0 ? next : next.slice(0, next.slice(0, firstOther).findLastIndex(evaluable) + 1);
        return run.some(evaluable) ? run : [];
      };
      let proof = proveStage(comparableTo);
      if (!proof) {
        const noSameMobCounterpart = echoCandidates.every(e => !knownOriginals(comparableEvidence.echo.get(e.id)) || !comparableTo(e).length);
        const blast = primaryWindow.filter(p => p !== excludedFirst && knownOriginals(stageEvidence.primary.get(p.id)));
        const levelTolerance = elementalBlockTolerance({ comp: 'spell', action: cast });
        const levelsOf = h => [stageEvidence.primary, stageEvidence.primaryOmega]
          .flatMap(byHit => (byHit && knownOriginals(byHit.get(h.id))) || []);
        const firstOriginals = blast.length ? levelsOf(blast[0]) : [];
        const commonLevel = firstOriginals.some(v => blast.every(q => levelsOf(q).some(x => Math.abs(x - v) <= levelTolerance)));
        const edgeWindow = primaryWindow.some(h => h.ordTs - sorted[0].ordTs < 2);
        if (noSameMobCounterpart && commonLevel && !edgeWindow) {
          proof = proveStage(echoHit => blast.filter(p => critStateOf(p) === critStateOf(echoHit)));
          if (proof) {
            const windowRun = [cast.ts - 1, cast.ts].flatMap(ts => hitsByTs.get(ts) || [])
              .filter(h => !delayedByHit.has(h.id) && h !== excludedFirst)
              .sort((a, b) => (a.seq || 0) - (b.seq || 0));
            const start = windowRun.findIndex(h => blast.includes(h));
            if (start >= 0) proof.matchedPrimary = new Set(windowRun.slice(start));
          }
        }
      }
      if (proof) {
        winningTier = proof.tier; matchedPrimary = proof.matchedPrimary; matchedEcho = proof.matchedEcho; otherCastHits = proof.otherCastHits;
      }
      const echoProvenByPower = !!winningTier;
      if (!winningTier && !echoCandidates.length && tiers.length === 1) {
        winningTier = tiers[0];
        matchedPrimary = new Set();
        matchedEcho = [];
        otherCastHits = new Set();
      }
      if (!winningTier) {
        unmarkHalfEchoBlast();
        if (!retried.has(cast) && halfEchoBlast.some(h => h.halfEchoUnmarked)) {
          retried.add(cast);
          casts.splice(casts.indexOf(cast) + 1, 0, cast);
        }
        continue;
      }
      let consolidatedEcho = (otherCastHits && otherCastHits.size)
        ? echoBlock.filter(h => !otherCastHits.has(h))
        : echoBlock;
      if (otherCastHits && otherCastHits.size && matchedEcho.length) {
        const seqOf = h => h.seq || 0;
        const echoSeqs = matchedEcho.map(seqOf);
        const otherSeqs = Array.from(otherCastHits).map(seqOf);
        const otherFirst = Math.min(...otherSeqs), otherLast = Math.max(...otherSeqs);
        if (Math.max(...echoSeqs) < otherFirst) consolidatedEcho = consolidatedEcho.filter(h => seqOf(h) < otherFirst);
        else if (otherLast < Math.min(...echoSeqs)) consolidatedEcho = consolidatedEcho.filter(h => seqOf(h) > otherLast);
        const critOf = componentCritState;
        const explosionCrit = critOf(matchedEcho[0]);
        const stageElement = stageEvidence === comparableEvidence ? stageElements[0] : stageElements[1];
        const echoLevel = [];
        for (const m of matchedEcho) {
          echoLevel.push(...(knownOriginals(stageEvidence.echo.get(m.id)) || []));
          if (stageEvidence.echoOmega) echoLevel.push(...(knownOriginals(stageEvidence.echoOmega.get(m.id)) || []));
        }
        if (echoLevel.length) {
          const levelCeiling = Math.max(...echoLevel) + elementalBlockTolerance({ comp: 'spell', action: cast });
          const floorOf = h => {
            const asEchoHit = Object.assign({}, h, { multiStageStage: delayed.id, multiStageCastTs: cast.ts });
            const originals = (knownOriginals(elementalOriginalCandidates(asEchoHit, stageElement, stageContext)) || []).slice();
            if (omegaSession) originals.push(...(knownOriginals(omegaOriginals(asEchoHit, stageElement)) || []));
            return originals.length ? Math.min(...originals) : null;
          };
          consolidatedEcho = consolidatedEcho.filter(h => {
            if (!h.overkill || h.zeroDamageDodge || critOf(h) !== explosionCrit) return true;
            const floor = floorOf(h);
            return floor == null || floor <= levelCeiling;
          });
        }
      }
      if (echoProvenByPower && !(otherCastHits && otherCastHits.size) && delays.includes(echoTs + 1 - primaryTerminal)) {
        consolidatedEcho = consolidatedEcho.concat(echoContinuation(echoTs + 1));
      }
      const primaryHits = new Set(matchedPrimary);
      if (castStance && echoProvenByPower) {
        for (const h of primaryWindow) {
          if (h === excludedFirst || primaryHits.has(h)) continue;
          for (const m of matchedPrimary) {
            if (elementalStateKey(m) === elementalStateKey(h) && m.dmg === h.dmg) { primaryHits.add(h); break; }
          }
        }
      }
      for (const h of primaryHits) {
        h.multiStageStage = stages.primary.id;
        h.multiStageCastTs = cast.ts;
      }
      for (const h of consolidatedEcho) {
        h.multiStageStage = delayed.id;
        h.multiStageCastTs = cast.ts;
        if (echoProvenByPower && winningTier.stage != null) h.multiStageTierStage = winningTier.stage;
        delayedByHit.set(h.id, cast);
      }
      assignments.push({
        cast,
        anchorHits: matchedPrimary.size ? Array.from(matchedPrimary) : primaryWindow.slice(),
        delayedHits: consolidatedEcho,
      });
      unmarkHalfEchoBlast();
    }
    const turnEligible = sorted.filter(h => !delayedByHit.has(h.id));
    const blocks = [];
    let cur = [turnEligible[0]], prevTs = turnEligible[0].ordTs;
    for (let i = 1; i < turnEligible.length; i++) {
      const h = turnEligible[i];
      if (h.ordTs - prevTs < 2) cur.push(h);
      else { blocks.push(cur); cur = [h]; }
      prevTs = h.ordTs;
    }
    blocks.push(cur);
    let idx = 0;
    const pushTurn = (start, turnHits) => {
      const ts = ((start % 86400) + 86400) % 86400;
      turns.push({ id: 't' + idx++, idx, ts, clock: tsToClock(ts), hits: turnHits });
    };
    for (const block of blocks) {
      let start = block[0].ordTs;
      let turnHits = [];
      for (const h of block) {
        if (h.ordTs - start < 2) turnHits.push(h);
        else {
          pushTurn(start, turnHits);
          while (h.ordTs - start >= 2) start += 2;
          turnHits = [h];
        }
      }
      if (turnHits.length) pushTurn(start, turnHits);
    }
    const chatEnd = context && context.localFacts ? context.localFacts.savedTs : null;
    if (chatEnd != null) {
      for (const turn of turns) {
        if (secondsAfter(turn.hits[turn.hits.length - 1].ts, chatEnd) >= 0) turn.partialEdge = true;
      }
    }
    for (const assignment of assignments) {
      const origin = turns.find(t => assignment.anchorHits.some(h => t.hits.includes(h)));
      if (!origin) continue;
      origin.hits.push(...assignment.delayedHits);
      origin.hits.sort((a, b) => (a.ts - b.ts) || ((a.seq || 0) - (b.seq || 0)));
    }
    if (turns.length) turns[0].partialEdge = true;
    return turns;
  }

  const LEECH_RATIO_CLUSTER_TOLERANCE = 0.15;
  const TIER_MAGNITUDE_TOLERANCE = 0.2;

  function leechRatiosForHit(h) {
    const dmg = +h.dmg || 0;
    const life = +h.lifeLeech || 0;
    const mana = +h.manaLeech || 0;
    if (!(dmg > 0) || (!(life > 0) && !(mana > 0))) return null;
    return { life: life > 0 ? life / dmg : null, mana: mana > 0 ? mana / dmg : null };
  }

  function leechRatiosClose(a, b) {
    if (a == null || b == null) return true;
    if (a === 0 && b === 0) return true;
    const denom = Math.max(a, b);
    return denom > 0 && Math.abs(a - b) / denom <= LEECH_RATIO_CLUSTER_TOLERANCE;
  }

  function clusterHitsByLeechRatio(hits) {
    const withRatio = hits.map(h => ({ h, ratio: leechRatiosForHit(h) })).filter(x => x.ratio);
    const clusters = [];
    for (const item of withRatio) {
      const target = clusters.find(c => leechRatiosClose(c.life, item.ratio.life) && leechRatiosClose(c.mana, item.ratio.mana));
      if (target) {
        target.members.push(item.h);
        if (target.life == null) target.life = item.ratio.life;
        if (target.mana == null) target.mana = item.ratio.mana;
      } else {
        clusters.push({ members: [item.h], life: item.ratio.life, mana: item.ratio.mana });
      }
    }
    return clusters;
  }

  function sharesStrikeLevel(a, b, fraction) {
    const midpoint = Math.sqrt(fraction);
    const ratio = Math.min(a.dmg, b.dmg) / Math.max(a.dmg, b.dmg);
    return ratio > midpoint;
  }

  function isSecondStrikeOf(first, second, fraction) {
    const midpoint = Math.sqrt(fraction);
    const ratio = second.dmg / first.dmg;
    return ratio <= midpoint && ratio > fraction * midpoint;
  }

  function secondStrikeStart(hits, fraction) {
    const visible = h => !h.overkill && +h.dmg > 0;
    const pairs = (i, j) => visible(hits[i]) && visible(hits[j]) && elementalStateKey(hits[i]) === elementalStateKey(hits[j]);
    let best = null;
    for (let j = 1; j < hits.length; j++) {
      let proven = 0;
      let broken = 0;
      for (let a = 0; a < hits.length; a++) {
        for (let b = a + 1; b < hits.length; b++) {
          if (!pairs(a, b)) continue;
          const crosses = a < j && b >= j;
          const fits = crosses
            ? isSecondStrikeOf(hits[a], hits[b], fraction)
            : sharesStrikeLevel(hits[a], hits[b], fraction);
          if (fits) { if (crosses) proven++; } else if (a > 0) broken++;
        }
      }
      if (!proven || broken) continue;
      const boundary = visible(hits[j]) && visible(hits[j - 1]) ? hits[j].dmg / hits[j - 1].dmg : 1;
      if (!best || proven > best.proven || (proven === best.proven && boundary < best.boundary)) best = { start: j, proven, boundary };
    }
    if (best) return best.start;
    const shown = hits.filter(visible);
    const sameMobPair = shown.some((h, i) => shown.slice(i + 1).some(o => elementalStateKey(h) === elementalStateKey(o)));
    const stateWithoutMob = h => elementalStateKey(Object.assign({}, h, { mob: '' }));
    const soloFirst = hits.length > 1 && !sameMobPair && visible(hits[0]) && shown.length > 1
      && shown.slice(1).every(h => stateWithoutMob(h) === stateWithoutMob(hits[0]) && isSecondStrikeOf(hits[0], h, fraction));
    return soloFirst ? 1 : null;
  }

  function assignSecondStrikes(turns, spellCasts) {
    for (const cast of spellCasts || []) {
      const secondStrike = cast && cast.profile && cast.profile.secondStrike;
      if (!secondStrike) continue;
      const turn = turns.find(t => t.hits.some(h => h.ts === cast.ts || h.ts === cast.ts - 1));
      if (!turn) continue;
      const hits = turn.hits.filter(h => isMainHit(h) && !h.zeroDamageDodge && !h.multiStageStage);
      const start = secondStrikeStart(hits, secondStrike.numerator / secondStrike.denominator);
      if (start == null) continue;
      hits.forEach((h, i) => {
        h.multiStageStage = i < start ? 'primary' : 'echo';
        h.multiStageCastTs = cast.ts;
      });
    }
  }

  function delayedStageByDamage(block, primaryWindow, tiers, secondHits) {
    for (const tier of tiers) {
      const members = block.filter(h => primaryWindow.some(p => elementalStateKey(p) === elementalStateKey(h)
        && multiStageFractionCloses([p.dmg], [h.dmg], tier)));
      if (members.length < 2) continue;
      const seqs = members.map(h => h.seq);
      const from = Math.min(...seqs);
      const to = Math.max(...seqs);
      return { cluster: { members: secondHits.filter(h => h.seq >= from && h.seq <= to) }, tier };
    }
    return null;
  }

  function wholeDelayedStage(proven, secondHits, closesWith) {
    const at = proven.map(h => secondHits.indexOf(h));
    const first = Math.min(...at);
    const last = Math.max(...at);
    const fitting = [];
    for (let from = first; from >= 0; from--) {
      for (let to = last; to < secondHits.length; to++) {
        if (closesWith(proven, to - from + 1)) fitting.push(secondHits.slice(from, to + 1));
      }
    }
    return fitting.length === 1 ? fitting[0] : proven;
  }

  function reanchorTurns(turns, displaced) {
    let turn = displaced;
    for (let i = turns.indexOf(displaced) + 1; turn.hits.length; i++) {
      const next = turns[i];
      const start = turn.hits[0].ordTs;
      const joining = next ? next.hits.filter(h => h.ordTs - start < 2) : [];
      if (!joining.length) return;
      turn.ts = turn.hits[0].ts;
      turn.clock = tsToClock(turn.ts);
      turn.hits.push(...joining);
      if (next.partialEdge) turn.partialEdge = true;
      next.hits = next.hits.filter(h => !joining.includes(h));
      if (next.hits.length) turn = next;
    }
  }

  function reconsolidateMultiStageWithLeech(turns, spellCasts, context, leechClosesWith) {
    assignSecondStrikes(turns, spellCasts);
    const setup = context && context.leechSetup;
    if (!setup || (!(setup.lifeBase > 0) && !(setup.manaBase > 0))) return;
    const casts = (spellCasts || []).filter(c => c && c.profile && c.profile.multiStage).slice().sort((a, b) => a.ts - b.ts);
    if (!casts.length) return;
    const consumedCastTs = new Set();
    const displacedAnchors = [];
    for (const t of turns) for (const h of t.hits) if (h.multiStageStage && h.multiStageCastTs != null) consumedCastTs.add(h.multiStageCastTs);

    for (const cast of casts) {
      if (consumedCastTs.has(cast.ts)) continue;
      const profile = cast.profile;
      const stages = profile.multiStage;
      const delayed = stages && stages.delayed;
      const delays = delayed && Array.isArray(delayed.delays) ? delayed.delays.filter(d => d >= 1) : null;
      const tiers = delayed && Array.isArray(delayed.tiers) ? delayed.tiers.filter(tier => tier && tier.denominator > 0) : null;
      if (!delayed || !delays || !delays.length || !tiers || !tiers.length) continue;
      if (stages.confirmation !== 'leech_cluster') continue;

      const originTurn = turns.find(t => t.hits.some(h => h.ts === cast.ts || h.ts === cast.ts - 1));
      if (!originTurn) continue;
      const primaryWindow = originTurn.hits.filter(h => (h.ts === cast.ts || h.ts === cast.ts - 1) && isMainHit(h) && !h.overkill && !h.multiStageStage && !h.zeroDamageDodge);
      if (!primaryWindow.length) continue;
      const primaryTerminal = Math.max(...primaryWindow.map(h => h.ts));
      const primaryAvg = primaryWindow.reduce((s, h) => s + (+h.dmg || 0), 0) / primaryWindow.length;
      if (!(primaryAvg > 0)) continue;

      let echoTs = null, targetTurn = null, block = null;
      for (const delayCandidate of delays) {
        const ts = primaryTerminal + delayCandidate;
        const t = turns.find(tt => tt.hits.some(h => h.ts === ts));
        if (!t) continue;
        const b = t.hits.filter(h => h.ts === ts && isMainHit(h) && !h.overkill && !h.multiStageStage && !h.zeroDamageDodge);
        if (b.length) { echoTs = ts; targetTurn = t; block = b; break; }
      }
      if (echoTs == null) continue;
      if (block.length < 2) continue;
      const clusters = clusterHitsByLeechRatio(block).filter(c => c.members.length >= 2);
      let best = null;
      for (const cluster of clusters) {
        const clusterAvg = cluster.members.reduce((s, h) => s + (+h.dmg || 0), 0) / cluster.members.length;
        if (!(clusterAvg > 0)) continue;
        const ratio = clusterAvg / primaryAvg;
        let nearestTier = null, nearestDiff = Infinity;
        for (const tier of tiers) {
          const frac = tier.numerator / tier.denominator;
          const diff = Math.abs(ratio - frac) / frac;
          if (diff < nearestDiff) { nearestDiff = diff; nearestTier = tier; }
        }
        if (nearestTier && nearestDiff <= TIER_MAGNITUDE_TOLERANCE && (!best || cluster.members.length > best.cluster.members.length)) {
          best = { cluster, tier: nearestTier };
        }
      }
      if (!best) best = delayedStageByDamage(block, primaryWindow, tiers, targetTurn.hits.filter(h => h.ts === echoTs && isMainHit(h) && !h.multiStageStage));
      if (!best) continue;
      best.cluster = {
        members: wholeDelayedStage(best.cluster.members, targetTurn.hits.filter(h => h.ts === echoTs && isMainHit(h) && !h.multiStageStage),
          (hits, n) => leechClosesWith(hits, n, profile)),
      };
      for (const h of best.cluster.members) {
        h.multiStageStage = delayed.id;
        h.multiStageCastTs = cast.ts;
        if (best.tier.stage != null) h.multiStageTierStage = best.tier.stage;
      }
      for (const h of primaryWindow) {
        h.multiStageStage = stages.primary.id;
        h.multiStageCastTs = cast.ts;
      }
      if (targetTurn !== originTurn) {
        if (best.cluster.members.includes(targetTurn.hits[0])) displacedAnchors.push(targetTurn);
        targetTurn.hits = targetTurn.hits.filter(h => best.cluster.members.indexOf(h) === -1);
        originTurn.hits.push(...best.cluster.members);
        originTurn.hits.sort((a, b) => (a.ts - b.ts) || ((a.seq || 0) - (b.seq || 0)));
      }
      consumedCastTs.add(cast.ts);
    }
    for (const turn of displacedAnchors) reanchorTurns(turns, turn);
    for (let i = turns.length - 1; i >= 0; i--) if (!turns[i].hits.length) turns.splice(i, 1);
  }

  const API = {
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
  };

  root.UnifiedParsing = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof globalThis !== 'undefined' ? globalThis : window);
