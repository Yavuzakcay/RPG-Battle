/**
 * Savaşta sarf eşyası (SRD 5.2.1; veri `data/items.json` `use`). Envanter savaşçıda `consumables` (adet); olay
 * `item_used` adedi azaltır. Türler:
 * - `heal` (Kuyruk 43): iksir, bonus eylem, kendine ya da 5 ft içindeki dosta iyileşme.
 * - `effect` (Kuyruk 19): içilen/uygulanan iksir ya da Antitoxin: süreli etki, geçici HP ya da (Potion of Poison) hasar.
 *   Görev SRD-TAMAMLAMA-1 (106+): etkideki `cureOnCast` durumları hemen kalkar (Elixir of Health, Potion of Vitality; büyü
 *   yolundaki gibi), `use.cureExhaustion` bütün Exhaustion seviyelerini kaldırır; yalnız `cureOnCast` taşıyan etki eklenmez.
 * - `throw` (Kuyruk 19): Attack eyleminde bir saldırının yerine fırlatma (Acid, Alchemist's Fire, Holy Water, Net):
 *   hedef save (DC 8 + DEX + PB ya da sabit), hasar/durum, yanma (`ongoing`), ağdan kurtulma (`escapeCheck`).
 * - `zehir` (Görev SRD-KALAN, `zehir.ts`): SRD örnek zehirleri: `throw` solunan, `coat` yara zehri.
 * - `coat` (Kuyruk 19): Basic Poison: sonraki isabetlere ek hasar (1 dakika ya da hasar verene dek).
 * Kuyruk 19 eklentileri `srdK19` Game Master anahtarına bağlı.
 */
import { boyutluEtki, darNotu } from './boyut';
import { tekParca } from './elmasKabuk';
import { healRoll } from './healMax';
import { items } from '../data';
import { resolveSave } from '../rules/attack';
import { adjustDamage } from '../rules/damage';
import { rollDice, rollTag, type Rng } from '../rules/dice';
import { damageProfile, fail, finish, isTargetable, type CommandResult } from './common';
import { damageEffects } from './damage-effects';
import { tepkisiBitti } from './metinSonSurum';
import { saveMode } from './durations';
import { saveDice } from './effectDice';
import { globalRule } from './ruleControl';
import { kullanimAt } from './esya205';
import { ruleVersion } from './ruleVersion';
import type { ActiveEffect, BattleEvent, BattleState, Combatant } from './types';
import { saveVs } from './te99Surum';
import { te99On } from './te99Surum';
import { srd106On } from './srd106Surum';
import { hexToFt } from '../rules/hexScale';
import { uzak166 } from './mesafe166';
import { applyEvents } from './reduce';
import { zehirEvents } from './zehir';

/** Kullanılabilecek sarf eşyaları (adı, adedi). */
export function consumablesOf(c: Combatant): Array<{ id: string; name: string; count: number }> {
  return Object.entries(c.consumables ?? {}).filter(([, n]) => n > 0)
    .map(([id, count]) => ({ id, name: items.find((i) => i.id === id)?.name ?? id, count }));
}

/** Eşya bu hedefe kullanılabilir mi (sorun yoksa null). */
export function useItemProblem(state: BattleState, actor: Combatant, itemId: string, targetId: string, /** Görev OYUNCU-HEDEF-DOST */ cross = false): string | null {
  const it = items.find((i) => i.id === itemId);
  if (!it?.use) return 'Bu eşya savaşta kullanılmaz.';
  if ((actor.consumables?.[itemId] ?? 0) <= 0) return `${it.name} kalmadı.`;
  const u = it.use;
  if (u.kind !== 'heal' && !globalRule(state, 'srdK19')) return `${it.name} bu kural sürümünde ya da Game Master ayarında kullanılmaz.`;
  const t = state.combatants[targetId];
  if (!t || t.life === 'dead' || t.summon?.gone) return 'Hedef yok.';
  if (u.kind === 'throw') {
    // Görev OYUNCU-HEDEF-DOST: onaylı dost hedefe de (SRD "a creature").
    if (t.side === actor.side && !cross) return 'Fırlatma bir düşmana.';
    if (!isTargetable(t)) return 'Hedef alınamaz.';
    if (state.map && (!t.pos || !actor.pos || hexToFt(uzak166(state, t, actor), state) > u.rangeFt)) return `Hedef ${u.rangeFt} ft içinde olmalı.`;
    return null;
  }
  if (u.kind === 'coat') return t.id === actor.id ? null : 'Silahını zehirlemek için kendini seç.';
  // Görev OYUNCU-HEDEF-DOST: iksir "administer it to another creature" (onaylı karşı taraf da).
  if (t.side !== actor.side && !cross) return 'Yalnızca kendine ya da bir dosta.';
  if (t.id !== actor.id && state.map && (!t.pos || !actor.pos || hexToFt(uzak166(state, t, actor), state) > u.reachFt)) return `Hedef ${u.reachFt} ft içinde olmalı.`;
  return null;
}

export function executeUseItem(state: BattleState, actor: Combatant, itemId: string, targetId: string, rng: Rng, cross = false): CommandResult {
  const why = useItemProblem(state, actor, itemId, targetId, cross);
  if (why) return fail(why);
  const it = items.find((i) => i.id === itemId)!;
  const u = kullanimAt(it, ruleVersion(state))!;
  const t = state.combatants[targetId] as Combatant;
  const events: BattleEvent[] = [{ type: 'item_used', actorId: actor.id, itemId, name: it.name, targetId, left: (actor.consumables?.[itemId] ?? 1) - 1 }];
  if (u.kind === 'heal') {
    const roll = { total: healRoll(state, t, u.dice, rng, actor.id) };
    const amount = Math.max(0, Math.min(roll.total, t.maxHp - t.hp));
    events.push({ type: 'healed', actorId: actor.id, targetId, label: it.name, amount, targetHpAfter: t.hp + amount });
    return finish(state, events);
  }
  if (u.kind === 'coat') {
    events.push({ type: 'effect_added', targetId: actor.id, effect: { id: `item:${itemId}`, name: it.name, sourceId: actor.id, ...(u.zehir ? {} : { until: state.round + u.rounds - 1 }),
      coated: { dice: u.dice, type: u.damageType, ...(u.kalici ? { kalici: true as const } : {}), ...(u.yavas ? { yavas: u.yavas } : {}), ...(u.zehir ? { zehir: u.zehir } : {}) }, icon: '🧪' } });
    return finish(state, events);
  }
  // Görev BOYUT-GERCEK-2 (190+): Potion of Growth / Diminution boyutu gerçekten değiştirir.
  const boylu = (effect: ActiveEffect): BattleEvent[] => {
    const r = boyutluEtki(state, t, effect);
    return [{ type: 'effect_added', targetId: t.id, effect: r.effect }, ...darNotu(it.name, t.name, r)];
  };
  if (u.kind === 'effect') {
    if (u.damage) {
      // Potion of Poison: içen CON save (başarıda yarı) ve Poisoned.
      // Görev TE99 (99+, SRD 5.2.1 s. 236 "you take 4d6 Poison damage and must succeed on a DC 13 Constitution saving throw or
      // have the Poisoned condition"): hasar her durumda tam; save yalnız Poisoned'ı belirler (Dwarven Resilience avantajıyla).
      const t99 = te99On(state);
      const save = u.save ? resolveSave({ extra: saveDice(t, u.save.ability), modifier: t.saves[u.save.ability], dc: u.save.dc, mode: saveMode('normal', t, u.save.ability, undefined, t99 ? { against: ['Poisoned'] } : undefined), ...saveVs(t, ['Poisoned']) }, rollTag(rng, { by: t.id })) : null;
      const d = rollDice(u.damage, rollTag(rng, { kind: 'damage' }));
      const raw = save?.success && !t99 ? Math.floor(d.total / 2) : d.total;
      const adj = adjustDamage(raw, u.damageType, damageProfile(t));
      const fx = damageEffects(tepkisiBitti(state, t, save?.extra), adj.amount, u.damageType ?? '', false, rng);
      events.push({ type: 'effect_tick', targetId: t.id, effectId: `item:${itemId}`, name: it.name, damageRolls: d.rolls, appliedDamage: adj.amount, damageType: u.damageType ?? '', targetHpAfter: fx.hpAfter, effects: fx.effects });
      if (save?.success) return finish(state, events);
    }
    // METIN-DUZELT PR F (209+, Taş Deri İksiri): geçici can etkiyle biter; daha büyüğü varken içilirse o kalır (bağ yok).
    let effect = u.effect as Partial<ActiveEffect> | undefined;
    if (u.tempHp) {
      const n = rollDice(u.tempHp, rollTag(rng, { by: actor.id, kind: 'heal' })).total;
      events.push({ type: 'temp_hp', targetId: t.id, amount: n, label: it.name });
      if (effect?.e209?.tempSonda && (t.tempHp ?? 0) >= n) { const { tempSonda: _t, ...e209 } = effect.e209; effect = { ...effect, e209 }; }
    }
    if (srd106On(state)) {
      // SRD 5.2.1 s. 220 (Elixir of Health: "the following conditions end on you"), s. 236 (Potion of Vitality: "removes any
      // Exhaustion levels you have and ends the Poisoned condition").
      const { cureOnCast, ...rest } = (effect ?? {}) as { cureOnCast?: string[] } & Record<string, unknown>;
      for (const cond of cureOnCast ?? []) {
        if (t.conditions.includes(cond)) events.push({ type: 'condition_changed', targetId: t.id, condition: cond, present: false, reason: it.name });
      }
      if (u.cureExhaustion && (t.exhaustion ?? 0) > 0) events.push({ type: 'exhaustion_changed', targetId: t.id, level: 0, reason: it.name });
      if (Object.keys(rest).length) {
        events.push(...boylu({ ...(rest as Partial<ActiveEffect>), id: `item:${itemId}`, name: it.name, sourceId: actor.id, until: state.round + u.rounds - 1 }));
      }
      return finish(state, events);
    }
    if (effect) {
      events.push(...boylu({ ...effect, id: `item:${itemId}`, name: it.name, sourceId: actor.id, until: state.round + u.rounds - 1 }));
    }
    return finish(state, events);
  }
  // Görev SRD-KALAN: solunan zehir 5 ft küpü (hedefin yeri) doldurur ve hemen dağılır.
  if (u.zehir) {
    events.push(...zehirEvents(applyEvents(state, events), actor.id, t.id, it.name, itemId, u.zehir, rng));
    return finish(state, events);
  }
  // Fırlatma: save'li hasar/durum.
  const dc = u.dc ?? 8 + actor.modifiers.dex + actor.proficiency;
  const save = resolveSave({ extra: saveDice(t, u.save), modifier: t.saves[u.save], dc, mode: saveMode('normal', t, u.save, actor, { ...(u.damageType ? { damage: u.damageType } : {}), ...(u.grants?.length ? { against: u.grants } : {}), genis: true }), ...saveVs(t, u.grants ?? []) }, rollTag(rng, { by: t.id }));
  const typeOk = !u.vs || u.vs.includes((t.creatureType ?? '').toLowerCase());
  const d = !save.success && u.damage && typeOk ? rollDice(u.damage, rollTag(rng, { kind: 'damage', by: actor.id })) : { rolls: [] as number[], total: 0 };
  const adj = d.total > 0 ? adjustDamage(d.total, u.damageType, damageProfile(t)) : { amount: 0, note: null };
  const fx = damageEffects(tepkisiBitti(state, t, save.extra), adj.amount, u.damageType ?? '', false, rng, undefined, tekParca(d.total, adj.amount, u.damageType));
  events.push({
    type: 'save_resolved', actorId: actor.id, targetId: t.id, label: it.name, ability: u.save, dc, mode: 'normal', reasons: [],
    d20: save.d20?.rolls ?? [], natural: save.d20?.kept ?? null, total: save.total, success: save.success,
    damageRolls: d.rolls, rawDamage: d.total, appliedDamage: adj.amount, damageType: u.damageType ?? '', damageNote: adj.note,
    targetHpAfter: fx.hpAfter, effects: fx.effects, conditionsAdded: [], ...(save.extra ? { bonusDice: save.extra } : {}),
  });
  if (!save.success && fx.hpAfter > 0 && (u.grants?.length || u.burning)) {
    events.push({ type: 'effect_added', targetId: t.id, effect: { id: `item:${itemId}:${actor.id}`, name: it.name, sourceId: actor.id,
      ...(u.grants?.length ? { grants: u.grants } : {}), ...(u.escapeDc ? { escapeCheck: { dc: u.escapeDc } } : {}),
      // Yanma (SRD 5.2.1 Burning): tur başında hasar; DEX save (DC 10) ile söner.
      // Görev TE99 (99+, SRD 5.2.1 s. 178 "As an action, you can extinguish fire on yourself by giving yourself the Prone
      // condition"): save yok, söndürme eylemi (`escape`).
      ...(u.burning ? { ongoing: { dice: u.burning, type: 'fire', save: 'dex', dc: 10, ...(te99On(state) ? { noSave: true, extinguish: true } : {}) } } : {}), icon: u.burning ? '🔥' : '🕸' } });
  }
  return finish(state, events);
}
