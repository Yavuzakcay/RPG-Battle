/**
 * Görev BICIM-KALAN (kural sürümü 227; DECISIONS.md BICIM-KALAN): Wild Shape ve Polymorph biçiminin kalanları: füzyonun yüzme hızı,
 * yapışan biçimin saldırısı (Dev Sivrisinek) ve katalog canavarının Polymorph sınırı. 226 ve altı eskisi gibi. Yaprak modül.
 */
export const BICIM227_VERSION = 227;
/** Sürüm verilmezse güncel (oluşturucu, biçim seçici). */
export const bicim227At = (v?: number): boolean => v === undefined || v >= BICIM227_VERSION;
export const bicim227On = (state: { kuralSurumu?: number }): boolean => (state.kuralSurumu ?? 1) >= BICIM227_VERSION;
