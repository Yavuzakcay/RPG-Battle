/**
 * Görev METIN-DUZELT PR F (kural sürümü 209; Buzul Kaplama Yağı): süresi boyunca silahta kalan kaplama. Kaplama ilk isabet eden silaha
 * bağlanır (o andan sonra yalnız o silahla işler); isabet eden hedef CON kurtarmasını geçemezse senin sonraki turuna dek yavaşlar, su
 * altıgenindeyse altıgeni donar. `kalici` taşımayan kaplama (Basic Poison; 208 ve altı) eskisi gibi ilk isabette biter. Saf.
 */
import type { Rng } from '../rules/dice';
import { ayak169 } from './govde169';
import { saveEffect } from './maprules';
import { applyEvents } from './reduce';
import { isWater, surfaceEvent } from './surfaces';
import { yaraAcar, zehirEvents } from './zehir';
import type { ActiveEffect, AttackOption, BattleEvent, BattleState, Combatant } from './types';

/** Bu silahla işleyen kaplama. */
export const kaplamaOf = (actor: Combatant, option: AttackOption): ActiveEffect | undefined =>
  (actor.effects ?? []).find((e) => e.coated && (e.coated.silah === undefined || e.coated.silah === option.weaponId)
    && (!e.coated.zehir || yaraAcar(option.damageType)));

/** İsabetten sonra: tek kullanımlık kaplama biter; kalıcı olan silaha bağlanır ve ek etkisini yapar. */
export function kaplamaSonrasi(state: BattleState, actor: Combatant, targetId: string, option: AttackOption, coat: ActiveEffect, rng: Rng): BattleEvent[] {
  const k = coat.coated;
  // Görev SRD-KALAN: yara zehri bir kez işler ve biter.
  if (k?.zehir) return [{ type: 'effect_ended', targetId: actor.id, effectId: coat.id, name: coat.name, reason: 'used' }, ...zehirEvents(state, actor.id, targetId, coat.name, coat.id.replace(/^item:/, ''), k.zehir, rng)];
  if (!k?.kalici) return [{ type: 'effect_ended', targetId: actor.id, effectId: coat.id, name: coat.name, reason: 'used' }];
  const out: BattleEvent[] = [];
  if (k.silah === undefined && option.weaponId) out.push({ type: 'effect_added', targetId: actor.id, effect: { ...coat, coated: { ...k, silah: option.weaponId } } });
  const t = state.combatants[targetId];
  if (!k.yavas || !t || t.hp <= 0) return out;
  const sv = saveEffect(t, 'srdK19', coat.name, 'con', k.yavas.dc, rng);
  out.push(sv);
  if (sv.type === 'map_effect' && sv.roll?.success) return out;
  out.push({ type: 'effect_added', targetId, effect: { id: `yavas:${coat.id}`, name: coat.name, sourceId: actor.id, speedFt: -k.yavas.ft, icon: '🐢', untilSourceTurn: true, until: state.round + 1 } });
  const su = ayak169(state, t).filter((h) => isWater(state, h));
  if (su.length) out.push(surfaceEvent(applyEvents(state, out), 'ice', su, actor.id, actor.side));
  return out;
}
