/**
 * Kural sürümü 194 (DECISIONS.md YZ-KARANLIK). Tek sabit, yaprak modül: yalnız yapay zekâ kararı. Karanlıkta (gece ve ışıksız harita)
 * hiç düşman görmeyen yaratık yerinde beklemez, karşı tarafı arar (`ai/karanlik194.ts`, iz `karanlikIz.ts`). 193 ve altı aynen.
 */
import type { BattleState } from './types';

export const YZ_KARANLIK_VERSION = 194;
export const yzKaranlikOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= YZ_KARANLIK_VERSION;
