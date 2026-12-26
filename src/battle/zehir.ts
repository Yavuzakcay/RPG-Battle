/**
 * Görev SRD-KALAN: SRD 5.2.1 örnek zehirleri (s. 197–198). Kural eşya verisinde (`data/items-srd.json` `use.zehir`): Injury zehri
 * Basic Poison gibi silaha sürülür (`kaplama209.ts`), Inhaled zehri atılır (`items.ts`). İkisi de aynı etkiyi verir: CON kurtarması,
 * zehir hasarı (`half`: başarıda yarı), süreli durumlar. `baygin`: Poisoned sürdükçe Unconscious (sayıysa kurtarma o kadar farkla
 * tutmayınca); hasar ya da sarsma uyandırır, Poisoned kalır. `sure`: her tur başı yeniden kurtarma (Burnt Othur Fumes). Yutulan ve
 * temas zehirleri savaş dışıdır. Saf.
 */
import { resolveSave } from '../rules/attack';
import { adjustDamage } from '../rules/damage';
import { rollDice, rollTag, type Rng } from '../rules/dice';
import type { ZehirKurali } from '../data/types';
import { damageProfile } from './common';
import { damageEffects } from './damage-effects';
import { tepkisiBitti } from './metinSonSurum';
import { saveMode } from './durations';
import { saveDice } from './effectDice';
import { applyEvents, immuneTo } from './reduce';
import { saveVs } from './te99Surum';
import type { BattleEvent, BattleState, Combatant } from './types';

/** Injury zehri yalnız delici ya da kesici hasarla geçer (SRD "takes Piercing or Slashing damage"). */
export const yaraAcar = (damageType: string | undefined): boolean => /piercing|slashing/i.test(damageType ?? '');

/** Zehre maruz kalan yaratığın olayları. `id`: süren etki kimliğinin kökü (aynı zehir üst üste binmez). */
export function zehirEvents(state: BattleState, actorId: string, targetId: string, name: string, id: string, z: ZehirKurali, rng: Rng): BattleEvent[] {
  const t = state.combatants[targetId] as Combatant | undefined;
  if (!t || t.hp <= 0) return [];
  const against = z.grants ?? [];
  const save = resolveSave({ extra: saveDice(t, 'con'), modifier: t.saves.con, dc: z.dc,
    mode: saveMode('normal', t, 'con', undefined, { ...(z.damage ? { damage: 'poison' } : {}), ...(against.length ? { against } : {}), genis: true }), ...saveVs(t, against) }, rollTag(rng, { by: t.id }));
  const d = z.damage && (!save.success || z.half) ? rollDice(z.damage, rollTag(rng, { kind: 'damage', by: actorId })) : { rolls: [] as number[], total: 0 };
  const adj = d.total > 0 ? adjustDamage(save.success ? Math.floor(d.total / 2) : d.total, 'poison', damageProfile(t)) : { amount: 0, note: null };
  const fx = damageEffects(tepkisiBitti(state, t, save.extra), adj.amount, 'poison', false, rng);
  const out: BattleEvent[] = [{
    type: 'save_resolved', actorId, targetId, label: name, ability: 'con', dc: z.dc, mode: 'normal', reasons: [],
    d20: save.d20?.rolls ?? [], natural: save.d20?.kept ?? null, total: save.total, success: save.success,
    damageRolls: d.rolls, rawDamage: d.total, appliedDamage: adj.amount, damageType: 'poison', damageNote: adj.note,
    targetHpAfter: fx.hpAfter, effects: fx.effects, conditionsAdded: [], ...(save.extra ? { bonusDice: save.extra } : {}),
  }];
  if (save.success || fx.hpAfter <= 0) return out;
  const kok = `zehir:${id}`;
  if (z.sure) out.push({ type: 'effect_added', targetId, effect: { id: kok, name, sourceId: actorId, icon: '☠', startSave: { ability: 'con', dc: z.dc, dice: z.sure.dice, type: 'poison', basari: z.sure.basari } } });
  if (against.length && !immuneTo(t, 'Poisoned', state, actorId)) {
    const until = state.round + (z.rounds ?? 10) - 1;
    out.push({ type: 'effect_added', targetId, effect: { id: kok, name, sourceId: actorId, icon: '☠', grants: against, until } });
    const farkla = typeof z.baygin === 'number' ? z.dc - (save.total ?? 0) >= z.baygin : !!z.baygin;
    if (farkla && applyEvents(state, out).combatants[targetId]?.conditions.includes('Poisoned')) {
      out.push({ type: 'effect_added', targetId, effect: { id: `${kok}:baygin`, name, sourceId: actorId, icon: '💤', grants: ['Unconscious'], until, breakOnDamage: true, shakeable: true, whileEffect: kok } });
    }
  }
  return out;
}
