/**
 * Görev GEM-TAM Faz 3 (GEM-EGRI-2; kural sürümü 135; DECISIONS.md GEM-TAM-3): beş taş ejderha hattının denge katmanı
 * (`data/gem-tam3.json`, `gemTam3Core.ts` `gemTam3Monster`). 134 ve altı kayıt/replay aynen. Tek sabit; yaprak modül.
 */
import type { BattleState } from './types';

export const GEM_TAM3_VERSION = 135;
export const gemTam3On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= GEM_TAM3_VERSION;
