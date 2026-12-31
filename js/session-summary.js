const CLS_CHARM_NAME_RE = /(?:^|[(,]\s*)([a-zA-Z' -]+?)\s+charm/i;

const CLS_CHARM_PALETTE = ['#F87171', '#F59E0B', '#A78BFA', '#38BDF8', '#34D399', '#F472B6'];

let clsCharmDamageOn = false;

function clsCharmClock(ts) {
  ts = Number(ts) || 0;
  return [Math.floor(ts / 3600) % 24, Math.floor((ts % 3600) / 60), Math.floor(ts % 60)]
    .map(v => String(v).padStart(2, '0')).join(':');
}

function clsCharmAttribution(unified) {
  const server = (unified && unified.facts && unified.facts.server) || {};
  const events = server.events || [];
  const compOfHit = new Map();
  const virtuals = [];
  (unified.turns || []).forEach(turn => {
    (turn.components || []).forEach(comp => {
      const label = comp.actionLabel || comp.label || comp.comp;
      (comp.hits || []).forEach(hit => {
        compOfHit.set(hit.id, label);
        if (hit.virtual) virtuals.push({ ts: hit.ts, mob: hit.mob, label });
      });
    });
  });

  const byComponent = new Map();
  const unattributed = { dmg: 0, procs: 0 };
  for (let i = 0; i < events.length; i++) {
    const ev = events[i];
    if (ev.kind !== 'charm') continue;
    let j = i + 1;
    while (j < events.length && events[j].kind !== 'hit') j++;
    const next = events[j];
    let label = null;
    if (next && next.ts === ev.ts && next.mob === ev.mob && compOfHit.has(next.id)) {
      label = compOfHit.get(next.id);
    }
    if (!label) {
      const virtual = virtuals.find(v => v.ts === ev.ts && v.mob === ev.mob);
      if (virtual) label = virtual.label;
    }
    if (!label) { unattributed.dmg += ev.dmg; unattributed.procs++; continue; }
    const cur = byComponent.get(label) || { dmg: 0, procs: 0 };
    cur.dmg += ev.dmg; cur.procs++;
    byComponent.set(label, cur);
  }
  return { byComponent, unattributed };
}

function clsCharmsEquipped(unified) {
  const server = (unified && unified.facts && unified.facts.server) || {};
  const charms = [];
  const byName = new Map();
  let total = 0;
  (server.events || []).forEach(ev => {
    if (ev.kind !== 'charm') return;
    const match = CLS_CHARM_NAME_RE.exec(ev.rawLine || '');
    const name = (match ? match[1] : '?').trim().toLowerCase();
    let charm = byName.get(name);
    if (!charm) { charm = { name, procs: 0, dmg: 0, byMob: new Map(), kind: 'damage' }; byName.set(name, charm); charms.push(charm); }
    charm.procs++; charm.dmg += ev.dmg;
    charm.byMob.set(ev.mob, (charm.byMob.get(ev.mob) || 0) + ev.dmg);
    total += ev.dmg;
  });

  const critCharms = { 'low blow': new Map(), 'savage blow': new Map() };
  (server.hits || []).forEach(hit => {
    if (hit.lowBlow) critCharms['low blow'].set(hit.mob, (critCharms['low blow'].get(hit.mob) || 0) + 1);
    if (hit.savageBlow) critCharms['savage blow'].set(hit.mob, (critCharms['savage blow'].get(hit.mob) || 0) + 1);
  });
  Object.keys(critCharms).forEach(name => {
    const byMob = critCharms[name];
    let procs = 0;
    byMob.forEach(v => { procs += v; });
    if (procs) charms.push({ name, procs, dmg: 0, byMob, kind: 'crit' });
  });

  const leech = unified.leechSetup || {};
  [
    ['vampiric embrace', leech.vampiricMob, leech.vampiricBonus, 'Life'],
    ["void's call", leech.voidsMob, leech.voidsBonus, 'Mana'],
  ].forEach(([name, mob, bonus, channel]) => {
    if (mob && bonus > 0) charms.push({
      name, mob, bonus, channel, procs: 0, dmg: 0,
      byMob: new Map([[mob, bonus]]), kind: 'leech',
    });
  });

  charms.sort((a, b) => (b.dmg - a.dmg) || (b.procs - a.procs));
  charms.forEach((charm, i) => {
    charm.color = CLS_CHARM_PALETTE[i % CLS_CHARM_PALETTE.length];
    let best = null, bestValue = -1;
    charm.byMob.forEach((value, mob) => { if (value > bestValue) { bestValue = value; best = mob; } });
    charm.mob = best || '—';
  });
  return { charms, total };
}

function clsArmorReflect(unified) {
  const server = (unified && unified.facts && unified.facts.server) || {};
  const byMob = new Map();
  let total = 0, procs = 0;
  (server.events || []).forEach(ev => {
    if (ev.kind !== 'reflect' || /charm/i.test(ev.rawLine || '')) return;
    procs++; total += ev.dmg;
    const mob = byMob.get(ev.mob) || { dmg: 0, procs: 0 };
    mob.dmg += ev.dmg; mob.procs++;
    byMob.set(ev.mob, mob);
  });
  return { total, procs, byMob };
}

function clsSessionSummaryModel(res) {
  const unified = res && res.unifiedSource;
  if (!unified || unified.error) return null;
  const server = (unified.facts && unified.facts.server) || {};

  const { charms, total: charmTotal } = clsCharmsEquipped(unified);
  const { byComponent, unattributed } = clsCharmAttribution(unified);

  const mobMap = new Map();
  (unified.turns || []).forEach(turn => {
    (turn.components || []).forEach(comp => {
      (comp.hits || []).forEach(hit => {
        const mob = mobMap.get(hit.mob) || { mob: hit.mob, hits: 0, dmg: 0 };
        mob.hits++; mob.dmg += hit.dmg || 0;
        mobMap.set(hit.mob, mob);
      });
    });
  });

  let life = 0, mana = 0;
  (server.hits || []).forEach(hit => { life += hit.lifeLeech || 0; mana += hit.manaLeech || 0; });

  const stamps = (unified.turns || []).map(turn => +turn.ts).filter(Number.isFinite);
  return {
    unified,
    player: unified.selectedSpeaker || res.player || '—',
    vocation: unified.vocation || '—',
    from: stamps.length ? clsCharmClock(Math.min(...stamps)) : '—',
    to: stamps.length ? clsCharmClock(Math.max(...stamps)) : '—',
    turns: (unified.turns || []).length,
    charms,
    charmTotal,
    charmByComponent: byComponent,
    charmUnattributed: unattributed,
    reflect: clsArmorReflect(unified),
    mobs: [...mobMap.values()].sort((a, b) => b.dmg - a.dmg).slice(0, 12),
    life,
    mana,
  };
}

function clsCharmForRow(model, row) {
  if (!model || !row) return null;
  return model.charmByComponent.get(row.label) || null;
}

function clsCharmApplyToRows(res, model) {
  (res.rows || []).forEach(row => {
    if (!row._clsCharmOriginal) {
      row._clsCharmOriginal = {
        damageTimeline: (row.damageTimeline || []).slice(),
        dmgEff: row.dmgEff,
        dmgEffPerTurn: row.dmgEffPerTurn,
        dmgEffPerHit: row.dmgEffPerHit,
      };
    }
    const original = row._clsCharmOriginal;
    row.damageTimeline = original.damageTimeline.slice();
    row.dmgEff = original.dmgEff;
    row.dmgEffPerTurn = original.dmgEffPerTurn;
    row.dmgEffPerHit = original.dmgEffPerHit;
    if (!clsCharmDamageOn) return;

    const charm = clsCharmForRow(model, row);
    if (!charm || !charm.dmg) return;
    const sum = row.damageTimeline.reduce((acc, v) => acc + (+v || 0), 0);
    if (sum > 0) row.damageTimeline = row.damageTimeline.map(v => (+v || 0) + charm.dmg * (+v || 0) / sum);
    const hits = (+row.hitsMean || 0) * (+row.turns || 0);
    if (row.turns) {
      if (Number.isFinite(+row.dmgEffPerTurn)) row.dmgEffPerTurn = +row.dmgEffPerTurn + charm.dmg / row.turns;
      if (Number.isFinite(+row.dmgEff)) row.dmgEff = +row.dmgEff + charm.dmg / row.turns;
    }
    if (hits && Number.isFinite(+row.dmgEffPerHit)) row.dmgEffPerHit = +row.dmgEffPerHit + charm.dmg / hits;
  });
}

function clsCharmPlus(value) {
  const text = (value == null || !(value >= 0.5)) ? '' : '+' + clsFmtInt(value);
  return '<span class="cls-charm-plus">' + text + '</span>';
}
function clsCharmPlusBlock(value) {
  const text = (value == null || !(value >= 0.5)) ? '&nbsp;' : '+' + clsFmtInt(value);
  return '<span class="cls-charm-plus cls-charm-plus-block">' + text + '</span>';
}

function clsCharmSwitchHtml(id, model) {
  if (!model) return '';
  let attributed = 0;
  model.charmByComponent.forEach(v => { attributed += v.dmg; });
  if (!attributed) return '';
  return '<label class="cls-switch" for="' + id + '">' +
    '<input type="checkbox" id="' + id + '" class="cls-switch-input" data-cls-charm-switch="1"' +
      (clsCharmDamageOn ? ' checked' : '') + '>' +
    '<span class="cls-switch-track"><span class="cls-switch-knob"></span></span>' +
    '<span class="cls-switch-text">' + t('cls_charm_toggle') +
      ' <b>+' + clsFmtInt(attributed) + '</b></span></label>';
}

function clsSectionHeadHtml(labelKey, switchId, model) {
  const tools = clsCharmSwitchHtml(switchId, model);
  return '<h3 class="cls-h' + (tools ? ' cls-h-tools' : '') + '">' + t(labelKey) +
    (tools ? '<span class="cls-headtools">' + tools + '</span>' : '') + '</h3>';
}

function clsSpellLeechBonuses(unified) {
  const bySpell = new Map();
  (unified.turns || []).flatMap(turn => turn.components || []).forEach(comp => {
    ((comp.leech && comp.leech.fits) || []).forEach(({ hit, fit }) => {
      const life = !hit.overkill && ((fit && fit.official && fit.official.checks) || []).find(check => check.channel === 'life');
      const matches = (life && life.matches) || [];
      if (!matches.length || !matches[0].spellBonusEntry) return;
      const label = matches[0].spellBonusEntry.label;
      const votes = bySpell.get(label) || { label, bonus: 0, withBonus: 0, without: 0 };
      if (matches.every(match => match.spellBonus > 0)) { votes.withBonus++; votes.bonus = matches[0].spellBonus; }
      else if (matches.every(match => !match.spellBonus)) votes.without++;
      bySpell.set(label, votes);
    });
  });
  return [...bySpell.values()].filter(votes => votes.withBonus > votes.without);
}

function clsSessionSummaryHtml(res, model) {
  if (!model) return '';
  const unified = model.unified;
  const leech = unified.leechSetup || {};
  const esc = clsEscapeHtml;
  const cap = s => String(s).charAt(0).toUpperCase() + String(s).slice(1);
  const pct = v => (v == null ? '—' : (v * 100).toFixed(2) + '%');
  const ladder = (unified._context || {}).combatMasteryLadder || {};
  const bounty = unified.bountyTalismanSetup || {};
  const bountyValue = axis => axis && axis.confidence !== 'unknown' &&
    Number.isInteger(axis.level) && axis.bonus != null
    ? t('cls_summary_level') + ' ' + axis.level + ' · +' + pct(axis.bonus) : null;
  const server = (unified.facts || {}).server || {};
  const bountyMobs = [...new Set([...(server.hits || []), ...(server.events || [])]
    .filter(hit => hit.bountyTalisman && hit.mob).map(hit => hit.mob))];

  const spells = (res.damageSpells || []).map(clsSpellNameSafe)
    .concat((res.grenadeSpells || []).map(x => clsSpellNameSafe(x) + ' (' + t('cls_kind_grenade') + ')'));

  const head =
    '<div class="cls-summary-head">' +
      '<div><div class="cls-summary-name">' + esc(model.player) + '</div>' +
      '<div class="cls-summary-sub">' + esc(cap(model.vocation)) + ' · ' + model.from + '–' + model.to +
        ' · ' + model.turns + ' ' + t('cls_summary_turns') + '</div></div>' +
      (spells.length ? '<div class="cls-summary-spells"><div class="cls-summary-lab">' + t('cls_dmg_spell') + '</div>' +
        '<div class="cls-summary-spell-list">' + spells.map(esc).join(' · ') + '</div></div>' : '') +
    '</div>';

  const leechCard =
    '<div class="cls-summary-card"><div class="cls-summary-lab">' + t('cls_summary_leech') + '</div>' +
      '<div class="cls-kv cls-kv-head"><span></span><b>' + t('cls_summary_rate') + '</b><b>' + t('cls_summary_total') + '</b></div>' +
      '<div class="cls-kv cls-kv3"><span>' + t('cls_summary_life') + '</span>' +
        '<b class="cls-life">' + pct(leech.lifeBase) + '</b><b class="cls-life">' + clsFmtInt(model.life) + '</b></div>' +
      '<div class="cls-kv cls-kv3"><span>' + t('cls_summary_mana') + '</span>' +
        '<b class="cls-mana">' + pct(leech.manaBase) + '</b><b class="cls-mana">' + clsFmtInt(model.mana) + '</b></div>' +
    '</div>';

  const justice = [...new Set((unified.turns || []).flatMap(turn => turn.components || [])
    .flatMap(comp => comp.hits || []).map(hit => hit.justiceBonus).filter(bonus => bonus > 1))];
  const elementPierce = Object.assign({}, unified.weaponElementPierce, { death: unified.weaponDeathPierce });

  const perks = [
    ['Combat Mastery', ladder.active
      ? t('cls_summary_inferred') + ' · ' + pct(ladder.step) + ' ' + t('cls_summary_per_step') : null],
    ['BM (' + t('cls_summary_elem_pierce') + ')', unified.bmPierce ? '+' + pct(unified.bmPierce) : null],
    [t('cls_summary_weapon_pierce'), unified.weaponPhysicalPierce ? '+' + pct(unified.weaponPhysicalPierce) : null],
    ...['holy', 'death', 'ice', 'energy', 'fire', 'earth'].map(element =>
      [t('cls_summary_' + element + '_pierce'), elementPierce[element] ? '+' + pct(elementPierce[element]) : null]),
    [t('cls_summary_sinister'), (server.hits || []).some(hit => hit.sinisterEmbrace) ? '+' + pct(UnifiedFormulas.SINISTER_EMBRACE_MULTIPLIER - 1) : null],
    [t('cls_summary_justice'), justice.length ? justice.map(bonus => '+' + pct(bonus - 1)).join(' · ') : null],
    [t('cls_summary_bestiary'), (unified.bestiaryClassDamageBonus || {}).bonus
      ? '+' + pct(unified.bestiaryClassDamageBonus.bonus) + ' (' + (unified.bestiaryClassDamageBonus.class || '?') + ')' : null],
    ['Omega', ((unified._context || {}).omegaSetup || {}).active ? '×' + unified._context.omegaSetup.multiplier : null],
    ['Alpha', ((unified._context || {}).alphaSetup || {}).active ? '×' + unified._context.alphaSetup.multiplier : null],
    ['Bounty Talisman · ' + t('cls_summary_damage'), bountyValue(bounty.damage)],
    ['Bounty Talisman · Life Leech', bountyValue(bounty.life)],
    ...clsSpellLeechBonuses(unified).map(spell =>
      [t('cls_summary_spell_leech') + ' · ' + spell.label, 'Life +' + pct(spell.bonus)]),
    ['Expose Weakness → mana', leech.exposeWeaknessManaPerk ? t('cls_summary_yes') : null],
  ].filter(p => p[1]);
  if (model.vocation === 'paladin') perks.push([t('cls_summary_aa_element'), cap(unified.aaElement || '—')]);
  if (model.vocation === 'sorcerer') {
    const stance = unified.sorcererStanceSetup || {};
    const names = { fire: 'Master of Flames', death: 'Master of Decay', energy: 'Master of Thunder' };
    const value = names[stance.stance]
      ? names[stance.stance] + ' (' + stance.stance + ') · ' +
        t(stance.source === 'owner_cast_timeline' ? 'cls_summary_stance_cast' : 'cls_summary_stance_inferred')
      : t(stance.stance === 'not_applicable' ? 'cls_summary_stance_not_applicable' : 'cls_summary_stance_unknown');
    perks.push([t('cls_summary_stance'), value]);
  }
  const perksCard = !perks.length ? '' :
    '<div class="cls-summary-card cls-summary-perks"><div class="cls-summary-lab">' + t('cls_summary_perks') + '</div>' +
      perks.map(p => '<div class="cls-kv"><span>' + esc(p[0]) + '</span><b>' + esc(p[1]) + '</b></div>').join('') +
      (bountyMobs.length && (bountyValue(bounty.damage) || bountyValue(bounty.life))
        ? '<div class="cls-summary-bounty-mobs"><span>' + t('cls_summary_bounty_mobs') + '</span><b>' +
          bountyMobs.map(esc).join(' · ') + '</b></div>' : '') +
    '</div>';

  const hasReflect = model.reflect.procs > 0;
  const tipTh = (key, label, right) => '<th' + (right ? ' style="text-align:right"' : '') +
    ' data-cls-tip="' + esc(t(key)) + '">' + label + '</th>';
  const creatures =
    '<div class="cls-summary-card cls-summary-wide"><div class="cls-summary-lab">' + t('cls_summary_creatures') + '</div>' +
      '<table class="cls-table"><thead><tr>' + tipTh('cls_tip_cre_name', t('cls_summary_creature'), false) +
        tipTh('cls_tip_cre_hits', t('cls_summary_hits'), true) +
        tipTh('cls_tip_cre_dmg', t('cls_summary_damage'), true) +
        (hasReflect ? tipTh('cls_tip_cre_reflect', t('cls_summary_reflect'), true) : '') +
        tipTh('cls_tip_cre_charm', t('cls_summary_charm'), true) +
        tipTh('cls_tip_cre_minor', t('cls_summary_minor_charms'), true) + '</tr></thead><tbody>' +
      model.mobs.map(mob => {
        const list = model.charms.filter(charm => charm.kind !== 'leech' && charm.byMob.has(mob.mob));
        const minor = model.charms.filter(charm => charm.kind === 'leech' && charm.byMob.has(mob.mob));
        const reflect = model.reflect.byMob.get(mob.mob);
        return '<tr><td>' + esc(mob.mob) + '</td>' +
          '<td style="text-align:right">' + clsFmtInt(mob.hits) + '</td>' +
          '<td style="text-align:right">' + clsFmtInt(mob.dmg) + '</td>' +
          (!hasReflect ? '' : '<td style="text-align:right" class="cls-reflect-cell">' + (reflect
            ? clsFmtInt(reflect.dmg) + ' <span class="cls-dim">(' + reflect.procs + '×)</span>'
            : '<span class="cls-dim">—</span>') + '</td>') +
          '<td style="text-align:right">' + (list.length ? list.map(charm =>
            '<i class="cls-charm-dot" style="background:' + charm.color + '"></i>' + esc(charm.name) +
            (charm.dmg ? ' · ' + clsFmtInt(charm.byMob.get(mob.mob)) : ' <span class="cls-dim">' + charm.byMob.get(mob.mob) + '×</span>')
          ).join(' &nbsp; ') : '<span class="cls-dim">—</span>') + '</td>' +
          '<td style="text-align:right">' + (minor.length ? minor.map(charm =>
            '<i class="cls-charm-dot" style="background:' + charm.color + '"></i>' + esc(charm.name)
          ).join(' &nbsp; ') : '<span class="cls-dim">—</span>') + '</td></tr>';
      }).join('') +
      (model.charmUnattributed.procs ?
        '<tr><td class="cls-dim">' + t('cls_summary_charm_orphan') + '</td><td></td><td></td>' + (hasReflect ? '<td></td>' : '') +
        '<td style="text-align:right" class="cls-dim">' + clsFmtInt(model.charmUnattributed.dmg) +
        ' (' + model.charmUnattributed.procs + ' ' + t('cls_summary_procs') + ')</td><td></td></tr>' : '') +
      '</tbody></table></div>';

  return head + '<div class="cls-summary-cards">' + leechCard + perksCard + '</div>' + creatures;
}
