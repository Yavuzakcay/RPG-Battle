/**
 * Görev GEM-TAM Faz 2 (GEM-KAYNAK-B; kural sürümü 134; DECISIONS.md GEM-TAM-2): beş taş ejderha hattının imza güçleri (imza
 * nefesi ve kademesi, Gamma Frozen Dread, Delta Storm Veil, Sigma Prism Ward, Alfa Tidal Surge, Omega Swallow). 132 ve altı
 * kayıt/replay aynen (saldırı adları eski, Tidal Surge yok, ekler 132 gibi). Tek sabit; yaprak modül.
 */
import type { BattleState } from './types';

export const GEM_TAM2_VERSION = 134;
export const gemTam2On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= GEM_TAM2_VERSION;
