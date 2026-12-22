/**
 * Kural sürümü 161 (DECISIONS.md BATIK-KILIT-161): iki iş tek sürümde (kullanıcı kararı 2026-12-22).
 * - Batık yüzücü kilitlenmesi (yalnız yapay zekâ kararı, iki taraf): menzilli tehditten kaçmak için dalan yaralı yüzücü art arda
 *   `data/yapay-zeka.json` `k161.batikTur` (2) turunu batık bitirdiyse o tur yüzeye çıkar, dövüşür ve yeniden dalmaz. Eskiden Alfa
 *   ejderhaları su altından yalnız nefesi dolunca vuruyor, parti ona ulaşamıyor, savaş tur sınırına takılıyordu. Sayaç
 *   `Combatant.batikTur` reducer'da `turn_ended`'den (yalnız 161+; olay yok, kayıt sürümü aynı).
 * - "Canı tam olmayana avantajlı" (SRD 5.2.1 Piranha, Swarm of Piranhas, Hunter Shark, Giant Shark; füzyon Fener Yunusu) mevcut
 *   `bloodFrenzy` etkisiyle: `canavar-yetenekleri.json` pasifinde `yarali` (bütün saldırılar) ya da saldırı adları.
 * 160 ve altı kayıt/replay aynen. Tek sabit.
 */
import type { BattleState } from './types';
import { ruleVersion } from './ruleVersion';

export const S161_VERSION = 161;
export const s161On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => !!s && ruleVersion(s) >= S161_VERSION;
