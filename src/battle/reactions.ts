/**
 * Tepki sistemi (Görev R1; SRD 5.2.1 "Reactions", "Opportunity Attacks"). Saf; saldırı, hareket, büyü ve düşme
 * modülleri tetik anında buradan karar ister.
 *
 * - Ekonomi tek yerde: `canReact` (ayakta, aksiyon yapabilir, tepkisi duruyor) ve `reactionUsed` (`reaction_used`
 *   olayı; hak kendi turunun başında yenilenir). Fırsat saldırısı, Deflect Attacks, Slow Fall ve bütün tepkiler bunu
 *   kullanır.
 * - Karar `askReaction` ile (`rules/reactionChoice.ts`): arayüzde oyuncuya sorulabilir ya da politikaya göre verilir;
 *   kancasız Rng'de (simülasyon, testler) burada hesaplanan kural tabanlı öneri (yapay zekâ) kullanılır.
 * - Tepkiler veriden (`Combatant.reactions`): sınıf özelliği (`data/class-features.json`), tepki büyüsü
 *   (`data/spells.json` `mechanics.reaction`), canavar tepkisi (`data/monster-reactions.json`).
 *
 * Döngüsel içe aktarmayı önlemek için saldırı yapan tepkiler (Riposte, Retaliation) saldırıyı çağıranın verdiği
 * fonksiyonla yapar (`Strikes`).
 */
import { nefsGuc } from './nefsCore';
import { tekParca } from './elmasKabuk';
import { sinif97On } from './sinif97Surum';
import { metinDuzelt7On } from './metinDuzelt7Surum';
import { adjacentFt, ftToHex, hexToFt } from '../rules/hexScale';
import { heldMetal, wearsMetal } from './heldItems';
import { spells } from '../data';
import { chainResist } from './chainPact';
import { gap } from './body';
import { spellBaseLevel, spellImmuneTo } from './bossSavunma';
import { buyuIzi, surenYutuldu, yut, yutulur } from './glarginCore';
import { buyuSeviyesi, suregidenBuyu } from './buyuKapsam';
import { damageProfile } from './common';
import { saveDice } from './effectDice';
import { resolveSave } from '../rules/attack';
import { autoFailsStrDexSave, isIncapacitated } from '../rules/conditions';
import { adjustDamage, halfDamage } from '../rules/damage';
import { rollDice, rollDie, rollTag, type Rng } from '../rules/dice';
import { distance } from '../rules/hex';
import { askReaction, firstAnswer, type ReactionAnswer, type ReactionOption, type ReactionRequest, type ReactionTrigger } from '../rules/reactionChoice';
import { heightOf } from './cover';
import { damageEffects } from './damage-effects';
import { tepkisiBitti } from './metinSonSurum';
import { saveMode, timedCondition } from './durations';
import { canSee, saveEffect } from './maprules';
import { matrisOn } from './matrisSurum';
import { canSeeTarget } from './sight';
import { applyEvents } from './reduce';
import { mirrorImageHit } from './mind';
import { freeSpellResource } from '../rules/classFeatures';
import type { AttackOption, BattleEvent, BattleState, Combatant, CunningOption, ReactionSpec } from './types';
import { globalRule } from './ruleControl';
import { b94On } from './b94Surum';
import { gap64 } from './adjacency';
import { hiddenTo } from './k74Surum';
import { saveVs } from './te99Surum';
import { tepki183On } from './tepki183Surum';
import { tepki184On } from './tepki184Surum';
import { buyuEk, hedefDcEk } from './etki211';
import { hazirla186On } from './hazirla186Surum';
// Görev KALE-DONGU-DUZELT: kanca kayıtları yaprak modülde (`reactionHooks.ts`); eski içe aktarmalar için yeniden dışa aktarılır.
import { korumaliVurus } from './korumaVurus';
import { afterHooks, allyHitHooks, castHooks, hookSlots, targetHooks } from './reactionHooks';
import { uzak166 } from './mesafe166';
import { govde169On } from './govde169';
import { govdeSigar169 } from './cagriYeri165';
export { registerAfterAttack, registerAllyHit, registerCastHook, registerInk, registerStrikes, registerTargeted, strikeApi } from './reactionHooks';
export type { AfterAttackHook, AllyHitHook, CastHook, Strikes, TargetedHook } from './reactionHooks';

/** Kuyruk 19: tepki kullanılabilir mi (havuz, şarj, kaynak; `monsterAbilities.ts` için). */
export const reactionUsable = (c: Combatant, spec: ReactionSpec): boolean => usable(c, spec);

/** Fırsat saldırısının kimliği (her yaratıkta; SRD 5.2.1 Opportunity Attacks). */
export const OPPORTUNITY = 'opportunity-attack';

/** Tepki verebilir mi: ayakta, uyumuyor, aksiyon yapabilir ve bu tur (kendi turundan beri) tepkisi duruyor. */
export function canReact(c: Combatant | undefined): c is Combatant {
  // Görev B1: Slow'lanan yaratık tepki alamaz.
  return !!c && c.hp > 0 && !c.civilian && !c.asleep && !c.economy.reaction && !c.reactionLocked && !isIncapacitated(c.conditions) && !c.effects?.some((e) => e.noReactions)
    // KOZMIK-BESLI (232+): Hiçlik Alanı.
    && !c.auraTepkisiz
    // Görev ZIHIN-ATLAMA-1 (116): boş beden (zihni konakta) tepki yapmaz.
    && !c.zihin?.konak
    // Görev B2: dokunulamaz çağrı (Flaming Sphere, ruh sürüsü) tepki yapmaz.
    && !(c.summon?.intangible && !c.summon.gone);
}

/**
 * Kuyruk 19 (11–20): Superior Hunter's Defense (`resist` tepkisi) saldırı dışı hasarda (alan save'i): tepki harcanır,
 * o türe geçerli turun sonuna dek direnç (`turnEndOf`). Karar `askReaction` (öneri: kullan). `featuresK19`.
 */
export function hunterDefenseEvents(state: BattleState, t: Combatant, sourceId: string, damageType: string | undefined): BattleEvent[] {
  if (!damageType || !globalRule(state, 'featuresK19') || !canReact(t)) return [];
  if (t.effects?.some((e) => e.resist?.includes(damageType)) || t.resistances.includes(damageType) || t.immunities.includes(damageType)) return [];
  const spec = (t.reactions ?? []).find((r) => r.kind === 'resist');
  if (!spec) return [];
  const turnOf = state.order[state.turnIndex] ?? sourceId;
  return [reactionUsed(t, spec, 'hit', sourceId),
    { type: 'effect_added', targetId: t.id, effect: { id: `shd-${damageType}`, name: spec.name, sourceId: t.id, resist: [damageType], turnEndOf: turnOf, icon: '🛡' } }];
}

/** Tepki harcandı (tek yer): havuzlu canavar tepkisinde kalan kullanım, Recharge'lı tepkide bekleme. */
export function reactionUsed(c: Combatant, spec: { id: string; name: string; pool?: string; uses?: number; recharge?: number; resource?: string; spell?: string },
  trigger: ReactionTrigger, sourceId?: string, extra: Partial<Extract<BattleEvent, { type: 'reaction_used' }>> = {}): BattleEvent {
  const res = resourceOf(c, spec);
  return {
    type: 'reaction_used', actorId: c.id, reaction: spec.id, name: spec.name, trigger,
    ...(sourceId ? { sourceId } : {}),
    ...(spec.pool ? { pool: { id: spec.pool, remaining: poolLeft(c, spec) - 1 } } : {}),
    ...(res ? { resource: { id: res, remaining: (c.resources[res] ?? 0) - 1 } } : {}),
    ...(spec.recharge ? { recharge: true } : {}),
    ...extra,
  };
}

const poolLeft = (c: Combatant, spec: { pool?: string; uses?: number }): number =>
  spec.pool ? c.reactionUses?.[spec.pool] ?? spec.uses ?? 0 : Infinity;

/**
 * Görev K3: tepkinin harcadığı kaynak: verideki `resource` (Giant Ancestry) ya da tepki büyüsünün slotsuz kullanımı
 * (Infernal Tiefling: Hellish Rebuke; slotsuz kullanım önce harcanır). Yoksa null.
 */
function resourceOf(c: Combatant, spec: { resource?: string; spell?: string; pool?: string }): string | null {
  if (spec.resource) return spec.resource;
  if (!spec.spell || spec.pool) return null;
  const id = freeSpellResource(spec.spell, c.resources, c.freeSpells);
  return id && (c.resources[id] ?? 0) > 0 ? id : null;
}

/** Büyü slotu gerektiren tepkide (havuzu olmayan) kullanılabilecek slot seviyeleri; slotsuz kullanım varsa boş. */
function slotLevels(c: Combatant, spec: ReactionSpec, min: number): number[] {
  if (!spec.spell || spec.pool || resourceOf(c, spec)) return [];
  return c.spellSlots.map((n, i) => (n > 0 && i + 1 >= min ? i + 1 : 0)).filter((l) => l > 0);
}

/** Tepkinin şu an kullanılabilirliği (havuz, Recharge, slot). */
function usable(c: Combatant, spec: ReactionSpec, minSlot = 1, v94 = false): boolean {
  if (spec.pool && poolLeft(c, spec) <= 0) return false;
  if (spec.recharge && c.reactionSpent?.includes(spec.id)) return false;
  if (spec.resource && (c.resources[spec.resource] ?? 0) <= 0 && !fontPays(c, spec, v94)) return false;
  if (spec.spell && !spec.pool && !resourceOf(c, spec) && slotLevels(c, spec, minSlot).length === 0) return false;
  // Kuyruk A6 (sürüm 35): Silence içinde sözlü (V) bileşenli tepki büyüsü yapılamaz (Shield, Hellish Rebuke…).
  if (spec.spell && c.silenced && !spells.find((x) => x.name === spec.spell || x.srd === spec.spell || x.id === spec.spell)?.noVerbal) return false;
  return true;
}

/**
 * Görev B94 (SRD 5.2.1 s. 32, Font of Inspiration: "expend a spell slot to regain one expended use", eylemsiz): kullanımı
 * bitmiş Bard'ın Cutting Words'ü en düşük slotla ödenir. Yalnız 94+ savaşta (`v94`).
 */
const fontSlot = (c: Combatant): number => c.spellSlots.findIndex((n) => n > 0);
function fontPays(c: Combatant, spec: ReactionSpec, v94: boolean): boolean {
  return v94 && spec.kind === 'cutting' && !!spec.resource && (c.resources[spec.resource] ?? 0) <= 0 && !!c.traits?.includes('font-of-inspiration') && fontSlot(c) >= 0;
}
/** Cutting Words ödemesi: kullanım varsa onu, yoksa Font ile en düşük slot (kullanım geri gelir ve harcanır). */
function cuttingPaid(c: Combatant, spec: ReactionSpec, trigger: ReactionTrigger, sourceId: string, v94: boolean): BattleEvent[] {
  if (!fontPays(c, spec, v94)) return [reactionUsed(c, spec, trigger, sourceId)];
  const i = fontSlot(c);
  return [{ type: 'slot_spent', actorId: c.id, level: i + 1, remaining: (c.spellSlots[i] ?? 1) - 1 },
    reactionUsed(c, spec, trigger, sourceId, { resource: { id: spec.resource as string, remaining: 0 } })];
}

/** Cutting Words'ü kullanabilecek Bard: `roller`ın karşı tarafında, 60 ft içinde, onu görüyor, tepkisi ve kullanımı (ya da Font) var. */
function cuttingBards(state: BattleState, roller: Combatant): Array<{ bard: Combatant; spec: ReactionSpec; sides: number }> {
  const v94 = b94On(state);
  const out: Array<{ bard: Combatant; spec: ReactionSpec; sides: number }> = [];
  for (const bard of Object.values(state.combatants)) {
    if (bard.side === roller.side || bard.hp <= 0 || !canReact(bard)) continue;
    const spec = (bard.reactions ?? []).find((r) => r.kind === 'cutting' && usable(bard, r, 1, v94));
    const die = bard.features?.find((f) => f.effect.kind === 'inspire')?.effect;
    if (!spec || !die || die.kind !== 'inspire' || !die.die) continue;
    if (feetBetween(state, bard, roller) > (spec.rangeFt ?? 60) || !sees(state, bard, roller)) continue;
    out.push({ bard, spec, sides: Number(die.die.split('d')[1] ?? 6) });
  }
  return out;
}

/**
 * Görev B94 (sürüm 94+, SRD 5.2.1 s. 35 Cutting Words: "makes a damage roll"): saldırı dışı hasar zarı (save'li büyü ve alan,
 * canavar nefesi). Hasar bir kez atılır, zar toplamından düşer (bütün hedeflere). Bard yalnız dostu etkilenecekken önerir.
 */
export function cuttingWordsDamage(state: BattleState, roller: Combatant, total: number, victims: Combatant[], label: string, rng: Rng): { events: BattleEvent[]; total: number } {
  if (!b94On(state) || total <= 0) return { events: [], total };
  for (const { bard, spec, sides } of cuttingBards(state, roller)) {
    const allies = victims.filter((v) => v.side === bard.side && v.hp > 0);
    if (!allies.length) continue;
    const heavy = allies.some((v) => total >= Math.max(6, Math.ceil(v.hp / 3)) || total >= v.hp);
    const answer = askReaction(rng, { reactorId: bard.id, trigger: 'hit', sourceId: roller.id, info: { label, total, ac: 0, damage: total },
      options: [{ id: spec.id, name: spec.name }], suggested: heavy ? { option: spec.id } : null });
    if (!answer || answer.option !== spec.id) continue;
    const roll = rollDie(sides, rollTag(rng, { by: bard.id }));
    return { events: [...cuttingPaid(bard, spec, 'hit', roller.id, true), { type: 'map_note', text: `${bard.name}: ${spec.name} −${roll} (${label})` }], total: Math.max(0, total - roll) };
  }
  return { events: [], total };
}

/**
 * Görev B94 (sürüm 94+, Cutting Words: "succeeds on an ability check"): başarılı yetenek kontrolü (kaçış, beceri kontrolü).
 * Zar kontrol toplamından düşer; öneri yalnız başarıyı çevirebilecekse.
 */
export function cuttingWordsCheck(state: BattleState, roller: Combatant, total: number, dc: number, label: string, rng: Rng): { events: BattleEvent[]; total: number } {
  if (!b94On(state) || total < dc) return { events: [], total };
  for (const { bard, spec, sides } of cuttingBards(state, roller)) {
    const answer = askReaction(rng, { reactorId: bard.id, trigger: 'hit', sourceId: roller.id, info: { label, total, ac: dc, damage: 0 },
      options: [{ id: spec.id, name: spec.name }], suggested: total - dc < Math.ceil(sides / 2) ? { option: spec.id } : null });
    if (!answer || answer.option !== spec.id) continue;
    const roll = rollDie(sides, rollTag(rng, { by: bard.id }));
    return { events: [...cuttingPaid(bard, spec, 'hit', roller.id, true), { type: 'map_note', text: `${bard.name}: ${spec.name} −${roll} (${label})` }], total: total - roll };
  }
  return { events: [], total };
}

const specsOf = (c: Combatant, kinds: ReactionSpec['kind'][]): ReactionSpec[] =>
  (c.reactions ?? []).filter((r) => kinds.includes(r.kind));

const slotChoice = (levels: number[]) => levels.map((l) => ({ id: String(l), label: `${l}` }));

/** Seçilen slotu harcar (seçim yoksa en düşük). */
function spendSlot(c: Combatant, spec: ReactionSpec, answer: ReactionAnswer, min: number): { events: BattleEvent[]; level: number } {
  const levels = slotLevels(c, spec, min);
  if (levels.length === 0) return { events: [], level: min };
  const level = Number(answer?.choice ?? levels[0]);
  return { events: [{ type: 'slot_spent', actorId: c.id, level, remaining: (c.spellSlots[level - 1] ?? 1) - 1 }], level };
}

/** Tepki seçeneği (slot gerekiyorsa slot seviyeleri seçim olarak). */
function option(c: Combatant, spec: ReactionSpec, min = 1): ReactionOption {
  const levels = slotLevels(c, spec, min);
  return { id: spec.id, name: spec.name, ...(levels.length > 1 ? { choices: slotChoice(levels) } : {}) };
}

// Görev BAGISIK-TEPKI-2 (184+): büyü seviyesine bağışık hedefe tepki büyüsü.
/** Tepki büyü mü: tepki büyüsü ya da canavarın yaptığı Counterspell (Burning Note gibi özellik değil). */
const buyuTepkisi = (spec: ReactionSpec): boolean => !!spec.spell || spec.kind === 'counterspell' || spec.id.startsWith('spells:');

/** Slotsuz kullanım bağışıklığa takılıyor ama yeterli slot varsa büyü slotla yapılır (slotsuz hak durur); yoksa yaratık aynen. */
function bagisigaKarsi(state: BattleState, c: Combatant, spec: ReactionSpec, min: number, target: Combatant): Combatant {
  if (!tepki184On(state) || !spec.spell || spec.resource || !spellImmuneTo(state, target, c.side, min)) return c;
  const res = resourceOf(c, spec);
  if (!res) return c;
  const slotlu = { ...c, resources: { ...c.resources, [res]: 0 } };
  return slotLevels(slotlu, spec, min).some((l) => !spellImmuneTo(state, target, c.side, l)) ? slotlu : c;
}

/** `option`, hedefe göre: bağışıklığın altındaki slotlar kapalı; hepsi kapalıysa seçenek kapalı (tepki ve slot harcanamaz). */
function optionFor(state: BattleState, c: Combatant, spec: ReactionSpec, min: number, target: Combatant): ReactionOption {
  const o = option(c, spec, min), n = target.buyuSeviyeBagisik ?? 0;
  if (!tepki184On(state) || !buyuTepkisi(spec)) return o;
  const kapali = (l: number) => spellImmuneTo(state, target, c.side, l);
  const levels = slotLevels(c, spec, min);
  if ((levels.length ? levels : [min]).every(kapali)) return { id: o.id, name: o.name, bagisik: n };
  return o.choices ? { ...o, choices: o.choices.map((x) => (kapali(Number(x.id)) ? { ...x, bagisik: n } : x)) } : o;
}

/** Uzaklık (ft): haritada altıgen × 5; haritasızda aynı yükseklik 5 ft, değilse 30 ft sayılır. */
export function feetBetween(state: BattleState, a: Combatant, b: Combatant): number {
  // Kuyruk K73c (sürüm 64+): tepki menzilleri 3B (dikey bant aralığı; döşeme ve Forcecage kutusu keser).
  if (state.map && a.pos && b.pos) return hexToFt(gap64(state, a, b), state);
  return heightOf(state, a) === heightOf(state, b) ? 5 : 30;
}

// Kuyruk K74 (sürüm 75+): Truesight menzilindeki gizlenmiş yaratık görülür (`hiddenTo`).
const sees = (state: BattleState, a: Combatant, b: Combatant) => !hiddenTo(state, a, b) && canSee(state, a, b);

const profileOf = (c: Combatant) => damageProfile(c);

// ---------------------------------------------------------------- isabet (Shield, Parry, Uncanny Dodge, Deflect…)

export interface HitContext {
  attacker: Combatant;
  target: Combatant;
  label: string;
  total: number;
  ac: number;
  critical: boolean;
  melee: boolean;
  ranged: boolean;
  /** METIN-DUZELT PR G (212): büyü saldırısı. */ spell?: boolean;
  /** Hedefe uygulanacak hasar (direnç sonrası, ek hasarlar dahil). */
  damage: number;
  damageType: string;
}

export interface HitOutcome {
  /** `attack_resolved`'dan önce yazılacak tepki olayları. */
  events: BattleEvent[];
  hit: boolean;
  ac: number;
  damage: number;
  reacted?: { name: string; ac?: number; reduced?: number };
  /** Deflect Attacks ile azaltılan (eski kayıt alanı). */
  deflected?: number;
  /** Deflect Attacks hasarı 0'a indirdi: geri yöneltme sorulabilir. */
  redirect?: boolean;
  /** Parry'nin karşılık saldırısı (Riposte): ıskalatınca. */
  counter?: string;
  /** Kuyruk 19 (srdK19): Deflect Missile hasarı 0'a indirdi: save'li geri yöneltme. */
  missileBack?: NonNullable<ReactionSpec['redirectSave']>;
}

/** Bu isabete verilebilecek tepkiler ve yapay zekâ önerisi. */
function hitOptions(state: BattleState, ctx: HitContext): { specs: ReactionSpec[]; suggested: ReactionAnswer } {
  const t = ctx.target;
  const specs: ReactionSpec[] = [];
  for (const r of t.reactions ?? []) {
    if (!usable(t, r)) continue;
    if (r.melee && !ctx.melee) continue;
    if (r.ranged && !ctx.ranged) continue;
    if (r.buyu && (!ctx.spell || (r.menzilFt !== undefined && feetBetween(state, t, ctx.attacker) > r.menzilFt))) continue;
    // Kritik vuruş AC'yle ıskalatılamaz (doğal 20 her zaman isabet).
    if ((r.kind === 'shield' || r.kind === 'parry') && (!ctx.critical || (r.yariya && ctx.damage > 0))) specs.push(r);
    // Görev B95-B (97+, SRD 5.2.1 s. 62 Uncanny Dodge "an attacker that you can see"): görünmez saldırgan ve Blinded Rogue'da yok.
    else if (r.kind === 'halve' && ctx.damage > 0 && sees(state, t, ctx.attacker) && (!sinif97On(state) || canSeeTarget(state, t, ctx.attacker))) specs.push(r);
    else if (r.kind === 'resist' && ctx.damage > 0) specs.push(r);
    else if (r.kind === 'deflect' && t.deflect && ctx.damage > 0 && (t.deflect.types.includes(ctx.damageType) || !!t.traits?.includes('deflect-energy'))) specs.push(r);
    // KARAR101 (101+): her hasarda tepki olan azaltma (Stone's Endurance `anyDamage`) isabet yolunda değil, `damageEffects`'te.
    else if (r.kind === 'reduce' && !r.anyDamage && ctx.damage > 0 && (!r.types || r.types.includes(ctx.damageType))) specs.push(r);
  }
  // Öneri: ıskalatabilen AC tepkisi (bedavası önce), yoksa bedava azaltma, yoksa ağır isabette yarıya indirme.
  const turns = specs.filter((r) => (r.kind === 'parry' || r.kind === 'shield') && !ctx.critical && ctx.total < ctx.ac + (r.acBonus ?? 0))
    .sort((a, b) => (a.kind === 'parry' ? 0 : 1) - (b.kind === 'parry' ? 0 : 1));
  const free = specs.filter((r) => r.kind === 'deflect' || r.kind === 'reduce');
  const heavy = ctx.damage >= Math.max(5, Math.ceil(t.hp / 3)) || ctx.damage >= t.hp;
  const halves = specs.filter((r) => (r.kind === 'halve' || r.kind === 'resist' || r.yariya) && heavy);
  const pick = turns[0] ?? free[0] ?? halves[0];
  return { specs, suggested: pick ? firstAnswer(option(t, pick)) : null };
}

/**
 * İsabet sonrası, hasar uygulanmadan önce hedefin tepkisi: AC artışı (Shield, Parry; isabet yeniden hesaplanır,
 * kritik değişmez), hasarı yarıya indirme (Uncanny Dodge), direnç (Superior Hunter's Defense), azaltma (Deflect
 * Attacks, Deflect Missile). Hasar zarları atılmış olarak sorulur (oyuncu hasarı görerek karar verir).
 */
export function hitReactions(state: BattleState, ctx: HitContext, rng: Rng): HitOutcome {
  // Görev EMMARE-KAMILE (233+): Cebin her isabetin hasarından düşer (tepki değil).
  const cebin = nefsGuc(state, ctx.target, 'cebin');
  const az = Math.min(ctx.damage, cebin?.azalt ?? 0);
  if (!cebin || az <= 0) return hitReactionsAsil(state, ctx, rng);
  const r = hitReactionsAsil(state, { ...ctx, damage: ctx.damage - az }, rng);
  return r.hit && !r.reacted ? { ...r, reacted: { name: cebin.tr, reduced: az } } : r;
}

function hitReactionsAsil(state: BattleState, ctx: HitContext, rng: Rng): HitOutcome {
  const own0 = ownHitReactions(state, ctx, rng);
  // Kuyruk 19: Investment of the Chain Master: büyücü tepkisiyle familiar'a direnç (hasar yarıya).
  const cr = own0.hit && own0.damage > 1 ? chainResist(state, ctx.target, own0.damage) : null;
  const own = cr && askReaction(rng, { reactorId: cr.owner.id, trigger: 'hit', sourceId: ctx.attacker.id, info: { label: ctx.label, total: ctx.total, ac: ctx.ac, damage: own0.damage },
    options: [{ id: 'chain-resist', name: 'Investment: direnç' }], suggested: { option: 'chain-resist' } })?.option === 'chain-resist'
    ? { ...own0, damage: cr.damage, events: [...own0.events, reactionUsed(cr.owner, { id: 'chain-resist', name: 'Investment: direnç' }, 'hit', ctx.attacker.id)] }
    : own0;
  if (!own.hit || own.damage <= 0) return own;
  // Kuyruk 19 (srdK19): Shield Guardian Protection: 5 ft içindeki dosta AC +5 (isabet yeniden hesaplanır).
  const gd = guardHit(own.events.length ? applyEvents(state, own.events) : state, { ...ctx, ac: own.ac }, rng);
  if (gd) return { ...own, events: [...own.events, ...gd.events], hit: gd.hit, ac: gd.ac, damage: gd.hit ? own.damage : 0, reacted: gd.reacted };
  // Görev BARD: hedefin tepkisinden sonra dost Bard'ın Cutting Words'ü.
  const cw = cuttingWords(own.events.length ? applyEvents(state, own.events) : state, { ...ctx, ac: own.ac, damage: own.damage }, rng);
  const after = cw ? { ...own, events: [...own.events, ...cw.events], hit: cw.hit, damage: cw.damage, reacted: cw.reacted } : own;
  if (!after.hit || after.damage <= 0 || !allyHitHooks.length) return after;
  // Kuyruk K54c: dosta isabet tepkileri (Astrolog Yazgı Değişir; kayıtla, döngüsel içe aktarma olmadan).
  const cur = after.events.length ? applyEvents(state, after.events) : state;
  for (const h of allyHitHooks) {
    const r = h(cur, { ...ctx, ac: after.ac, damage: after.damage }, rng);
    // Görev P6: kanca hasarı değiştirebilir (`damage`: azaltma, yarıya, kritik iptali); verilmezse ıska.
    if (r && r.damage !== undefined && r.damage > 0) return { ...after, events: [...after.events, ...r.events], damage: r.damage, reacted: { name: r.name } };
    if (r) return { ...after, events: [...after.events, ...r.events], hit: false, damage: 0, reacted: { name: r.name } };
  }
  return after;
}


/**
 * Görev BARD: Cutting Words (College of Lore): 60 ft içinde, hedefin tarafından tepkisi olan ve Bardic Inspiration'ı
 * kalan biri. Görev Z2 (SRD 5.2.1 metni: "makes a damage roll or succeeds on an ability check or attack roll ... roll
 * your Bardic Inspiration die, and subtract the number rolled from the creature's roll"): iki ayrı tetik, tepki bir
 * kez. Bard zarı atmadan ÖNCE hangi zara uygulayacağını seçer (seçim `attack` ya da `damage`): saldırı zarına
 * uygulanan zar isabeti çeviremezse hasar azalmaz (eskiden atıştan sonra en yararlısı seçiliyordu; SRD'den cömertti).
 * Kritik isabette saldırı zarından düşmek sonucu değiştirmez (doğal 20 hep isabet). Yapay zekâ önerisi: isabeti çevirme
 * olasılığı × hasar ile ortalama zarın hasardan düşüşü karşılaştırılır.
 */
function cuttingWords(state: BattleState, ctx: HitContext, rng: Rng): { events: BattleEvent[]; hit: boolean; damage: number; reacted: HitOutcome['reacted'] } | null {
  const t = ctx.target;
  const v94 = b94On(state);
  for (const bard of Object.values(state.combatants)) {
    if (bard.side !== t.side || bard.hp <= 0 || !canReact(bard)) continue;
    const spec = (bard.reactions ?? []).find((r) => r.kind === 'cutting' && usable(bard, r, 1, v94));
    const die = bard.features?.find((f) => f.effect.kind === 'inspire')?.effect;
    if (!spec || !die || die.kind !== 'inspire' || !die.die) continue;
    if (feetBetween(state, bard, ctx.attacker) > (spec.rangeFt ?? 60) || !sees(state, bard, ctx.attacker)) continue;
    const sides = Number(die.die.split('d')[1] ?? 6);
    const pTurn = ctx.critical ? 0 : Math.max(0, Math.min(1, (sides - (ctx.total - ctx.ac)) / sides));
    const evAttack = pTurn * ctx.damage, evDamage = Math.min(ctx.damage, (sides + 1) / 2);
    const heavy = ctx.damage >= Math.max(6, Math.ceil(t.hp / 3)) || ctx.damage >= t.hp;
    const opt: ReactionOption = { id: spec.id, name: spec.name, choices: [
      ...(ctx.critical ? [] : [{ id: 'attack', label: 'attack' }]), { id: 'damage', label: 'damage' }] };
    const req: ReactionRequest = { reactorId: bard.id, trigger: 'hit', sourceId: ctx.attacker.id,
      info: { label: ctx.label, total: ctx.total, ac: ctx.ac, damage: ctx.damage }, options: [opt],
      suggested: pTurn >= 0.5 || heavy ? { option: spec.id, choice: !ctx.critical && evAttack >= evDamage ? 'attack' : 'damage' } : null };
    const answer = askReaction(rng, req);
    if (!answer || answer.option !== spec.id) continue;
    const mode = answer.choice === 'damage' || ctx.critical ? 'damage' : 'attack';
    const roll = rollDie(sides, rollTag(rng, { by: bard.id }));
    const events: BattleEvent[] = cuttingPaid(bard, spec, 'hit', ctx.attacker.id, v94);
    if (mode === 'attack') {
      if (ctx.total - roll < ctx.ac) return { events, hit: false, damage: 0, reacted: { name: spec.name, ac: roll } };
      return { events, hit: true, damage: ctx.damage, reacted: { name: spec.name, ac: roll } };
    }
    const reduced = Math.min(ctx.damage, roll);
    return { events, hit: true, damage: ctx.damage - reduced, reacted: { name: spec.name, reduced } };
  }
  return null;
}

function ownHitReactions(state: BattleState, ctx: HitContext, rng: Rng): HitOutcome {
  const t = ctx.target;
  const none: HitOutcome = { events: [], hit: true, ac: ctx.ac, damage: ctx.damage };
  // Görev B3: Mirror Image (tepki değil): isabet bir kopyaya gelebilir.
  const mirror = mirrorImageHit(t, ctx.attacker, rng, state);
  if (mirror.blocked) return { events: mirror.events, hit: false, ac: ctx.ac, damage: 0, reacted: { name: 'Mirror Image' } };
  if (!canReact(t) || t.side === ctx.attacker.side) return none;
  const { specs, suggested } = hitOptions(state, ctx);
  if (specs.length === 0) return none;
  const req: ReactionRequest = {
    reactorId: t.id, trigger: 'hit', sourceId: ctx.attacker.id,
    info: { label: ctx.label, total: ctx.total, ac: ctx.ac, damage: ctx.damage },
    options: specs.map((s) => option(t, s)), suggested,
  };
  const answer = askReaction(rng, req);
  const spec = answer ? specs.find((s) => s.id === answer.option) : undefined;
  if (!spec) return none;
  const events: BattleEvent[] = [];
  if (spec.kind === 'shield' || spec.kind === 'parry') {
    const bonus = spec.acBonus ?? 0;
    const slot = spendSlot(t, spec, answer, 1);
    events.push(...slot.events);
    const mark = spec.kind === 'shield' ? { kind: 'shield' as const, by: t.id, ac: bonus, end: 'turnStart' as const, count: 1 } : undefined;
    events.push(reactionUsed(t, spec, 'hit', ctx.attacker.id, mark ? { mark } : {}));
    const ac = ctx.ac + bonus;
    const hit = ctx.critical || ctx.total >= ac;
    // Kuyruk 19 (srdK19): Whirlwind of Sand: AC'nin ardından ışınlanma ve varışta kör etme.
    if (spec.teleportFt && globalRule(state, 'srdK19')) events.push(...whirlwindEvents(state, t, spec));
    // METIN-DUZELT PR G (212, Ayna Yansıtması): AC yetmezse büyünün hasarı yarıya iner.
    const yari = hit && spec.yariya ? ctx.damage - halfDamage(ctx.damage) : 0;
    return { events, hit, ac, damage: hit ? ctx.damage - yari : 0, reacted: { name: spec.name, ac: bonus, ...(yari ? { reduced: yari } : {}) },
      ...(!hit && spec.counterAttack ? { counter: spec.counterAttack } : {}) };
  }
  events.push(reactionUsed(t, spec, 'hit', ctx.attacker.id));
  let reduced = 0;
  let deflected: number | undefined;
  let redirect = false;
  if (spec.kind === 'halve' || spec.kind === 'resist') reduced = ctx.damage - halfDamage(ctx.damage);
  // Kuyruk 19 (11–20): Superior Hunter's Defense: aynı türdeki diğer hasara da geçerli turun sonuna dek direnç.
  if (spec.kind === 'resist' && ctx.damageType && globalRule(state, 'featuresK19')) {
    const turnOf = state.order[state.turnIndex] ?? ctx.attacker.id;
    events.push({ type: 'effect_added', targetId: t.id, effect: { id: `shd-${ctx.damageType}`, name: spec.name, sourceId: t.id, resist: [ctx.damageType], turnEndOf: turnOf, icon: '🛡' } });
  }
  if (spec.kind === 'deflect' && t.deflect) {
    const roll = rollDice(t.deflect.dice, rollTag(rng, { kind: 'damage', by: t.id })).total + t.deflect.bonus;
    reduced = Math.min(ctx.damage, roll);
    deflected = reduced;
    redirect = reduced >= ctx.damage && !!t.deflect.redirect;
  }
  if (spec.kind === 'reduce' && spec.dice) {
    reduced = Math.min(ctx.damage, rollDice(spec.dice, rollTag(rng, { kind: 'damage', by: t.id })).total);
  }
  // METIN-DUZELT PR G (212): Kaya Yankısı tepkiyle azaltılan her hasarda +1d12 (yankısı komut sonunda, `paket/p113.ts`).
  const yanki = reduced > 0 && metinDuzelt7On(state) ? t.paket?.ozellikler.flatMap((f) => f.ilkeller).find((p) => p.tur === 'tasYankisi') : undefined;
  if (yanki) { reduced = Math.min(ctx.damage, reduced + rollDice(yanki.ekZar as string, rollTag(rng, { kind: 'damage', by: t.id })).total); if (deflected !== undefined) { deflected = reduced; redirect = reduced >= ctx.damage && !!t.deflect?.redirect; } }
  const back = spec.redirectSave && reduced >= ctx.damage && globalRule(state, 'srdK19') ? spec.redirectSave : undefined;
  return {
    events, hit: true, ac: ctx.ac, damage: ctx.damage - reduced, reacted: { name: spec.name, reduced }, ...(back ? { missileBack: back } : {}),
    ...(deflected !== undefined ? { deflected } : {}), ...(redirect ? { redirect: true } : {}),
  };
}

/** Yalnız kayıtlı kancalar (srdK19 kapalıyken canavar saldırısı için). */
export function targetedHookReactions(state: BattleState, attacker: Combatant, target: Combatant, rng: Rng): { events: BattleEvent[]; targetId: string } {
  if (target.side !== attacker.side) for (const h of targetHooks) { const r = h(state, attacker, target, rng); if (r) return r; }
  return { events: [], targetId: target.id };
}


/**
 * İsabet tepkisinin ve hasarın ardından: Deflect Attacks'in geri yöneltmesi, Riposte'un karşılık saldırısı, hasar
 * alanın tepkisi (Hellish Rebuke, Retaliation). `state` saldırı olayları uygulanmış durum.
 */
export function afterAttackReactions(state: BattleState, attackerId: string, targetId: string, outcome: HitOutcome | null,
  info: { melee: boolean; damageType: string; dealt: number }, rng: Rng): BattleEvent[] {
  const events: BattleEvent[] = [];
  let current = state;
  const add = (evs: BattleEvent[]) => { events.push(...evs); current = applyEvents(current, evs); };
  // Kuyruk K54: ıskalanan saldırıya tepkiler (Sabır…); kancalar kaydı döngüsel içe aktarmayı önler.
  for (const h of afterHooks) add(h(current, attackerId, targetId, { ...info, hit: !!outcome?.hit }, rng));
  if (outcome?.redirect) add(redirectEvents(current, targetId, attackerId, info.melee, info.damageType, rng));
  // Kuyruk 19 (srdK19): Deflect Missile geri yöneltmesi ve Reflexive Antennae.
  if (outcome?.missileBack) add(missileBackEvents(current, targetId, attackerId, outcome.missileBack, rng));
  if (outcome?.hit && info.melee) add(antennaeReaction(current, targetId, attackerId, rng));
  if (outcome?.counter && hookSlots.strikes && hookSlots.strikes.can(current, targetId, attackerId)) add(hookSlots.strikes.strike(current, targetId, attackerId, rng, outcome.counter));
  if (info.dealt > 0) add(damagedReactions(current, targetId, attackerId, rng));
  // Kuyruk 19: Fire Shield: 5 ft içinden yakın dövüşle vurana 2d8 (sıcak kalkan Fire, soğuk kalkan Cold). Anahtar `spellsK19`.
  if (info.melee && info.dealt > 0) add(retortEvents(current, targetId, attackerId, rng));
  // Kuyruk A4 (Holy Aura): yakın dövüşle isabet ettiren Fiend/Undead CON save ya da sonraki turunun sonuna dek Blinded.
  if (outcome?.hit && info.melee) add(blindRetortEvents(current, targetId, attackerId, rng));
  return events;
}

function blindRetortEvents(state: BattleState, holderId: string, attackerId: string, rng: Rng): BattleEvent[] {
  const h = state.combatants[holderId];
  const a = state.combatants[attackerId];
  // Mekanik matris B13 (sürüm 83+): Holy Aura yayılımındaki dost ("when a Fiend or an Undead hits an affected creature").
  const aa = h?.allyAura?.blindRetort ? h.allyAura : undefined;
  const e = h?.effects?.find((x) => x.blindRetort) ?? (aa ? { id: aa.srd, name: aa.name, sourceId: aa.by, blindRetort: aa.blindRetort } : undefined);
  if (!h || !a || !e?.blindRetort || a.hp <= 0 || !e.blindRetort.types.includes((a.creatureType ?? '').toLowerCase())) return [];
  const { dc } = e.blindRetort;
  const save = resolveSave({ extra: saveDice(a, 'con'), modifier: a.saves.con, dc, mode: saveMode('normal', a, 'con'), against: ['Blinded', 'spell'] }, rollTag(rng, { by: a.id }));
  const ev: BattleEvent[] = [{ type: 'save_resolved', actorId: e.sourceId, targetId: a.id, label: e.name, ability: 'con', dc, mode: 'normal', reasons: [],
    d20: save.d20?.rolls ?? [], natural: save.d20?.kept ?? null, total: save.total, success: save.success,
    damageRolls: [], rawDamage: 0, appliedDamage: 0, damageType: '', damageNote: null, targetHpAfter: a.hp, effects: [], conditionsAdded: [],
    ...(save.extra ? { bonusDice: save.extra } : {}) }];
  if (!save.success) ev.push({ type: 'effect_added', targetId: a.id, effect: { id: `${e.id}:blind`, name: e.name, sourceId: a.id, grants: ['Blinded'], untilOwnTurnEnd: false,
    endAfterSourceTurn: state.round, until: state.round + 2 } });
  return ev;
}

function retortEvents(state: BattleState, holderId: string, attackerId: string, rng: Rng): BattleEvent[] {
  const h = state.combatants[holderId];
  const a = state.combatants[attackerId];
  const e = h?.effects?.find((x) => x.retort);
  if (!h || !a || !e?.retort || a.hp <= 0 || !globalRule(state, 'spellsK19') || feetBetween(state, h, a) > 5) return [];
  // Görev HAZIRLA-HEDEF (186+): karşılık da büyünün etkisi (Fire Shield 4. seviye): büyü seviyesine bağışık saldırana işlemez.
  const seviye = e.retort.seviye ?? spellBaseLevel(e.name);
  if (hazirla186On(state) && spellImmuneTo(state, a, h.side, seviye)) return [{ type: 'spell_immune', actorId: holderId, targetId: attackerId, label: e.name, level: seviye, immuneTo: a.buyuSeviyeBagisik as number }];
  // Görev UC-ALT-SINIF (228+): karşılık da başkasının büyüsü: Glargin bir kez yutar, süren büyünün sonraki karşılıkları işlemez.
  if (surenYutuldu(a, holderId, e.name)) return [];
  const y = yut(state, a, holderId, seviye, e.name, buyuIzi(holderId), { ad: e.name, turler: [e.retort.type] });
  if (y && !y.tasti) return y.events;
  const d = rollDice(e.retort.dice, rollTag(rng, { kind: 'damage', by: holderId }));
  const adj = adjustDamage(d.total, e.retort.type, damageProfile(a));
  const fx = damageEffects(a, adj.amount, e.retort.type, false, rng, undefined, tekParca(d.total, adj.amount, e.retort.type));
  return [{ type: 'effect_tick', targetId: attackerId, effectId: e.id, name: e.name, damageRolls: d.rolls, appliedDamage: adj.amount, damageType: e.retort.type,
    targetHpAfter: fx.hpAfter, effects: fx.effects, ...(e.retort.yuzeye ? { yuzeye: holderId } : {}) }, ...(y?.events ?? [])];
}

// ---------------------------------------------------------------- Kuyruk 19: SRD canavar tepkileri (srdK19)

/** Whirlwind of Sand: 60 ft içinde boş, düşmanları en çok kör edecek altıgene ışınlanır; varışta 5 ft'teki düşmanlar Blinded. */
function whirlwindEvents(state: BattleState, m: Combatant, spec: ReactionSpec): BattleEvent[] {
  const map = state.map;
  if (!map || !m.pos) return [];
  const rows = map.tiles.length, cols = map.tiles[0]?.length ?? 0;
  const r = Math.floor(ftToHex(spec.teleportFt ?? 60, state));
  const taken = new Set(Object.values(state.combatants).filter((c) => c.id !== m.id && c.hp > 0 && c.pos).map((c) => `${c.pos!.col},${c.pos!.row}`));
  const foes = Object.values(state.combatants).filter((c) => c.side !== m.side && c.hp > 0 && c.pos && !c.civilian && isTargetableFoe(c));
  let best: { h: { col: number; row: number }; n: number; d: number } | null = null;
  for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
    const h = { col, row };
    const d = distance(h, m.pos);
    const ch = map.tiles[row]?.[col] ?? '#';
    if (d === 0 || d > r || taken.has(`${col},${row}`) || !WALKABLE.test(ch)) continue;
    // MESAFE-GOVDE-3 (169+ ince ızgara): varışta bütün gövde boş, yürünebilir altıgenlere sığar.
    if (govde169On(state) && !govdeSigar169(state, m, h, (x) => WALKABLE.test(map.tiles[x.row]?.[x.col] ?? '#'))) continue;
    const n = foes.filter((f) => adjacentFt(uzak166(state, f, { ...m, pos: h }), state)).length;
    if (!best || n > best.n || (n === best.n && d < best.d)) best = { h, n, d };
  }
  if (!best) return [];
  const out: BattleEvent[] = [{ type: 'teleported', actorId: m.id, from: m.pos, to: best.h, label: spec.name }];
  for (const f of foes) {
    if (!adjacentFt(uzak166(state, f, { ...m, pos: best.h }), state) || f.conditions.includes('Blinded')) continue;
    out.push({ type: 'effect_added', targetId: f.id, effect: { id: `whirlwind:${m.id}:${f.id}`, name: spec.name, sourceId: m.id, grants: ['Blinded'], turnEndOf: m.id, icon: '🌪' } });
  }
  return out;
}
/** Haritada yürünebilir zemin harfleri (engel `#`, ağaç `a`, uçurum `u`, harita dışı `x` değil). */
const WALKABLE = /^[^#aux]$/;
const isTargetableFoe = (c: Combatant): boolean => !c.summon || !c.effects?.some((e) => e.id.startsWith('intangible'));

/** Deflect Missile: 60 ft içinde görülen saldıran (yoksa en yakın görülen düşman) DEX save, başarısızsa Force hasarı. */
function missileBackEvents(state: BattleState, reactorId: string, attackerId: string, back: NonNullable<ReactionSpec['redirectSave']>, rng: Rng): BattleEvent[] {
  const g = state.combatants[reactorId];
  if (!g || g.hp <= 0) return [];
  const cands = Object.values(state.combatants).filter((c) => c.side !== g.side && c.hp > 0 && feetBetween(state, g, c) <= back.rangeFt && sees(state, g, c))
    .sort((a, b) => (a.id === attackerId ? -1 : b.id === attackerId ? 1 : feetBetween(state, g, a) - feetBetween(state, g, b)));
  const t = cands[0];
  if (!t) return [];
  return [saveEffect(t, 'srdK19', `${g.name}: Deflect Missile`, back.ability, back.dc, rng, { hit: { dice: back.dice, type: back.type } })];
}

/** Reflexive Antennae: yakın dövüşle vuran 5 ft içindeyse silahına Antennae (DEX save ya da silah saldırılarına −1, birikir). */
function antennaeReaction(state: BattleState, reactorId: string, attackerId: string, rng: Rng): BattleEvent[] {
  const m = state.combatants[reactorId];
  const a = state.combatants[attackerId];
  if (!m || !a || !globalRule(state, 'srdK19') || !canReact(m) || feetBetween(state, m, a) > 5) return [];
  const spec = specsOf(m, ['antennae']).find((r) => usable(m, r));
  if (!spec) return [];
  const answer = askReaction(rng, { reactorId: m.id, trigger: 'hit', sourceId: a.id, options: [{ id: spec.id, name: spec.name }], suggested: { option: spec.id } });
  if (answer?.option !== spec.id) return [];
  // Mekanik matris B23 (sürüm 83): metal silahı ya da zırhı olmayana tepki harcanmaz.
  if (matrisOn(state) && !heldMetal(a).length && !wearsMetal(a)) return [];
  return [reactionUsed(m, spec, 'hit', a.id), ...corrodeEvents(m, a, spec.dc ?? 11, rng, state)];
}

/** Rust Monster Antennae (eylem ya da tepki): DEX save; başarısızsa metal silahın saldırılarına −1 (en çok −5). */
export function corrodeEvents(m: Combatant, t: Combatant, dc: number, rng: Rng, state?: BattleState): BattleEvent[] {
  // Mekanik matris B23 (sürüm 83): SRD 5.2.1 "Antennae. The rust monster targets one nonmagical metal object—armor or a
  // weapon—worn or carried by a creature within 5 feet of itself. Dexterity Saving Throw: DC 11, the creature with the object.
  // Failure: The object takes a −1 penalty to the AC it offers (armor) or to its attack rolls (weapon). Armor is destroyed
  // if the penalty reduces its AC to 10". Metal nesne yoksa hedef de save de yok; silah yoksa ceza metal zırhın AC'sine.
  const m83 = !!state && matrisOn(state);
  const weapon = heldMetal(t).length > 0;
  if (m83 && !weapon && !wearsMetal(t)) return [{ type: 'map_note', text: `${m.name}: Antennae — ${t.name} metal silah ya da zırh taşımıyor (etkisiz).` }];
  const ev = saveEffect(t, 'srdK19', `${m.name}: Antennae`, 'dex', dc, rng);
  const failed = ev.type === 'map_effect' && ev.roll && !ev.roll.success;
  if (m83 && !weapon) {
    if (!failed) return [ev];
    // Zırh: AC'ye −1 birikir; AC 10'a inince zırh yok olur (ceza 10'un altına inmez).
    const was = (t.effects ?? []).find((e) => e.id === `corrode-ac:${t.id}`);
    const pen = Math.min(Math.max(0, t.ac - 10), -(was?.ac ?? 0) + 1);
    if (pen <= -(was?.ac ?? 0)) return [ev];
    return [ev, ...(was ? [{ type: 'effect_ended' as const, targetId: t.id, effectId: was.id, name: was.name, reason: 'expired' as const }] : []),
      { type: 'effect_added' as const, targetId: t.id, effect: { id: `corrode-ac:${t.id}`, name: 'Paslanmış zırh', sourceId: m.id, ac: -pen, icon: '🦀' } }];
  }
  const now = (t.effects ?? []).find((e) => e.id === `corrode:${t.id}`);
  const pen = Math.min(5, (now?.dice ? Number(now.dice.die) : 0) + 1);
  if (!failed || (now && pen === Number(now.dice?.die ?? 0))) return [ev];
  return [ev, ...(now ? [{ type: 'effect_ended' as const, targetId: t.id, effectId: now.id, name: now.name, reason: 'expired' as const }] : []),
    { type: 'effect_added' as const, targetId: t.id, effect: { id: `corrode:${t.id}`, name: 'Paslanmış silah', sourceId: m.id, dice: { die: String(pen), sign: -1, on: ['attack'] }, icon: '🦀' } }];
}

/** Protection (Shield Guardian): 5 ft içindeki dosta isabet edince AC +5 (muhafızın sonraki turuna dek). */
function guardHit(state: BattleState, ctx: HitContext, rng: Rng): { events: BattleEvent[]; hit: boolean; ac: number; reacted: HitOutcome['reacted'] } | null {
  if (!globalRule(state, 'srdK19') || ctx.critical) return null;
  const t = ctx.target;
  for (const g of Object.values(state.combatants)) {
    if (g.id === t.id || g.side !== t.side || !canReact(g) || feetBetween(state, g, t) > 5) continue;
    const spec = specsOf(g, ['guard']).find((r) => usable(g, r));
    if (!spec) continue;
    const bonus = spec.acBonus ?? 5;
    const turns = ctx.total < ctx.ac + bonus;
    const answer = askReaction(rng, { reactorId: g.id, trigger: 'hit', sourceId: ctx.attacker.id, info: { label: ctx.label, total: ctx.total, ac: ctx.ac, damage: ctx.damage },
      options: [{ id: spec.id, name: spec.name }], suggested: turns ? { option: spec.id } : null });
    if (answer?.option !== spec.id) continue;
    const ac = ctx.ac + bonus;
    return { events: [reactionUsed(g, spec, 'hit', ctx.attacker.id),
      { type: 'effect_added', targetId: t.id, effect: { id: `guard:${g.id}`, name: spec.name, sourceId: g.id, ac: bonus, untilSourceTurn: true, icon: '🛡' } }],
      hit: ctx.total >= ac, ac, reacted: { name: spec.name, ac: bonus } };
  }
  return null;
}

/**
 * Deflect Attacks'in geri yöneltmesi (SRD 5.2.1): hasar 0'a indiyse 1 Focus ile yakın dövüşte 5 ft, menzillide 60 ft
 * içindeki görülen bir yaratık DEX save yapar; başarısızsa iki Martial Arts zarı + DEX, saldırının hasar türünde.
 */
export function redirectEvents(state: BattleState, reactorId: string, attackerId: string, melee: boolean, damageType: string, rng: Rng): BattleEvent[] {
  const m = state.combatants[reactorId];
  const r = m?.deflect?.redirect;
  if (!m || !r || m.hp <= 0 || (m.resources[r.resource] ?? 0) <= 0) return [];
  const reach = melee ? 5 : 60;
  const targets = Object.values(state.combatants).filter((c) => c.side !== m.side && c.hp > 0 && !c.civilian
    && feetBetween(state, m, c) <= reach && sees(state, m, c));
  if (targets.length === 0) return [];
  const attacker = targets.find((c) => c.id === attackerId);
  const req: ReactionRequest = {
    reactorId: m.id, trigger: 'redirect', sourceId: attackerId,
    options: [{ id: 'monk:deflect-attacks', name: 'Deflect Attacks', choices: targets.map((c) => ({ id: c.id, label: c.name })) }],
    suggested: { option: 'monk:deflect-attacks', choice: (attacker ?? targets[0] as Combatant).id },
  };
  const answer = askReaction(rng, req);
  const target = answer?.choice ? state.combatants[answer.choice] : undefined;
  if (!target) return [];
  const events: BattleEvent[] = [{ type: 'feature_used', actorId: m.id, feature: r.resource, remaining: (m.resources[r.resource] ?? 1) - 1 }];
  events.push(saveDamage(state, m, target, 'Deflect Attacks', r.save, r.dc, `${r.dice}+${m.modifiers.dex}`, damageType, false, rng));
  return events;
}

/** Save'li hasar (Hellish Rebuke, geri yöneltme): başarısızsa tam, `halfOnSave` ise başarıda yarısı. */
function saveDamage(state: BattleState, actor: Combatant, target: Combatant, label: string, ability: 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha',
  dc: number, dice: string, damageType: string, halfOnSave: boolean, rng: Rng): BattleEvent {
  // Görev AS1a (77+): alt soyun hasar türü kurtarma dezavantajı (`genis`).
  const save = resolveSave({ extra: saveDice(target, ability), modifier: target.saves[ability], dc, mode: saveMode('normal', target, ability, undefined, { damage: damageType, genis: true }),
    autoFail: (ability === 'str' || ability === 'dex') && autoFailsStrDexSave(target.conditions) }, rollTag(rng, { by: target.id }));
  const d = rollDice(dice, rollTag(rng, { kind: 'damage', by: actor.id }));
  const amount = !save.success ? d.total : halfOnSave ? halfDamage(d.total) : 0;
  const adj = amount > 0 ? adjustDamage(amount, damageType, profileOf(target)) : { amount: 0, note: null };
  const fx = damageEffects(tepkisiBitti(state, target, save.extra), adj.amount, damageType, false, rng, undefined, tekParca(amount, adj.amount, damageType));
  return {
    type: 'save_resolved', actorId: actor.id, targetId: target.id, label, ability, dc, mode: 'normal', reasons: [],
    d20: save.d20?.rolls ?? [], natural: save.d20?.kept ?? null, total: save.total, success: save.success,
    damageRolls: d.rolls, rawDamage: d.total, appliedDamage: adj.amount, damageType, damageNote: adj.note,
    targetHpAfter: fx.hpAfter, effects: fx.effects, conditionsAdded: [], ...(save.extra ? { bonusDice: save.extra } : {}),
  };
}

// ---------------------------------------------------------------- hedef alınma (Redirect Attack, Shield / Magic Missile)

/**
 * Saldırı zarından önce hedefin tepkisi. Redirect Attack (Goblin Boss): yanındaki Small/Medium bir dostuyla yer
 * değiştirir, saldırı ona gider. `spell` verilirse (Magic Missile): o büyüyü kesen tepki (Shield, `blocks`).
 */
export function targetedReactions(state: BattleState, attacker: Combatant, target: Combatant, rng: Rng, spell?: { srd: string; name: string }):
  { events: BattleEvent[]; targetId: string; blocked?: boolean } {
  const none = { events: [], targetId: target.id };
  // Kuyruk K54: dostun yerine saldırıyı üstlenen tepkiler (Tam Zamanında); kayıtlı kancalar.
  if (!spell && target.side !== attacker.side) for (const h of targetHooks) { const r = h(state, attacker, target, rng); if (r) return r; }
  if (!canReact(target) || target.side === attacker.side) return none;
  if (spell) {
    const shield = specsOf(target, ['shield']).find((s) => usable(target, s) && s.blocks?.includes(spell.srd));
    if (!shield) return none;
    const o = option(target, shield);
    const answer = askReaction(rng, { reactorId: target.id, trigger: 'targeted', sourceId: attacker.id, info: { label: spell.name },
      options: [o], suggested: firstAnswer(o) });
    if (!answer) return none;
    const slot = spendSlot(target, shield, answer, 1);
    const mark = { kind: 'shield' as const, by: target.id, ac: shield.acBonus ?? 5, end: 'turnStart' as const, count: 1 };
    return { events: [...slot.events, reactionUsed(target, shield, 'targeted', attacker.id, { mark })], targetId: target.id, blocked: true };
  }
  const spec = specsOf(target, ['redirectAttack']).find((s) => usable(target, s));
  if (!spec) return none;
  const allies = Object.values(state.combatants).filter((c) => c.id !== target.id && c.id !== attacker.id && c.side === target.side
    && c.hp > 0 && !c.civilian && (c.size === 'S' || c.size === 'M') && feetBetween(state, target, c) <= 5 && (!state.map || !!c.pos));
  if (allies.length === 0) return none;
  const best = [...allies].sort((a, b) => b.hp - a.hp)[0] as Combatant;
  const answer = askReaction(rng, { reactorId: target.id, trigger: 'targeted', sourceId: attacker.id,
    options: [{ id: spec.id, name: spec.name, choices: allies.map((c) => ({ id: c.id, label: c.name })) }],
    suggested: { option: spec.id, choice: best.id } });
  const ally = answer?.choice ? state.combatants[answer.choice] : undefined;
  if (!ally) return none;
  return { events: [reactionUsed(target, spec, 'targeted', attacker.id), { type: 'swapped', actorId: target.id, otherId: ally.id }], targetId: ally.id };
}

// ---------------------------------------------------------------- hasar alınca (Hellish Rebuke, Retaliation)


/** GLARGIN-MIDE (229+): çalışan büyünün ipucu (bu yapanınki). */
const buyuIpucu = (yapan: string | undefined) => { const b = suregidenBuyu(); return b && b.yapan === yapan ? { ad: b.ad, secim: b.secim } : undefined; };

/**
 * Hasar alan yaratığın tepkisi (hasar uygulandıktan sonra, ayaktaysa): Hellish Rebuke (60 ft içindeki, gördüğü
 * hasar verene DEX save, 2d10 fire + slot başına 1d10) ya da Retaliation (5 ft içindekine bir yakın dövüş saldırısı).
 */
export function damagedReactions(state: BattleState, victimId: string, sourceId: string, rng: Rng): BattleEvent[] {
  const v = state.combatants[victimId];
  const src = state.combatants[sourceId];
  // Görev BAGISIK-TEPKI (183+): büyü seviyesine bağışık yaratık bu büyüden hasar almadı (hasarı komut sonunda düşer): tepki yok.
  const seviye = src && tepki183On(state) ? buyuSeviyesi(src.id) : null;
  if (seviye !== null && (spellImmuneTo(state, v, src?.side, seviye) || yutulur(state, v, src?.id, seviye, buyuIpucu(src?.id)))) return [];
  // Kuyruk 19 (srdK19): Giant Octopus Ink Cloud (hasar alınca; `monsterAbilities.ts` kaydeder).
  if (hookSlots.ink && v && v.hp > 0 && globalRule(state, 'srdK19')) {
    const ink = hookSlots.ink(state, victimId, 'damaged', rng);
    if (ink.length) return ink;
  }
  if (!canReact(v) || !src || src.hp <= 0 || src.side === v.side) return [];
  const specs: ReactionSpec[] = [];
  for (const r of specsOf(v, ['rebuke', 'retaliate', 'thunder'])) {
    if (!usable(v, r)) continue;
    const d = feetBetween(state, v, src);
    if ((r.kind === 'rebuke' || r.kind === 'thunder') && d <= (r.rangeFt ?? 60) && sees(state, v, src)) specs.push(r);
    if (r.kind === 'retaliate' && d <= 5 && hookSlots.strikes?.can(state, v.id, src.id)) specs.push(r);
  }
  if (specs.length === 0) return [];
  const yapan = (s: ReactionSpec) => bagisigaKarsi(state, v, s, 1, src);
  const options = specs.map((s) => optionFor(state, yapan(s), s, 1, src));
  const answer = askReaction(rng, { reactorId: v.id, trigger: 'damaged', sourceId: src.id, options, suggested: options.map(firstAnswer).find((a) => a) ?? null });
  const spec = answer ? specs.find((s) => s.id === answer.option) : undefined;
  if (!spec) return [];
  const events: BattleEvent[] = [];
  if (spec.kind === 'rebuke') {
    const slot = spendSlot(yapan(spec), spec, answer, 1);
    events.push(...slot.events, reactionUsed(yapan(spec), spec, 'damaged', src.id));
    const extra = Math.max(0, slot.level - 1);
    const dc = (spec.dc ?? v.spellSaveDc ?? 10) + buyuEk(v, 'buyuDc') + hedefDcEk(v, src);
    // 174+: hedefli hasarlı büyü: Sanctuary türü koruma (tepki ve slot harcanmış kalır).
    // Görev UC-ALT-SINIF (228+): Glargin tepki büyüsünü de yutar; sığmazsa büyü işler, ardından bayılır.
    const y = yut(state, src, v.id, slot.level, spec.name, buyuIzi(v.id));
    if (y && !y.tasti) return [...events, ...y.events];
    events.push(...korumaliVurus(state, v.id, src.id, rng, (_id, z) => [saveDamage(state, v, src, spec.name, spec.save ?? 'dex', dc, `${2 + extra}d10`, 'fire', true, z)], { buyu: spec.name }), ...(y?.events ?? []));
    return events;
  }
  // Görev K3: Storm's Thunder: hasar verene zar kadar hasar (saldırı ya da save yok).
  if (spec.kind === 'thunder') {
    events.push(reactionUsed(v, spec, 'damaged', src.id));
    const type = spec.damageType ?? 'thunder';
    const d = rollDice(spec.dice ?? '1d8', rollTag(rng, { kind: 'damage', by: v.id }));
    const adj = adjustDamage(d.total, type, damageProfile(src));
    const fx = damageEffects(src, adj.amount, type, false, rng, undefined, tekParca(d.total, adj.amount, type));
    events.push({ type: 'extra_damage', actorId: v.id, targetId: src.id, label: spec.name, rolls: d.rolls, raw: d.total, applied: adj.amount,
      damageType: type, damageNote: adj.note, targetHpAfter: fx.hpAfter, effects: fx.effects });
    return events;
  }
  events.push(reactionUsed(v, spec, 'damaged', src.id));
  const after = applyEvents(state, events);
  events.push(...(hookSlots.strikes?.strike(after, v.id, src.id, rng) ?? []));
  return events;
}

// ---------------------------------------------------------------- büyü yapılırken (Counterspell)

/**
 * Counterspell (SRD 5.2.1): 60 ft içinde büyü yapan gördüğü yaratığı durdurmaya çalışır; büyücü CON save yapar,
 * başarısızsa büyü boşa gider (eylemi harcanır, slotu harcanmaz). Canavarlarda Protective Magic havuzuyla.
 */
export function counterspellCheck(state: BattleState, caster: Combatant, spellName: string, spellLevel: number, rng: Rng, ilk = false):
  { countered: boolean; events: BattleEvent[] } {
  const events: BattleEvent[] = [];
  let current = state;
  for (const id of state.order) {
    const r = current.combatants[id];
    if (!canReact(r) || r.side === caster.side) continue;
    const spec = specsOf(r, ['counterspell']).find((s) => usable(r, s, 3));
    if (!spec || feetBetween(current, r, caster) > (spec.rangeFt ?? 60) || !sees(current, r, caster)) continue;
    // Mekanik matris B03 (sürüm 83+): SRD 5.2.1 Counterspell "when you see a creature … casting a spell": görünmez büyücü
    // (See Invisibility, açığa çıkma, Blindsight/Truesight yoksa) görülmez, tepki yok. 82 ve altı aynen.
    if (matrisOn(current) && !canSeeTarget(current, r, caster)) continue;
    const yapan = bagisigaKarsi(current, r, spec, 3, caster);
    const o = optionFor(current, yapan, spec, 3, caster);
    // Öneri: slotlu büyüleri durdur (cantrip'e değmez). 184+: bağışıklık daha yüksek slot istiyorsa yalnız o slota değen büyüyü.
    const oneri = firstAnswer(o);
    const deger = !tepki184On(current) || !spellImmuneTo(current, caster, r.side, 3) || Number(oneri?.choice ?? slotLevels(yapan, spec, 3)[0] ?? 3) <= (buyuSeviyesi(caster.id) ?? spellLevel);
    const answer = askReaction(rng, { reactorId: r.id, trigger: 'cast', sourceId: caster.id, info: { spell: spellName, level: spellLevel },
      options: [o], suggested: spellLevel >= 1 && deger ? oneri : null });
    if (!answer) continue;
    const slot = spendSlot(yapan, spec, answer, 3);
    events.push(...slot.events, reactionUsed(yapan, spec, 'cast', caster.id));
    // Görev UC-ALT-SINIF (228+): Glargin'e yapılan Counterspell yutulur (tepki ve slot harcanır), büyüsü sürer.
    const yk = buyuTepkisi(spec) ? yut(current, caster, r.id, Math.max(3, slot.level), spec.name, buyuIzi(r.id)) : null;
    if (yk) events.push(...yk.events);
    if (yk && !yk.tasti) { current = applyEvents(state, events); continue; }
    const ability = spec.save ?? 'con';
    const dc = (spec.dc ?? r.spellSaveDc ?? 10) + buyuEk(r, 'buyuDc') + hedefDcEk(r, caster);
    const save = resolveSave({ extra: saveDice(caster, ability), modifier: caster.saves[ability], dc, mode: saveMode('normal', caster, ability) }, rollTag(rng, { by: caster.id }));
    events.push({
      type: 'save_resolved', actorId: r.id, targetId: caster.id, label: spec.name, ability, dc, mode: 'normal', reasons: [],
      d20: save.d20?.rolls ?? [], natural: save.d20?.kept ?? null, total: save.total, success: save.success,
      damageRolls: [], rawDamage: 0, appliedDamage: 0, damageType: '', damageNote: null, targetHpAfter: caster.hp, effects: [], conditionsAdded: [],
      ...(save.extra ? { bonusDice: save.extra } : {}),
    });
    if (!save.success) return { countered: true, events };
    // Görev YZ-HIZ: `ilk`: yalnız ilk tepki sorulur (yapay zekânın alan denemesi; olaylar uygulanmaz).
    if (ilk) return { countered: false, events };
    current = applyEvents(current, events.slice(-3));
  }
  // Kuyruk P9: büyü yapılırken kayıtlı kancalar (ek paket tepkisi `dusmanBuyuAtiyor`); kancasız savaşta etkisiz.
  for (const h of castHooks) {
    const r = h(applyEvents(state, events), caster, spellName, spellLevel, rng);
    if (!r) continue;
    events.push(...r.events);
    if (r.countered) return { countered: true, events };
  }
  return { countered: false, events };
}


// ---------------------------------------------------------------- düşme (Slow Fall, Feather Fall)

/**
 * Düşme hasarından önce: düşen Slow Fall (hasar 5 × Monk seviyesi azalır) ya da Feather Fall yapabilir; yapmazsa
 * 60 ft içindeki, düşeni gören dostlar Feather Fall yapabilir (hasar yok).
 */
/** Kuyruk K73b: suya düşüşün tepki seçeneği (SRD 5.2.1 Falling). */
export const WATER_LANDING = { id: 'suya-dusus', name: 'Suya düşüş (DC 15)' };

export function fallReactions(state: BattleState, fallerId: string, feet: number, rng: Rng, opts: { water?: boolean } = {}): { events: BattleEvent[]; reduce: number; negate: boolean; name?: string; waterCheck?: boolean } {
  const f = state.combatants[fallerId];
  const none = { events: [], reduce: 0, negate: false };
  if (!f || feet < 10) return none;
  const candidates = [f, ...state.order.map((id) => state.combatants[id] as Combatant).filter((c) => c && c.id !== f.id && c.side === f.side)];
  // Kuyruk K73b (sürüm 63+, SRD 5.2.1 Falling): suya düşen kendi tepkisiyle yüzeye baş ya da ayak üstü girmeyi dener (DC 15
  // Atletizm/Akrobasi; zar `fall.ts`'te). Seçenekler Slow Fall ve kendine Feather Fall ile birlikte; öneri bedava olan: Slow
  // Fall yarı hasardan çok azaltıyorsa o, yoksa suya düşüş. Reddederse dostların Feather Fall'u aşağıda.
  if (opts.water && canReact(f)) {
    const own = (f.reactions ?? []).filter((s) => usable(f, s) && ((s.kind === 'slowFall' && (f.fallReduction ?? 0) > 0) || s.kind === 'featherFall'));
    const options = [...own.map((s) => option(f, s)), WATER_LANDING];
    const half = Math.floor((Math.min(20, Math.floor(feet / 10)) * 3.5) / 2);
    const slow = own.find((s) => s.kind === 'slowFall' && (f.fallReduction ?? 0) >= half);
    const answer = askReaction(rng, { reactorId: f.id, trigger: 'fall', sourceId: f.id, info: { feet }, options,
      suggested: slow ? firstAnswer(option(f, slow)) : { option: WATER_LANDING.id } });
    if (answer?.option === WATER_LANDING.id) return { events: [reactionUsed(f, WATER_LANDING, 'fall', f.id)], reduce: 0, negate: false, name: WATER_LANDING.name, waterCheck: true };
    const spec = answer ? own.find((s) => s.id === answer.option) : undefined;
    if (spec) {
      const slot = spendSlot(f, spec, answer as ReactionAnswer, 1);
      const events = [...slot.events, reactionUsed(f, spec, 'fall', f.id)];
      if (spec.kind === 'slowFall') return { events, reduce: f.fallReduction ?? 0, negate: false, name: spec.name };
      return { events, reduce: 0, negate: true, name: spec.name };
    }
  }
  for (const r of candidates) {
    if (!canReact(r) || (opts.water && r.id === f.id)) continue;
    const specs = (r.reactions ?? []).filter((s) => usable(r, s) && (
      (s.kind === 'slowFall' && r.id === f.id && (f.fallReduction ?? 0) > 0)
      || (s.kind === 'featherFall' && (r.id === f.id || (feetBetween(state, r, f) <= (s.rangeFt ?? 60) && sees(state, r, f))))));
    if (specs.length === 0) continue;
    const options = specs.map((s) => option(r, s));
    // Öneri: bedava Slow Fall, yoksa Feather Fall (yalnızca 20 ft ve üstü düşmede slot harcanır).
    const pick = specs.find((s) => s.kind === 'slowFall') ?? (feet >= 20 ? specs[0] : undefined);
    const answer = askReaction(rng, { reactorId: r.id, trigger: 'fall', sourceId: f.id, info: { feet },
      options, suggested: pick ? firstAnswer(option(r, pick)) : null });
    const spec = answer ? specs.find((s) => s.id === answer.option) : undefined;
    if (!spec) continue;
    const slot = spendSlot(r, spec, answer, 1);
    const events = [...slot.events, reactionUsed(r, spec, 'fall', f.id)];
    if (spec.kind === 'slowFall') return { events, reduce: f.fallReduction ?? 0, negate: false, name: spec.name };
    return { events, reduce: 0, negate: true, name: spec.name };
  }
  return none;
}

// ---------------------------------------------------------------- tur başı (Unnerving Gaze), Recharge

/**
 * Sırası gelen yaratık, onu gören bir düşmanın `gaze` tepkisi menzilindeyse (Chain Devil, 30 ft): WIS save; başarısızsa
 * turunun sonuna dek durum (Frightened), başarılıysa o tepkiye bağışık (`Immune:<tepki>:<sahibi>`).
 */
export function turnStartReactions(state: BattleState, actorId: string, rng: Rng): BattleEvent[] {
  const a = state.combatants[actorId];
  if (!a || a.hp <= 0) return [];
  const events: BattleEvent[] = [];
  for (const id of state.order) {
    const r = state.combatants[id];
    if (!canReact(r) || r.side === a.side) continue;
    const spec = specsOf(r, ['gaze']).find((s) => usable(r, s));
    if (!spec || a.conditions.includes(`Immune:${spec.id}:${r.id}`)) continue;
    if (feetBetween(state, r, a) > (spec.rangeFt ?? 30) || !sees(state, r, a) || !sees(state, a, r)) continue;
    const o = { id: spec.id, name: spec.name };
    if (!askReaction(rng, { reactorId: r.id, trigger: 'turnStart', sourceId: a.id, options: [o], suggested: { option: o.id } })) continue;
    events.push(reactionUsed(r, spec, 'turnStart', a.id));
    const ability = spec.save ?? 'wis';
    const dc = spec.dc ?? 10;
    const condition = spec.condition ?? 'Frightened';
    const save = resolveSave({ extra: saveDice(a, ability), modifier: a.saves[ability], dc, mode: saveMode('normal', a, ability, undefined, { against: [condition], genis: true }), ...saveVs(a, [condition]) }, rollTag(rng, { by: a.id }));
    const added = !save.success && !a.conditions.includes(condition) ? [condition] : [];
    events.push({
      type: 'save_resolved', actorId: r.id, targetId: a.id, label: spec.name, ability, dc, mode: 'normal', reasons: [],
      d20: save.d20?.rolls ?? [], natural: save.d20?.kept ?? null, total: save.total, success: save.success,
      damageRolls: [], rawDamage: 0, appliedDamage: 0, damageType: '', damageNote: null, targetHpAfter: a.hp, effects: [], conditionsAdded: added,
      ...(save.extra ? { bonusDice: save.extra } : {}),
    });
    if (added.length) events.push(timedCondition(state, a.id, { condition, owner: 'target', end: 'turnEnd' }, r.id, spec.name));
    else if (save.success) events.push({ type: 'condition_changed', targetId: a.id, condition: `Immune:${spec.id}:${r.id}`, present: true, reason: spec.name });
    break;
  }
  return events;
}

/** Recharge'lı tepkilerin tur başı zarı (Deflect Missile, Recharge 5–6). */
export function reactionRechargeEvents(c: Combatant, rng: Rng): BattleEvent[] {
  return (c.reactionSpent ?? []).map((id) => {
    const need = c.reactions?.find((r) => r.id === id)?.recharge ?? 6;
    const d6 = rollDie(6, rollTag(rng, { kind: 'recharge', by: c.id }));
    return { type: 'reaction_recharged', actorId: c.id, reaction: id, d6, recharged: d6 >= need } as BattleEvent;
  });
}

// ---------------------------------------------------------------- fırsat saldırısı kararı

/** Fırsat saldırısı yapılsın mı (oyuncuya sorulabilir; öneri: her zaman). */
export function askOpportunity(o: Combatant, moverId: string, rng: Rng, cunning: CunningOption[] = []): false | { cunning?: CunningOption[] } {
  const opt = { id: OPPORTUNITY, name: 'Opportunity Attack' };
  // Görev B95-B (97+, SRD 5.2.1 s. 63 Cunning Strike "When you deal Sneak Attack damage"): fırsat saldırısında da tek seçenekli
  // Cunning Strike seçilebilir (`cunning`: çağıranın verdiği uygun seçenekler; öneri seçeneksiz, yapay zekânın seçimi ertelendi).
  const extra = cunning.map((x) => ({ id: `${OPPORTUNITY}:cunning:${x}`, name: `Opportunity Attack + Cunning Strike (${x})` }));
  const a = askReaction(rng, { reactorId: o.id, trigger: 'leave', sourceId: moverId, options: [opt, ...extra], suggested: { option: OPPORTUNITY } });
  if (a === null) return false;
  const pick = a.option.startsWith(`${OPPORTUNITY}:cunning:`) ? a.option.slice(`${OPPORTUNITY}:cunning:`.length) as CunningOption : null;
  return pick ? { cunning: [pick] } : {};
}
