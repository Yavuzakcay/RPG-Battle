/**
 * Görev OMEGA-YUTMA (kural sürümü 141; DECISIONS.md OMEGA-YUTMA): Omega Swallow (Genç+) tek Bite'ta: isabette boyu sığan
 * (Genç ve Yetişkin Medium, Kadim Large ve altı) hedef DEX kurtarması atar (DC = imza nefesinin DC'si); başarısızsa
 * yakalanmadan yutulur (Blinded, Restrained, tam siper; Omega'nın tur başında nekrotik; bir turda azami canının %10'u kadar
 * hasar alırsa CON kurtarması, başarısızsa kusar). Yutulan her tur sonunda STR kurtarmasını yineler (aynı DC), başarıda
 * çıkar. Omega bir seferde tek yaratık yutar. Veri `data/gem-tam2.json` `yut.s141`. 140 ve altı: Bite önce yakalar, ikinci
 * Bite yutar. Tek sabit.
 */
import type { BattleState } from './types';

export const OMEGA_YUT_VERSION = 141;
export const omegaYutOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= OMEGA_YUT_VERSION;
