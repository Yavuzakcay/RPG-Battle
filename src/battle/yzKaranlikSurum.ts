/**
 * Kural sürümü 193 (DECISIONS.md YZ-KARANLIK). Tek sabit, yaprak modül: yalnız yapay zekâ kararı. Karanlıkta (gece ve ışıksız harita)
 * hiç düşman görmeyen yaratık yerinde beklemez, karşı tarafı arar (`ai/karanlik193.ts`, iz `karanlikIz.ts`). 192 ve altı aynen.
 */
import type { BattleState } from './types';

export const YZ_KARANLIK_VERSION = 193;
export const yzKaranlikOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= YZ_KARANLIK_VERSION;
