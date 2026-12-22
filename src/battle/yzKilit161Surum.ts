/**
 * Görev YZ-KILIT-161 (kural sürümü 161; DECISIONS.md YZ-KILIT-161): yalnız yapay zekâ kararı, iki hata düzeltmesi:
 * - Batık yüzücü (Alfa hattı): menzilli tehditten kaçarak dalmış yaratık kendi turunu art arda `data/yapay-zeka.json`
 *   `k161.batikBosTur` (2) kez batık ve eylemsiz bitirdiyse tehdit sürse de batık kalmaz, yüzeye çıkıp saldırır ya da hedefe
 *   yüzer; yeniden kaçış dalışı da yapmaz (sayaç batıkken eylem kullandığı bir turla sıfırlanır). Sayaç `Combatant.batikBos`
 *   reducer'da `turn_ended`'den türetilir (yalnız 161+ savaşta; olay yok).
 * - Çok altıgenli hedefe yaklaşma alanı (`ai/climbAi.ts` `foeField`) çapa altıgeninin komşularından değil gövdenin
 *   komşularından başlar (eskiden gövdenin içi sayıldığı için Huge/Gargantuan düşman "erişilemez" görünüyordu).
 * 160 ve altı aynen. Tek sabit.
 */
import type { BattleState } from './types';
import { ruleVersion } from './ruleVersion';

export const YZ_KILIT161_VERSION = 161;
export const yzKilit161On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => !!s && ruleVersion(s) >= YZ_KILIT161_VERSION;
