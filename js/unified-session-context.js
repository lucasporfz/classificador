(function(root) {
  'use strict';

  const SETUP_FIELDS = Object.freeze([
    'critSetup',
    'leechSetup',
    'gravSanSetup',
    'bountyTalismanSetup',
    'bountyEliteWindow',
    'stanceSetup',
    'sorcererStanceSetup',
    'beamMasteryStage',
    'terraBurstBonusLevel',
    'omegaSetup',
    'alphaSetup',
    'combatMasteryLadder',
    'bestiaryClassBonus',
    'aaElement',
    'weaponPhysicalPierce',
    'weaponDeathPierce',
    'weaponElementPierce',
    'bmPierce',
  ]);

  const RESOLUTION_FIELDS = Object.freeze([
    'preassignedGrenadeCasts',
    'consolidatedGrenadeCasts',
    'consolidatedSpellCasts',
    'consolidatedRuneUses',
    'grenadeAssignmentOnly',
    '_revCache',
    '_blockCache',
  ]);

  const HIT_SCOPE_INPUT_FIELDS = Object.freeze(['gravSanHitOverride']);
  const HIT_SCOPE_DERIVED_FIELDS = Object.freeze([
    '_activeCritKey',
    '_omegaAssignment',
    '_omegaCrossStateTolerance',
    'bountyUnknownAsShown',
  ]);
  const HIT_SCOPE_FIELDS = Object.freeze(
    HIT_SCOPE_INPUT_FIELDS.concat(HIT_SCOPE_DERIVED_FIELDS)
  );

  function freezeSetup(record) {
    return Object.freeze(record);
  }

  function emptySetup(seed) {
    const record = { epoch: 0 };
    for (const field of SETUP_FIELDS) record[field] = seed ? seed[field] : undefined;
    return freezeSetup(record);
  }

  function emptyResolution(seed) {
    const record = {};
    for (const field of RESOLUTION_FIELDS) record[field] = seed ? seed[field] : undefined;
    return record;
  }

  function emptyHitScope(seed) {
    const record = {};
    for (const field of HIT_SCOPE_FIELDS) record[field] = seed ? seed[field] : undefined;
    return record;
  }

  function replaceSetup(context, patch) {
    if (!context) return null;
    const previous = context.setup || emptySetup(null);
    const next = { epoch: (+previous.epoch || 0) + 1 };
    for (const field of SETUP_FIELDS) {
      next[field] = Object.prototype.hasOwnProperty.call(patch || {}, field)
        ? patch[field]
        : previous[field];
    }
    context.setup = freezeSetup(next);
    return context.setup;
  }

  function setupEpoch(context) {
    return context && context.setup ? (+context.setup.epoch || 0) : 0;
  }

  function defineDelegates(context, fields, recordKey) {
    for (const field of fields) {
      delete context[field];
      Object.defineProperty(context, field, {
        enumerable: true,
        configurable: true,
        get() { return this[recordKey][field]; },
        set(value) { this[recordKey][field] = value; },
      });
    }
  }

  function defineSetupDelegates(context) {
    for (const field of SETUP_FIELDS) {
      delete context[field];
      Object.defineProperty(context, field, {
        enumerable: true,
        configurable: true,
        get() { return this.setup[field]; },
        set(value) { replaceSetup(this, { [field]: value }); },
      });
    }
  }

  function create(seed) {
    const context = seed || {};
    const setup = emptySetup(context);
    const resolution = emptyResolution(context);
    const hitScope = emptyHitScope(context);
    Object.defineProperty(context, 'setup', {
      enumerable: false, configurable: true, writable: true, value: setup,
    });
    Object.defineProperty(context, 'resolution', {
      enumerable: false, configurable: true, writable: true, value: resolution,
    });
    Object.defineProperty(context, 'hitScope', {
      enumerable: false, configurable: true, writable: true, value: hitScope,
    });
    defineSetupDelegates(context);
    defineDelegates(context, RESOLUTION_FIELDS, 'resolution');
    defineDelegates(context, HIT_SCOPE_FIELDS, 'hitScope');
    return context;
  }

  function beginResolutionPass(context, preassignedGrenadeCasts) {
    if (!context) return;
    context.preassignedGrenadeCasts = preassignedGrenadeCasts;
    context.consolidatedGrenadeCasts = new Set();
    context.consolidatedSpellCasts = new Set();
    context.consolidatedRuneUses = new Set();
  }

  function invalidateReversalCache(context) {
    if (context && context._revCache) resetHitReversalMemo(hitReversalMemos.get(context._revCache));
    if (context && context._revCache) context._revCache.clear();
    if (context && context._blockCache) context._blockCache.clear();
  }

  const PROBE_RESOLUTION_FIELDS = Object.freeze([
    'consolidatedGrenadeCasts',
    'consolidatedSpellCasts',
    'consolidatedRuneUses',
    'preassignedGrenadeCasts',
    'grenadeAssignmentOnly',
  ]);

  function enterProbeResolutionState(context) {
    if (!context) return null;
    const saved = {};
    for (const field of PROBE_RESOLUTION_FIELDS) saved[field] = context[field];
    context.consolidatedGrenadeCasts = null;
    context.consolidatedSpellCasts = null;
    context.consolidatedRuneUses = null;
    context.preassignedGrenadeCasts = null;
    context.grenadeAssignmentOnly = true;
    return saved;
  }

  function exitProbeResolutionState(context, saved) {
    if (!context || !saved) return;
    for (const field of PROBE_RESOLUTION_FIELDS) context[field] = saved[field];
  }

  function withOnlyConsolidatedGrenadeCast(context, cast, fn) {
    const saved = context.consolidatedGrenadeCasts;
    context.consolidatedGrenadeCasts = new Set([cast]);
    try {
      return fn();
    } finally {
      context.consolidatedGrenadeCasts = saved;
    }
  }

  function deriveWithFreshReversalCache(context, proofInputs) {
    return Object.assign({}, context || {}, proofInputs || {}, { _revCache: new Map(), _blockCache: null });
  }

  function withHitScopeField(context, field, value, fn) {
    if (!context) return fn();
    const previous = context[field];
    context[field] = value;
    try {
      return fn();
    } finally {
      context[field] = previous;
    }
  }

  function gravSanOverrideOf(context) {
    return context ? context.gravSanHitOverride : undefined;
  }

  const identityIds = new WeakMap();
  let nextIdentityId = 1;

  function identityId(value) {
    if (value === null || (typeof value !== 'object' && typeof value !== 'function')) return 0;
    let id = identityIds.get(value);
    if (id === undefined) {
      id = nextIdentityId++;
      identityIds.set(value, id);
    }
    return id;
  }

  const setupFingerprints = new WeakMap();

  function setupFingerprint(context) {
    const record = context && context.setup;
    if (!record) return null;
    let fingerprint = setupFingerprints.get(record);
    if (fingerprint === undefined) {
      const parts = [];
      for (const field of SETUP_FIELDS) {
        const value = record[field];
        parts.push(value !== null && (typeof value === 'object' || typeof value === 'function')
          ? '#' + identityId(value)
          : 'v' + String(value));
      }
      fingerprint = parts.join(',');
      setupFingerprints.set(record, fingerprint);
    }
    return fingerprint;
  }

  const setupFingerprintIds = new Map();

  let lastFingerprintRecord = null;
  let lastFingerprintId = null;

  function setupFingerprintId(context) {
    const record = context && context.setup;
    if (!record) return null;
    if (record === lastFingerprintRecord) return lastFingerprintId;
    const fingerprint = setupFingerprint(context);
    let id = setupFingerprintIds.get(fingerprint);
    if (id === undefined) {
      id = setupFingerprintIds.size + 1;
      setupFingerprintIds.set(fingerprint, id);
    }
    lastFingerprintRecord = record;
    lastFingerprintId = id;
    return id;
  }

  const HIT_REVERSAL_MEMO_LIMIT = 1000000;
  const hitReversalMemos = new WeakMap();
  const hitReversalMemoStats = { hits: 0, misses: 0, resets: 0, overflows: 0, maxEntries: 0 };

  function resetHitReversalMemo(memo) {
    if (!memo || !memo.entries) return;
    memo.byHit.clear();
    memo.entries = 0;
    hitReversalMemoStats.resets++;
  }

  let lastMemoRevCache = null;
  let lastMemo = null;

  function hitReversalMemoFor(context, revCache) {
    if (!context || !context.setup || !revCache) return null;
    if (revCache === lastMemoRevCache) return lastMemo;
    let memo = hitReversalMemos.get(revCache);
    if (!memo) {
      memo = { byHit: new Map(), entries: 0 };
      hitReversalMemos.set(revCache, memo);
    }
    lastMemoRevCache = revCache;
    lastMemo = memo;
    return memo;
  }

  function hitReversalMemoGet(memo, hit, key) {
    const byHit = memo.byHit.get(hit);
    const value = byHit === undefined ? undefined : byHit.get(key);
    if (value === undefined) hitReversalMemoStats.misses++;
    else hitReversalMemoStats.hits++;
    return value;
  }

  function hitReversalMemoSet(memo, hit, key, value) {
    if (memo.entries >= HIT_REVERSAL_MEMO_LIMIT) {
      hitReversalMemoStats.overflows++;
      resetHitReversalMemo(memo);
    }
    let byHit = memo.byHit.get(hit);
    if (byHit === undefined) {
      byHit = new Map();
      memo.byHit.set(hit, byHit);
    }
    if (!byHit.has(key)) memo.entries++;
    byHit.set(key, value);
    if (memo.entries > hitReversalMemoStats.maxEntries) hitReversalMemoStats.maxEntries = memo.entries;
  }

  function blockCacheFor(context) {
    if (!context) return null;
    let cache = context._blockCache;
    if (!cache) {
      cache = new Map();
      cache.hits = 0;
      cache.misses = 0;
      cache.evictions = 0;
      context._blockCache = cache;
    }
    return cache;
  }

  const API = {
    SETUP_FIELDS,
    RESOLUTION_FIELDS,
    HIT_SCOPE_INPUT_FIELDS,
    HIT_SCOPE_DERIVED_FIELDS,
    create,
    replaceSetup,
    setupEpoch,
    beginResolutionPass,
    invalidateReversalCache,
    enterProbeResolutionState,
    exitProbeResolutionState,
    withOnlyConsolidatedGrenadeCast,
    deriveWithFreshReversalCache,
    withHitScopeField,
    gravSanOverrideOf,
    identityId,
    setupFingerprint,
    setupFingerprintId,
    blockCacheFor,
    HIT_REVERSAL_MEMO_LIMIT,
    hitReversalMemoFor,
    hitReversalMemoGet,
    hitReversalMemoSet,
    hitReversalMemoStats,
  };

  root.UnifiedSessionContext = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof globalThis !== 'undefined' ? globalThis : window);
