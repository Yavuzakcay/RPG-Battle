/** Olayları insanın okuyacağı satırlara çevirir (geçerli dilde; metinler src/i18n/strings.ts `log`). */
import { nefsEtkisi, nefsTarafId } from '../battle/nefsSurum';
import { gorevKaldi } from '../app/gorevDurumu';
import './veriAdlari';
import { canavarKimligi } from '../battle/shapeMonsterCore';

import { sakatlikAd, sakatlikBilgi } from '../battle/sakatlik';
import { featureName, groupName, heldItemName } from './heldItemName';
import { leafGoals } from '../battle/goals';
import { goalText } from './goalText';
import { riderOf } from '../battle/riders';
import { riderHandled } from '../battle/ridersA2';
import { civilianLook } from '../battle/civilianLooks';
import type { BattleEvent, BattleState, Combatant, DamageEffect } from '../battle';
import type { Offset } from '../rules/hex';
import { hexToFt } from '../rules/hexScale';
import { skillLabel } from '../rules/skills';
import { zeminHarfAdi } from './zeminAdi';
import { activeRules } from '../battle/maprules';
import { getLang, t } from '../i18n';
import { eventAttackName } from './attackLabel';
import { savasciSahibi, savasSilahAdi } from './esyaGorunumu';
import { spells } from '../data';
import hazirla from '../../data/hazirla.json';
import { SECENEK_ADI } from '../battle/girdapSurum';
import { hpModeFor, hpPhrase } from './hpVisibility';
import { adlariKoru, defenseReason, gorunenAd, motorText, reasonText, saveWhyParts } from './reasons';
import terrainTable from '../../data/arazi-buyu-etkileri.json';

import { homeSide } from '../battle/allegiance';
import { ozgurUyesizBitti } from '../battle/common';
import { TARAF_KILIDI_LABEL } from '../battle/tarafKilidiSurum';
import { DODGE_SAVE_SUFFIX, MIND_SAVE_LABEL, mindPowerName } from '../battle/zihinCore';

/** Görev MALEK-HARITA-V2: haritanın kendi zemininin (`zeminTuru`: asit) giriş ve tur sonu satırı İngilizce günlükte çevrilir; diğer metinler aynen. */
function zeminMetni(state: BattleState, text: string): string {
  if (getLang() !== 'en') return text;
  const z = activeRules(state).find((r) => r.id === 'zeminTuru') as { name: string; nameEn: string } | undefined;
  if (z && text === `${z.name} altıgenine girdi`) return t().log.zeminGirdi(z.nameEn);
  if (z && text === `${z.name} içinde turu bitirdi`) return t().log.zeminBitirdi(z.nameEn);
  return text;
}

/** Görev MORA-GUC-ADI: zihin atlama gücünün görünen adı (profil `ad`, yoksa arayüz varsayılanı). */
function mindName(state: BattleState, jumperId: string): string {
  return mindPowerName(state, jumperId, getLang() === 'en' ? 'en' : 'tr') ?? t().battle.zihin.name;
}
/** Save etiketinin gösterimi: zihin atlama save'i gücün adıyla, boş beden kaçınması dile göre (olay etiketi değişmez). */
function saveLabel(state: BattleState, e: Extract<BattleEvent, { type: 'save_resolved' }>): string {
  if (e.label === MIND_SAVE_LABEL) return mindName(state, e.actorId);
  // Görev TARAF-KILIDI (175+): neden yeniden kurtarma atıldığı aynı satırda.
  if (e.label.startsWith(TARAF_KILIDI_LABEL)) {
    const ad = e.label.slice(TARAF_KILIDI_LABEL.length);
    const c = state.combatants[e.targetId];
    return t().log.tarafKilidi(ad === MIND_SAVE_LABEL ? mindName(state, e.actorId) : eventAttackName(state, e.actorId, ad), !!c && homeSide(c) === 'party');
  }
  if (e.label.endsWith(DODGE_SAVE_SUFFIX)) return `${e.label.slice(0, -DODGE_SAVE_SUFFIX.length)}: ${t().battle.zihin.dodge}`;
  return eventAttackName(state, e.actorId, e.label);
}

const TERRAIN_TEXT = terrainTable.satirlar as Array<{ id: string; tr: string; en: string }>;

/** Kullanıcıya gösterilen 1 tabanlı konum (geçerli dilde). */
export const hexText = (o: Offset): string => t().log.hex(o.col + 1, o.row + 1);

function effectText(e: DamageEffect): string {
  const L = t().log;
  switch (e.kind) {
    case 'regen_blocked': return L.regenBlocked;
    case 'regen_pending': return L.regenPending;
    case 'undead_fortitude': return L.undeadFortitude(e.natural, e.total, e.dc, e.success);
    case 'death_ward': return L.deathWard(e.name);
    case 'relentless_rage': return L.relentlessRage(e.natural, e.total, e.dc, e.success, e.hp);
    case 'relentless_endurance': return L.relentlessEndurance;
    case 'knocked_out': return L.knockedOutFx();
    case 'stone_endurance': return L.stoneEnduranceFx(e.name, e.roll, e.amount);
    case 'absorbed': return L.absorbedFx(e.amount);
    case 'trait_fx': return L.traitFx(e.name);
    case 'dying': {
      // KUCUK-ARTIKLAR-2 B2: kalıcı sakatlık günlükte (ad ve kademe arayüz dilinde).
      if (!e.injury) return L.dying;
      const b = sakatlikBilgi(e.injury, getLang() === 'en' ? 'en' : 'tr');
      return `${L.dying}; ${t().sakatlik.gained(b.ad, b.kademeAd)}`;
    }
    case 'instant_death': return L.instantDeath;
    case 'death_save_failed': return L.deathSaveFailed(e.died, e.failures);
    case 'concentration': return L.concentration(e.spell, e.natural, e.total, e.dc, e.success) + (e.extra ? ` (${bonusText(e.extra)})` : '');
    case 'temp_absorbed': return L.tempAbsorbed(e.amount, e.left);
    case 'reduced': return e.effectId === 'elmas-kabuk' ? L.shellCut(e.label, e.amount) : L.reducedBy(e.label, e.roll, e.amount);
    case 'kozmik_catlak': return L.cosmicCrack;
    case 'gem_kalkan': return L.gemShield(e.amount, e.left);
    case 'effect_save': return L.damageResave(e.name, e.natural, e.total, e.dc, e.success);
  }
}

/** Zar eklentileri (Bless +1d4, Bane −1d4; Görev R2): "Bless +3, Bane −2". */
function bonusText(xs: Array<{ label: string; value: number }>): string {
  return xs.map((x) => `${x.label} ${x.value >= 0 ? '+' : '−'}${Math.abs(x.value)}`).join(', ');
}

function damagePart(rolls: number[], raw: number, applied: number, type: string, note: string | null): string {
  const L = t().log;
  return L.damage(rolls.length > 1 ? `${rolls.join('+')} = ` : '', raw, note ? ` (${L.note[note] ?? note})` : '', applied, type).trim();
}

/** Nesne kimliği → türü (haritanın adlı nesnesi, ör. iç kapı, durumdaki kaydından; yoksa kimlik önekinden). */
const nesneTuru = (state: BattleState, id: string): string => state.map?.objects?.find((o) => o.id === id)?.kind ?? id.split(':')[0] ?? '';

/** Canavar saldırısının uygulanamayan ek etkisi (uygulananlar zaten yazıldı; attack-riders.json). */
function riderPart(state: BattleState, actorId: string, label: string, rider: string | undefined): string | null {
  if (!rider) return null;
  const L = t().log;
  const who = state.combatants[actorId];
  const kimlik = who ? canavarKimligi(who) : undefined;
  const spec = riderOf(kimlik, label);
  // Görev YAKINDA-SIFIR: eki A2/katalog yolundan bağlı saldırıda "uygulanmadı" yazılmaz (etki kendi olaylarıyla günlükte).
  if (riderHandled(state, kimlik, label)) return null;
  if (!spec) return L.riderNone(rider);
  return spec.unsupported ? L.riderPartial(spec.unsupported, spec.text ?? '') : null;
}

/** Hazırla tetiğinin görünen adı (`data/hazirla.json`, dile göre). */
export function readyTriggerName(id: string): string {
  const d = (hazirla.tetikler as Array<{ id: string; ad: { tr: string; en: string } }>).find((x) => x.id === id);
  return d ? d.ad[getLang() === 'en' ? 'en' : 'tr'] : id;
}

/** KUCUK-ARTIK-2: olayın ekrana çıkan metin alanları (motor Türkçe yazar; olay, kayıt ve replay değişmez). */
const METIN_ALANI = new Set(['label', 'name', 'text', 'note', 'reason', 'reasons', 'autoMiss', 'what', 'labels']);
const IC_ALAN = new Set(['effects', 'effect', 'extra', 'bonusDice', 'reacted', 'stats', 'zone', 'object', 'timer', 'save', 'triggers']);
function cevrilenOlay<T>(o: T, metin: (x: string) => string): T {
  if (Array.isArray(o)) return o.map((x) => (typeof x === 'string' ? metin(x) : cevrilenOlay(x, metin))) as T;
  if (!o || typeof o !== 'object') return o;
  return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, METIN_ALANI.has(k) ? (typeof v === 'string' ? metin(v) : cevrilenOlay(v, metin)) : IC_ALAN.has(k) ? cevrilenOlay(v, metin) : v])) as T;
}

/** ALT-SINIF-ESYA: silah etiketi yapanın yadigârının adıyla (yalnız gösterim; olay değişmez). */
function silahAdiyla(e: BattleEvent, state: BattleState): BattleEvent {
  const c = 'actorId' in e && e.actorId ? state.combatants[e.actorId] : e.type === 'grappled' ? state.combatants[e.by] : undefined;
  if (!savasciSahibi(c)?.silah) return e;
  const o = e as BattleEvent & { label?: string };
  const out = { ...o, ...(typeof o.label === 'string' ? { label: savasSilahAdi(c, o.label) } : {}) } as BattleEvent;
  if (out.type === 'readied' && out.readied.response.kind === 'attack' && out.readied.response.option) {
    const r = out.readied.response;
    return { ...out, readied: { ...out.readied, response: { ...r, option: { ...r.option!, label: savasSilahAdi(c, r.option!.label) } } } };
  }
  return out;
}

export function describeEvent(olay: BattleEvent, state: BattleState): string {
  const L = t().log;
  let event = olay;
  if (getLang() === 'en') {
    adlariKoru(state.combatants);
    event = cevrilenOlay(olay, (x) => { const z = zeminMetni(state, x); return z === x ? motorText(x) : z; });
  }
  event = silahAdiyla(event, state);
  // Görev K13B: Game Master'ın yerleştirdiği yüzey/nesne kaynağı `gm`.
  const ad = (c: Combatant | undefined) => (c ? gorunenAd(c) : undefined);
  const n = (id: string) => ad(state.combatants[id]) ?? (id === 'gm' ? 'Game Master' : id);
  const mode = (m: string) => L.mode[m] ?? '';
  // Görev OD1B: gizli düşman HP'si (oda ayarı): hasar/iyileşme sayısı yerine kısa ifade. `hpAfter` yoksa şimdiki can.
  const hid = (id: string) => hpModeFor(state.combatants[id]);
  const phrase = (id: string, after: number | undefined, kind: 'damage' | 'heal' = 'damage'): string => {
    const c = state.combatants[id]; const m = hpModeFor(c);
    return m && c ? hpPhrase(m, after ?? c.hp, c.maxHp, kind) : '';
  };
  switch (event.type) {
    case 'battle_started':
      return L.started(event.state.order.map((id) => n(id)).join(', '));
    case 'attack_resolved': {
      const parts = [`${n(event.actorId)} → ${n(event.targetId)}: ${event.opportunity ? L.opportunity : ''}${event.label}`];
      if (event.d20.length > 0) {
        const verdict = event.critical ? L.verdict.crit : event.fumble ? L.verdict.fumble : event.hit ? L.verdict.hit : L.verdict.miss;
        parts.push(L.attackRoll(event.d20.join(' / '), mode(event.mode), event.total, event.targetAc, event.cover ? L.cover(event.cover) : '', verdict));
      }
      const hideT = hid(event.targetId);
      if (event.hit && event.rawDamage > 0) {
        const extra = (event.extra ?? []).reduce((sum, x) => sum + x.applied, 0);
        parts.push(hideT ? phrase(event.targetId, event.targetHpAfter) : damagePart(event.damageRolls, event.rawDamage, event.appliedDamage - extra, event.damageType, event.damageNote));
      }
      if (!hideT) for (const x of event.extra ?? []) parts.push(`${x.label}: ${damagePart(x.rolls, x.raw, x.applied, x.type, x.note)}`);
      if (event.savage && !hideT) parts.push(L.savage(event.savage.totals[0], event.savage.totals[1], event.savage.totals[event.savage.kept]));
      if (event.autoMiss) parts.push(L.autoMiss(event.autoMiss));
      // Görev BOSS-ATOLYESI (A1): büyüsüz silah savunması.
      if (event.guard) parts.push(defenseReason(event.guard === 'bagisik' ? 'silahBagisik' : 'silahDirenc', getLang() === 'en' ? 'en' : 'tr'));
      if (event.cunning) parts.push(L.cunning(event.cunning.options.join(', '), event.cunning.dice));
      if (event.reacted) parts.push(L.reacted(event.reacted.name, event.reacted.ac ?? 0, event.reacted.reduced ?? 0));
      if (event.bonusDice?.length) parts.push(L.bonusDice(bonusText(event.bonusDice)));
      if (event.reasons.length > 0) parts.push(L.effects(event.reasons.join(', ')));
      for (const e of event.effects) parts.push(effectText(e));
      const rider = riderPart(state, event.actorId, event.label, event.rider);
      if (rider) parts.push(rider);
      return parts.join('. ');
    }
    case 'save_resolved': {
      const ab = event.ability.toUpperCase();
      const parts = [`${n(event.actorId)} → ${n(event.targetId)}: ${saveLabel(state, event)}`];
      // G01: kipin kaynağı varsa (`modeWhy`) kip rozeti ondan (motorun `mode` alanı çoğu yolda sabit 'normal'); yoksa eskisi gibi.
      const why = saveWhyParts(event.modeWhy, getLang());
      const shown = why ? (why.kind === 'adv' ? 'advantage' : why.kind === 'dis' ? 'disadvantage' : 'normal') : event.mode;
      parts.push(event.natural === null ? L.saveAuto(ab)
        : L.saveRoll(ab, event.d20.join(' / '), mode(shown), event.total ?? 0, event.cover ?? 0, event.dc, event.success));
      if (why && event.natural !== null) parts.push(L.saveWhy(why.kind, motorText(why.names), ab));
      if (event.rawDamage > 0) parts.push(hid(event.targetId) ? phrase(event.targetId, event.targetHpAfter) : damagePart(event.damageRolls, event.rawDamage, event.secondary ? event.appliedDamage - event.secondary.applied : event.appliedDamage, event.damageType, event.damageNote));
      // Kuyruk 19: ikinci hasar türü (Ice Storm, Flame Strike).
      if (event.secondary && event.secondary.raw > 0 && !hid(event.targetId)) parts.push(damagePart(event.secondary.rolls, event.secondary.raw, event.secondary.applied, event.secondary.type, event.secondary.note));
      if (event.bonusDice?.length) parts.push(L.bonusDice(bonusText(event.bonusDice)));
      if (event.conditionsAdded.length > 0) parts.push(L.conditionsAdded(event.conditionsAdded.join(', ')));
      if (event.reasons.length > 0) parts.push(L.effects(event.reasons.join(', ')));
      for (const e of event.effects) parts.push(effectText(e));
      const rider = riderPart(state, event.actorId, event.label, event.rider);
      if (rider) parts.push(rider);
      return parts.join('. ');
    }
    case 'healed':
      return hid(event.targetId) ? `${n(event.actorId)} → ${n(event.targetId)}: ${event.label}, ${phrase(event.targetId, event.targetHpAfter, 'heal')}.` : L.healed(n(event.actorId), n(event.targetId), event.label, event.amount);
    case 'slot_spent':
      return L.slotSpent(n(event.actorId), event.level, event.remaining);
    case 'spell_cast':
      return `${n(event.actorId)}: ${event.label}. ${event.note}`;
    case 'effect_added':
      // EMMARE-KAMILE: varlığın güç kaydı günlüğe yazılmaz; eşik, ruh ve Teklif kendi satırında (`map_note`).
      if (event.effect.nefs) return '';
      return L.effectAdded(n(event.targetId), event.effect.name, n(event.effect.sourceId));
    case 'effect_ended':
      if (event.effectId.startsWith('nefs:') && event.effectId !== nefsTarafId(event.effectId.slice('nefs:taraf:'.length))) return '';
      return L.effectEnded(n(event.targetId), event.name, L.effectWhy[event.reason] ?? event.reason);
    case 'temp_hp':
      if (hid(event.targetId)) return `${n(event.targetId)}: ${event.label} — ${t().oda.hpLog.buff}.`;
      return L.tempHp(n(event.targetId), event.amount, event.label);
    case 'hp_boosted':
      if (hid(event.targetId)) return `${n(event.targetId)}: ${event.label} — ${t().oda.hpLog.buff}.`;
      return L.hpBoosted(n(event.targetId), event.amount, event.label);
    case 'effect_tick': {
      const parts = [L.effectTick(n(event.targetId), event.name, hid(event.targetId) ? phrase(event.targetId, event.targetHpAfter) : damagePart(event.damageRolls, event.appliedDamage, event.appliedDamage, event.damageType, null))];
      for (const e of event.effects) parts.push(effectText(e));
      if (event.save) parts.push(L.effectSave(event.save.ability.toUpperCase(), event.save.total, event.save.dc, event.save.success));
      return parts.join('. ');
    }
    case 'turn_lost':
      return L.turnLost(n(event.actorId), event.label, event.command === 'grovel');
    case 'slot_created':
      return L.slotCreated(n(event.actorId), event.level);
    case 'shape_changed':
      return event.stats ? L.shapeOn(n(event.actorId), event.stats.name) : L.shapeOff(n(event.actorId), event.reason ?? '');
    case 'summons_commanded':
      return L.summonsCommanded(n(event.actorId));
    case 'exiled':
      return L.exiled(n(event.targetId), event.label);
    case 'concentration_ended':
      return L.concEnded(n(event.actorId), event.label);
    case 'max_hp_drained':
      if (hid(event.targetId)) return `${n(event.targetId)}: ${event.label} — ${phrase(event.targetId, undefined)}.`;
      return L.maxHpDrained(n(event.targetId), event.amount, event.label);
    case 'ability_drained':
      return L.abilityDrained(n(event.targetId), event.ability.toUpperCase(), event.amount, event.dies, event.label);
    case 'drain_restored':
      return L.drainRestored(n(event.targetId), event.what === 'maxHp' ? 'HP' : event.what.toUpperCase(), event.label);
    // Görev SAKATLIK-S3-A: kalıcı sakatlık kaldırıldı.
    case 'injury_healed':
      return L.injuryHealed(n(event.targetId), sakatlikAd(event.id, getLang() === 'en' ? 'en' : 'tr'), event.label);
    case 'trait_turn':
    case 'hit_die_spent':
      return '';
    case 'sanctuary_save':
      return L.sanctuary(n(event.actorId), n(event.targetId), event.label, event.d20.join(' / '), event.total, event.dc, event.success);
    case 'curse_save':
      return L.curseSave(n(event.actorId), event.label, event.d20.join(' / '), event.total, event.dc, event.success);
    case 'bond_damage':
      if (hid(event.targetId)) return `${n(event.targetId)}: ${event.label} — ${n(event.fromId)}: ${phrase(event.targetId, event.targetHpAfter)}.`;
      return L.bondDamage(n(event.targetId), n(event.fromId), event.label, event.amount, event.targetHpAfter);
    case 'reaction_used':
      return L.reaction(n(event.actorId), event.name, event.sourceId ? n(event.sourceId) : null);
    case 'reaction_recharged':
      return L.reactionRecharged(n(event.actorId), state.combatants[event.actorId]?.reactions?.find((r) => r.id === event.reaction)?.name ?? event.reaction, event.d6, event.recharged);
    case 'swapped':
      return L.swapped(n(event.actorId), n(event.otherId));
    case 'condition_changed': {
      if (event.condition.startsWith('Immune:')) return L.immune(n(event.targetId), event.reason);
      if (event.condition === 'Dodge') return L.dodge(n(event.targetId));
      if (event.condition.startsWith('Help:')) return L.help(event.reason, n(event.targetId));
      const tm = event.timer;
      const how = !tm ? '' : tm.save ? L.timerSave(tm.save.ability.toUpperCase(), tm.save.dc)
        : L.timerTurn(tm.ownerId === event.targetId ? null : n(tm.ownerId), tm.end === 'turnStart');
      return L.condition(n(event.targetId), event.condition, event.present, event.reason, how);
    }
    case 'condition_timer':
      return '';
    case 'condition_save':
      return L.conditionSave(n(event.targetId), event.condition, event.ability.toUpperCase(), event.total, event.dc, event.success)
        + (event.bonusDice?.length ? ` (${bonusText(event.bonusDice)})` : '');
    case 'condition_ended':
      return event.condition === 'Dodge' ? L.dodgeEnd(n(event.targetId))
        : event.condition.startsWith('Help:') ? L.helpEnd(n(event.targetId), event.reason)
          : L.conditionEnd(n(event.targetId), event.condition, event.reason);
    case 'height_changed':
      if (!event.check) return L.heightDown(n(event.actorId), L.height[String(event.to)] ?? String(event.to));
      return L.climb(n(event.actorId), event.check.natural, event.check.total, event.check.dc, event.moved);
    case 'turn_ended':
      return L.turn(n(event.nextActorId), event.round);
    case 'placed':
      return L.placed(n(event.actorId), hexText(event.at));
    case 'civilian_art':
      return L.civilianArt(n(event.actorId), civilianLook(event.gorselId)?.name ?? event.gorselId);
    case 'dice_rolled':
      return '';
    case 'item_used':
      return L.itemUsed(n(event.actorId), event.name, n(event.targetId), event.left);
    case 'moral_changed':
      return L.moralChanged(n(event.targetId), event.delta, event.moral, event.reason, event.byId ? n(event.byId) : '');
    case 'distracted':
      return L.distracted(n(event.actorId), hexText(event.at), event.targetIds.map(n).join(', '));
    case 'combat_started':
      return L.combatStarted;
    case 'moved': {
      const last = event.path[event.path.length - 1];
      return L.moved(n(event.actorId), last ? hexText(last) : '', event.cost);
    }
    case 'jumped':
      return L.jumped(n(event.actorId), event.running === true, event.gap, hexText(event.to), event.cost);
    case 'hide_attempted':
      return L.hide(n(event.actorId), event.d20.join(' / '), mode(event.mode), event.bonus ?? 0, event.total, event.dc, event.success);
    case 'revealed':
      return L.revealed(n(event.actorId), reasonText(event.reason, getLang() === 'en' ? 'en' : 'tr'));
    case 'skill_checked':
      return L.skill(n(event.actorId), skillLabel(event.skill), event.reason ?? '', event.d20.join(' / '), mode(event.mode), event.total, event.dc, event.success)
        + (event.bonusDice?.length ? ` (${bonusText(event.bonusDice)})` : '');
    case 'searched':
      return L.searched(n(event.actorId), event.natural, event.total, event.found.map((id) => n(id)).join(', '));
    case 'fell_into_lava':
      return L.lava(n(event.actorId), hexText(event.at));
    case 'death_save':
      return L.deathSave(n(event.actorId), event.natural, L.deathOutcome[event.outcome] ?? event.outcome, event.successes, event.failures);
    case 'stabilized':
      return L.stabilized(n(event.actorId), n(event.targetId), event.natural, event.success);
    case 'recharge_used':
      return L.rechargeUsed(n(event.actorId));
    case 'recharge_rolled':
      return L.rechargeRolled(n(event.actorId), event.d6, event.recharged);
    case 'regeneration':
      return event.died ? L.regenDied(n(event.actorId)) : event.blocked ? L.regenBlockedTurn(n(event.actorId)) : L.regen(n(event.actorId), event.amount);
    case 'hp_adjusted':
      if (hid(event.targetId)) return `${n(event.targetId)}: ${phrase(event.targetId, event.hpAfter)}.`;
      return L.hpAdjusted(n(event.targetId), event.hpAfter);
    case 'life_restored':
      return L.lifeRestored(n(event.targetId), event.life === 'alive', event.label, event.hpAfter);
    case 'teleported':
      return L.teleported(n(event.actorId), event.label);
    case 'mounted':
      return L.mounted(n(event.actorId), n(event.mountId));
    case 'dismounted':
      return event.fell ? L.fellFromMount(n(event.actorId)) : L.dismounted(n(event.actorId));
    case 'inspiration_granted':
      return event.lost ? L.heroicLost(n(event.targetId)) : L.heroicGranted(n(event.toId ?? event.targetId), event.toId && event.toId !== event.targetId ? n(event.targetId) : null);
    case 'ai_role_set':
      return L.aiRoleSet(n(event.targetId), event.role);
    case 'exhaustion_changed':
      return L.exhaustion(n(event.targetId), event.level);
    // Hazırla (Ready, sürüm 90).
    case 'readied': {
      const r = event.readied.response;
      const resp = r.kind === 'attack' ? L.readyResp.attack(r.option?.label ?? state.combatants[event.actorId]?.attacks[r.attackIndex ?? 0]?.name ?? '?')
        : r.kind === 'move' ? L.readyResp.move : r.kind === 'spell' ? L.readyResp.spell(r.spellName) : L.readyResp.action[r.kind] ?? r.kind;
      return L.readied(n(event.actorId), readyTriggerName(event.readied.trigger), resp);
    }
    case 'ready_released':
      return L.readyReleased(n(event.actorId), readyTriggerName(event.trigger));
    case 'ready_lapsed':
      return L.readyLapsed(n(event.actorId), L.readyWhy[event.reason] ?? event.reason);
    case 'summon_steered':
      return L.summonSteered(n(event.summonId));
    case 'haste_action':
      return L.hasteAction(n(event.actorId));
    case 'action_used':
      // Eylem ve kalan saldırılar ayrıca yazılmaz; bonus eylem ve tepki yazılır. Nick: ek saldırı eylemin içinde.
      if (event.offhand && event.kind === 'attack') return L.nick(n(event.actorId));
      return event.kind === 'bonus' || event.kind === 'reaction' ? L.bonusAction(n(event.actorId), event.kind === 'bonus', event.what) : '';
    case 'dashed':
      return L.dashed(n(event.actorId));
    case 'disengaged':
      return L.disengaged(n(event.actorId));
    case 'initiative_swapped':
      return L.initiativeSwapped(n(event.actorId), n(event.allyId));
    case 'shift_granted':
      return L.shiftGranted(n(event.actorId), hexToFt(event.hexes, state));
    case 'map_effect': {
      // Görev WS92: yutma satırları TR/EN metinden (yutan, yutma etkisinin kaynağı).
      if (event.swallowLog) {
        const by = state.combatants[event.targetId]?.effects?.find((e) => e.swallowedBy)?.swallowedBy;
        const f = L.swallow?.[event.swallowLog];
        if (f) return f(n(event.targetId), by ? n(by) : '');
      }
      const parts = [`${n(event.targetId)}: ${zeminMetni(state, event.text)}`];
      if (event.roll) {
        const r = event.roll;
        parts.push(L.mapRoll(r.label, r.d20.join(' / '), mode(r.mode), r.total, r.dc, r.success));
      }
      const d = event.damage;
      if (d && d.applied + d.raw > 0 && hid(event.targetId)) parts.push(phrase(event.targetId, undefined));
      else if (d && d.applied + d.raw > 0) {
        const sum = d.rolls.reduce((a, b) => a + b, 0);
        parts.push(sum > d.raw && d.rolls.length > 0
          ? L.halfDamage(d.rolls.join('+'), sum, d.raw, d.applied, d.type)
          : damagePart(d.rolls, d.raw, d.applied, d.type, d.note));
      }
      if (event.addCondition) parts.push(L.became(event.addCondition));
      if (event.removeCondition) parts.push(L.wore(event.removeCondition));
      if (event.mapStatus?.sink !== undefined) parts.push(L.sink(event.mapStatus.sink));
      if (event.moveTo) parts.push(`→ ${hexText(event.moveTo)}`);
      if (event.stopMovement) parts.push(L.stop);
      if (event.burnMove) parts.push(L.burn(event.burnMove));
      return `${parts.join('. ')}.`;
    }
    case 'tile_changed':
      return event.to === '~' ? L.toLava(hexText(event.at)) : L.tile(hexText(event.at), zeminHarfAdi(state, event.to));
    case 'lava_warning':
      return L.lavaWarning(event.hexes.length);
    case 'map_note':
      // Control Water (sürüm 84): savaş dışı seçeneğin Game Master notu dile göre (Türkçe veri, İngilizce metin tablosu).
      if (event.secenekNotu) {
        const key = `${event.secenekNotu.spell}/${event.secenekNotu.choice}`;
        const note = L.gmOptionText(key);
        const sp = spells.find((x) => x.id === event.secenekNotu!.spell);
        if (note && sp) return L.gmOption(sp.name, SECENEK_ADI[event.secenekNotu.choice] ?? event.secenekNotu.choice, note);
      }
      return event.text;
    case 'ability_recharge':
      return event.used ? '' : L.abilityRecharge(n(event.actorId), event.abilityId, event.d6 ?? 0, !!event.recharged);
    case 'heads_changed':
      return L.headsChanged(n(event.actorId), event.heads);
    case 'burst_done':
      return '';
    // Görev BUMERANG PR 1 (147+): atış saldırı satırında; uçuşta/döndü notu PR 2'de.
    case 'boomerang_thrown':
      return '';
    case 'time_stop':
      return L.timeStop(n(event.actorId), event.turns);
    case 'time_stop_ended':
      return L.timeStopEnded(n(event.actorId));
    case 'legendary_used':
      return L.legendaryUsed(n(event.actorId), event.name, event.left);
    case 'legendary_refresh':
      return '';
    case 'phase_changed':
      // EMMARE-KAMILE: ikinci biçim aynı eşiğin satırında yazar.
      if (nefsEtkisi(state.combatants[event.targetId])) return '';
      return L.phaseChanged(n(event.targetId), event.note ? event.note[getLang() === 'en' ? 'en' : 'tr'] : null, event.phase);
    case 'spell_immune':
      // Görev BOSS-ATOLYESI (A2): büyü seviyesi bağışıklığı.
      return `${n(event.actorId)} → ${n(event.targetId)}: ${event.label}. ${defenseReason('buyuBagisik', getLang() === 'en' ? 'en' : 'tr', { seviye: event.level, n: event.immuneTo })}`;
    case 'shove_resolved': {
      const push = event.effect === 'push';
      const roll = event.natural === null ? L.shoveAuto : L.shoveRoll(event.d20.join(' / '), event.total);
      return L.shove(n(event.actorId), n(event.targetId), L.shoveWhat(push), event.ability.toUpperCase(), roll, event.dc, L.shoveResult(event.success, push));
    }
    case 'jump_check':
      return L.jumpCheck(n(event.actorId), event.total, event.dc, event.natural === 20, L.jumpOutcome[event.outcome] ?? event.outcome);
    case 'pushed':
      return event.by === 'conveyor' ? L.conveyorSlid(n(event.targetId), hexText(event.to)) : L.pushed(n(event.targetId), hexText(event.to));
    case 'mastery_applied': {
      const a = n(event.actorId);
      const b = n(event.targetId);
      const M = L.mastery;
      switch (event.mastery) {
        case 'graze': return event.damage ? M.graze(a, b, hid(event.targetId) ? phrase(event.targetId, event.hpAfter) : damagePart([], event.damage.raw, event.damage.applied, event.damage.type, event.damage.note)) : '';
        case 'cleave': return M.cleave(a, b);
        case 'push': return M.push(a, b);
        case 'sap': return M.sap(a, b);
        case 'slow': return M.slow(a, b, event.mark?.mark.feet ?? 10);
        case 'vex': return M.vex(a, b);
        case 'topple': return event.save ? M.topple(a, b, event.save.total, event.save.dc, event.save.success) : '';
        default: return '';
      }
    }
    case 'rage_started':
      return L.rageStarted(n(event.actorId), event.added.join(', '));
    case 'rage_extended':
      return L.rageExtended(n(event.actorId));
    case 'rage_ended':
      return L.rageEnded(n(event.actorId), event.reason);
    case 'reckless_started':
      return L.reckless(n(event.actorId));
    case 'mastery_mark_used':
      return L.markUsed(n(event.holderId), event.kind);
    case 'mark_added':
      return L.markAdded(n(event.holderId), event.label, n(event.mark.targetId ?? ''));
    case 'steady_aim_used':
      return L.steadyAim(n(event.actorId));
    case 'extra_damage':
      return `${n(event.actorId)} → ${n(event.targetId)}: ${event.label}. ${damagePart(event.rolls, event.raw, event.applied, event.damageType, event.damageNote)}`;
    case 'feature_used':
      return L.featureUsed(n(event.actorId), featureName(event.feature, state, event.actorId), event.remaining);
    case 'buff_added':
      return L.buffAdded(n(event.targetId), event.buff.source, event.buff.until);
    case 'buff_removed':
      return L.buffRemoved(n(event.targetId), event.source);
    case 'concentration_started':
      return L.concStart(n(event.actorId), event.spell);
    case 'area_used':
      return L.area(n(event.actorId), eventAttackName(state, event.actorId, event.label), event.sizeFt, L.shapeName[event.shape] ?? event.shape, event.targetIds.map(n).join(', '));
    case 'summoned':
      if (event.combatant.summon?.bekle !== undefined) return L.bossSummoned(n(event.ownerId), gorunenAd(event.combatant));
      if (event.combatant.yoldas?.duduk) return L.companionSummoned(n(event.ownerId), event.spell, gorunenAd(event.combatant));
      return L.summoned(n(event.ownerId), event.spell, gorunenAd(event.combatant), event.combatant.summon?.level ?? 0,
        event.combatant.summon?.turn === 'own', event.combatant.initiative);
    case 'zone_created':
      return L.zoneCreated(n(event.zone.casterId), event.zone.name, event.zone.anchorId ? 0 : event.zone.hexes.length);
    case 'floor_changed':
      return L.floorChanged(n(event.actorId), event.map.id);
    case 'zone_moved':
      return L.zoneMoved(event.hexes.length ? (state.map?.zones?.find((z) => z.id === event.zoneId)?.name ?? '') : '');
    case 'zone_stage':
      return L.zoneStage(state.map?.zones?.find((z) => z.id === event.zoneId)?.name ?? '', event.stage);
    case 'zone_dealt':
    case 'zone_panel_damaged':
    case 'zone_triggered':
      return '';
    case 'zone_ended':
      return L.zoneEnded(event.name);
    case 'object_placed':
      return L.objectPlaced(event.object.kind);
    case 'object_removed':
      return '';
    case 'object_damaged':
      return L.objectDamaged(event.label, nesneTuru(state, event.objectId), event.roll ? `${event.roll.d20}+ = ${event.roll.total} / AC ${event.roll.ac}${event.roll.hit ? '' : ` (${L.verdict.miss})`}` : '', event.damage, event.damageType, event.hpAfter);
    case 'object_destroyed':
      return L.objectDestroyed(event.label);
    case 'object_changed':
      return L.objectChanged(event.label, event.check ? `${event.check.d20} → ${event.check.total} / DC ${event.check.dc}` : '');
    case 'trap_set':
    case 'patrol_moved':
      return '';
    case 'groups_formed':
      return t().alarm.formed(Object.entries(event.members).map(([g, ids]) => `${groupName(g)} ${ids.length} (${t().alarm.state[state.groups?.find((x) => x.id === g)?.state ?? 'asleep']})`).join(', '));
    // Görev KALE-GECE-KAPISI (128).
    case 'gate_stage_changed': {
      const K = t().kapi;
      const by = event.byId && event.byId !== 'gm' ? n(event.byId) : '';
      return event.reason === 'zincir' ? K.log.tilted(by) : K.log.stage(K.stage[event.stage] ?? String(event.stage), K.reason[event.reason] ?? event.reason, by);
    }
    case 'gate_roll': {
      const K = t().kapi;
      const out = K.outcome[event.outcome] ?? event.outcome;
      return event.kind === 'lift' ? K.log.lift(n(event.actorId), event.total, out)
        : K.log.pick(n(event.actorId), event.total, event.dc ?? 0, out, event.lockFails ?? 0, !!event.lockBroken);
    }
    case 'gate_noise':
      return t().kapi.log.noise();
    case 'bridge_catchers':
      return t().kapi.log.catchers(event.catchers.map(n).join(', '));
    case 'group_alarmed':
      return t().alarm.alarmed(groupName(event.groupId), event.byId && event.byId !== 'gm' ? `${event.reason}: ${n(event.byId)}` : event.reason);
    case 'goal_changed': {
      const g = state.goals ? [...state.goals.list, ...leafGoals(state.goals.list)].find((x) => x.id === event.goalId) : undefined;
      return t().goals.log(event.status === 'done' ? '✓' : '✗', g ? goalText(g, state) : event.goalId);
    }
    case 'surface_reacted': {
      // Kuyruk K56: arazi × büyü satırının metni tablodan (tek satır).
      const row = event.reaction === 'terrain' ? TERRAIN_TEXT.find((r) => `arazi:${r.id}` === event.row) : undefined;
      return L.surface(row ? (getLang() === 'en' ? row.en : row.tr) : L.surfaceReaction[event.reaction] ?? event.reaction, event.label, event.hexes.length);
    }
    case 'summon_vanished':
      return L.summonVanished(n(event.actorId), L.summonWhy[event.reason] ?? event.reason);
    case 'concentration_moved':
      return event.targetId ? L.markMoved(n(event.actorId), n(event.targetId)) : '';
    case 'explore_step':
      return '';
    case 'altitude_changed':
      return event.objectId ? L.altitudeObject(event.label, event.altitudeFt) : L.altitude(n(event.targetId ?? ''), event.altitudeFt, event.label);
    case 'item_dropped':
      return L.itemDropped(n(event.actorId), savasSilahAdi(state.combatants[event.actorId], heldItemName(event.item, event.options ?? [])), event.label);
    case 'item_picked':
      return L.itemPicked(n(event.actorId));
    case 'zone_spotted':
      return L.zoneSpotted(event.by.map(n).join(', '));
    case 'retreated':
      return L.retreated(event.ids.map(n).join(', '), event.label);
    // Görev YOLDAS-DUDUK: çağrının kendisi `summoned` satırında.
    case 'companion_called':
      return '';
    case 'companion_permission':
      return L.companionPermission(n(event.targetId));
    case 'surrendered':
      return L.surrendered(event.ids.map(n).join(', '));
    case 'surrender_fate':
      return L.surrenderFate[event.choice];
    case 'possessed':
      return L.possessed(n(event.hostId), n(event.possessorId));
    case 'possession_ended':
      return L.possessionEnded(n(event.hostId), n(event.possessorId), event.reason);
    case 'possession_resisted':
      return L.possessionResisted(n(event.hostId), n(event.possessorId));
    case 'mind_jump':
      // Görev MORA-CUBBE-VE-DENGE (117+): açılış hamlesi (savaş başında, bonus eylem).
      if (event.acilis) return L.mindOpening(n(event.jumperId), n(event.targetId), event.success, mindName(state, event.jumperId));
      return L.mindJump(n(event.jumperId), n(event.targetId), event.success, mindName(state, event.jumperId));
    case 'mind_window':
      return L.mindWindow(n(event.jumperId), n(event.hostId), mindName(state, event.jumperId));
    case 'mind_returned':
      return L.mindReturned(n(event.jumperId), n(event.hostId), event.reason, mindName(state, event.jumperId));
    case 'battle_finished':
      return event.retreat ? L.finishedRetreat(event.winner === 'party') : gorevKaldi(state) ? `${t().goals.mission.failed} ${state.goals?.ad?.[getLang()]}.` : `${L.finished(event.winner === 'party')}${ozgurUyesizBitti(state) ? ` ${L.ozgurUyeYok}.` : ''}`;
    case 'dragon_woke':
      return event.byId === 'gm' ? L.gmWoke(n(event.actorId))
        : L.woke(n(event.actorId), event.reason, event.byId && event.reason !== 'hasar aldı' && !event.reason.startsWith('Algı') ? n(event.byId) : '');
    case 'dragon_perception':
      return L.stirred(n(event.actorId), event.total, event.dc, n(event.watcherId), event.success);
    case 'hp_pool_created':
      return L.hpPoolCreated(event.memberIds.map(n).join(', '), event.hp, event.max);
    case 'hp_pool_synced':
      return L.hpPoolSynced(Object.values(state.combatants).filter((c) => c.poolId === event.poolId).map((c) => c.name).join(', '), event.hp);
    case 'rouse_roll':
      return L.rouse(n(event.actorId), event.roll, event.pct, event.success);
    case 'stood_up':
      return L.stoodUp(n(event.actorId), event.cost);
    case 'grappled':
      return L.grappled(n(event.targetId), n(event.by), event.label, event.escapeDc, event.restrained);
    case 'grapple_ended':
      return event.reason === 'released' ? L.grappleReleased(n(event.targetId)) : L.grappleEnded(n(event.targetId), event.reason);
    case 'shield_changed':
      return L.shieldChanged(n(event.actorId), event.on);
    case 'imza_kurulum':
      // Kılıkla gizli başlama günlüğe yazılmaz (etiketsiz); kopya ve kilitli kapılar yazılır.
      return event.label ? L.imzaKurulum(n(event.actorId), event.label, event.objects?.length ?? 0) : '';
    case 'dive_grab':
      return L.diveGrab(n(event.actorId), n(event.targetId), skillLabel(event.skill), event.d20.join(' / '), event.total, event.dc, event.success);
    case 'grapple_escape':
      return L.grappleEscape(n(event.actorId), skillLabel(event.skill), event.d20.join(' / '), event.total, event.dc, event.success);
  }
}

export function describeEvents(events: BattleEvent[], state: BattleState): string[] {
  return events.map((e) => describeEvent(e, state)).filter((line) => line !== '');
}
