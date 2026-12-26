/**
 * HEX-TAKIM C: eşyanın kartta görünen tür adı (Boomerang, Medallion, Katana…). Yalnız görünüm: taban silah, yetkinlik ve ustalık
 * değişmez. Tek okuyucu burası (oluşturucu, Akın ödülü, karakter kartı, savaş menüsü, Dungeondex); veri `data/esya-tur-adi.json`. Saf.
 */
import veri from '../../data/esya-tur-adi.json';
import { items, weapons, type Item } from '../data';
import { silahEsyasi } from './silahKimlik';

const AILE = veri.aile as Record<string, string>;
const ESYA = veri.esya as Record<string, string>;

/** Eşyanın kendi tür adı; yoksa undefined (tabanın adı görünür). */
export const ozelTurAdi = (it: Pick<Item, 'id' | 'aile'>): string | undefined => ESYA[it.id] ?? (it.aile ? AILE[it.aile] : undefined);
const GIZLI_TABAN = new Set(veri.tabanGizli);
/** Tabanı oyuncuya yazılmayan aile (cellat baltası: kural Rapier'inki, kart balta der). */
export const tabanGizli = (it: Pick<Item, 'aile'>): boolean => GIZLI_TABAN.has(it.aile ?? '');
/** Karttaki tür adı: kendi adı, yoksa tabanı. */
export const turAdi = (it: Pick<Item, 'id' | 'aile'>, taban: string | null | undefined): string => ozelTurAdi(it) ?? taban ?? '';
/** Ustalık listesinde silahın adı: karakter o tabanı yalnız tabanı gizli bir eşyayla taşıyorsa eşyanın adı. */
export function ustalikSilahi(s: { weapons?: ReadonlyArray<{ name: string }>; itemNames: readonly string[]; canta?: readonly string[] }, id: string): string {
  const w = weapons.find((x) => x.id === id);
  if (!w || (s.weapons ?? []).some((x) => x.name === w.name)) return w?.name ?? id;
  const it = [...s.itemNames, ...(s.canta ?? [])].map((n) => items.find((i) => i.name === n)).find((i) => i && i.katalog?.taban === id && tabanGizli(i));
  return it?.name ?? w.name;
}
/** Saldırı seçeneğinin (`<taban>#<eşya>`) kendi tür adı; büyüsüz silahta ve tür adı olmayan eşyada undefined. */
export function saldiriTurAdi(weaponId: string | undefined): string | undefined {
  const id = silahEsyasi(weaponId), it = id && items.find((i) => i.id === id);
  return it ? ozelTurAdi(it) : undefined;
}

const GIZLI = new Set(veri.guc.gizli), METIN = new Set(veri.guc.metin), OZET = new Set(veri.guc.ozet);
/** Güç başlığının kartta nasıl yazılacağı: üst satır söylüyor (`gizli`), adı yerine metni, adı yerine eşyanın özeti, ya da adı. */
const TEKRAR = new Set(veri.guc.tekrar), YETER = new Set(veri.guc.metinYeter);
export const gucYeri = (ad: string, esya = ''): 'gizli' | 'metin' | 'ozet' | 'ad' => (GIZLI.has(ad) || (METIN.has(ad) && TEKRAR.has(esya)) ? 'gizli' : METIN.has(ad) ? 'metin' : OZET.has(ad) ? 'ozet' : 'ad');
/** Bu eşyada güç metni bonusları da sayar: kart sayıları ayrıca yazmaz. */
export const metinYeter = (esya: string): boolean => YETER.has(esya);
