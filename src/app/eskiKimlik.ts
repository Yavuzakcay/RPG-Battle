/**
 * Görev EJDER-ADLARI eki: iç kimliği değişen zar temaları ve dünya haritası yerleri. Eşlemenin tek kaynağı `data/eski-kimlik.json`.
 * Cihazdaki kayıt okunurken (`depo.ts`) ve karakter dosyası açılırken metin bir kez çevrilir; odadan gelen karakterin zarı
 * `yeniKimlik` ile okunur. Kayıt sürümü aynı. Yaprak modül (ana parçada).
 */
import veri from '../../data/eski-kimlik.json';

const YENI: Record<string, string> = { ...veri.zar, ...veri.yer };
const DESEN = new RegExp(`"(${Object.keys(YENI).join('|')})"`, 'g');

export const yeniKimlik = (id: string): string => (Object.hasOwn(YENI, id) ? YENI[id]! : id);
/** JSON metninde değeri (ya da alan adı) tam olarak eski kimlik olan yerleri çevirir; başka metne dokunmaz. */
export const kimlikleriYenile = (json: string): string => json.replace(DESEN, (_, id: string) => `"${YENI[id]!}"`);
