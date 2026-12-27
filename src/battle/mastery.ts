/**
 * Silah ustalığı etkileri savaşta (Weapon Mastery, SRD 5.2.1). Saldırı çözüldükten sonra seçeneğin
 * `mastery` alanına göre otomatik uygulanır; etkiler mevcut sistemleri kullanır:
 * - Cleave: isabette ilk hedefin 5 ft yakınındaki ve erişimdeki ikinci düşmana ek saldırı (turda bir kez).
 * - Graze: ıskada yetenek değiştiricisi kadar hasar.
 * - Push: isabette 10 ft uzağa itme (`pushAwayEvents`; en çok Large). Yakın dövüşte eylemin son saldırısında.
 * - Sap / Slow / Vex: süreli işaret (`Combatant.marks`); süre tur başı/sonu sayacıyla reducer'da düşer.
 * - Topple: CON save, başarısızsa Prone (`condition_changed`).
 * Nick saldırıya değil yan el ek saldırısının ekonomisine etki eder (`economy.ts` `offhand_attack`, Görev P1).
 * Parametreler `data/class-features.json` "masteries"ten.
 */
import { tekParca } from './elmasKabuk';
import { adjacent3D, k73bOn } from './adjacency';
import { saveDice } from './effectDice';
import { resolveSave } from '../rules/attack';
import { askChoice } from '../rules/choice';
import type { MasteryId } from '../data';
import { autoFailsStrDexSave } from '../rules/conditions';
import { adjustDamage } from '../rules/damage';
import { rollTag, type Rng } from '../rules/dice';
import { distance } from '../rules/hex';
import { masteryMechanic } from '../rules/mastery';
import type { ModeSource } from '../rules/modes';
import { isTargetable, damageProfile } from './common';
import { heightOf } from './cover';
import { damageEffects } from './damage-effects';
import { saveMode } from './durations';
import { actionAttacks, turnKey } from './economy';
import { pushAwayEvents, sizeRank } from './forced';
import { globalRule } from './ruleControl';
import { checkReach, optionReach } from './range';
import { applyEvents } from './reduce';
import type { AttackOption, BattleEvent, BattleState, Combatant, MasteryMark } from './types';
import { hiddenTo } from './k74Surum';
import { te99On } from './te99Surum';
import { adjacentFt } from '../rules/hexScale';

const profileOf = (c: Combatant) => damageProfile(c);
const alive = (c: Combatant | undefined): c is Combatant => !!c && c.hp > 0 && isTargetable(c);
const isOwnTurn = (state: BattleState, id: string) => state.order[state.turnIndex] === id;

/**
 * Saldırı zarına işaretlerden gelen avantaj/dezavantaj ve kullanılıp kalkan işaretler. Sap: saldıranın
 * bir sonraki saldırısı dezavantajlı. Vex: saldıranın işaretli hedefe bir sonraki saldırısı avantajlı.
 * Kalkma olayları saldırıdan önce gelir (aynı saldırının koyduğu yeni işaret silinmesin).
 */
export function markSources(actor: Combatant, target: Combatant, option?: AttackOption): { sources: ModeSource[]; used: BattleEvent[] } {
  const sources: ModeSource[] = [];
  const used: BattleEvent[] = [];
  // Reckless Attack: kendi STR saldırıları avantajlı; Reckless olana yapılan saldırılar avantajlı (işaret kalkmaz).
  if (option?.ability === 'str' && !option.spell && (actor.marks ?? []).some((m) => m.kind === 'reckless')) {
    sources.push({ effect: 'advantage', reason: 'Reckless Attack' });
  }
  if ((target.marks ?? []).some((m) => m.kind === 'reckless')) sources.push({ effect: 'advantage', reason: 'Reckless Attack (hedef)' });
  // Multiattack Defense (Görev F): hedefe bu tur isabet ettiyse diğer saldırıları dezavantajlı.
  if ((target.marks ?? []).some((m) => m.kind === 'mdefense' && m.targetId === actor.id)) sources.push({ effect: 'disadvantage', reason: 'Multiattack Defense' });
  for (const m of actor.marks ?? []) {
    if (m.kind === 'sap') {
      sources.push({ effect: 'disadvantage', reason: 'Sap' });
      used.push({ type: 'mastery_mark_used', holderId: actor.id, kind: 'sap', by: m.by });
    }
    // Studied Attacks (Görev F): ıskaladığı yaratığa bir sonraki saldırısı avantajlı; kullanılınca kalkar.
    if (m.kind === 'studied' && m.targetId === target.id) {
      sources.push({ effect: 'advantage', reason: 'Studied Attacks' });
      used.push({ type: 'mastery_mark_used', holderId: actor.id, kind: 'studied', by: m.by, targetId: target.id });
    }
    if (m.kind === 'vex' && m.targetId === target.id) {
      sources.push({ effect: 'advantage', reason: 'Vex' });
      used.push({ type: 'mastery_mark_used', holderId: actor.id, kind: 'vex', by: m.by, targetId: target.id });
    }
  }
  return { sources, used };
}

type Attack = (state: BattleState, actor: Combatant, target: Combatant, option: AttackOption, /** Yeni hedef adayları (174+, koruma). */ adaylar?: string[]) => BattleEvent[];

/** Cleave'in ikinci hedefi adayları: ilk hedefin 5 ft yakınında, erişimde; en az HP'li düşman önce (eşitse sırada önce gelen). */
function cleaveTargets(state: BattleState, actor: Combatant, first: Combatant, option: AttackOption): Combatant[] {
  return state.order
    .map((id) => state.combatants[id])
    .filter((c): c is Combatant => alive(c) && c.id !== first.id && c.id !== actor.id && c.side !== actor.side && !c.civilian && !hiddenTo(state, actor, c))
    .filter((c) => (state.map
      // Kuyruk K73b (sürüm 63+): 3B bitişiklik.
      ? !!c.pos && !!first.pos && (k73bOn(state) ? adjacent3D(state, c, first) : adjacentFt(distance(c.pos, first.pos), state))
      : heightOf(state, c) === heightOf(state, first)))
    .filter((c) => checkReach(state, actor, c, optionReach(option)).ok)
    .sort((a, b) => a.hp - b.hp);
}

/** Cleave hasarı: yetenek değiştiricisi eklenmez (negatifse eklenir). */
function cleaveDamage(option: AttackOption): string {
  const base = option.weaponDamage ?? option.damage;
  const mod = option.abilityMod ?? 0;
  return mod < 0 ? `${base}${mod}` : base;
}

/** Bu saldırı Attack eyleminin son saldırısı mı (yakın dövüşte Push buna bakar). */
function lastAttackOfAction(actor: Combatant, option: AttackOption): boolean {
  const left = actor.economy.attacksLeft > 0 ? actor.economy.attacksLeft - 1 : actionAttacks(actor, !!option.pact) - 1;
  return left <= 0;
}

/**
 * Saldırının ustalık olayları. `state` saldırı olayı uygulanmış durum; `before` saldırıdan önceki saldıran
 * (eylem ekonomisi için). Olay yoksa boş liste.
 */
export function masteryEvents(
  state: BattleState, before: Combatant, targetId: string, option: AttackOption,
  hit: { hit: boolean; appliedDamage: number; opportunity: boolean }, rng: Rng, attack: Attack,
): BattleEvent[] {
  // Görev KATALOG-GUC (218+, `silahOzelligi.ustalikSec`): isabette ustalıklardan biri seçilir; seçilen Push sorulmadan iter.
  if (option.masterySec) {
    const { masterySec, ...kalan } = option;
    const t = state.combatants[targetId];
    if (!hit.hit || !alive(t)) return [];
    const iter = sizeRank(t.size) <= sizeRank(masteryMechanic('push')?.maxSize ?? 'L');
    const sec = askChoice(rng, { actorId: before.id, label: option.label, sourceId: targetId, options: masterySec.map((m) => ({ id: m, label: m === 'push' ? 'Push (10 ft)' : 'Topple' })),
      suggested: iter && t.conditions.includes('Prone') ? 'push' : 'topple' });
    return sec ? masteryEvents(state, before, targetId, { ...kalan, mastery: sec as MasteryId, secildi: true }, hit, rng, attack) : [];
  }
  const id = option.mastery;
  const mech = id ? masteryMechanic(id) : undefined;
  const actor = state.combatants[before.id];
  const target = state.combatants[targetId];
  if (!id || !mech || mech.status === 'missing' || !actor || !target) return [];
  const base = { type: 'mastery_applied' as const, actorId: actor.id, targetId, mastery: id, label: option.label };
  const markEvent = (holderId: string, mark: MasteryMark): BattleEvent => ({ ...base, mark: { holderId, mark } });
  const damaged = hit.hit && hit.appliedDamage > 0;

  switch (id) {
    case 'graze': {
      if (hit.hit || !isTargetable(target)) return [];
      const amount = Math.max(0, option.abilityMod ?? 0);
      if (amount === 0) return [];
      const type = option.damageType ?? '';
      const adj = adjustDamage(amount, type, profileOf(target));
      const fx = damageEffects(target, adj.amount, type, false, rng, undefined, tekParca(amount, adj.amount, type));
      return [{ ...base, damage: { raw: amount, applied: adj.amount, type, note: adj.note }, hpAfter: fx.hpAfter, effects: fx.effects }];
    }
    case 'cleave': {
      if (!hit.hit || option.ranged || actor.cleaveTurn === turnKey(state)) return [];
      const seconds = cleaveTargets(state, actor, target, option);
      const second = seconds[0];
      if (!second) return [];
      const mark: BattleEvent = { ...base, targetId: second.id, turn: turnKey(state) };
      const after = applyEvents(state, [mark]);
      const swing = { ...option, damage: cleaveDamage(option), label: `${option.label} (Cleave)` };
      delete swing.mastery;
      return [mark, ...attack(after, after.combatants[actor.id] as Combatant, after.combatants[second.id] as Combatant, swing, seconds.map((c) => c.id))];
    }
    case 'push': {
      if (!hit.hit || !alive(target) || !state.map || !actor.pos || !target.pos) return [];
      if (sizeRank(target.size) > sizeRank(mech.maxSize ?? 'L')) return [];
      // Kuyruk 19: oyuncu seçimi (`pushChoice`; sürüm 16 anahtarı). Seçim yoksa eski kural: yakın dövüşte son saldırıda.
      const choice = globalRule(state, 'pushChoice') ? option.pushChoice : undefined;
      if (choice === 'skip') return [];
      if (choice !== 'push' && !option.secildi && !option.ranged && !hit.opportunity && !lastAttackOfAction(before, option)) return [];
      // Görev TE99 (99+, SRD "up to 10 feet"): oyuncunun seçtiği mesafe (5 ya da 10 ft).
      const feet = te99On(state) && option.pushFeet ? Math.min(option.pushFeet, mech.feet ?? 10) : mech.feet ?? 10;
      const pushed = pushAwayEvents(state, actor.pos, target.id, feet, actor.id, rng);
      return pushed.length > 0 ? [base, ...pushed] : [];
    }
    case 'sap':
      return hit.hit && alive(target) ? [markEvent(target.id, { kind: 'sap', by: actor.id, end: 'turnStart', count: 1 })] : [];
    case 'slow':
      return damaged && alive(target)
        ? [markEvent(target.id, { kind: 'slow', by: actor.id, end: 'turnStart', count: 1, feet: mech.feet ?? 10 })]
        : [];
    case 'vex':
      return damaged && alive(target)
        ? [markEvent(actor.id, { kind: 'vex', by: actor.id, targetId: target.id, end: 'turnEnd', count: isOwnTurn(state, actor.id) ? 2 : 1 })]
        : [];
    case 'topple': {
      if (!hit.hit || !alive(target)) return [];
      const ability = mech.save ?? 'con';
      const dc = option.masteryDc ?? 8;
      const r = resolveSave({
        extra: saveDice(target, ability), modifier: target.saves[ability], dc, mode: saveMode('normal', target, ability, undefined, { against: ['Prone'] }),
        autoFail: (ability === 'str' || ability === 'dex') && autoFailsStrDexSave(target.conditions),
      }, rollTag(rng, { by: target.id }));
      const save = { ability, dc, d20: r.d20?.rolls ?? [], natural: r.d20?.kept ?? null, total: r.total, success: r.success };
      const prone: BattleEvent[] = !r.success && !target.conditions.includes('Prone')
        ? [{ type: 'condition_changed', targetId: target.id, condition: 'Prone', present: true, reason: 'Topple' }]
        : [];
      return [{ ...base, save, ...(r.extra ? { bonusDice: r.extra } : {}) }, ...prone];
    }
    default:
      return [];
  }
}
