/**
 * HIZALANMA-8EKSEN: eski (±50, tek İyilik) hizalanma kaydının ±100 / sekiz eksen ölçeğine taşınması. Eski İyilik her eksene
 * eşit yazılır (× 2; ortalaması yine eski İyilik × 2), Düzen × 2; günlük kayıtları, etiket kovaları, etiket geçmişi ve Moral
 * sayaçları kalır. Eski kayıt biçiminden tanınır (`eksenler` yok), bu yüzden tekrar çalıştırmak zararsızdır. Saf ve verisiz
 * (kayıt yükleme ana parçada).
 */
import type { Alignment, AlignValue, AxisValues, LabelValue } from './alignment';

/** `data/hizalanma.json` `tasimaCarpani` (JSON ana parçaya girmesin diye sabit, test eşitliği denetler). */
export const TASIMA_CARPANI = 2;
const k = (n: number) => n * TASIMA_CARPANI;
/** Sekiz eksenin hepsi aynı değerde. */
export const evenAxes = (n: number): AxisValues => ({ tevazu: n, comertlik: n, sevgi: n, merhamet: n, gayret: n, itidal: n, iffet: n, cesaret: n });
const val = <T extends { duzen: number; iyilik: number }>(v: T): T => ({ ...v, duzen: k(v.duzen), iyilik: k(v.iyilik) });
const turnStart = (v: AlignValue): AlignValue => ({ ...val(v), eksenler: evenAxes(k(v.iyilik)) });
const turn = (v: LabelValue): LabelValue => ({ ...val(v), eksenler: evenAxes(k(v.iyilik)) });
/** Kendiliğinden yazılan "d/i → d/i" metni (düzeltme, alt sınıf, yeniden belirleme) yeni ölçekle okunur kalır. */
const text = (s: string) => s.replace(/(-?\d+)\/(-?\d+) → (-?\d+)\/(-?\d+)/, (_m, a, b, c, d) => `${k(+a)}/${k(+b)} → ${k(+c)}/${k(+d)}`);

export function migrateAlignment(a: Alignment): Alignment {
  if (a.eksenler) return a;
  return {
    ...val(a), eksenler: evenAxes(k(a.iyilik)), tasindi: true,
    // Bozuk/eksik alan yüklemeyi durdurmasın (karakter listesi kaybolmasın).
    baslangic: turnStart(a.baslangic ?? { duzen: a.duzen, iyilik: a.iyilik }),
    gunluk: (a.gunluk ?? []).map((e) => ({ ...val(e), ...(e.tur === 'duzelt' || e.tur === 'altSinif' || e.tur === 'yeniden' ? { gerekce: text(e.gerekce) } : {}),
      ...(e.donum ? { donum: { ...e.donum, eski: turn(e.donum.eski), yeni: turn(e.donum.yeni) } } : {}) })),
  };
}
/** Karakter kaydı (alan yoksa ya da zaten yeni ölçekteyse aynı nesne). */
export function migrateCharacterAlignment<T extends { hizalanma?: Alignment }>(c: T): T {
  const h = c?.hizalanma;
  return !h || h.eksenler ? c : { ...c, hizalanma: migrateAlignment(h) };
}
