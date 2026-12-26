/**
 * Görev HAZIR-SAVAS: Akın tablosundaki (`data/akinlar.json`) savaşın tek başına kurulumu. Liste, görev ve ölçek Akın'ınkiyle aynı yerden
 * (`akinTablo.ts`); burada yalnız Game Master kurulumunun sayaçlarına çevrilir. Saf; canavar verisi yüklü olmalı.
 */
import { haritaSavasi, savasOlcegi, seyrelt, TABLO_ZORLUKLAR, type AkinSavasi, type AkinTanimi, type TabloZorluk } from '../journey/akinTablo';
import { kadroSayaclari, mahserKadrosu, type DusmanSecimi } from './kadro';

export interface HazirSavasi { akin: AkinTanimi; savas: AkinSavasi; /** Partiye göre ölçekli liste (en güçlüsü önce) ve can çarpanı. */ dusmanlar: Record<string, number>; can: number }

/** Haritanın bant ve zorluktaki savaşı; tabloda yoksa null. */
export function hazirSavasi(mapId: string, bant: number, zorluk: TabloZorluk, levels: readonly number[]): HazirSavasi | null {
  const h = haritaSavasi(mapId, bant, zorluk);
  return h && { akin: h.akin, savas: h.savas, ...savasOlcegi(h.akin, h.i, levels) };
}
/** Haritanın tabloda savaşı var mı (her bant ve zorlukta ya hepsi ya hiçbiri). */
export const hazirVar = (mapId: string): boolean => TABLO_ZORLUKLAR.some((z) => haritaSavasi(mapId, 1, z) !== null);

/** Listenin kurulum sayaçları: canavarlar ve kâğıt bosslar; bossun kadrosundaki hayvan kendi sayacında. */
export function hazirSecimi(dusmanlar: Record<string, number>): DusmanSecimi {
  const boss = Object.keys(dusmanlar)[0] as string, hayvan = mahserKadrosu(boss)?.hayvan;
  return kadroSayaclari({ dusmanlar, ...(hayvan ? { hayvan } : {}) }, boss);
}

/** Haritaya sığan liste: yer kalmazsa yardımcılar Akın'daki gibi birer birer eksilir; hiçbiri sığmıyorsa liste aynen kalır (Game Master yerleştirir). */
export function siganListe(dusmanlar: Record<string, number>, sigar: (l: Record<string, number>) => boolean): Record<string, number> {
  for (let l: Record<string, number> | null = dusmanlar; l; l = seyrelt(l)) if (sigar(l)) return l;
  return dusmanlar;
}
