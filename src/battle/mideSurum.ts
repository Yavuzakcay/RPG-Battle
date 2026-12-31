/**
 * Görev GLARGIN-MIDE (kural sürümü 229; DECISIONS.md GLARGIN-MIDE): Glargin'in midesi bağışıklık ve direnci hesaba katar, 6. seviyede
 * Geğirti. 228 ve altı savaş aynen. Yaprak modül.
 */
export const MIDE_VERSION = 229;
export const mideOn = (state: { kuralSurumu?: number }): boolean => (state.kuralSurumu ?? 1) >= MIDE_VERSION;
