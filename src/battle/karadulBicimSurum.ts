/**
 * Görev KARADUL-BICIM (kural sürümü 220; DECISIONS.md KARADUL-BICIM): Karadul Çemberi'nin kendi örümcek biçimleri ve Karadul Ana. 219 ve
 * altı (kayıt, replay) SRD örümceklerinden eski üç biçimle aynen. Tek sabit; veri ve yardımcılar `karadulBicim.ts`.
 */
import type { BattleState } from './types';

export const KARADUL_BICIM_VERSION = 220;
export const karadulBicimOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= KARADUL_BICIM_VERSION;
