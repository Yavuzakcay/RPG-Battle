/**
 * Görev KOZMIK-BESLI (kural sürümü 232; DECISIONS.md KOZMIK-BESLI): beş bossun imzaları (Ay Yağmuru, iskelet kaldırma, Açık Gözler,
 * Fener Işığı, Hiçlik Alanı, ikinci biçim koşulları). 231 ve altı savaş aynen. Yaprak modül.
 */
export const KOZMIK5_VERSION = 232;
export const kozmik5On = (state: { kuralSurumu?: number }): boolean => (state.kuralSurumu ?? 1) >= KOZMIK5_VERSION;
