/**
 * Görev BOSS-ESYA-KANCA (kural sürümü 113): Hükümdar Vuruşu'nun tür seçimi (Hex'in Paladin Zırhı; "kaynaşmış taşlarından
 * seçtiğin birinin hasar türünden"). Seçim istemi (`askChoice`): öneri hedefe en çok işleyen tür (zaaf, sonra direnç ve
 * bağışıklık dışı, sonra direnç), eşitlikte taş sırası. Kancasız Rng'de (sim, yapay zekâ) öneri. Saf.
 */
import { askChoice } from '../rules/choice';
import { adjustDamage, type DamageProfile } from '../rules/damage';
import type { Rng } from '../rules/dice';
import { bossEsya113On } from './bossEsya113Surum';
import type { BattleEvent, BattleState, Combatant } from './types';

/**
 * 113+: isabet tepkisi (Shield, Kör Nokta Perdesi…) olaylarından sonraki hedef: tepki hakkı harcandıysa hasar anındaki tepki
 * (Stone's Endurance, Gölge Kayması) onu görür. 112 ve altı: hedef aynen (eski davranış). Tepki olayı yoksa hedef aynen.
 */
export function reactedTarget(state: BattleState, target: Combatant, events: BattleEvent[] | undefined): Combatant {
  const used = events?.find((e) => e.type === 'reaction_used' && e.actorId === target.id);
  if (!used || !bossEsya113On(state)) return target;
  return { ...target, economy: { ...target.economy, reaction: true } };
}

/** Hedefe göre türlerin sırası (12 hasar puanıyla ölçülür: zaaf 24, normal 12, direnç 6, bağışıklık 0). */
export function bestHitType(types: string[], prof: DamageProfile): string {
  let best = types[0] as string;
  let score = -Infinity;
  for (const t of types) {
    const v = adjustDamage(12, t, prof).amount;
    if (v > score) { score = v; best = t; }
  }
  return best;
}

export function pickHitType(types: string[], prof: DamageProfile, actor: Combatant, target: Combatant, label: string, rng: Rng): string {
  const suggested = bestHitType(types, prof);
  const pick = askChoice(rng, { actorId: actor.id, sourceId: target.id, label, options: types.map((t) => ({ id: t, label: t })), suggested });
  return pick && types.includes(pick) ? pick : suggested;
}
