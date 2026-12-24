/**
 * Kural sürümü 178 (DECISIONS.md KONS-YENIDEN, ITME-DUVAR). İki hata düzeltmesi, tek sabit:
 * - KONS-YENIDEN (SRD 5.2.1 s. 179 Concentration): aynı konsantrasyon büyüsü yeniden yapılınca öncekinin alanı ve süren etkileri biter
 *   (`reduce.ts` `concentration_started`). Eskiden bağ yalnız büyü adına baktığı için eski alan yenisinin konsantrasyonuna tutunuyordu.
 * - ITME-DUVAR: Shove ve Grapple, yakın dövüş saldırısı gibi, araya giren engel ya da büyü duvarının ötesine işlemez (`forced.ts` `duvarArada`).
 *   3 ft ızgarada Medium gövde de birkaç altıgendir: iki gövde değerken çapaların arasında duvar olabilir.
 * 177 ve altı kayıt/replay aynen.
 */
import type { BattleState } from './types';
import { ruleVersion } from './ruleVersion';

export const S178_VERSION = 178;
export const s178On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => !!s && ruleVersion(s) >= S178_VERSION;
