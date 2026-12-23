/**
 * HIZALANMA-SERBEST: oluşturma anında serbest hizalanma (yalnız yeni karakter; oluşturucuyla tembel yüklenir). HIZALANMA-KAYDIR'ın
 * sıfır toplam kuralı yok: on iki eksenin her biri birbirinden bağımsız −100…+100; Düzen, İyilik ve etiket eksenlerden canlı türer.
 * - Başlangıç önerisi kaynakların toplamıdır (`startValue`); oyuncu dokunmadıkça kaynak değişince yeniden hesaplanır.
 * - Kare seçmek hızlı ayardır: şimdiki dağılım grup içinde eşit kaydırılır, ortalamalar karenin merkezine (`kareMerkezi`) gelir.
 * - Etiket histerezissizdir: kova ve eksen kovaları her değişiklikte yeniden kurulur; bu yüzden oluştururken verilen değer sonradan
 *   "eşik aşımı" sayılmaz (Moral yeni yol).
 * Saf; bütün değerler tam sayı, sınır `ALIGN.eksen`.
 */
import { ALIGN, axesOf, DUZEN_EKSENLERI, ERDEM_EKSENLERI, newAlignment, pointOf, recompute, squareCenter, type Alignment, type Axes, type Bucket, type Eksen, type Point } from './alignment';

const N: number = ALIGN.eksen;
const clamp = (v: number): number => Math.max(-N, Math.min(N, v));

/**
 * Eksenleri aynı miktarda kaydırarak toplamı tam `hedef` yapar (eksenler arası farklar korunur). Sınıra dayanan
 * eksenin payı öbürlerine kalır; bölünmeyen artık ilk kayabilen eksenlere 1'er yazılır.
 */
export function fitTotal(x: Axes, ks: readonly Eksen[], hedef: number): Partial<Axes> {
  const at = (s: number) => ks.map((k) => clamp(x[k] + s)), sum = (v: number[]) => v.reduce((a, b) => a + b, 0);
  let s = -2 * N;
  while (s < 2 * N && sum(at(s + 1)) <= hedef) s++;
  const v = at(s), next = at(s + 1);
  let rest = hedef - sum(v);
  return Object.fromEntries(ks.map((k, i) => {
    const up = rest > 0 && (next[i] as number) > (v[i] as number);
    if (up) rest--;
    return [k, (v[i] as number) + (up ? 1 : 0) + 0];
  }));
}

/** Bir ekseni `v` yapar (±100, tam sayı); öbür eksenler aynen kalır. */
export const setAxis = (x: Axes, k: Eksen, v: number): Axes => ({ ...x, [k]: clamp(Math.round(v)) + 0 });

/** Oyuncunun başlangıcı: kovalar değerden yeniden kurulur (önceki etiketin histerezisi taşınmaz). */
const startAt = (a: Alignment, eksenler: Axes): Alignment => {
  const { kova: _k, eksenKova: _e, ...rest } = a;
  return recompute({ ...rest, ...pointOf(eksenler), baslangic: pointOf(eksenler), baslangicTuru: 'kare' });
};
/** Kaydırıcı: şimdiki dağılımda tek eksen değişir. */
export const withAxis = (a: Alignment, k: Eksen, v: number): Alignment => ({ ...startAt(a, setAxis(axesOf(a), k, v)), kaydirma: true });
/** Kare seçimi: şimdiki dağılım eşit kayar, ortalamalar karenin merkezinde. */
export function pickSquare(a: Alignment, d: Bucket, g: Bucket): Alignment {
  const x = axesOf(a), c = squareCenter(d, g);
  return startAt(a, { ...fitTotal(x, DUZEN_EKSENLERI, c.duzen * DUZEN_EKSENLERI.length), ...fitTotal(x, ERDEM_EKSENLERI, c.iyilik * ERDEM_EKSENLERI.length) } as Axes);
}
/** "Öneriye dön": kaynakların güncel toplamı. */
export const suggestedStart = (kaynak: Point): Alignment => newAlignment(kaynak, 'otomatik');
/** Yeni karakterin başlangıcı: oyuncu dokunduysa (kaydırıcı ya da kare) aynen, yoksa güncel öneri. `yalnizOtomatik`: Game Master ayarı. */
export const creationAlignment = (a: Alignment | undefined, kaynak: Point, yalnizOtomatik: boolean): Alignment =>
  (a?.baslangicTuru === 'kare' && !yalnizOtomatik ? a : suggestedStart(kaynak));
