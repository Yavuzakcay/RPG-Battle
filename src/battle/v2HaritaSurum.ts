/**
 * Görev V2-HARITA-MEKANIK (kural sürümü 145; 143 boş, hiçbir savaşta kullanılmadı, 144 BECERI-SRD; DECISIONS.md V2-OYNANIR, DAR-KENAR): 145+
 * savaş, v2'si olan haritayı v2 ızgarasıyla (3 ft altıgen, `map.izgara: 2`) kurar ve Dar kenar kuralı (`darKenar.ts`) işler.
 * 144 ve altı (eski kayıt, replay, sim `--kural-surumu`) aynı kimliğin v1 (5 ft) kaydını okur. Tek sabit.
 */
import { varsayilanIzgara } from '../map/maps';
import type { BattleState } from './types';

export const V2_HARITA_VERSION = 145;
export const v2HaritaOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= V2_HARITA_VERSION;
/** Yeni savaşın harita ızgarası (`map/maps.ts` `getMap` `izgara`). */
export const izgaraSurumu = (surum: number): 1 | 2 => (surum >= V2_HARITA_VERSION ? varsayilanIzgara() : 1);
