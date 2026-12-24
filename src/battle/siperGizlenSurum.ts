/**
 * Kural sürümü 188 (DECISIONS.md SIPER-GIZLEN). Tek sabit, yaprak modül: gizlenmenin yer şartı seni gören her düşmana göre siper
 * (SRD 5.2.1 s. 183 Hide'a yaklaşma), yürüyüş ve atlama gizlenmeyi kendiliğinden bitirmez (`stealth.ts`). 187 ve altı aynen.
 */
import type { BattleState } from './types';

export const SIPER_GIZLEN_VERSION = 188;
export const siperGizlenOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= SIPER_GIZLEN_VERSION;
