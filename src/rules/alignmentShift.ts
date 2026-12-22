/**
 * HIZALANMA-KAYDIR: oluşturma anında eksen dağılımı ve sıfır toplamlı kaydırma (yalnız yeni karakter; oluşturucuyla tembel yüklenir).
 * - Kare seçilince grubun toplamı sabitlenir (kare merkezi × eksen sayısı); eksenlere kaynakların profili dağıtılır.
 * - Oyuncu bir ekseni değiştirince aynı grubun öbür eksenleri karşılığını verir: toplam, yani Düzen/İyilik ve etiket değişmez.
 * Saf; bütün değerler tam sayı, sınır `ALIGN.eksen`.
 */
import { ALIGN, axesOf, DUZEN_EKSENLERI, ERDEM_EKSENLERI, isDuzen, newAlignment, newAlignmentAt, pointOf, recompute, squareCenter, squareOf, type Alignment, type Axes, type Bucket, type Eksen, type Point } from './alignment';

const N: number = ALIGN.eksen;
const clamp = (v: number, lo = -N, hi = N): number => Math.max(lo, Math.min(hi, v));
const total = (x: Axes, ks: readonly Eksen[]): number => ks.reduce((s, k) => s + x[k], 0);
export const groupOf = (k: Eksen): readonly Eksen[] => (isDuzen(k) ? DUZEN_EKSENLERI : ERDEM_EKSENLERI);
export const groupTotal = total;

/**
 * Eksenleri aynı miktarda kaydırarak toplamı tam `hedef` yapar (profilin eksenler arası farkları korunur). Sınıra dayanan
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

/** Kare için önerilen dağılım: kaynakların profili, ortalamaları karenin merkezinde. */
export function suggestAxes(d: Bucket, g: Bucket, kaynak: Point): Axes {
  const c = squareCenter(d, g).eksenler, x = axesOf(kaynak);
  return { ...fitTotal(x, DUZEN_EKSENLERI, total(c, DUZEN_EKSENLERI)), ...fitTotal(x, ERDEM_EKSENLERI, total(c, ERDEM_EKSENLERI)) } as Axes;
}

/** Bir ekseni `v` yapar; aynı grubun öbür eksenleri karşılığını eşit verir (toplam sabit; karşılanamayan kısım verilmez). */
export function shiftAxis(x: Axes, k: Eksen, v: number): Axes {
  const others = groupOf(k).filter((o) => o !== k), sum = total(x, groupOf(k)), cap = N * others.length;
  const to = clamp(clamp(Math.round(v)), sum - cap, sum + cap);
  return { ...x, [k]: to, ...fitTotal(x, others, sum - to) };
}

const startAt = (a: Alignment, eksenler: Axes): Alignment => {
  const { kova: _k, eksenKova: _e, ...rest } = a;
  return recompute({ ...rest, ...pointOf(eksenler), baslangic: pointOf(eksenler) });
};
/** Oyuncunun seçtiği kare: merkez ortalaması + önerilen dağılım. */
export const pickSquare = (d: Bucket, g: Bucket, kaynak: Point): Alignment => startAt(newAlignmentAt(d, g), suggestAxes(d, g, kaynak));
/** Oyuncunun kaydırdığı eksenler (otomatik başlangıçtan da olur; başlangıç artık oyuncunundur). */
export const withShift = (a: Alignment, eksenler: Axes): Alignment => ({ ...startAt(a, eksenler), baslangicTuru: 'kare', kaydirma: true });

/**
 * Yeni karakterin başlangıcı: kaydırılmışsa aynen, kare seçiliyse güncel kaynaklarla yeniden önerilen dağılım, yoksa otomatik.
 * `yalnizOtomatik`: Game Master ayarı.
 */
export function creationAlignment(a: Alignment | undefined, kaynak: Point, yalnizOtomatik: boolean): Alignment {
  if (a?.baslangicTuru !== 'kare' || yalnizOtomatik) return newAlignment(kaynak, 'otomatik');
  if (a.kaydirma) return a;
  const s = squareOf(a.baslangic);
  return pickSquare(s.d, s.g, kaynak);
}
/** "Öneriye dön" ve kare seçimi: önerilen karede otomatik başlangıç, başka karede o karenin önerisi (kaydırma sıfırlanır). */
export function suggestedFor(d: Bucket, g: Bucket, kaynak: Point): Alignment {
  const rec = squareOf(kaynak);
  return d === rec.d && g === rec.g ? newAlignment(kaynak, 'otomatik') : pickSquare(d, g, kaynak);
}
