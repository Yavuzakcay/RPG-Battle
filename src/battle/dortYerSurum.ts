/**
 * Görev TAS-VE-DORT-YER (kural sürümü 217; DECISIONS.md TAS-VE-DORT-YER): dört taş yeri (`src/rules/sockets.ts`), aile eşyaları uyum hakkı
 * harcamaz, silahta Sv.3 taş her isabette, savunma yerindeki Sv.2 taş yalnız direnç, küçük asa (yarım siper, taş). 216 ve altında
 * kurulan savaşçıda sayfa işareti `CharacterSheet.dortYerEski`. Aile eşyası ve taş yoksa 217 = 216. Yaprak modül.
 */
export const DORT_YER_VERSION = 217;
export const dortYerOn = (state: { kuralSurumu?: number }): boolean => (state.kuralSurumu ?? 1) >= DORT_YER_VERSION;
