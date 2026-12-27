/**
 * Görev GEM-TAM Faz 1 (GEM-KAYNAK-A; kural sürümü 132; DECISIONS.md GEM-TAM-1): beş taş ejderha hattının yapısı. Alphatain nefesi
 * yeniden gök gürültüsü (Thunder Breath; 127–131 Ice Breath), Kadim CR 26–30, Omega Toprak Bükme, Yetişkin/Kadim Attribute 20
 * pasifleri (Alfa, Omega, Gamma), Genç bağları, Sea Camouflage. 131 ve altı kayıt/replay 131 değerleriyle aynen (katalog kaydı
 * `data/gem-tam-eski.json`, katalog güçleri `s132` katmanı, imza verisi `s132`). Tek sabit; yaprak modül.
 */
import type { BattleState } from './types';

export const GEM_TAM1_VERSION = 132;
export const gemTam1On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= GEM_TAM1_VERSION;
