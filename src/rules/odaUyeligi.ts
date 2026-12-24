/**
 * HIZALANMA-DUZENLE: karakterin oda üyelikleri (saf). Karakter birden çok odaya üye olabilir; herhangi birine üyeyken oyuncu
 * Alignment'ı değiştiremez, "Odadan at" yalnız o odanın üyeliğini siler, liste boşalınca kilit açılır. Oda kopyasında yalnız o odanın
 * üyeliği durur: öbür odalar o Game Master'a gitmez.
 */
import type { OdaUyeligi } from './builder';

type Uyeli = { uyelikler?: OdaUyeligi[] };

export const uyelikleriOf = (c: { uyelikler?: OdaUyeligi[] } | undefined): readonly OdaUyeligi[] => c?.uyelikler ?? [];

/** Listeyi karaktere yazar; boş listede alan yazılmaz. */
export function uyelikYaz<T extends Uyeli>(c: T, liste: readonly OdaUyeligi[]): T {
  const { uyelikler: _u, ...r } = c;
  return (liste.length ? { ...r, uyelikler: [...liste] } : r) as T;
}

/** Üyelik eklenir; aynı odanınki (ya da aynı numara) yenilenir, öbür odalarınki kalır. */
export const uyelikKat = (liste: readonly OdaUyeligi[], u: OdaUyeligi): OdaUyeligi[] => [...liste.filter((x) => x.oda !== u.oda && x.no !== u.no), u];

/** Biten numaralar listeden düşer. */
export const uyelikCikar = (liste: readonly OdaUyeligi[], bitenler: readonly string[]): OdaUyeligi[] => liste.filter((x) => !bitenler.includes(x.no));

const uyelikMi = (v: unknown): v is OdaUyeligi => {
  const x = v as Partial<OdaUyeligi> | null;
  return !!x && typeof x === 'object' && typeof x.oda === 'string' && typeof x.no === 'string' && typeof x.ad === 'string';
};
/** Kayıttan okuma: eski tek üyelik (`uyelik`) listeye döner, bozuk öğeler düşer. Üyeliksiz karakter aynen (aynı nesne). */
export function uyelikGoc<T extends object>(c: T): T {
  const { uyelik, uyelikler, ...r } = c as T & { uyelik?: unknown; uyelikler?: unknown };
  if (uyelik === undefined && uyelikler === undefined) return c;
  const liste = [...(uyelik === undefined ? [] : [uyelik]), ...(Array.isArray(uyelikler) ? uyelikler : [])].filter(uyelikMi).reduce<OdaUyeligi[]>(uyelikKat, []);
  return uyelikYaz(r as Uyeli, liste) as unknown as T;
}
