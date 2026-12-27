/**
 * Görev KARADUL-BICIM (kural sürümü 221; DECISIONS.md KARADUL-BICIM): Karadul Çemberi'nin kendi örümcek biçimleri ve Veshrathul Vidua. 220 ve
 * altı (kayıt, replay) SRD örümceklerinden eski üç biçimle aynen. Tek sabit; veri ve yardımcılar `karadulBicim.ts`.
 */
import type { BattleState } from './types';

export const KARADUL_BICIM_VERSION = 221;
export const karadulBicimOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= KARADUL_BICIM_VERSION;
