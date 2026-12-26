/**
 * Görev UNUTULANLAR-1 PR 3 (kural sürümü 204; DECISIONS.md UNUTULANLAR-1 PR 3). Tek sabit, yaprak modül: Anka Ateşi Meşalesi'nin zihin
 * siperi (`zihinSiper.ts`, eşya verisinde `passive.mindWardFt`). 203 ve altı (eski kayıt, replay) aynen: alan okunmaz.
 */
import type { BattleState } from './types';

export const ZIHIN_SIPER_VERSION = 204;
export const zihinSiperOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= ZIHIN_SIPER_VERSION;
