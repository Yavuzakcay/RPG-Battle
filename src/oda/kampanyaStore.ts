/**
 * Görev ODA-8f (8f-1): kampanyaların ve bu cihazın kimliğinin saklanması (yalnız bu cihaz; sunucu yok). Kampanyalar
 * `rpg-battle-kampanya` (`{ surum, kampanyalar }`), cihaz sırrı `rpg-battle-cihaz` (128 bit; kurtarma koduyla başka cihaza
 * taşınır). Oda, karakter, savaş ve yolculuk kayıtlarına dokunmaz. Saf model `src/room/masa/kampanya.ts`, `cihaz.ts`.
 */
import { listeOku, listeYaz, yaz, yerelDepo, type Depo, type ListeTuru } from '../app/depo';
import { KAMPANYA_KEY, KAMPANYA_SURUM, kampanyaEksik, kampanyaNormal, type Kampanya } from '../room/masa/kampanya';
import { uyelikBirlestir, type UyelikKaydi } from '../room/masa/uyelik';
import { cihazSirriUret, sirMi } from '../room/masa/cihaz';
import { guvenliRng } from '../room/code';

/** Görev SAGLAMLIK: okunamayan kampanya (ya da kampanyadan düşen oyuncu, oturum, not) silinmez, ayrılır (`app/depo.ts`). */
const TUR: ListeTuru<Kampanya> = { anahtar: KAMPANYA_KEY, alan: 'kampanyalar', oku: kampanyaNormal, ad: (k) => k.ad, eksik: kampanyaEksik };

export const CIHAZ_KEY = 'rpg-battle-cihaz';

export const kampanyalariOku = (d: Depo | null = yerelDepo()): Kampanya[] => listeOku(TUR, d);

export function kampanyalariYaz(list: Kampanya[], d: Depo | null = yerelDepo()): void {
  listeYaz(KAMPANYA_KEY, list, (kampanyalar) => ({ surum: KAMPANYA_SURUM, kampanyalar }), d);
}

export const kampanyaOku = (id: string | undefined, d: Depo | null = yerelDepo()): Kampanya | null =>
  (id ? kampanyalariOku(d).find((k) => k.id === id) : undefined) ?? null;

/** Kampanyayı değiştirir ve yazar (yoksa ya da değişmediyse dokunmaz); yeni hâli döner. */
export function kampanyaGuncelle(id: string, fn: (k: Kampanya) => Kampanya, d: Depo | null = yerelDepo()): Kampanya | null {
  const list = kampanyalariOku(d);
  const eski = list.find((k) => k.id === id);
  if (!eski) return null;
  const yeni = fn(eski);
  if (yeni !== eski) kampanyalariYaz(list.map((k) => (k.id === id ? yeni : k)), d);
  return yeni;
}

/** Kampanyayı ekler ya da aynı kimliklisinin yerine yazar (içe aktarma). */
export function kampanyaKaydet(k: Kampanya, d: Depo | null = yerelDepo()): void {
  const list = kampanyalariOku(d);
  kampanyalariYaz([k, ...list.filter((x) => x.id !== k.id)], d);
}

export function kampanyaSil(id: string, d: Depo | null = yerelDepo()): void {
  kampanyalariYaz(kampanyalariOku(d).filter((k) => k.id !== id), d);
}

/** HIZALANMA-DUZENLE: odanın üyelik defteri (kampanyadaki ve oda kaydındaki birlikte). */
export const odaDefteri = (o: { kampanyaId?: string; uyelikler?: UyelikKaydi[] }, d: Depo | null = yerelDepo()): UyelikKaydi[] =>
  uyelikBirlestir(o.uyelikler, kampanyaOku(o.kampanyaId, d)?.uyelikler);

/** Bu cihazın sırrı; yoksa üretilir ve yazılır (depolama yoksa bu sayfalık). */
let bellekte: string | null = null;
export function cihazSirri(d: Depo | null = yerelDepo()): string {
  try {
    const v = d?.getItem(CIHAZ_KEY);
    if (sirMi(v)) return v;
  } catch { /* depolama yok */ }
  const yeni = bellekte ?? cihazSirriUret(guvenliRng());
  bellekte = yeni;
  yaz(CIHAZ_KEY, yeni, d);
  return yeni;
}

/** Kurtarma koduyla gelen sırrı bu cihaza yazar (eski kimlik kaybolur). */
export function cihazSirriYaz(sir: string, d: Depo | null = yerelDepo()): boolean {
  if (!sirMi(sir)) return false;
  bellekte = sir;
  yaz(CIHAZ_KEY, sir, d);
  return true;
}
