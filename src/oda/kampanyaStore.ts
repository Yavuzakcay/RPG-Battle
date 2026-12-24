/**
 * Görev ODA-8f (8f-1): kampanyaların ve bu cihazın kimliğinin saklanması (yalnız bu cihaz; sunucu yok). Kampanyalar
 * `rpg-battle-kampanya` (`{ surum, kampanyalar }`), cihaz sırrı `rpg-battle-cihaz` (128 bit; kurtarma koduyla başka cihaza
 * taşınır). Oda, karakter, savaş ve yolculuk kayıtlarına dokunmaz. Saf model `src/room/masa/kampanya.ts`, `cihaz.ts`.
 */
import { KAMPANYA_KEY, KAMPANYA_SURUM, kampanyaNormal, type Kampanya } from '../room/masa/kampanya';
import { uyelikBirlestir, type UyelikKaydi } from '../room/masa/uyelik';
import { cihazSirriUret, sirMi } from '../room/masa/cihaz';
import { guvenliRng } from '../room/code';

type Depo = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
const varsayilan = (): Depo | null => { try { return typeof localStorage === 'undefined' ? null : localStorage; } catch { return null; } };

export const CIHAZ_KEY = 'rpg-battle-cihaz';

export function kampanyalariOku(d: Depo | null = varsayilan()): Kampanya[] {
  try {
    const raw = d?.getItem(KAMPANYA_KEY);
    if (!raw) return [];
    const v = JSON.parse(raw) as { kampanyalar?: unknown };
    return (Array.isArray(v.kampanyalar) ? v.kampanyalar : []).map(kampanyaNormal).filter((k): k is Kampanya => k !== null);
  } catch { return []; }
}

export function kampanyalariYaz(list: Kampanya[], d: Depo | null = varsayilan()): void {
  try { d?.setItem(KAMPANYA_KEY, JSON.stringify({ surum: KAMPANYA_SURUM, kampanyalar: list })); } catch { /* yalnız bu oturumda */ }
}

export const kampanyaOku = (id: string | undefined, d: Depo | null = varsayilan()): Kampanya | null =>
  (id ? kampanyalariOku(d).find((k) => k.id === id) : undefined) ?? null;

/** Kampanyayı değiştirir ve yazar (yoksa ya da değişmediyse dokunmaz); yeni hâli döner. */
export function kampanyaGuncelle(id: string, fn: (k: Kampanya) => Kampanya, d: Depo | null = varsayilan()): Kampanya | null {
  const list = kampanyalariOku(d);
  const eski = list.find((k) => k.id === id);
  if (!eski) return null;
  const yeni = fn(eski);
  if (yeni !== eski) kampanyalariYaz(list.map((k) => (k.id === id ? yeni : k)), d);
  return yeni;
}

/** Kampanyayı ekler ya da aynı kimliklisinin yerine yazar (içe aktarma). */
export function kampanyaKaydet(k: Kampanya, d: Depo | null = varsayilan()): void {
  const list = kampanyalariOku(d);
  kampanyalariYaz([k, ...list.filter((x) => x.id !== k.id)], d);
}

export function kampanyaSil(id: string, d: Depo | null = varsayilan()): void {
  kampanyalariYaz(kampanyalariOku(d).filter((k) => k.id !== id), d);
}

/** HIZALANMA-DUZENLE: odanın üyelik defteri (kampanyadaki ve oda kaydındaki birlikte). */
export const odaDefteri = (o: { kampanyaId?: string; uyelikler?: UyelikKaydi[] }, d: Depo | null = varsayilan()): UyelikKaydi[] =>
  uyelikBirlestir(o.uyelikler, kampanyaOku(o.kampanyaId, d)?.uyelikler);

/** Bu cihazın sırrı; yoksa üretilir ve yazılır (depolama yoksa bu sayfalık). */
let bellekte: string | null = null;
export function cihazSirri(d: Depo | null = varsayilan()): string {
  try {
    const v = d?.getItem(CIHAZ_KEY);
    if (sirMi(v)) return v;
  } catch { /* depolama yok */ }
  const yeni = bellekte ?? cihazSirriUret(guvenliRng());
  bellekte = yeni;
  try { d?.setItem(CIHAZ_KEY, yeni); } catch { /* yalnız bu sayfada */ }
  return yeni;
}

/** Kurtarma koduyla gelen sırrı bu cihaza yazar (eski kimlik kaybolur). */
export function cihazSirriYaz(sir: string, d: Depo | null = varsayilan()): boolean {
  if (!sirMi(sir)) return false;
  bellekte = sir;
  try { d?.setItem(CIHAZ_KEY, sir); } catch { /* yalnız bu sayfada */ }
  return true;
}
