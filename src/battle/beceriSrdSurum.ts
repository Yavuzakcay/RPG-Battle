/**
 * Görev BECERI-SRD (kural sürümü 144; DECISIONS.md BECERI-SRD, denetim `harita/belgeler/BECERI-DENETIM.md`): becerilerin SRD
 * 5.2.1 uyumunun savaş davranışını değiştiren düzeltmeleri. İlk düzeltme (kullanıcı onaylı): K71b duvar/uçurum/sur tırmanışının
 * başlangıç zarı yetkinliksiz Çeviklik kontrolü yerine Strength (Athletics) kontrolü (yetkinlik, uzmanlık, Rage, Remarkable
 * Athlete, Guidance ve ortak kontrol cezaları `checkEffect` yolundan). DC'ler ve maliyet aynı. 143 ve altı kayıt/replay aynen.
 * Tek sabit.
 */
import type { BattleState } from './types';

export const BECERI_SRD_VERSION = 144;
export const beceriSrdOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= BECERI_SRD_VERSION;
