/** HIZALANMA-KAYDIR: kareden dağılım, sıfır toplamlı kaydırma, öneriye dönüş, kare değişince sıfırlama. */
import { describe, expect, it } from 'vitest';
import { ALIGN, axesOf, DUZEN_EKSENLERI, EKSENLER, equalAxes, ERDEM_EKSENLERI, labelOf, newAlignment, pointOf, squareCenter, squareOf, startContributions, startValue, type Axes } from './alignment';
import { creationAlignment, fitTotal, groupOf, groupTotal, pickSquare, shiftAxis, suggestAxes, suggestedFor, withShift } from './alignmentShift';

const M = ALIGN.kareMerkezi, N = ALIGN.eksen, B = ['pos', 'neu', 'neg'] as const;
const src = (classId: string, backgroundId: string, subclassId?: string, raceId = 'human') => startValue(startContributions({ classId, backgroundId, subclassId, raceId }));
const SOURCES = [src('paladin', 'acolyte', 'imza_hizir', 'celestial'), src('rogue', 'criminal', 'imza_infazci', 'tiefling'), src('bard', 'criminal', 'imza_sair', 'elf'), src('fighter', 'soldier')];
const totals = (x: Axes) => [groupTotal(x, DUZEN_EKSENLERI), groupTotal(x, ERDEM_EKSENLERI)];
const inRange = (x: Axes) => EKSENLER.every((k) => Number.isInteger(x[k]) && Math.abs(x[k]) <= N);

describe('kareden dağılım', () => {
  it('her kaynak × dokuz kare: toplam = merkez × eksen sayısı, ±100 içinde, etiket kendi karesi', () => {
    for (const s of SOURCES) for (const d of B) for (const g of B) {
      const c = squareCenter(d, g), a = pickSquare(d, g, s), x = axesOf(a.baslangic);
      expect(totals(x)).toEqual([c.duzen * DUZEN_EKSENLERI.length, c.iyilik * ERDEM_EKSENLERI.length]);
      expect(inRange(x)).toBe(true);
      expect([a.duzen, a.iyilik]).toEqual([c.duzen, c.iyilik]);
      expect(squareOf(a)).toEqual({ d, g });
    }
    expect(totals(suggestAxes('pos', 'pos', SOURCES[0]!))).toEqual([4 * M, 8 * M]);
  });
  it('profil korunur: eksenlerin sırası kaynaktaki gibi, farkları (kırpma ve 1 puan artık dışında) aynı', () => {
    const s = { ...equalAxes(0, 0), sevgi: 40, comertlik: -20 }, x = suggestAxes('neu', 'pos', pointOf(s));
    expect(x.sevgi - x.comertlik).toBeGreaterThanOrEqual(59); expect(x.sevgi - x.comertlik).toBeLessThanOrEqual(61);
  });
  it('sınıra dayanan eksenin payı öbürlerine kalır', () => {
    const s = { ...equalAxes(0, 0), yonetim: N, hukuk: -N }, x = fitTotal(s, DUZEN_EKSENLERI, 4 * 50) as Axes;
    expect(x.yonetim).toBe(N);
    expect(groupTotal(x, DUZEN_EKSENLERI)).toBe(200);
    expect(groupTotal(fitTotal(s, DUZEN_EKSENLERI, 4 * N) as Axes, DUZEN_EKSENLERI)).toBe(4 * N);
  });
});

describe('kaydırma', () => {
  it('her eksen, her değer: toplam, ortalama ve etiket sabit; ±100 kırpma; öbür grup aynı', () => {
    for (const s of SOURCES) for (const a of [pickSquare('pos', 'neg', s), newAlignment(s, 'otomatik')]) {
      const x = axesOf(a.baslangic);
      for (const k of EKSENLER) for (const v of [-999, -N, -37, 0, 11, 63, N, 999]) {
        const y = shiftAxis(x, k, v), b = withShift(a, y);
        expect(totals(y)).toEqual(totals(x));
        expect(inRange(y)).toBe(true);
        for (const o of EKSENLER) if (!groupOf(k).includes(o)) expect(y[o]).toBe(x[o]);
        expect([b.duzen, b.iyilik, labelOf(b, 'en')]).toEqual([a.duzen, a.iyilik, labelOf(a, 'en')]);
      }
    }
  });
  it('kırpma yoksa istenen değer yazılır, geri alınca eski dağılım (±1); aynı değer hiçbir şeyi değiştirmez', () => {
    const x = equalAxes(M, M), y = shiftAxis(x, 'sevgi', M + 15);
    expect(y.sevgi).toBe(M + 15);
    const z = shiftAxis(y, 'sevgi', M); // 15 puan 7 eksene tam bölünmez: elle geri almada en çok 1 puan oynar (sürüklemede hiç, bkz. oluşturucu)
    expect(z.sevgi).toBe(M);
    for (const k of EKSENLER) expect(Math.abs(z[k] - x[k])).toBeLessThanOrEqual(1);
    expect(shiftAxis(x, 'sevgi', M)).toEqual(x);
  });
  it('bütün eksenler sınırdayken kaydırılamaz', () => { expect(shiftAxis(equalAxes(N, N), 'hukuk', 0)).toEqual(equalAxes(N, N)); });
});

describe('oluşturucu akışı', () => {
  const s = SOURCES[3]!, a = pickSquare('neg', 'pos', s), moved = withShift(a, shiftAxis(axesOf(a), 'cesaret', 80));
  it('öneriye dön: kaydırma silinir, karenin önerisi (önerilen karede otomatik) gelir', () => {
    expect(moved.kaydirma).toBe(true);
    const q = squareOf(moved.baslangic);
    expect(suggestedFor(q.d, q.g, s)).toEqual(a);
    const rec = squareOf(s), auto = newAlignment(s, 'otomatik');
    expect(suggestedFor(rec.d, rec.g, s)).toEqual(auto);
  });
  it('başka kare: kaydırma sıfırlanır, yeni dağılım kaynaktan', () => {
    const b = suggestedFor('neg', 'neg', s);
    expect(b.kaydirma).toBeUndefined();
    expect(axesOf(b)).toEqual(suggestAxes('neg', 'neg', s));
  });
  it('kaynak değişince: kaydırılmamış kare yeniden önerilir, kaydırılmış aynen kalır; yalnız otomatikte ikisi de otomatik', () => {
    const s2 = SOURCES[1]!;
    expect(creationAlignment(a, s2, false)).toEqual(pickSquare('neg', 'pos', s2));
    expect(creationAlignment(moved, s2, false)).toBe(moved);
    expect(creationAlignment(moved, s2, true)).toEqual(newAlignment(s2, 'otomatik'));
    expect(creationAlignment(undefined, s2, false)).toEqual(newAlignment(s2, 'otomatik'));
  });
});
