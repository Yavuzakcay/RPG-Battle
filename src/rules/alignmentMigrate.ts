/**
 * HIZALANMA-8EKSEN: dört Düzen ve sekiz erdem ekseninin kimlikleri ve eski (±50, iki eksenli) hizalanma kaydının taşınması. Ana parçadaki
 * kayıt yükleyici de kullandığı için küçük ve verisiz; adlar ve sayılar `data/hizalanma.json`da (sıra eşitliğini test denetler).
 */
import type { Alignment, AlignmentEntry, Bucket } from './alignment';

export const DUZEN_EKSENLERI = ['yonetim', 'toplumsal', 'aidiyet', 'hukuk'] as const;
export const ERDEM_EKSENLERI = ['tevazu', 'comertlik', 'sevgi', 'merhamet', 'gayret', 'itidal', 'iffet', 'cesaret'] as const;
export const EKSENLER = [...DUZEN_EKSENLERI, ...ERDEM_EKSENLERI] as const;
export type Eksen = (typeof EKSENLER)[number];
export type Axes<T = number> = Record<Eksen, T>;
/** Düzen (dört eksenin ortalaması), İyilik (sekiz eksenin ortalaması) ve eksenler; `eksenler` yoksa her grup kendi ortalamasında sayılır. */
export interface Point { duzen: number; iyilik: number; eksenler?: Axes }

export const mapAxes = <T>(f: (k: Eksen) => T): Axes<T> => Object.fromEntries(EKSENLER.map((k) => [k, f(k)])) as Axes<T>;
export const isDuzen = (k: Eksen): boolean => (DUZEN_EKSENLERI as readonly string[]).includes(k);
/** Dört Düzen ekseni `d`, sekiz erdem ekseni `g`. */
export const equalAxes = <T>(d: T, g: T): Axes<T> => mapAxes((k) => (isDuzen(k) ? d : g));

const x2 = (p: { duzen: number; iyilik: number }) => ({ duzen: p.duzen * 2, iyilik: p.iyilik * 2, eksenler: equalAxes(p.duzen * 2, p.iyilik * 2) });
/** Motorun yazdığı "a/b → c/d" değer notu (metnin sonunda) yeni ölçeğe çevrilir; elle yazılan gerekçe değişmez. */
const x2Text = (e: AlignmentEntry): string => (e.tur === 'duzelt' || e.tur === 'altSinif' || e.tur === 'yeniden'
  ? e.gerekce.replace(/-?\d+\/-?\d+ → -?\d+\/-?\d+(?=\)?$)/, (m) => m.replace(/-?\d+/g, (n) => String(Number(n) * 2))) : e.gerekce);

/**
 * Eski kayıt (`eksenler` yok) → yeni ölçek: Düzen ×2 dört, İyilik ×2 sekiz eksene eşit; günlükteki her kayıt aynı biçimde. Etiket
 * değişmez (eşik ve histerezis de ×2). Eski iki eksenin "yeni yol" işaretleri eksenlerle birlikte kalkar (toplam sayaç 0'dan başlar). Yeni kayıt aynen döner (tekrar çağırmak zararsız).
 */
export function migrateAlignment(a: Alignment): Alignment {
  if (a.eksenler) return a;
  const { yeniYol: _eski, ...vicdan } = a.vicdan ?? {};
  return {
    ...a, ...x2(a), baslangic: x2(a.baslangic), esitBaslangic: true,
    ...(a.kova ? { eksenKova: equalAxes<Bucket>(a.kova.duzen, a.kova.iyilik) } : {}),
    gunluk: a.gunluk.map((e) => ({ ...e, ...x2(e), gerekce: x2Text(e),
      ...(e.donum ? { donum: { ...e.donum, eski: { ...e.donum.eski, ...x2(e.donum.eski) }, yeni: { ...e.donum.yeni, ...x2(e.donum.yeni) } } } : {}) })),
    ...(a.vicdan ? { vicdan } : {}),
  };
}

/** Karakter kaydı yüklenirken (kayıt sürümü 5). */
export const migrateCharacterAlignment = <T extends { hizalanma?: Alignment }>(c: T): T => (c?.hizalanma && !c.hizalanma.eksenler
  ? { ...c, hizalanma: migrateAlignment(c.hizalanma) } : c);
