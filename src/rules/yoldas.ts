/**
 * Görev YOLDAS-SAVAS: karakterin yoldaşları (saf). Sahiplik karakterin kaydındadır (`yoldaslar`), sayı sınırı yoktur; savaşa karakter başına
 * bir yoldaş gider (`yoldasSecili`). Can, Exhaustion ve günlük haklar savaşlar arasında sahibinde kalır, uzun dinlenme doldurur. Ölen yoldaş
 * listede Ölü durur; savaşta diriltilir ya da "Geri getir" ile döner. Canavar verisini bu modül okumaz (`app/yoldas.ts`).
 */
import type { SavedCharacter } from './builder';
import type { OlumKaydi } from './characterRest';

export interface Yoldas {
  /** Karakter içinde değişmeyen numara. */
  no: string;
  /** Canavar kimliği (`getMonster`). */
  canavar: string;
  /** Oyuncunun verdiği ad (yoksa canavarın adı). */
  ad?: string;
  /** Kalan can (yoksa tam). */
  hp?: number;
  bitkinlik?: number;
  /** Savaşta azalan günlük hakların kalanı (yoksa dolu). */
  kaynak?: Record<string, number>;
  olu?: true;
  olum?: OlumKaydi;
}
export type YoldasDurumu = Pick<Yoldas, 'hp' | 'bitkinlik' | 'kaynak' | 'olu' | 'olum'>;

export const YOLDAS_AD_MAX = 40;
type Sahip = Pick<SavedCharacter, 'yoldaslar' | 'yoldasSecili'>;

export const yoldaslarOf = (c: Sahip): readonly Yoldas[] => c.yoldaslar ?? [];
const yaz = <T extends Sahip>(c: T, yoldaslar: readonly Yoldas[], secili: string | undefined): T => {
  const { yoldaslar: _y, yoldasSecili: _s, ...r } = c;
  return { ...r, ...(yoldaslar.length ? { yoldaslar: [...yoldaslar] } : {}), ...(secili && yoldaslar.some((y) => y.no === secili) ? { yoldasSecili: secili } : {}) } as T;
};

/** Savaşa girebilir mi: ölü ya da 0 canlı yoldaş giremez. */
export const yoldasHazir = (y: Yoldas): boolean => !y.olu && (y.hp === undefined || y.hp > 0);
/** Savaşa götürülecek yoldaş (seçili ve hazır). */
export const savasYoldasi = (c: Sahip): Yoldas | undefined => yoldaslarOf(c).find((y) => y.no === c.yoldasSecili && yoldasHazir(y));

/** Akın'a giden kopya: seçili ve ölü olmayan yoldaş dinlenmiş hâliyle (karakter gibi; asıl kaydın yarası koşuya geçmez). */
export function kosuYoldasi(c: Sahip): Yoldas | undefined {
  const y = yoldaslarOf(c).find((k) => k.no === c.yoldasSecili && !k.olu);
  return y && { no: y.no, canavar: y.canavar, ...(y.ad ? { ad: y.ad } : {}) };
}

const temizAd = (ad: string | undefined): string => (ad ?? '').trim().slice(0, YOLDAS_AD_MAX);
/** Yeni yoldaş; götürülecek yoldaş yoksa kendiliğinden seçilir. */
export function yoldasEkle<T extends Sahip>(c: T, canavar: string, ad?: string): T {
  const liste = yoldaslarOf(c);
  const no = `y${Math.max(0, ...liste.map((y) => Number(y.no.slice(1)) || 0)) + 1}`;
  return yaz(c, [...liste, { no, canavar, ...(temizAd(ad) ? { ad: temizAd(ad) } : {}) }], savasYoldasi(c) ? c.yoldasSecili : no);
}
export const yoldasCikar = <T extends Sahip>(c: T, no: string): T => yaz(c, yoldaslarOf(c).filter((y) => y.no !== no), c.yoldasSecili);
/** Götürülecek yoldaşı seçer (`null`: yoldaş götürmez). */
export const yoldasSec = <T extends Sahip>(c: T, no: string | null): T => yaz(c, yoldaslarOf(c), no ?? undefined);
const degistir = <T extends Sahip>(c: T, no: string, f: (y: Yoldas) => Yoldas): T => yaz(c, yoldaslarOf(c).map((y) => (y.no === no ? f(y) : y)), c.yoldasSecili);
export const yoldasAdla = <T extends Sahip>(c: T, no: string, ad: string): T => degistir(c, no, ({ ad: _a, ...y }) => ({ ...y, ...(temizAd(ad) ? { ad: temizAd(ad) } : {}) }));
/** Dirilen yoldaş 1 HP ile döner (karakter gibi). */
export function dirilenYoldas(y: Yoldas): Yoldas { if (!y.olu) return y; const { olu: _o, olum: _k, ...r } = y; return { ...r, hp: 1 }; }
/** "Geri getir". */
export const yoldasGetir = <T extends Sahip>(c: T, no: string): T => degistir(c, no, dirilenYoldas);
/** Savaş sonu durumu. */
export const yoldasDurumYaz = <T extends Sahip>(c: T, no: string, d: YoldasDurumu): T =>
  degistir(c, no, ({ hp: _h, bitkinlik: _b, kaynak: _k, olu: _o, olum: _l, ...y }) => ({ ...y, ...d }));

/**
 * Dinlenme. Uzun: can ve haklar dolar, Exhaustion 1 azalır; 0 canlı yoldaş karakter gibi yalnız 1 HP ile kalkar. Kısa: HP zarı canavar
 * verisinde olmadığından can vermez. `ek`: Delta Serene Presence'ın ek Exhaustion azalması.
 */
export function yoldasDinlen(y: Yoldas, tur: 'kisa' | 'uzun', ek = 0): Yoldas {
  if (y.olu) return y;
  const { hp, bitkinlik, kaynak, ...r } = y;
  if (tur === 'uzun' && hp !== undefined && hp <= 0) return { ...y, hp: 1 };
  const b = Math.max(0, (bitkinlik ?? 0) - (tur === 'uzun' ? 1 : 0) - ek);
  return { ...r, ...(tur === 'kisa' && hp !== undefined ? { hp } : {}), ...(b > 0 ? { bitkinlik: b } : {}), ...(tur === 'kisa' && kaynak ? { kaynak } : {}) };
}
export const yoldasYorgun = (y: Yoldas): boolean => !y.olu && (y.hp !== undefined || !!y.bitkinlik || !!y.kaynak);
export const yoldaslarDinlen = <T extends Sahip>(c: T, tur: 'kisa' | 'uzun', ek = 0): T =>
  (yoldaslarOf(c).length ? yaz(c, yoldaslarOf(c).map((y) => yoldasDinlen(y, tur, ek)), c.yoldasSecili) : c);

/**
 * Oda kilidi: odadaki karakterin yoldaşlarını yalnız Game Master verir, alır ve geri getirir. Oyuncunun kâğıdından yalnız odadaki yoldaşın
 * adı, ölü değilse durumu (dinlenme, savaş) ve götürülecek yoldaş seçimi geçer.
 */
export function yoldasKilidi(odadaki: Sahip, gelen: SavedCharacter): SavedCharacter {
  const g = yoldaslarOf(gelen);
  const liste = yoldaslarOf(odadaki).map((y): Yoldas => {
    const x = g.find((k) => k.no === y.no && k.canavar === y.canavar);
    if (!x) return y;
    const { ad: _a, ...r } = y;
    const ad = x.ad ? { ad: x.ad } : {};
    return y.olu ? { ...r, ...ad } : x;
  });
  return yaz(gelen, liste, gelen.yoldasSecili);
}

const nesne = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const sayi = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0;
/** Kayıttan ya da dosyadan okunan liste: bozuk ve yinelenen satır atlanır. */
export function yoldasNormal(v: unknown): Yoldas[] {
  if (!Array.isArray(v)) return [];
  const out: Yoldas[] = [];
  for (const x of v) {
    if (!nesne(x) || typeof x.no !== 'string' || !/^y\d+$/.test(x.no) || typeof x.canavar !== 'string' || !x.canavar || out.some((y) => y.no === x.no)) continue;
    const kaynak = nesne(x.kaynak) ? Object.fromEntries(Object.entries(x.kaynak).filter((e): e is [string, number] => sayi(e[1]))) : {};
    const ad = typeof x.ad === 'string' ? temizAd(x.ad) : '';
    out.push({ no: x.no, canavar: x.canavar, ...(ad ? { ad } : {}), ...(sayi(x.hp) ? { hp: Math.floor(x.hp) } : {}), ...(sayi(x.bitkinlik) && x.bitkinlik > 0 ? { bitkinlik: Math.min(5, Math.floor(x.bitkinlik)) } : {}),
      ...(Object.keys(kaynak).length ? { kaynak } : {}), ...(x.olu === true ? { olu: true as const } : {}),
      ...(x.olu === true && nesne(x.olum) && typeof x.olum.zaman === 'string' && typeof x.olum.neden === 'string' ? { olum: x.olum as unknown as OlumKaydi } : {}) });
  }
  return out;
}
/** Karakter kaydındaki yoldaş alanlarını doğrular. */
export const yoldasGoc = <T extends Sahip>(c: T): T => (c.yoldaslar === undefined && c.yoldasSecili === undefined ? c : yaz(c, yoldasNormal(c.yoldaslar), c.yoldasSecili));
