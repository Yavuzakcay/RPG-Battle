/**
 * Kural sürümü 186 (DECISIONS.md HAZIRLA-HEDEF). Tek sabit, yaprak modül: tutulan büyünün (Hazırla) hedef sırası ve önerisi
 * (`hazirlaHedef.ts`), Fire Shield karşılığının büyü seviyesine bağışıklığı (`reactions.ts` `retortEvents`). 185 ve altı aynen.
 */
import type { BattleState } from './types';

export const HAZIRLA186_VERSION = 186;
export const hazirla186On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= HAZIRLA186_VERSION;
