/** Görev HEX-TAKIM (kural sürümü 213): iki formlu kılıç, zırha kilit, sarmal ve zırhın uyum bedeli. Tek sabit; yaprak modül. */
import type { BattleState } from './types';
export const HEX_TAKIM_VERSION = 213;
export const hexTakimOn = (state: Pick<BattleState, 'kuralSurumu'>): boolean => (state.kuralSurumu ?? 1) >= HEX_TAKIM_VERSION;
