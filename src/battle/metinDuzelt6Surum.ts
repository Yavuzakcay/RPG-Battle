/**
 * Görev METIN-DUZELT PR H (kural sürümü 211; DECISIONS.md METIN-DUZELT PR H). Tek sabit, yaprak modül: katalog eşyalarının kartında yazıp
 * savaşta eksik kalan "orta" parçaları (ilkelde `s211`/`surumMin: 211`). 210 ve altı (eski kayıt, replay) aynen.
 */
import type { BattleState } from './types';

export const METIN_DUZELT6_VERSION = 211;
export const metinDuzelt6On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= METIN_DUZELT6_VERSION;
