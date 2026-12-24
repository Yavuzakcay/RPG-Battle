/**
 * Kural sürümü 187 (DECISIONS.md HEDEF-SOR). Tek sabit, yaprak modül: hedefsiz ya da nişansız Power Word Stun/Kill/Heal, Prismatic
 * Spray ve Reverse Gravity reddedilir, hedefin menzili, görüşü ve ölü olup olmadığı denetlenir (`hedefSor.ts`). 186 ve altı aynen.
 */
import type { BattleState } from './types';

export const HEDEF_SOR_VERSION = 187;
export const hedefSorOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= HEDEF_SOR_VERSION;
