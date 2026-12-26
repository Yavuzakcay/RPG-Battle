/**
 * Görev METIN-DUZELT PR F (kural sürümü 208; DECISIONS.md METIN-DUZELT PR F). Tek sabit, yaprak modül: katalog eşyalarının kartında yazıp
 * savaşta eksik kalan küçük parçaları (ilkelde `surumMin: 208`, eşyada `s208`, `data/esya-etki-ek.json` `…208`). 207 ve altı (eski
 * kayıt, replay) aynen.
 */
import type { BattleState } from './types';

export const METIN_DUZELT5_VERSION = 208;
export const metinDuzelt5On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= METIN_DUZELT5_VERSION;
