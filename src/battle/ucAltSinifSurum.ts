/**
 * Görev UC-ALT-SINIF (kural sürümü 228; DECISIONS.md UC-ALT-SINIF): Dans Koleji (Bard), Binbir Suret ve Glargin (Warlock). 227 ve
 * altı savaşta bu alt sınıfların eylem ve pasifleri yok. Yaprak modül.
 */
export const UC_VERSION = 228;
export const ucOn = (state: { kuralSurumu?: number }): boolean => (state.kuralSurumu ?? 1) >= UC_VERSION;
