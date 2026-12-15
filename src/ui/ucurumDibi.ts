/**
 * DUSMUS-GOSTER (yalnız görünüm): uçurumun dibindeki yaratık. Uçuruma düşen (itilen, dar kenardan kayan, atlayan) yaratığın çapası
 * uçurum (`u`) altıgenindedir; haritada boşlukta duruyormuş gibi görünmesin diye jeton soluk çizilir ve derinlik rozeti alır.
 * Uçan, süzülen, yüzde tutunan, binicide olan ve Earthquake yarığındaki (eksi irtifa, kendi rozeti var) hariç. Saf.
 */
import { CHASM_FEET } from '../battle/forced';
import { isAirborne } from '../battle/flight';
import { ruleOf } from '../battle/maprules';
import { terrainAt } from '../battle/movement';
import { haritaOf } from '../map/maps';
import type { BattleState, Combatant } from '../battle/types';

/** Uçurumun derinliği (ft); yaratık dipte değilse null. */
export function ucurumDibi(state: BattleState, c: Combatant): number | null {
  if (!state.map || !c.pos || c.offFloor || c.riding || c.climbing || (c.altitudeFt ?? 0) !== 0 || isAirborne(c)) return null;
  if (terrainAt(state, c.pos).char !== 'u' || ruleOf(state, 'stairwellFall')) return null;
  return haritaOf(state.map)?.kenar?.ft ?? CHASM_FEET;
}
