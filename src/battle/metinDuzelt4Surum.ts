/**
 * Görev METIN-DUZELT PR D (kural sürümü 204; DECISIONS.md METIN-DUZELT PR D). Tek sabit, yaprak modül: Ray of Sickness'ın Poisoned'ı,
 * üç boss eşyasının karakterde kalan yükü ve kartında yazıp savaşta eksik kalan eşya güçleri (ilkelde `s204`, `surumMin: 204`). 203 ve
 * altı (eski kayıt, replay) aynen.
 */
import type { BattleState } from './types';

export const METIN_DUZELT4_VERSION = 204;
export const metinDuzelt4On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= METIN_DUZELT4_VERSION;
