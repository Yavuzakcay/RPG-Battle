/** Görev AKIN: cihazdaki en iyi dereceler (tembel parçada; ana menü okumaz). */
import { jsonOku, yaz, yerelDepo, type Depo } from './depo';

export const AKIN_DERECE_KEY = 'rpg-battle-akin-dereceler';
/** Biyomu olmayan koşu: kurulumun varsayılanı; güzergâhta `kosu.biyom` alanı yok. */
export const KARISIK = 'karisik';

/** Zorluk, uzunluk ve biyom başına en iyi derece: kazanılan savaş sayısı (hepsi kazanıldıysa koşu bitmiş demektir). */
export type AkinDereceler = Record<string, number>;
/** Karışık'ın anahtarı biyomlardan önceki anahtarla aynı: eski dereceler ona sayılır. */
export const dereceAnahtari = (zorluk: string, uzunluk: number, biyom: string = KARISIK): string => `${zorluk}:${uzunluk}${biyom === KARISIK ? '' : `:${biyom}`}`;

export function akinDereceleri(s: Depo | null = yerelDepo()): AkinDereceler {
  return Object.fromEntries(Object.entries(jsonOku<Record<string, unknown>>(AKIN_DERECE_KEY, s) ?? {}).filter((e): e is [string, number] => typeof e[1] === 'number' && e[1] >= 0));
}

/** Dereceyi yazar; yeni en iyi ise true. */
export function dereceYaz(zorluk: string, uzunluk: number, kazanilan: number, biyom?: string, s: Depo | null = yerelDepo()): boolean {
  const d = akinDereceleri(s);
  const k = dereceAnahtari(zorluk, uzunluk, biyom);
  if (kazanilan <= (d[k] ?? 0)) return false;
  return yaz(AKIN_DERECE_KEY, JSON.stringify({ ...d, [k]: kazanilan }), s);
}
