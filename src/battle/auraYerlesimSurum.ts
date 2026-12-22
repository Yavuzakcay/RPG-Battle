/**
 * Görev AURA-YERLESIM-162 (kural sürümü 162; DECISIONS.md AURA-YERLESIM-162): canavarın kendi aurası (Fear Aura, Fire Aura, Stench…) savaş
 * başında, savaşçılar haritaya konmadan kurulur. `reduce.ts` `pruneZones` her olaydan sonra konumu olmayan sahibin alanını sildiği için
 * ilk `placed` olayı (çoğunlukla partinin ilk üyesi) henüz konmamış canavarların aurasını kalıcı olarak siliyordu.
 * 162+: yerleşmeyi bekleyen sahibin alanı durur (konum yokken altıgeni yok, kimseyi etkilemez; `zones.ts` `zoneHexes`), sahip konunca işler.
 * Ölen, kaybolan, sürülen ve haritadan ayrılan (`offFloor`) sahibin alanı eskisi gibi biter. 161 ve altı aynen.
 * Yaprak modül: savaş modüllerinden yalnız türleri alır. Tek sabit.
 */
import type { BattleState, Combatant } from './types';

export const AURA_YERLESIM_VERSION = 162;
/** Alanın sahibi hayatta ve henüz haritaya konmamış mı (haritadan ayrılan sayılmaz). */
export const yerlesmeyiBekler = (s: Pick<BattleState, 'kuralSurumu'>, c: Pick<Combatant, 'pos' | 'offFloor'>): boolean =>
  (s.kuralSurumu ?? 1) >= AURA_YERLESIM_VERSION && !c.pos && !c.offFloor;
