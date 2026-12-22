/**
 * Görev KANCA-122 (kural sürümü 122): Cuggul Korucusu (`imza_ciftci`, eski Çiftçi) Savunma Sporu: yakın dövüş isabetiyle hasar
 * alınca tepki + 1 spor (`imzaUrun`); saldıran CON kurtulması (DC 8 + yeterlilik + WIS), başarısızsa sonraki turunun sonuna dek
 * Poisoned (1 tur; imza `sure` 1 ile aynı süre modeli). Sayılar `data/imza.json` pasifinde (`savunmaSporu`). 121 ve altı savaşta
 * hiç çalışmaz. Kayıtla bağlanır (`registerAfterAttack`; döngüsel içe aktarma yok). Saf.
 */
import { tekParca } from './elmasKabuk';
import { byLevel, hasImza, imzaLevelOf, imzaOn, imzaPasifler } from './imzaCore';
import { kanca122On } from './kanca122Surum';
import { canReact, reactionUsed } from './reactions';
import { registerAfterAttack } from './reactionHooks';
import { saveDice } from './effectDice';
import { saveMode } from './durations';
import { effectImmune } from './srdD3';
import { forcedMove } from './motion';
import { sizeRank } from './forced';
import { turnKey } from './economy';
import { damageEffects } from './damage-effects';
import { damageProfile } from './common';
import { saveDamage } from './classTraits';
import { applyEvents } from './reduce';
import { askReaction } from '../rules/reactionChoice';
import { askChoice } from '../rules/choice';
import { resolveSave } from '../rules/attack';
import { adjustDamage } from '../rules/damage';
import { rollDice, rollTag, type RollMode, type Rng } from '../rules/dice';
import type { Ability } from '../rules/abilities';
import { resourceLeft, type ActiveEffect, type BattleEvent, type BattleState, type Combatant, type ExtraDamage } from './types';
import { ftToHex, hexToFt } from '../rules/hexScale';
import { distance } from '../rules/hex';
import { isIncapacitated } from '../rules/conditions';
import { registerKnowsWhere } from './moduleHooks';
import { temizlikOn } from './temizlikSurum';
import { cmpCode } from '../rules/order';

interface SavunmaSporu { kaynak: string; maliyet: number; save: Ability; dc: Ability[]; durum: string; sure: number }
const SPEC = { id: 'imza-savunma-sporu', name: 'Savunma Sporu' };

/** Korucunun Savunma Sporu tanımı (alt sınıf, seviye, sürüm 122+); yoksa null. */
export function defensiveSporeOf(state: BattleState, c: Combatant): SavunmaSporu | null {
  if (!hasImza(c, 'imza_ciftci') || !kanca122On(state) || !imzaOn(state, 'imza_ciftci')) return null;
  const p = imzaPasifler(c).find((x) => x.ozellik === 'defensive-spores' && (state.kuralSurumu ?? 1) >= (x.surumMin ?? 0));
  return (p?.etki.savunmaSporu as SavunmaSporu | undefined) ?? null;
}

const mod = (c: Combatant, a: Ability) => (c.modifiers as Record<string, number>)[a] ?? 0;

export function defensiveSporeEvents(state: BattleState, victimId: string, attackerId: string, rng: Rng): BattleEvent[] {
  const v = state.combatants[victimId];
  const a = state.combatants[attackerId];
  if (!v || !a || v.hp <= 0 || a.hp <= 0 || a.side === v.side || !canReact(v) || imzaLevelOf(v, 'imza_ciftci') < 7) return [];
  const spec = defensiveSporeOf(state, v);
  if (!spec || resourceLeft(v, spec.kaynak) < spec.maliyet) return [];
  // Öneri (yapay zekâ): saldıran zaten zehirli ya da Poisoned'a bağışık değilse.
  const pointless = a.conditions.includes(spec.durum) || effectImmune(state, a, spec.durum, v.id);
  const ans = askReaction(rng, { reactorId: v.id, trigger: 'damaged', sourceId: a.id, info: { label: SPEC.name }, options: [SPEC], suggested: pointless ? null : { option: SPEC.id } });
  if (ans?.option !== SPEC.id) return [];
  const dc = 8 + v.proficiency + Math.max(...spec.dc.map((x) => mod(v, x)));
  const out: BattleEvent[] = [
    { type: 'feature_used', actorId: v.id, feature: spec.kaynak, remaining: resourceLeft(v, spec.kaynak) - spec.maliyet },
    reactionUsed(v, SPEC, 'damaged', a.id),
  ];
  const mode = saveMode('normal', a, spec.save, v, { genis: true });
  const sv = resolveSave({ extra: saveDice(a, spec.save), modifier: a.saves[spec.save], dc, mode }, rollTag(rng, { by: a.id }));
  out.push({ type: 'save_resolved', actorId: v.id, targetId: a.id, label: SPEC.name, ability: spec.save, dc, mode, reasons: [],
    d20: sv.d20?.rolls ?? [], natural: sv.d20?.kept ?? null, total: sv.total, success: sv.success, damageRolls: [], rawDamage: 0, appliedDamage: 0,
    damageType: '', damageNote: null, targetHpAfter: a.hp, conditionsAdded: [], effects: [], ...(sv.extra ? { bonusDice: sv.extra } : {}) });
  if (!sv.success) out.push({ type: 'effect_added', targetId: a.id, effect: { id: `imza:imza_ciftci/defensive-spores:${v.id}`, name: SPEC.name, sourceId: v.id,
    until: state.round + spec.sure, grants: [spec.durum], icon: '🍄' } });
  return out;
}

registerAfterAttack((state, attackerId, targetId, info, rng) => (info.hit && info.melee && info.dealt > 0 ? defensiveSporeEvents(state, targetId, attackerId, rng) : []));

// ------------------------------------------------------------------------------------------------------------------------
// Görev KANCA-122 B3: Dalgıç (`imza_dalgic`, Ranger). Bütün mekanik 122+ savaşta (pasif/eylem `surumMin: 122`; buradaki kapı
// `dalgicOn`). Zıpkın: silah isabeti kancası (`imzaHit` → `harpoonHit`), turda bir (11+: iki, ayrı hedef), ek hasar + tasma
// etkisi (`leash`, merkez Dalgıç, Dalgıç'ın sonraki turunun sonunda biter `endAfterSourceTurn`); aynı anda en çok 1 (11+: 2)
// zıpkınlı hedef (fazlası en eskiden biter). Halatı Çek (`halatEvents`): L ve küçüğü STR kurtulamazsa Dalgıç'a doğru çekilir;
// H ve büyüğüne kurtulma yok, Dalgıç ona doğru çekilir (zorla hareket: fırsat saldırısı yok). Vurgun (15+): çekilen hedefe seçim
// istemiyle (öneri: canı en yüksek çekilen hedef) CON kurtulması, 4d8 kuvvet + Stunned (sonraki turunun sonuna dek) ya da yarı
// hasar. Ağ At (`netEvents`): L ve küçüğüne DEX kurtulması, 10 tur Restrained, eylemle STR (Athletics) kurtulma (`escapeCheck`).
// Sayılar `data/imza.json` pasiflerinde (`zipkin`, `vurgun`) ve eylem parametresinde. Yeni olay türü yok.
// ------------------------------------------------------------------------------------------------------------------------

export const DALGIC = 'imza_dalgic';
interface Zipkin { zar: Record<string, string>; tur: string; tasmaFt: number; hedef: Record<string, number>; cekFt: number; save: Ability; dc: Ability[] }
interface Vurgun { zar: string; tur: string; save: Ability; dc: Ability[] }

const dalgicOn = (state: BattleState, c: Combatant): boolean => hasImza(c, DALGIC) && kanca122On(state) && imzaOn(state, DALGIC);
const pasifOf = (state: BattleState, c: Combatant, ozellik: string): Record<string, unknown> | undefined =>
  dalgicOn(state, c) ? imzaPasifler(c).find((p) => p.ozellik === ozellik && (state.kuralSurumu ?? 1) >= (p.surumMin ?? 0))?.etki : undefined;
const dcOf = (c: Combatant, abs: Ability[]) => 8 + c.proficiency + Math.max(...abs.map((x) => mod(c, x)));
const living = (c: Combatant | undefined): c is Combatant => !!c && c.hp > 0 && c.life !== 'dead' && !c.summon?.gone;
export const harpoonId = (by: string) => `imza:${DALGIC}/harpoon:${by}`;

/** Dalgıç'ın zıpkın tanımı (122+, 3. seviye); yoksa null. */
export const harpoonOf = (state: BattleState, c: Combatant): Zipkin | null => (pasifOf(state, c, 'harpoon')?.zipkin as Zipkin | undefined) ?? null;
/** Bu Dalgıç'ın zıpkınlı hedefleri (yaşayan; en eski önce). */
export function harpoonedBy(state: BattleState, byId: string): Combatant[] {
  return Object.values(state.combatants).filter((c) => living(c) && c.effects?.some((e) => e.id === harpoonId(byId)))
    .sort((a, b) => harpoonFx(a, byId).zipkin!.turn.localeCompare(harpoonFx(b, byId).zipkin!.turn) || a.id.localeCompare(b.id));
}
const harpoonFx = (c: Combatant, byId: string) => c.effects!.find((e) => e.id === harpoonId(byId)) as ActiveEffect;

/** Zıpkın (silah isabeti): ek hasar ve tasma; turda bir (11+: iki ayrı hedef). Uygun değilse null. */
export function harpoonHit(state: BattleState, actor: Combatant, target: Combatant, critical: boolean, rng: Rng): { extras: ExtraDamage[]; after: BattleEvent[] } | null {
  const z = harpoonOf(state, actor);
  if (!z || target.side === actor.side) return null;
  const lvl = imzaLevelOf(actor, DALGIC);
  const cap = byLevel(z.hedef, lvl) ?? 1;
  const turn = turnKey(state);
  const slot = Array.from({ length: cap }, (_, i) => `imza:zipkin#${i + 1}`).find((k) => actor.traitTurns?.[k] !== turn);
  if (!slot) return null;
  const mine = target.effects?.find((e) => e.id === harpoonId(actor.id));
  if (mine?.zipkin?.turn === turn) return null;
  const dice0 = byLevel(z.zar, lvl) ?? '1d6';
  const dice = critical ? dice0.replace(/^(\d+)d/, (_, n: string) => `${Number(n) * 2}d`) : dice0;
  const d = rollDice(dice, rollTag(rng, { kind: 'damage', by: actor.id }));
  const adj = adjustDamage(d.total, z.tur, damageProfile(target));
  const after: BattleEvent[] = [{ type: 'trait_turn', actorId: actor.id, trait: slot, key: turn }];
  if (mine) after.push({ type: 'effect_ended', targetId: target.id, effectId: mine.id, name: mine.name, reason: 'used' });
  const others = harpoonedBy(state, actor.id).filter((c) => c.id !== target.id);
  for (const c of others.slice(0, Math.max(0, others.length - cap + 1))) after.push({ type: 'effect_ended', targetId: c.id, effectId: harpoonId(actor.id), name: 'Zıpkın', reason: 'used' });
  after.push({ type: 'effect_added', targetId: target.id, effect: { id: harpoonId(actor.id), name: 'Zıpkın', sourceId: actor.id,
    leash: { centerId: actor.id, radius: Math.floor(ftToHex(z.tasmaFt, state)) }, endAfterSourceTurn: state.round, until: state.round + 2, zipkin: { by: actor.id, turn }, icon: '🪝' } });
  return { extras: [{ label: 'Zıpkın', rolls: d.rolls, raw: d.total, applied: adj.amount, type: z.tur, note: adj.note }], after };
}

/** Halatı Çek: zıpkınlı hedef yoksa sorun. */
export function halatProblem(state: BattleState, actor: Combatant): string | null {
  if (!harpoonOf(state, actor)) return 'Halatı Çek: bu kural sürümünde yok.';
  return harpoonedBy(state, actor.id).length ? null : 'Zıpkınlı hedef yok (önce bir silah isabetiyle zıpkınla).';
}

const saveEvent = (actor: Combatant, t: Combatant, label: string, ab: Ability, dc: number, sv: ReturnType<typeof resolveSave>, mode: RollMode,
  dmg?: { rolls: number[]; raw: number; applied: number; type: string; note: ExtraDamage['note']; hpAfter: number; effects: BattleEvent[] }): BattleEvent => ({
  type: 'save_resolved', actorId: actor.id, targetId: t.id, label, ability: ab, dc, mode, reasons: [], d20: sv.d20?.rolls ?? [], natural: sv.d20?.kept ?? null,
  total: sv.total, success: sv.success, damageRolls: dmg?.rolls ?? [], rawDamage: dmg?.raw ?? 0, appliedDamage: dmg?.applied ?? 0, damageType: dmg?.type ?? '',
  damageNote: dmg?.note ?? null, targetHpAfter: dmg?.hpAfter ?? t.hp, conditionsAdded: [], effects: (dmg?.effects ?? []) as never, ...(sv.extra ? { bonusDice: sv.extra } : {}) });

/** Halatı Çek (bonus eylem): her zıpkınlı hedef için çekme; 15+ çekilen hedefe Vurgun sorusu. */
export function halatEvents(state: BattleState, actor: Combatant, rng: Rng): BattleEvent[] {
  const z = harpoonOf(state, actor) as Zipkin;
  const dc = dcOf(actor, z.dc);
  const out: BattleEvent[] = [];
  const pulled: string[] = [];
  for (const t0 of harpoonedBy(state, actor.id)) {
    const s = applyEvents(state, out);
    const me = s.combatants[actor.id] as Combatant;
    const t = s.combatants[t0.id] as Combatant;
    if (!living(t) || !me.pos || !t.pos) continue;
    if (sizeRank(t.size) >= sizeRank('H')) {
      // Huge ve büyüğü: kurtulma yok; Dalgıç hedefe doğru çekilir (zorla hareket, fırsat saldırısı yok).
      out.push(...forcedMove(s, me.id, 'pull', z.cekFt, me.id, rng, { origin: t.pos, noCollision: true }));
      continue;
    }
    const mode = saveMode('normal', t, z.save, me, { genis: true });
    const sv = resolveSave({ extra: saveDice(t, z.save), modifier: t.saves[z.save], dc, mode }, rollTag(rng, { by: t.id }));
    out.push(saveEvent(me, t, 'Halatı Çek', z.save, dc, sv, mode));
    if (sv.success) continue;
    out.push(...forcedMove(applyEvents(state, out), t.id, 'pull', z.cekFt, me.id, rng, { origin: me.pos, noCollision: true }));
    pulled.push(t.id);
  }
  out.push(...vurgunEvents(applyEvents(state, out), actor.id, pulled, rng));
  return out;
}

/** Vurgun (15+): çekilen hedeflere (sırayla) seçim istemi; öneri canı en yüksek çekilen hedef. Kaynak `imzaVurgun`. */
function vurgunEvents(state: BattleState, actorId: string, pulled: string[], rng: Rng): BattleEvent[] {
  const me0 = state.combatants[actorId] as Combatant;
  const v = pasifOf(state, me0, 'vurgun')?.vurgun as Vurgun | undefined;
  if (!v || !pulled.length) return [];
  const best = pulled.map((id) => state.combatants[id]).filter(living).sort((a, b) => b.hp - a.hp || cmpCode(a.id, b.id))[0]?.id;
  const out: BattleEvent[] = [];
  for (const id of pulled) {
    const s = applyEvents(state, out);
    const me = s.combatants[actorId] as Combatant;
    const t = s.combatants[id];
    if (!living(t) || resourceLeft(me, 'imzaVurgun') < 1) continue;
    const ans = askChoice(rng, { actorId, label: 'Vurgun', sourceId: id, options: [{ id: 'vurgun', label: 'Vurgun' }], suggested: id === best ? 'vurgun' : null });
    if (ans !== 'vurgun') continue;
    out.push({ type: 'feature_used', actorId, feature: 'imzaVurgun', remaining: resourceLeft(me, 'imzaVurgun') - 1 });
    const dc = dcOf(me, v.dc);
    const mode = saveMode('normal', t, v.save, me, { damage: v.tur, genis: true });
    const sv = resolveSave({ extra: saveDice(t, v.save), modifier: t.saves[v.save], dc, mode }, rollTag(rng, { by: t.id }));
    const d = rollDice(v.zar, rollTag(rng, { kind: 'damage', by: actorId }));
    const amount = saveDamage(t, v.save, sv.success, d.total, true);
    const adj = amount > 0 ? adjustDamage(amount, v.tur, damageProfile(t)) : { amount: 0, note: null };
    const fx = damageEffects(t, adj.amount, v.tur, false, rng, undefined, tekParca(amount, adj.amount, v.tur));
    out.push(saveEvent(me, t, 'Vurgun', v.save, dc, sv, mode, { rolls: d.rolls, raw: d.total, applied: adj.amount, type: v.tur, note: adj.note, hpAfter: fx.hpAfter, effects: fx.effects as never }));
    if (!sv.success && fx.hpAfter > 0 && !effectImmune(s, t, 'Stunned', actorId)) {
      out.push({ type: 'effect_added', targetId: id, effect: { id: `imza:${DALGIC}/vurgun:${actorId}`, name: 'Vurgun', sourceId: actorId,
        grants: ['Stunned'], untilOwnTurnEnd: true, until: s.round + 1, icon: '💫' } });
    }
  }
  return out;
}

/** Ağ At: hedef boyutu (en çok `boyutEnCok`). */
export function netProblem(target: Combatant | undefined, param: Record<string, unknown> | undefined): string | null {
  const cap = String(param?.boyutEnCok ?? 'L') as Combatant['size'];
  return target && sizeRank(target.size) > sizeRank(cap) ? `${target.name} ağ için fazla büyük.` : null;
}

/** Ağ At: DEX kurtulması; başarısızsa `sure` tur Restrained, eylemle STR (Athletics) kurtulma aynı DC. */
export function netEvents(state: BattleState, actor: Combatant, target: Combatant, save: { yetenek: Ability; dc: Ability[] }, param: Record<string, unknown> | undefined, rng: Rng): BattleEvent[] {
  const dc = dcOf(actor, save.dc);
  const mode = saveMode('normal', target, save.yetenek, actor, { genis: true });
  const sv = resolveSave({ extra: saveDice(target, save.yetenek), modifier: target.saves[save.yetenek], dc, mode }, rollTag(rng, { by: target.id }));
  const out: BattleEvent[] = [saveEvent(actor, target, 'Ağ At', save.yetenek, dc, sv, mode)];
  if (!sv.success && !effectImmune(state, target, 'Restrained', actor.id)) {
    out.push({ type: 'effect_added', targetId: target.id, effect: { id: `imza:${DALGIC}/net-cast:${actor.id}`, name: 'Ağ', sourceId: actor.id,
      grants: ['Restrained'], escapeCheck: { dc, skill: 'athletics' }, until: state.round + Number(param?.sure ?? 10), icon: '🕸' } });
  }
  return out;
}

/** Basınca Alışkın: karanlık görüş (yoksa 60 ft, varsa +30 ft). */
export const darkvisionPlusFt = (c: Combatant, p: { yoksa: number; varsa: number }): number => (c.darkvision > 0 ? c.darkvision + p.varsa : p.yoksa);

/**
 * Görev TEMIZLIK-DND (kural sürümü 137): Ağın Sezgisi (Web Sense) tamamlandı: Tremorsense menzilinde (30 ft), Cuggul Korucusu
 * ve hedef zemine değerken (irtifa ≤ 0, süzülme/havada etkisi yok) gizlenmiş yaratığın yeri bilinir (`knowsWhere`, hedef
 * alınabilir; görünmezliğin dezavantajı sürer). Incapacitated iken sezmez. 136 ve altında yalnız Tremorsense (yer altı hedefleme).
 */
export function webSenseKnows(state: Pick<BattleState, 'map' | 'kuralSurumu'> & Partial<Pick<BattleState, 'houseRules' | 'hexFeet'>>, observer: Combatant, target: Combatant): boolean {
  if (!temizlikOn(state) || !hasImza(observer, 'imza_ciftci') || !imzaOn(state as BattleState, 'imza_ciftci')) return false;
  if (!imzaPasifler(observer).some((p) => p.ozellik === 'web-sense') || isIncapacitated(observer.conditions)) return false;
  if (!observer.pos || !target.pos) return false;
  const yerde = (c: Combatant) => (c.altitudeFt ?? 0) <= 0 && !c.effects?.some((e) => e.airborne || e.hover);
  if (!yerde(observer) || !yerde(target)) return false;
  return hexToFt(distance(observer.pos, target.pos), state as BattleState) <= (observer.senses?.tremorsense ?? 0);
}
registerKnowsWhere(webSenseKnows);
