/**
 * Görev KARAKTER-SABLON: hazır karakter şablonları (`data/karakter-sablonlari.json`; yalnız tembel şablon ekranında). Şablon yalnız
 * kimlik taşır; yetenek, beceri, büyü ve kalan seçimler oluşturucunun öneri yolundan gelir (`builderDefaults.ts` `withSuggestions`).
 * Kural, kayıt ya da kimlik eklemez.
 */
import veri from '../../../data/karakter-sablonlari.json';
import { getClass, races } from '../../data';
import { newCharacter, suggestedScores, type SavedCharacter } from '../../rules/builder';
import { findSubclass, subclassPlainName } from '../../rules/subclasses';
import type { CharacterSheet } from '../../rules/stats';
import type { Lang } from '../../i18n';
import { fold } from '../../ui/fold';
import { pickCulture } from '../../ui/lineageLook';
import { isAutoName, withSuggestions } from '../builderDefaults';

type IkiDil<T = string> = { tr: T; en: T };
export interface Sablon {
  id: string; baslik: IkiDil; tanitim: IkiDil; zorluk: 'kolay' | 'orta';
  tur: string; soy?: string; /** Sur Dışı'nda Sürgün kültürü. */ surgun?: string;
  sinif: string; altSinif: string; cinsiyet: 'erkek' | 'kadin'; gecmis: string;
  donanim: { zirh: string; kalkan: boolean; silahlar: string[]; yanEl?: string };
  etiketler: IkiDil<string[]>;
}
export const SABLONLAR = veri.sablonlar as unknown as Sablon[];
/** Şablon seçilince gelen seviye: alt sınıf (ve karttaki jeton) bu seviyede açılır. */
export const SABLON_SEVIYESI: number = veri.seviye;
const SOZLUK = veri.sozluk as unknown as { sinif: Record<string, string[]>; tur: Record<string, string[]> };

/** Şablonun kimliği sayfaya yazılır (adsız, önerisiz; kart jetonu da bundan). */
export function sablonSayfasi(x: Sablon, id = x.id, level = SABLON_SEVIYESI): CharacterSheet {
  const s: CharacterSheet = {
    ...newCharacter(id).sheet, raceId: x.tur, classId: x.sinif, subclassId: x.altSinif, gender: x.cinsiyet, level,
    baseScores: suggestedScores(x.sinif), backgroundId: x.gecmis, backgroundBonuses: {},
    armorName: x.donanim.zirh, shield: x.donanim.kalkan, weapons: x.donanim.silahlar.map((name) => ({ name })),
    ...(x.donanim.yanEl ? { offHand: x.donanim.yanEl } : {}),
  };
  if (!x.soy) return s;
  return x.tur === 'human' ? { ...s, ...pickCulture({ ...s, ...(x.surgun ? { exileCulture: x.surgun } : {}) }, x.soy) } : { ...s, lineageId: x.soy };
}

/** Şablondan tam karakter: oyuncunun kendi yazdığı ad ve yükselttiği seviye kalır, gerisi baştan önerilir. */
export function sablondan(c: SavedCharacter, x: Sablon, takenNames: readonly string[] = []): SavedCharacter {
  const level = Math.max(c.sheet.level, SABLON_SEVIYESI);
  const name = isAutoName(c.sheet) ? '' : c.sheet.name;
  return withSuggestions({ ...newCharacter(c.id), sheet: { ...sablonSayfasi(x, c.id, level), name } }, takenNames);
}

export const sinifAdi = (x: Sablon): string => getClass(x.sinif).name;
export const turAdi = (x: Sablon): string => races.find((r) => r.id === x.tur)?.name ?? x.tur;
export function altSinifAdi(x: Sablon, lang: Lang): string {
  const s = findSubclass(x.sinif, x.altSinif);
  return s ? subclassPlainName(s.name, lang, x.sinif) : '';
}

const kelimeler = (s: string): string[] => fold(s).split(/[^a-z0-9]+/).filter(Boolean);
/** Aranan sözcükler iki dilde: başlık, etiketler, sınıf ve tür (eş anlamlılarıyla), alt sınıf, silahlar. */
const dizin = (x: Sablon): string[] => [...new Set(kelimeler([
  x.baslik.tr, x.baslik.en, ...x.etiketler.tr, ...x.etiketler.en, turAdi(x), sinifAdi(x), altSinifAdi(x, 'tr'), altSinifAdi(x, 'en'),
  ...(SOZLUK.sinif[x.sinif] ?? []), ...(SOZLUK.tur[x.tur] ?? []), ...x.donanim.silahlar,
].join(' ')))];
/** Sözcük aranan harflerle başlar; ekli yazım da tutar ("baltalı", "cüceler"). */
const tutar = (soz: string, q: string): boolean => soz.startsWith(q) || (soz.length >= 4 && q.startsWith(soz));

/** Bütün sözcükleri tutan şablonlar (boş aramada hepsi). */
export function sablonAra(q: string): Sablon[] {
  const k = kelimeler(q);
  return SABLONLAR.filter((x) => { const d = dizin(x); return k.every((a) => d.some((b) => tutar(b, a))); });
}

const ikili = (s: string): string[] => { const p = ` ${s} `; return Array.from({ length: p.length - 1 }, (_, i) => p.slice(i, i + 2)); };
/** Harf ikilisi benzerliği (0–1). */
function benzerlik(a: string, b: string): number {
  const x = ikili(a); const kalan = ikili(b); const n = x.length + kalan.length;
  let ortak = 0;
  for (const p of x) { const i = kalan.indexOf(p); if (i >= 0) { ortak++; kalan.splice(i, 1); } }
  return (2 * ortak) / n;
}
/** Sonuç yokken en yakın şablonlar: aranan her sözcüğün en benzer karşılığının toplamı; eşitlikte liste sırası. */
export function enYakinSablonlar(q: string, n = 3): Sablon[] {
  const k = kelimeler(q);
  return SABLONLAR.map((x, i) => { const d = dizin(x); return { x, i, p: k.reduce((t, a) => t + Math.max(...d.map((b) => (tutar(b, a) ? 1 : benzerlik(a, b)))), 0) }; })
    .sort((a, b) => b.p - a.p || a.i - b.i).slice(0, n).map((y) => y.x);
}
