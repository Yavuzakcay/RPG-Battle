/**
 * Paket `gucDeposu` `olay: karsiBuyu` sayacının olayı (yaprak modül): Kuyruk P12 depolu sayaç (`p12.ts`) ve PAKET-DUZELT-155
 * depsuz sayaç (`p11hooks.ts`, 155+) aynı denetimi kullanır.
 */
import { spells } from '../../data';
import type { BattleEvent, BattleState, Combatant } from '../types';

/** `karsiBuyu`: bu komutta düşman büyüsünü Counterspell ile durdurdu ya da Dispel Magic ile kırdı. */
export function counterOrDispel(before: BattleState, events: BattleEvent[], c: Combatant, castBy?: string, spellName?: string): boolean {
  const countered = events.some((e) => e.type === 'reaction_used' && e.actorId === c.id && e.trigger === 'cast')
    && events.some((e) => e.type === 'spell_cast' && e.note.startsWith('Counterspell') && before.combatants[e.actorId]?.side !== c.side);
  if (countered) return true;
  if (castBy !== c.id || spells.find((s) => s.name === spellName)?.mechanics.kind !== 'dispel') return false;
  const foe = (id: string | undefined) => !!id && !!before.combatants[id] && before.combatants[id]?.side !== c.side;
  return events.some((e) => (e.type === 'effect_ended' && e.reason === 'dispelled' && foe(before.combatants[e.targetId]?.effects?.find((x) => x.id === e.effectId)?.sourceId))
    || (e.type === 'zone_ended' && e.reason === 'dispelled' && (before.map?.zones ?? []).some((z) => z.id === e.zoneId && z.side !== c.side))
    || (e.type === 'summon_vanished' && e.reason === 'dispelled' && foe(e.ownerId)));
}
