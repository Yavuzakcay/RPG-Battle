/**
 * Görev ZEMIN-SRD (kural sürümü 225; DECISIONS.md ZEMIN-SRD, karşılaştırma `harita/belgeler/ZEMIN-SRD.md`): zemin ve hava kurallarının SRD 5.2.1
 * uyumu (buz ve kum zorlu, şiddetli rüzgâr, yoğun yağış, ince buz, sıcak) ve ırk yurdu (`biyom.ts`). 224 ve altı eskisi gibi. Yaprak modül.
 */
export const ZEMIN225_VERSION = 225;
export const zemin225On = (state: { kuralSurumu?: number }): boolean => (state.kuralSurumu ?? 1) >= ZEMIN225_VERSION;
