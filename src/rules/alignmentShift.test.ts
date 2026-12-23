/** HIZALANMA-SERBEST (HIZALANMA-KAYDIR'ın sıfır toplam beklentileri kalktı): bağımsız eksenler, canlı etiket, kare hızlı ayarı, öneri, Moral bağı. */
import { describe, expect, it } from 'vitest';
import { ALIGN, ALIGN_EVENTS, axesOf, DUZEN_EKSENLERI, EKSENLER, equalAxes, ERDEM_EKSENLERI, labelOf, newAlignment, pointOf, squareCenter, squareOf, startContributions, startValue, type Alignment, type Axes, type Eksen } from './alignment';
import { applyAlignAct } from './alignmentMoral';
import { creationAlignment, fitTotal, pickSquare, setAxis, suggestedStart, withAxis } from './alignmentShift';

const N = ALIGN.eksen, M = ALIGN.kareMerkezi, B = ['pos', 'neu', 'neg'] as const;
const src = (classId: string, backgroundId: string, subclassId?: string, raceId = 'human') => startValue(startContributions({ classId, backgroundId, subclassId, raceId }));
const SOURCES = [src('paladin', 'acolyte', 'imza_hizir', 'celestial'), src('rogue', 'criminal', 'imza_infazci', 'tiefling'), src('bard', 'criminal', 'imza_sair', 'elf'), src('fighter', 'soldier')];
const sum = (x: Axes, ks: readonly Eksen[]) => ks.reduce((n, k) => n + x[k], 0);
const all = (a: Alignment, x: Axes): Alignment => EKSENLER.reduce((p, k) => withAxis(p, k, x[k]), a);

describe('bağımsız eksenler', () => {
  it('her eksen, her değer: yalnız o eksen değişir, ±100 kırpılır; ortalama ve etiket değerden canlı', () => {
    for (const s of SOURCES) {
      const a = suggestedStart(s), x = axesOf(a);
      for (const k of EKSENLER) for (const v of [-999, -N, -37, 0, 11, 63, N, 999]) {
        const b = withAxis(a, k, v), want = { ...x, [k]: Math.max(-N, Math.min(N, v)) };
        expect(axesOf(b)).toEqual(want);
        expect(b.baslangic).toEqual(pointOf(want));
        expect([b.duzen, b.iyilik]).toEqual([pointOf(want).duzen, pointOf(want).iyilik]);
        expect(labelOf(b, 'en')).toBe(labelOf(newAlignment(pointOf(want), 'otomatik'), 'en'));
      }
    }
  });
  it('on iki eksen birden iki uca da gider (kısıt yok)', () => {
    for (const v of [N, -N]) expect(all(suggestedStart(SOURCES[0]!), equalAxes(v, v))).toMatchObject({ duzen: v, iyilik: v });
  });
  it('etiket eşiği 12, histerezissiz: 12de girer, 11de çıkar', () => {
    const a = all(suggestedStart(SOURCES[3]!), equalAxes(12, 0));
    expect(labelOf(a, 'en')).toBe('Lawful Neutral');
    expect(labelOf(all(a, equalAxes(11, 0)), 'en')).toBe('True Neutral');
  });
  it('setAxis tam sayıya yuvarlar', () => expect(setAxis(equalAxes(0, 0), 'sevgi', 4.6).sevgi).toBe(5));
});

describe('kare hızlı ayarı', () => {
  it('her dağılım × dokuz kare: ortalama karenin merkezi, etiket o kare, değerler ±100 içinde', () => {
    for (const s of SOURCES) for (const a0 of [suggestedStart(s), withAxis(suggestedStart(s), 'cesaret', -N)]) for (const d of B) for (const g of B) {
      const a = pickSquare(a0, d, g), c = squareCenter(d, g), x = axesOf(a);
      expect([sum(x, DUZEN_EKSENLERI), sum(x, ERDEM_EKSENLERI)]).toEqual([c.duzen * 4, c.iyilik * 8]);
      expect(squareOf(a)).toEqual({ d, g });
      expect(EKSENLER.every((k) => Number.isInteger(x[k]) && Math.abs(x[k]) <= N)).toBe(true);
    }
  });
  it('mevcut dağılım eşit kayar: farklar korunur (kaynağın profiline dönmez), sonra kaydırıcı yine serbest', () => {
    const a = all(suggestedStart(SOURCES[0]!), { ...equalAxes(0, 0), sevgi: 40, comertlik: -40 }), b = pickSquare(a, 'neu', 'pos');
    expect(axesOf(b)).toEqual({ ...equalAxes(0, M), sevgi: M + 40, comertlik: M - 40 });
    expect(axesOf(withAxis(b, 'sevgi', -N))).toEqual({ ...axesOf(b), sevgi: -N });
  });
  it('sınıra dayanan eksenin payı öbürlerine kalır', () => {
    const x = fitTotal({ ...equalAxes(0, 0), yonetim: N, hukuk: -N }, DUZEN_EKSENLERI, 200) as Axes;
    expect(x.yonetim).toBe(N);
    expect(sum(x, DUZEN_EKSENLERI)).toBe(200);
  });
});

describe('öneri', () => {
  const [s2, s] = [SOURCES[1]!, SOURCES[3]!], auto = suggestedStart(s);
  it('dokunulmadıysa kaynak değişince yeniden hesaplanır; kaydırıcı ya da kare dokunuşu korunur; yalnız otomatikte hep öneri', () => {
    expect(creationAlignment(undefined, s2, false)).toEqual(suggestedStart(s2));
    expect(creationAlignment(auto, s2, false)).toEqual(suggestedStart(s2));
    for (const a of [withAxis(auto, 'cesaret', 80), pickSquare(auto, 'neg', 'pos')]) {
      expect(creationAlignment(a, s2, false)).toBe(a);
      expect(creationAlignment(a, s2, true)).toEqual(suggestedStart(s2));
    }
  });
});

describe('Moral bağı: oluştururken verilen değer eşik aşımı değildir', () => {
  const ctx = { moral: 5, max: 6, day: '2026-12-23' };
  it('uç değerlerde başlayan karakterin ilk olayları yeni yol ödülü, savrulma ya da etiket geçmişi doğurmaz', () => {
    for (const v of [N, 34, -34, -N]) {
      const a = all(suggestedStart(SOURCES[3]!), equalAxes(v, v));
      expect([a.gunluk, a.vicdan, a.etiketGecmisi]).toEqual([[], undefined, undefined]);
      for (const e of ALIGN_EVENTS) {
        // Olay ekseni kendi yönünde iter ya da eşiğin üstünde bırakır: kova değişmez, ödül yok.
        if (Math.abs(v) === 34 && Math.sign(e.duzen || e.iyilik) !== Math.sign(v)) continue;
        if (Math.abs(v) === 34 && e.duzen * e.iyilik < 0) continue;
        const r = applyAlignAct(a, { kind: 'olay', olayId: e.id }, 'gm', '2026-12-23T10:00:00.000Z', ctx);
        expect(r.nedenler, `${v} ${e.id}`).not.toContain('yeniYol');
        expect(r.alignment.gunluk[0]!.carpan).toBeUndefined();
        expect(r.alignment.vicdan?.yeniYolToplam).toBeUndefined();
        expect(r.alignment.etiketGecmisi).toBeUndefined();
      }
    }
  });
  it('eşiğin altında başlayıp sonradan aşan eksen ödülü eskisi gibi alır (kural değişmedi)', () => {
    const a = all(suggestedStart(SOURCES[3]!), { ...equalAxes(0, 0), sevgi: 33 });
    const r = applyAlignAct(a, { kind: 'serbest', eksen: 'sevgi', miktar: 1, gerekce: 'x' }, 'gm', '2026-12-23T10:00:00.000Z', { ...ctx, moral: 1, max: 9 });
    expect(r.nedenler).toEqual(['yeniYol']);
  });
});
