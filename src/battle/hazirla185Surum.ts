/**
 * Kural sürümü 185 (DECISIONS.md HAZIRLA-HEDEF). Tek sabit, yaprak modül: tutulan büyünün (Hazırla) hedef sırası ve önerisi
 * (`hazirlaHedef.ts`), Fire Shield karşılığının büyü seviyesine bağışıklığı (`reactions.ts` `retortEvents`). 184 ve altı aynen.
 */
import type { BattleState } from './types';

export const HAZIRLA185_VERSION = 185;
export const hazirla185On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= HAZIRLA185_VERSION;
