/**
 * Eylem harcamadan büyü (canavar yeteneği, efsanevi eylem, Multiattack planı): `castHook.ts` yolu + Görev SANCTUARY-MENZIL (174+):
 * hedefli hasarlı büyü Sanctuary türü korumayı sorar (önce geçerlilik, sonra WIS kurtarması, yeni hedef ya da büyü kaybı).
 */
import type { Rng } from '../rules/dice';
import { castRaw, type Cast } from './castHook';
import { korumaBuyuyuSorar, korumaliVurus, korumaOf } from './korumaVurus';
import type { BattleEvent, BattleState, Combatant } from './types';

export function castWithoutAction(s: BattleState, b: Combatant, spell: string, cmd: Omit<Cast, 'type' | 'actorId' | 'spellName'>, rng: Rng,
  opts: { level?: number; dc?: number } = {}): BattleEvent[] | null {
  const eski = cmd.targetId;
  const ward = eski && !cmd.targetHex ? korumaOf(s, b.id, eski) : undefined;
  if (!eski || !ward || !korumaBuyuyuSorar(s, ward, spell)) return castRaw(s, b, spell, cmd, rng, opts);
  const evs = korumaliVurus(s, b.id, eski, rng, (id, z) => castRaw(s, b, spell, { ...cmd, targetId: id, ...(cmd.targetIds ? { targetIds: cmd.targetIds.map((x) => (x === eski ? id : x)) } : {}) }, z, opts) ?? [],
    { buyu: spell, adaylar: Object.values(s.combatants).filter((c) => c.side !== b.side && !cmd.targetIds?.includes(c.id)).map((c) => c.id) });
  return evs.length ? evs : null;
}
