/**
 * Görev V2-HARITA B (Aşama 1B, PR-B1): ızgara ölçeğinin tek dönüşüm noktası. Bir altıgenin genişliği (ft) savaş durumunda
 * `BattleState.hexFeet` (haritanın `hexFeet` alanı; yoksa 5). Bütün "ft ↔ altıgen" çevirileri ve "N ft içinde" mesafe
 * karşılaştırmaları buradan geçer; 5 ft ızgarada sonuçlar eski elle yazılmış `/ 5`, `* 5`, `<= 1`, `<= 12` ile birebir aynı.
 *
 * Dikey düzey (prizma hücresi, irtifa) ölçeği bu modülde değildir: irtifa ft'tir ve dikey düzey 5 ft kalır (`cells.ts`).
 * `Math.floor(x / 5) * 5` gibi ft'yi 5'in katına yuvarlamalar da ft işlemidir, altıgen dönüşümü değildir.
 *
 * Saf modül: React, DOM yok. Durum bilinmeyen yerde `null` verilir (standart 5 ft ızgara).
 */

/** Standart (v1) altıgen genişliği, ft. */
export const HEX_FEET_DEFAULT = 5;
/** "5 ft içinde" (SRD bitişiklik ölçüsü). */
export const ADJACENT_FT = 5;

/** Ölçeği okunacak kaynak: savaş durumu (`hexFeet`), harita ya da durum yoksa `null` (5 ft). */
export type HexScaleSrc = { readonly hexFeet?: number } | null | undefined;

/** Altıgen genişliği (ft); kaynakta yoksa 5. */
export const hexFeetOf = (s: HexScaleSrc): number => s?.hexFeet ?? HEX_FEET_DEFAULT;

/** ft → altıgen (ham bölüm; yuvarlama çağıranda: `Math.floor(ftToHex(ft, s))`). */
export const ftToHex = (ft: number, s: HexScaleSrc): number => ft / hexFeetOf(s);

/** altıgen → ft. */
export const hexToFt = (hex: number, s: HexScaleSrc): number => hex * hexFeetOf(s);

/** `ft` menziline sığan en büyük altıgen mesafesi (⌊ft / hexFeet⌋; 5 ft ızgarada 60 ft → 12). */
export const hexesWithin = (ft: number, s: HexScaleSrc): number => Math.floor(ft / hexFeetOf(s));

/** Altıgen mesafesi `d` (merkezden merkeze adım) `ft` içinde mi (5 ft ızgarada `d <= ft / 5`). */
export const withinFt = (d: number, ft: number, s: HexScaleSrc): boolean => d <= hexesWithin(ft, s);

/** "5 ft içinde" (bitişik ya da aynı altıgen): 5 ft ızgarada `d <= 1`. */
export const adjacentFt = (d: number, s: HexScaleSrc): boolean => withinFt(d, ADJACENT_FT, s);

/**
 * PR-B3: `ft` hareketin altıgen maliyeti (⌈ft / hexFeet⌉): "5 ft hareket" 5 ft ızgarada 1, 3 ft ızgarada 2 altıgen; "10 ft koşu" 2 / 4.
 */
export const costHexes = (ft: number, s: HexScaleSrc): number => Math.ceil(ft / hexFeetOf(s));

/**
 * Görev V2-HARITA-MEKANIK 1B: `ft` dikey hareketin (uçuş, tırmanma, yüzme, kazma, merdiven) altıgen maliyeti; `carpan` = her ft'in
 * kaç ft hareket harcadığı (tırmanma 2/3, hızı olan 1). 5 ft ızgarada eski `ft / 5 × çarpan`; ince ızgarada tam altıgene yukarı.
 */
export function dikeyHexes(ft: number, carpan: number, s: HexScaleSrc): number {
  const hf = hexFeetOf(s);
  return hf === HEX_FEET_DEFAULT ? (ft / HEX_FEET_DEFAULT) * carpan : Math.ceil((ft * carpan) / hf);
}
/** `dikeyHexes`'in tersi: `hexes` altıgen hareketle gidilebilen dikey yol (ft; 5 ft dikey düzeyin katı). */
export const dikeyFtWithin = (hexes: number, carpan: number, s: HexScaleSrc): number => Math.floor((hexes * hexFeetOf(s)) / (HEX_FEET_DEFAULT * carpan)) * HEX_FEET_DEFAULT;

/**
 * PR-B3: 5 ft ızgara altıgeni cinsinden yazılmış ALAN sınırı (ör. Fire Storm `maxHexes` 40 = on 10 ft küp, Forcecage kutu 4 / kafes 19)
 * bu ızgarada: alan oranıyla ölçeklenir (round(n × (5 / hexFeet)²)); 5 ft ızgarada n aynen.
 */
export function areaHexesAt(n5: number, s: HexScaleSrc): number {
  const hf = hexFeetOf(s);
  return hf === HEX_FEET_DEFAULT ? n5 : Math.max(1, Math.round(n5 * (HEX_FEET_DEFAULT / hf) ** 2));
}

/**
 * PR-B3: 5 ft ızgara altıgeni cinsinden yazılmış UZUNLUK (ör. efekt doku yarıçapı, Gargantuan için en küçük harita kenarı)
 * bu ızgarada: aynı fiziksel uzunluk (n × 5 / hexFeet; yuvarlanmaz); 5 ft ızgarada n aynen.
 */
export const linearHexesAt = (n5: number, s: HexScaleSrc): number => ftToHex(hexToFt(n5, null), s);

/** Bitişikliğin altıgen sınırı (5 ft ızgarada 1). */
export const adjacentHexes = (s: HexScaleSrc): number => hexesWithin(ADJACENT_FT, s);

/**
 * Görev V2-HARITA B2: veri/kural nesnesinde ft olarak yazılmış mesafe. Önce eski altıgen anahtarı (`legacy`, 5 ft altıgen sayısı
 * × 5): veride artık yok, yalnız eski kayıtların Game Master ezmesinde (`map.ruleParams`) kalır ve o kazanır; yoksa `<ft>` anahtarı.
 * İkisi de sayı değilse `undefined`.
 */
export function dataFt(o: object | null | undefined, ftKey: string, legacy?: string): number | undefined {
  const r = o as Record<string, unknown> | null | undefined;
  const old = legacy ? r?.[legacy] : undefined;
  if (typeof old === 'number') return old * HEX_FEET_DEFAULT;
  const v = r?.[ftKey];
  return typeof v === 'number' ? v : undefined;
}

/** `dataFt`'nin altıgen karşılığı (⌊ft / hexFeet⌋; 5 ft ızgarada eski altıgen değeriyle aynı). */
export function dataHexes(o: object | null | undefined, ftKey: string, s: HexScaleSrc, legacy?: string): number | undefined {
  const ft = dataFt(o, ftKey, legacy);
  return ft === undefined ? undefined : hexesWithin(ft, s);
}
