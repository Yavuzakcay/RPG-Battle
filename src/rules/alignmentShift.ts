/**
 * HIZALANMA-SERBEST: oluşturma anında serbest hizalanma (yalnız yeni karakter; oluşturucuyla tembel yüklenir). HIZALANMA-KAYDIR'ın
 * sıfır toplam kuralı yok: on iki eksenin her biri birbirinden bağımsız −100…+100; Düzen, İyilik ve etiket eksenlerden canlı türer.
 * - Başlangıç önerisi kaynakların toplamıdır (`startValue`); oyuncu dokunmadıkça kaynak değişince yeniden hesaplanır.
 * - Kare seçmek hızlı ayardır: şimdiki dağılım grup içinde eşit kaydırılır, ortalamalar karenin merkezine (`kareMerkezi`) gelir.
 * - Etiket histerezissizdir: kova ve eksen kovaları her değişiklikte yeniden kurulur; bu yüzden oluştururken verilen değer sonradan
 *   "eşik aşımı" sayılmaz (Moral yeni yol).
 * - HIZALANMA-DUZENLE: kayıtlı karakterin eksenleri de (hiçbir odaya üye değilse) aynı kaydırıcılarla düzenlenir (`manualEdit`): günlüğe
 *   "elle düzenlendi" satırı farkla yazılır, eski kayıtlar kalır; kovalar yeniden kurulur, Moral hesabına hiç girmez.
 * Saf; bütün değerler tam sayı, sınır `ALIGN.eksen`.
 */
import {
  ALIGN, axesOf, DUZEN_EKSENLERI, EKSENLER, entryId, ERDEM_EKSENLERI, newAlignment, onSubclassChange, pointOf, recompute, samePoint, squareCenter, startContributions, startValue, withLabelHistory,
  type Alignment, type Axes, type Bucket, type Eksen, type Point,
} from './alignment';
import { migrateAlignment } from './alignmentMigrate';
import type { SavedCharacter } from './builder';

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
export const pickSquare = (a: Alignment, d: Bucket, g: Bucket): Alignment => startAt(a, squareAxes(axesOf(a), d, g));
export function squareAxes(x: Axes, d: Bucket, g: Bucket): Axes {
  const c = squareCenter(d, g);
  return { ...fitTotal(x, DUZEN_EKSENLERI, c.duzen * DUZEN_EKSENLERI.length), ...fitTotal(x, ERDEM_EKSENLERI, c.iyilik * ERDEM_EKSENLERI.length) } as Axes;
}
/** "Öneriye dön": kaynakların güncel toplamı. */
export const suggestedStart = (kaynak: Point): Alignment => newAlignment(kaynak, 'otomatik');
/** Yeni karakterin başlangıcı: oyuncu dokunduysa (kaydırıcı ya da kare) aynen, yoksa güncel öneri. `yalnizOtomatik`: Game Master ayarı. */
export const creationAlignment = (a: Alignment | undefined, kaynak: Point, yalnizOtomatik: boolean): Alignment =>
  (a?.baslangicTuru === 'kare' && !yalnizOtomatik ? a : suggestedStart(kaynak));

// ---- HIZALANMA-DUZENLE: kayıtlı karakter ----

type Kaynakli = Pick<SavedCharacter, 'sheet' | 'hizalanma'>;
/** İki karakterin başlangıç kaynakları (sınıf, geçmiş, alt sınıf, ırk/soy) aynı mı. */
const sameSources = (a: Kaynakli, b: Kaynakli, irk: boolean): boolean => {
  const key = (c: Kaynakli) => startContributions(c.sheet, irk).map((x) => `${x.kaynak}:${x.id}`).join('|');
  return key(a) === key(b);
};
/**
 * Kayıtlı hizalanmanın düzenlemesiz hâli: başlangıç "otomatik" kabul edilmişse ve kaynaklardan biri (ör. alt sınıf) değiştiyse yeni
 * toplama güncellenir, değilse aynen (eski karakter kendi çarpanıyla).
 */
export function registeredAlignment(c: Kaynakli, initial: Kaynakli & { hizalanma: Alignment }, irk: boolean, kim: string, zaman: string): Alignment {
  const old = migrateAlignment(initial.hizalanma);
  if (sameSources(c, initial, irk)) return old;
  return onSubclassChange(old, startValue(startContributions(c.sheet, irk, old.katkiCarpani ?? 1, old.esitBaslangic)), kim, zaman).alignment;
}

/** Oyuncunun (ya da Game Master'ın) elle düzenlemesi: eksenler tam `to` olur; günlüğe farkı taşıyan `elle` satırı. Aynıysa aynen. */
export function manualEdit(a: Alignment, to: Axes, kim: string, zaman: string): Alignment {
  const hedef = Object.fromEntries(EKSENLER.map((k) => [k, a.arinma && ERDEM_EKSENLERI.includes(k as never) ? Math.max(0, to[k]) : to[k]])) as Axes;
  if (samePoint(a, { duzen: 0, iyilik: 0, eksenler: hedef })) return a;
  const { kova: _k, eksenKova: _e, ...rest } = a;
  const live = a.gunluk.filter((e) => !e.geriAlindi), base = axesOf(a.baslangic), p = pointOf(hedef);
  const fark = Object.fromEntries(EKSENLER.map((k) => [k, hedef[k] - base[k] - live.reduce((s, e) => s + axesOf(e)[k], 0) + 0])) as Axes;
  const next = recompute({ ...rest, ...p, gunluk: [...a.gunluk, { id: entryId(zaman), tur: 'elle', kim, ...pointOf(fark), gerekce: `${a.duzen}/${a.iyilik} → ${p.duzen}/${p.iyilik}`, zaman }] });
  return withLabelHistory(a, next, 'elle düzenlendi', zaman);
}
/** Oluşturucu taslağında elle düzenleme var mı (son satır `elle`, kayıttan uzun günlük). */
export const manuallyEdited = (taslak: Alignment | undefined, old: Alignment): boolean =>
  !!taslak && taslak.gunluk.length > old.gunluk.length && taslak.gunluk[taslak.gunluk.length - 1]?.tur === 'elle';

/** Dinlenme sayaçları (tekrar penceresi, vicdan defteri) `yeni`den, geri kalan her şey `asil`dan. */
export function withCounters(asil: Alignment, yeni: Alignment | undefined): Alignment {
  if (!yeni) return asil;
  const { pencereBas: _p, vicdan: _v, ...rest } = asil;
  return { ...rest, ...(yeni.pencereBas !== undefined ? { pencereBas: yeni.pencereBas } : {}), ...(yeni.vicdan ? { vicdan: yeni.vicdan } : {}) };
}
/** Odaya üye karakterin oyuncudan gelen kâğıdında geçerli hizalanma: odadaki (kaynak değiştiyse kuralın kendi güncellemesiyle). */
export function roomLocked(once: Kaynakli, sonra: Kaynakli, irk: boolean, zaman: string): Alignment | undefined {
  if (!once.hizalanma) return sonra.hizalanma && suggestedStart(startValue(startContributions(sonra.sheet, irk)));
  return withCounters(registeredAlignment(sonra, { ...once, hizalanma: once.hizalanma }, irk, 'oluşturucu', zaman), sonra.hizalanma);
}
