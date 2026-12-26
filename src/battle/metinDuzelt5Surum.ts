/**
 * Görev METIN-DUZELT PR F (kural sürümü 209; DECISIONS.md METIN-DUZELT PR F). Tek sabit, yaprak modül: katalog eşyalarının kartında yazıp
 * savaşta eksik kalan küçük parçaları (ilkelde `surumMin: 209`, eşyada `s209`, `data/esya-etki-ek.json` `…209`). 208 ve altı (eski
 * kayıt, replay) aynen.
 */
import type { BattleState } from './types';

export const METIN_DUZELT5_VERSION = 209;
export const metinDuzelt5On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= METIN_DUZELT5_VERSION;
