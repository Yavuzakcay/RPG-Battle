/**
 * Görev TEMIZLIK-DND (kural sürümü 137; DECISIONS.md TEMIZLIK-DND): YAKINDA-SIFIR sonrası masa deneyimi düzeltmeleri.
 * A: eşyanın yük harcayan otomatik gücü (isabet ve olay tetikleri) sahibine sorulur (tepki karar altyapısı, tetik `power`;
 * öneri "kullan", kancasız Rng'de ve yapay zekâda aynı). B: yeni yaratıkların kısmi imzaları asıl metne yaklaştırıldı.
 * 136 ve altı kayıt/replay aynen. Tek sabit; yaprak modül.
 */
import type { BattleState } from './types';

export const TEMIZLIK_VERSION = 137;
export const temizlikOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= TEMIZLIK_VERSION;
