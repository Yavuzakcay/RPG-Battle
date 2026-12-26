/**
 * Görev METIN-DUZELT PR F (kural sürümü 207; DECISIONS.md METIN-DUZELT PR F). Tek sabit, yaprak modül: katalog eşyalarının kartında yazıp
 * savaşta eksik kalan küçük parçaları (ilkelde `surumMin: 207`, eşyada `s207`, `data/esya-etki-ek.json` `…207`). 206 ve altı (eski
 * kayıt, replay) aynen.
 */
import type { BattleState } from './types';

export const METIN_DUZELT5_VERSION = 207;
export const metinDuzelt5On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= METIN_DUZELT5_VERSION;
