/**
 * Görev KOZMIK-IKI (kural sürümü 230; DECISIONS.md KOZMIK-IKI): Glargin'in Açlık'ı, Yüz Alma'nın isabet kurtulması ve üç kişi sınırı,
 * Sima Parçalarının Sima ile dağılması. 229 ve altı savaş aynen. Yaprak modül.
 */
export const KOZMIK_VERSION = 230;
export const kozmikOn = (state: { kuralSurumu?: number }): boolean => (state.kuralSurumu ?? 1) >= KOZMIK_VERSION;
