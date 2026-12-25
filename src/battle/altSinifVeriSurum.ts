/**
 * Görev ALT-SINIF-VERI-1 (kural sürümü 195; DECISIONS.md ALT-SINIF-VERI-1): kartında yazdığı hâlde savaşta olmayan alt sınıf
 * etkileri (`harita/belgeler/ALT-SINIF-METIN-DENETIM.md`), yalnız var olan ilkellerle. Kod değişikliği yok, veri değişir: ilkelin
 * sürüm katmanı `s195` (195+ savaşta ilkelin üstüne yazılır ya da `kapali` ile düşürür) ve `surumMin: 195` (yeni ilkel); 194 ve
 * altı aynen (`paket/paket155.ts`). 195: Barbarian, Bard, Cleric, Druid, Fighter. 196 (katman `s196`): Monk, Paladin, Ranger, Rogue.
 * 197 (katman `s197`): Sorcerer, Warlock, Wizard.
 * Yaprak modül.
 */
export const ALT_SINIF_VERI_VERSION = 195;
export const ALT_SINIF_VERI2_VERSION = 196;
export const ALT_SINIF_VERI3_VERSION = 197;
