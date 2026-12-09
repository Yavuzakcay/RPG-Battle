/**
 * Görev ALPHAZAR-HAREKET-SETI (kural sürümü 127; DECISIONS.md): su altı kuralları (herkes için) ve işaretli canavarın zorunlu
 * dalışı / nefes önceliği (`data/dalis.json`). 126 ve altı kayıt/replay eski davranışta. Tek sabit; yaprak modül.
 * - Batık hedefe yakın dövüş saldırısı yalnız batık saldırgandan (`range.ts` `checkReach`).
 * - Batık yaratık her hasar türüne dirençli (`auras.ts` `auraResistOf`; dirençler birikmez).
 */
import type { BattleState } from './types';

export const SUALTI127_VERSION = 127;
export const suAlti127On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= SUALTI127_VERSION;
