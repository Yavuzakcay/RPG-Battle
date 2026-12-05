/**
 * Görev ANLATI-VE-MEKANIK 4 (kural sürümü 122): kum pususunun (`wormAmbush`, `desert.ts`) yaratığı harita kuralının `canavar`
 * parametresinden (varsayılan Ankheg); Çöl paketi (Vaha) Bükrek Yavrusu kullanır. 121 ve altı (eski kayıt, replay, sim imzaları)
 * her zaman Ankheg. Tek sabit; yaprak modül.
 */
import type { BattleState } from './types';

export const KUM_PUSU122_VERSION = 122;
export const kumPusu122On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= KUM_PUSU122_VERSION;
