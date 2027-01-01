/**
 * Görev TAS-VE-DORT-YER (217+): eşyanın element taşı yuvası (kademe ve taş yeri; `data/yuva-kademe.json`). Her zırh, kalkan, silah ve
 * değnek 1 yuva taşır; kademe nadirlikten, bütün türlerde aynı tablo (sıradan ve olağandışı Sv.1, nadir ve çok nadir Sv.2, efsanevi
 * Sv.3). Motor (`sockets.ts`) ve kart metinleri (`ui/yuvaMetni.ts`) aynı işlevi okur. Saf.
 */
import data from '../../data/yuva-kademe.json';
import kural from '../../data/yuva-kurallari.json';
import type { Item } from '../data';
import { itemTier, srdTuru, type ItemTier } from './itemCategory';
import { kusanmaTuru, tabanAdaylari } from './kusanma';
import { weapons } from '../data';

export type YuvaKademesi = 1 | 2 | 3;
/** Dört taş yeri. */
export type TasYeri = 'govde' | 'kalkan' | 'ana' | 'yan';
export interface EsyaYuvasi { kademe: YuvaKademesi; yer: TasYeri; sayi: number; /** Taş büyü saldırısı isabetine (değnek, küçük asa). */ odak?: true }

const NADIRLIK = data.nadirlik as Record<ItemTier, YuvaKademesi>;
const EK = data.nadirlikEk as Record<string, ItemTier>;
const YUVASIZ = new Set(data.yuvasiz);
const OZEL = kural.konak.ozel as Record<string, { yuva: number; kademe: number }>;

/** Yuva almayan eşya mı (Kaltakkıran, binek zırhı). */
export const yuvasizMi = (it: Pick<Item, 'id'>): boolean => YUVASIZ.has(it.id);
/** Eşyanın nadirliğinden yuva kademesi. */
export const nadirlikKademesi = (it: Item): YuvaKademesi => NADIRLIK[EK[it.id] ?? itemTier(it)];
/** Değnek mi (SRD Wand ve Rod; silah olan değnek silahtır). */
export const degnekMi = (it: Item): boolean => data.degnek.includes(srdTuru(it) ?? '') && !kusanmaTuru(it);
/** Tek parça silahın taş yeri, taban silah kimliğinden. */
export const silahYeri = (taban: string): 'ana' | 'yan' => (data.yanTaban.includes(taban) ? 'yan' : 'ana');

/** Eşyanın yuvası; yuva almayan eşyada `null`. `taban`: tabanı seçilen silahta seçilen (yoksa ilk aday). */
export function esyaYuvasi(it: Item, taban?: string | null): EsyaYuvasi | null {
  const ozel = OZEL[it.id];
  if (ozel) return { kademe: ozel.kademe as YuvaKademesi, yer: 'govde', sayi: ozel.yuva };
  if (yuvasizMi(it)) return null;
  const kademe = nadirlikKademesi(it), tur = kusanmaTuru(it);
  if (tur === 'silah') { const ad = taban ?? tabanAdaylari(it)[0]; return { kademe, yer: it.yer ?? silahYeri(weapons.find((w) => w.name === ad)?.id ?? ''), sayi: 1 }; }
  if (tur === 'zirh' || (it.katalog?.tur === 'zirh' && !tur)) return { kademe, yer: 'govde', sayi: 1 };
  if (tur === 'eldiven') return { kademe, yer: 'ana', sayi: 1 };
  if (tur === 'kalkan' || tur === 'kol') return { kademe, yer: 'kalkan', sayi: 1 };
  return tur === 'odak' || degnekMi(it) ? { kademe, yer: 'yan', sayi: 1, odak: true } : null;
}
