/**
 * Görev KATALOG-GUC (kural sürümü 218; DECISIONS.md KATALOG-GUC): katalog eşyasının kartında yazan zar, sınır, koşul ve seçim savaşta da
 * öyle (ilkelde `surumMin: 218` ya da `s218` katmanı, eşyada `s218`). 217 ve altı (eski kayıt, süren savaş, replay) aynen. Yaprak modül.
 */
import type { BattleState } from './types';

export const KATALOG_GUC_VERSION = 218;
export const katalogGucOn = (state: Pick<BattleState, 'kuralSurumu'>): boolean => (state.kuralSurumu ?? 1) >= KATALOG_GUC_VERSION;
