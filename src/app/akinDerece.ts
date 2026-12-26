/** Görev AKIN: cihazdaki en iyi dereceler (tembel parçada; ana menü okumaz). */
import { jsonOku, yaz, yerelDepo, type Depo } from './depo';

export const AKIN_DERECE_KEY = 'rpg-battle-akin-dereceler';
/** Biyomu olmayan koşu: kurulumun varsayılanı; güzergâhta `kosu.biyom` alanı yok. */
export const KARISIK = 'karisik';

/** Zorluk ve uzunluk (Karışık; AKIN-20'den önceki biyom koşularında sonunda biyom) ya da tablo akını başına en iyi derece: kazanılan savaş sayısı (hepsi kazanıldıysa koşu bitmiş demektir). */
export type AkinDereceler = Record<string, number>;
/** Karışık'ın anahtarı biyomlardan önceki anahtarla aynı: eski dereceler ona sayılır. */
export const dereceAnahtari = (zorluk: string, uzunluk: number, biyom: string = KARISIK): string => `${zorluk}:${uzunluk}${biyom === KARISIK ? '' : `:${biyom}`}`;

export function akinDereceleri(s: Depo | null = yerelDepo()): AkinDereceler {
  return Object.fromEntries(Object.entries(jsonOku<Record<string, unknown>>(AKIN_DERECE_KEY, s) ?? {}).filter((e): e is [string, number] => typeof e[1] === 'number' && e[1] >= 0));
}

/** AKIN-20: tablo akınının anahtarı (`orman:2:zor`); eski anahtarlar zorlukla başlar, çakışmaz. */
export const tabloDereceAnahtari = (biyom: string, bant: number, zorluk: string): string => `${biyom}:${bant}:${zorluk}`;

/** Dereceyi verilen anahtara yazar; yeni en iyi ise true. */
export function dereceYaz(k: string, kazanilan: number, s: Depo | null = yerelDepo()): boolean {
  const d = akinDereceleri(s);
  if (kazanilan <= (d[k] ?? 0)) return false;
  return yaz(AKIN_DERECE_KEY, JSON.stringify({ ...d, [k]: kazanilan }), s);
}

/** Malek Koşusu'nun derecesi: yedi savaş üzerinden, yedisini yenende son savaşın kaçıncı denemesi olduğuyla. */
export interface MalekDerece { kazanilan: number; deneme: number }
const MALEK_KEY = 'malek', MALEK_DENEME = 'malek:deneme', MALEK_SAVAS = 7;

export function malekDerecesi(d: AkinDereceler = akinDereceleri()): MalekDerece | null {
  const kazanilan = d[MALEK_KEY] ?? 0;
  return kazanilan > 0 ? { kazanilan, deneme: Math.max(1, d[MALEK_DENEME] ?? 1) } : null;
}

/** Çok savaş kazanan, hepsini kazananlardan da az denemeli olan iyidir; yeni en iyi ise true. */
export function malekDereceYaz(y: MalekDerece, s: Depo | null = yerelDepo()): boolean {
  const d = akinDereceleri(s);
  const eski = malekDerecesi(d);
  const tam = y.kazanilan >= MALEK_SAVAS;
  if (y.kazanilan <= (eski?.kazanilan ?? 0) && !(tam && eski && y.deneme < eski.deneme)) return false;
  return yaz(AKIN_DERECE_KEY, JSON.stringify({ ...d, [MALEK_KEY]: y.kazanilan, ...(tam ? { [MALEK_DENEME]: y.deneme } : {}) }), s);
}
