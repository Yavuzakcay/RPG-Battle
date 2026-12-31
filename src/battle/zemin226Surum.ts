/**
 * Görev ZEMIN-SRD-2 (kural sürümü 226; DECISIONS.md ZEMIN-SRD-2, `harita/belgeler/ZEMIN-SRD.md` F2, F3, F5, F6, F7): zemin ve hava farklarının
 * ikinci turu. 225 ve altı eskisi gibi. Yaprak modül.
 */
export const ZEMIN226_VERSION = 226;
export const zemin226On = (state: { kuralSurumu?: number }): boolean => (state.kuralSurumu ?? 1) >= ZEMIN226_VERSION;
