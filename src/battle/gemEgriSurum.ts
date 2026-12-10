/**
 * Görev GEM-EGRI (kural sürümü 134; 132 V2-HARITA B, 133 Kripta için ayrıldı): beş mücevher ejderha hattının (Alfa, Sigma,
 * Omega, Delta, Gamma) evre eğrisi. Değerler `data/gem-imza.json` kayıt başına `s134` katmanı (131 `s131`'in üstüne) ve Alfa
 * için `alfa134`; 133 ve altı kayıt/replay eski değerlerle aynen. Tek sabit; yaprak modül.
 */
import type { BattleState } from './types';

export const GEM_EGRI_VERSION = 134;
export const gemEgriOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= GEM_EGRI_VERSION;
