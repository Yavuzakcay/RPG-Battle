/**
 * Görev BIYOM-BINEK (kural sürümü 224; DECISIONS.md BIYOM-BINEK): biyom alışkanlığı (`biyom.ts`), lav canlıları (`lavCore.ts`, `lav.ts`),
 * eğitimli binek listesi `data/binek.json` `egitimli224`, Deve Kuşu'nun hızı 60. 223 ve altı eskisi gibi. Yaprak modül.
 */
export const BIYOM224_VERSION = 224;
export const biyom224On = (state: { kuralSurumu?: number }): boolean => (state.kuralSurumu ?? 1) >= BIYOM224_VERSION;
