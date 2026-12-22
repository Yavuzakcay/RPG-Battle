/**
 * Görev NEFES-IKI-KIP (171+): dirilenin yeri. Ölü hücre kaplamadığı için altıgenine başka yaratık girmiş olabilir; o zaman gövdesinin
 * sığdığı en yakın boş altıgende dirilir. Star Flame Breath ve diriltme büyüleri (Revivify, Raise Dead…) aynı yerden sorar.
 */
import type { Offset } from '../rules/hex';
import { bodyOf } from './body';
import { blockingOccupant } from './movement';
import { nefesKipOn } from './nefesKipSurum';
import { appearSpot } from './possession';
import type { BattleState, Combatant } from './types';

/** `life_restored` olayına yazılacak yeni yer; yeri boşsa (ya da 170 ve altında) boş nesne. */
export function dirilisYeri(state: BattleState, c: Combatant): { to?: Offset } {
  if (!nefesKipOn(state) || !c.pos || !state.map || !bodyOf(state, c).some((h) => blockingOccupant(state, c, h))) return {};
  const to = appearSpot(state, c.pos, undefined, c);
  return to ? { to } : {};
}
