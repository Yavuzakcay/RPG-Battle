/**
 * Kuyruk K52: hizalanma ↔ Moral bağı (HIZALANMA-MORAL-12: on iki eksende ayrı). Vicdan çatışması (±34, ≥6, ≥10), olay ve gün üst sınırları, iç huzur (uzun dinlenme
 * başına 1), Moral 1 tabanı, simetri, yeni yol (eksen başına bir kez), savrulma ×1.5, anahtarlar, olay listesi (taslak).
 */
import { describe, expect, it } from 'vitest';
import { ALIGN_EVENTS, addEvent, equalAxes, migrateAlignment, newAlignment, toggleUndo, type Alignment, type Axes, type Axis, type Eksen } from './alignment';
import { ALIGN_MORAL, alignmentLongRest, alignmentMoralOn, applyAlignAct, applyTurningPoint, swingOf, type MoralCtx } from './alignmentMoral';

const Z = '2026-11-05T10:00:00.000Z';
const ctx = (moral: number, max = 6, day = '2026-11-05'): MoralCtx => ({ moral, max, day });
const at = (duzen: number, iyilik: number, eksen: Partial<Axes> = {}): Alignment => newAlignment({ duzen, iyilik, eksenler: { ...equalAxes(duzen, iyilik), ...eksen } }, 'otomatik');
const ev = (id: string) => ({ kind: 'olay' as const, olayId: id });
const free = (eksen: Axis, miktar: number) => ({ kind: 'serbest' as const, eksen, miktar, gerekce: 'x' });

describe('olay listesi (taslak "GM aracı")', () => {
  it('9 taslak olayı adı ve puanıyla; her olay tek hizalanmaEtki', () => {
    const want: Record<string, [string, number, number]> = {
      merhamet: ['Merhamet gösterdi', 0, 3], 'teslim-oldurdu': ['Teslim olanı öldürdü', -2, -5], 'soz-tuttu': ['Söz tuttu', 3, 0],
      'soz-bozdu': ['Yeminini bozdu', -5, 0], 'yasa-cigner': ['Yasayı çiğnedi (haklı gerekçeyle)', -3, 0], yardim: ['Masumu korudu', 0, 4],
      zulum: ['Zorbalık/işkence', 0, -5], hirsizlik: ['Rüşvet/hırsızlık', -3, -2], fedakarlik: ['Kendini feda etti', 0, 5],
    };
    for (const [id, [ad, d, g]] of Object.entries(want)) {
      const e = ALIGN_EVENTS.find((x) => x.id === id)!;
      expect([e.ad.tr, e.hizalanmaEtki.duzen, e.hizalanmaEtki.iyilik]).toEqual([ad, d * 2, g * 2]); // HIZALANMA-8EKSEN: ±100 ölçeği
    }
    expect(ALIGN_EVENTS).toHaveLength(15);
  });
});

describe('anahtarlar', () => {
  it('yalnız hizalanma + moralSistemi + hizalanmaMoral birlikte açıkken', () => {
    expect(alignmentMoralOn({ hizalanma: true, moralSistemi: true, hizalanmaMoral: true })).toBe(true);
    expect(alignmentMoralOn({ hizalanma: true, moralSistemi: false, hizalanmaMoral: true })).toBe(false);
    expect(alignmentMoralOn({ hizalanma: false, moralSistemi: true, hizalanmaMoral: true })).toBe(false);
    expect(alignmentMoralOn({ hizalanma: true, moralSistemi: true })).toBe(false);
  });
  it('bağ kapalıyken (ctx yok) K51 davranışı: Moral yok, çarpan yok', () => {
    const r = applyAlignAct(at(60, 60), ev('zulum'), 'gm', Z, null);
    expect(r.delta).toBe(0);
    const plain = addEvent(at(60, 60), 'zulum', 'gm', Z, undefined);
    expect([r.alignment.duzen, r.alignment.iyilik, r.alignment.gunluk.length]).toEqual([plain.duzen, plain.iyilik, plain.gunluk.length]);
    expect(r.alignment.vicdan).toBeUndefined();
    expect(r.alignment.gunluk.at(-1)?.moral).toBeUndefined();
  });
  it('Game Master olay için Moral etkisini kapatabilir', () => {
    const r = applyAlignAct(at(60, 60), ev('zulum'), 'gm', Z, ctx(5), true);
    expect(r.delta).toBe(0);
    expect(r.alignment.iyilik).toBe(50);
  });
});

describe('vicdan çatışması', () => {
  it('|değer| ≥ 34 ve ters yön: ≥6 → −1, ≥10 → −2; |değer| < 34 ya da < 6 puan → yok', () => {
    // HIZALANMA-MORAL-12: hırsızlığın Generosity payı −15 (≥ 10) → −2; aynı olay Generosity 20'deyken (< 34) çatışma değil (öbür paylar < 6).
    expect(applyAlignAct(at(0, 60), ev('hirsizlik'), 'gm', Z, ctx(5)).delta).toBe(-2);
    expect(applyAlignAct(at(0, 60, { comertlik: 20 }), ev('hirsizlik'), 'gm', Z, ctx(5)).delta).toBe(0);
    expect(applyAlignAct(at(0, 60), free('iyilik', -6), 'gm', Z, ctx(5)).delta).toBe(-1);
    expect(applyAlignAct(at(0, 60), free('iyilik', -10), 'gm', Z, ctx(5)).delta).toBe(-2);
    expect(applyAlignAct(at(0, 60), free('iyilik', -4), 'gm', Z, ctx(5)).delta).toBe(0);
    expect(applyAlignAct(at(0, 32), free('iyilik', -10), 'gm', Z, ctx(5)).delta).toBe(0);
    expect(applyAlignAct(at(0, 34), free('iyilik', -10), 'gm', Z, ctx(5)).nedenler).toContain('vicdan');
  });
  it('olay başına en çok −2 (iki eksende çatışsa da), günde en çok −3; yeni gün sayaç sıfırlanır', () => {
    expect(applyAlignAct(at(100, 100), ev('teslim-oldurdu'), 'gm', Z, ctx(6)).delta).toBe(-2); // D −4 (<6) + İ −10 → −2
    // 60'ta aynı olay Mercy eksenini 34'ün altına iter: vicdan −2 + yeni yol +2.
    expect(applyAlignAct(at(60, 60), ev('teslim-oldurdu'), 'gm', Z, ctx(6)).nedenler).toEqual(expect.arrayContaining(['vicdan', 'yeniYol']));
    let a = at(80, 80); let m = 6;
    for (let i = 0; i < 3; i++) { const r = applyAlignAct(a, free('iyilik', -10), 'gm', Z, ctx(m)); a = r.alignment; m = r.moral; }
    expect(m).toBe(3); // −2, −1, 0 (gün sınırı 3)
    const next = applyAlignAct(a, free('iyilik', -10), 'gm', Z, ctx(m, 6, '2026-11-06'));
    expect(next.delta).toBe(-2);
  });
  it('Moral 1 tabanı: vicdan Moral\'i 1\'in altına indirmez', () => {
    expect(applyAlignAct(at(0, 60), free('iyilik', -10), 'gm', Z, ctx(2)).moral).toBe(1);
    expect(applyAlignAct(at(0, 60), free('iyilik', -10), 'gm', Z, ctx(1)).moral).toBe(1);
  });
  it('simetri: iyi biri kötülüğe, kötü biri iyiliğe döndüğünde aynı kural', () => {
    expect(applyAlignAct(at(0, 60), free('iyilik', -10), 'gm', Z, ctx(5)).delta).toBe(-2);
    expect(applyAlignAct(at(0, -60), free('iyilik', 10), 'gm', Z, ctx(5)).delta).toBe(-2);
    expect(applyAlignAct(at(60, 0), free('duzen', -6), 'gm', Z, ctx(5)).delta).toBe(-1);
    expect(applyAlignAct(at(-60, 0), free('duzen', 6), 'gm', Z, ctx(5)).delta).toBe(-1);
  });
  it('günlüğe kaynak satırı (vicdan çatışması)', () => {
    const r = applyAlignAct(at(0, 60), free('iyilik', -10), 'gm', Z, ctx(5));
    expect(r.alignment.gunluk.at(-1)?.moral).toEqual({ delta: -2, nedenler: ['vicdan'] });
  });
});

describe('on iki eksen ayrı (HIZALANMA-MORAL-12)', () => {
  it('ortalama eşiğin altındayken tek eksen eşikteyse vicdan işler', () => {
    const a = at(0, 10, { merhamet: 90 }); // İyilik ortalaması < 34, Mercy +90
    expect(applyAlignAct(a, ev('zulum'), 'gm', Z, ctx(5)).delta).toBe(-2); // Mercy payı −28
    expect(applyAlignAct(at(0, 10), ev('zulum'), 'gm', Z, ctx(5)).delta).toBe(0);
  });
  it('Düzen eksenleri de ayrı: Rules +60 iken hırsızlık', () => {
    expect(applyAlignAct(at(0, 0, { hukuk: 60 }), ev('hirsizlik'), 'gm', Z, ctx(5)).delta).toBe(-2); // Rules payı −10
    expect(applyAlignAct(at(0, 0, { yonetim: 60 }), ev('hirsizlik'), 'gm', Z, ctx(5)).delta).toBe(0); // Authority payı −4 (< 6)
  });
  it('iç huzur tek eksende de: Generosity +60 iken fedakârlık', () => {
    const r = applyAlignAct(at(0, 0, { comertlik: 60 }), ev('fedakarlik'), 'gm', Z, ctx(3));
    expect([r.delta, r.nedenler]).toEqual([1, ['huzur']]);
  });
  it('"sekiz/dört eksene birden" serbest giriş tek çatışma sayılır', () => {
    // Sekiz eksen ayrı sayılsa −6 × 8 olay sınırına (−2) dayanırdı; tek çatışma −1.
    expect(applyAlignAct(at(0, 60), free('iyilik', -6), 'gm', Z, ctx(5)).delta).toBe(-1);
    expect(applyAlignAct(at(60, 0), free('duzen', -6), 'gm', Z, ctx(5)).delta).toBe(-1);
    // Grupta yalnız bir eksen eşikte: yine o tek çatışma.
    expect(applyAlignAct(at(0, 0, { merhamet: 60 }), free('iyilik', -6), 'gm', Z, ctx(5)).delta).toBe(-1);
    // Günlük sınır aynı: üç grup girişi −2, −1, 0.
    let a = at(80, 80); let m = 6;
    for (let i = 0; i < 3; i++) { const r = applyAlignAct(a, free('iyilik', -10), 'gm', Z, ctx(m)); a = r.alignment; m = r.moral; }
    expect(m).toBe(3);
  });
});

describe('iç huzur', () => {
  it('aynı yön ≥6 → +1; uzun dinlenme başına en çok bir kez; en çoğu aşmaz', () => {
    const r1 = applyAlignAct(at(0, 60), ev('fedakarlik'), 'gm', Z, ctx(3));
    expect([r1.delta, r1.nedenler]).toEqual([1, ['huzur']]);
    const r2 = applyAlignAct(r1.alignment, ev('merhamet'), 'gm', Z, ctx(4));
    expect(r2.delta).toBe(0);
    const rested = alignmentLongRest({ hizalanma: r2.alignment }).hizalanma!;
    expect(applyAlignAct(rested, ev('merhamet'), 'gm', Z, ctx(4)).delta).toBe(1);
    expect(applyAlignAct(at(0, 60), ev('fedakarlik'), 'gm', Z, ctx(6)).delta).toBe(0);
  });
});

describe('yeni yol ve savrulma', () => {
  it('bir eksen eşiği aşınca tek seferlik +2 (eksen başına bir kez)', () => {
    const r = applyAlignAct(at(0, 30), free('sevgi', 6), 'gm', Z, ctx(3));
    expect(r.nedenler).toEqual(['yeniYol']);
    expect([r.delta, r.alignment.vicdan?.yeniYol, r.alignment.vicdan?.yeniYolToplam]).toEqual([2, { sevgi: true }, 2]);
    const back = applyAlignAct(r.alignment, free('sevgi', -20), 'gm', Z, ctx(r.moral)); // Love → tarafsız: aynı eksende ikinci kez yok
    expect(back.nedenler).not.toContain('yeniYol');
    const other = applyAlignAct(r.alignment, free('hukuk', 20), 'gm', Z, ctx(4)); // Düzen eksenleri de sayılır
    expect(applyAlignAct(other.alignment, free('hukuk', 20), 'gm', Z, ctx(4)).nedenler).toContain('yeniYol');
  });
  it('tek eksene serbest girişte vicdan ve huzur o eksene bakar', () => {
    const a = at(0, 0, { cesaret: 60 });
    expect(applyAlignAct(a, free('cesaret', -10), 'gm', Z, ctx(5)).nedenler).toEqual(['vicdan']);
    expect(applyAlignAct(a, free('cesaret', 6), 'gm', Z, ctx(5)).nedenler).toEqual(['huzur']);
    expect(applyAlignAct(a, free('tevazu', -10), 'gm', Z, ctx(5)).delta).toBe(0);
  });
  it('dönüşüm: kötü → tarafsız eşiği geçince yeni yol (çatışma Moral\'i 1\'de tutar)', () => {
    const r = applyAlignAct(at(0, 0, { merhamet: -36 }), free('merhamet', 12), 'gm', Z, ctx(2));
    expect(r.nedenler).toEqual(['vicdan', 'yeniYol']);
    expect(r.moral).toBe(3); // 2 → 1 (taban) → +2
  });
  it('Moral ≤ 1/3 iken olay puanı ×1.5 (yarım yukarı); > 1/3 iken ×1; azalan getiri de geçerli', () => {
    expect(swingOf({ moral: 2, max: 6 })).toBe(1.5);
    expect(swingOf({ moral: 3, max: 6 })).toBe(1);
    expect(applyAlignAct(at(0, 0), ev('zulum'), 'gm', Z, ctx(2)).alignment.iyilik).toBe(-16); // eski −8'in iki katı (−5 × 1.5 → −8)
    expect(applyAlignAct(at(0, 0), ev('zulum'), 'gm', Z, ctx(4)).alignment.iyilik).toBe(-10);
    let a = at(0, 0);
    for (let i = 0; i < 3; i++) a = applyAlignAct(a, ev('zulum'), 'gm', Z, ctx(2)).alignment;
    expect(a.gunluk.map((e) => e.iyilik)).toEqual([-16, -10, -6]); // eski [-8, -5, -3]'ün iki katı (yuvarlama `adim` 2)
  });
});

describe('AL2 dönüm noktası ↔ Moral "yeni yol"', () => {
  const only = (duzen: number, eksen: Partial<Axes>) => ({ duzen, iyilik: 0, eksenler: { ...equalAxes(duzen, 50), ...eksen } });
  it('yeni yol eşiği (34) etiket eşiğinden (12) ayrı: etiket Good olur, ödül yok', () => {
    const r = applyAlignAct(at(0, 10), free('iyilik', 10), 'gm', Z, ctx(3));
    expect([r.alignment.kova?.iyilik, r.alignment.eksenKova?.sevgi, r.delta]).toEqual(['pos', 'neu', 0]);
  });
  it('eksen eşiği aşarak değişirse Moral +2, eksen başına bir kez; bağ kapalıyken ya da kova değişmezse yok', () => {
    const a = at(50, 50);
    const r = applyTurningPoint(a, only(50, { sevgi: -60 }), 'İhanet', 'Yemini bozdu', 'gm', Z, ctx(3));
    expect([r.nedenler, r.delta, r.moral]).toEqual([['yeniYol'], 2, 5]);
    expect(r.alignment.vicdan?.yeniYol).toEqual({ sevgi: true });
    expect(r.alignment.gunluk.at(-1)?.moral).toEqual({ delta: 2, nedenler: ['yeniYol'] });
    expect(applyTurningPoint(r.alignment, only(50, { sevgi: 60 }), 'Kurtuluş', 'Af', 'gm', Z, ctx(5)).delta).toBe(0);
    expect(applyTurningPoint(a, only(50, { sevgi: -60 }), 'x', 'y', 'gm', Z, null).delta).toBe(0);
    expect(applyTurningPoint(a, only(50, { sevgi: -60 }), 'x', 'y', 'gm', Z, ctx(3), true).delta).toBe(0);
    expect(applyTurningPoint(a, { duzen: 60, iyilik: 60 }, 'x', 'y', 'gm', Z, ctx(3)).delta).toBe(0);
  });
});

describe('yeni yol tavanı (karakter başına toplam +6)', () => {
  const cross = (a: Alignment, k: Eksen, m = 0) => applyAlignAct(applyAlignAct(a, free(k, 20), 'gm', Z, ctx(m)).alignment, free(k, 20), 'gm', Z, ctx(m, 20));
  it('tavan veride 6; dördüncü eksende ödül yok, etiket ve günlük yine işlenir, "tavan doldu" işareti düşer', () => {
    expect([ALIGN_MORAL.yeniYolTavan, ALIGN_MORAL.yeniYol]).toEqual([6, 2]);
    let a = at(0, 0);
    const given: number[] = [];
    for (const k of ['yonetim', 'comertlik', 'sevgi', 'merhamet'] as const) { const r = cross(a, k, 10); given.push(r.delta); a = r.alignment; }
    expect(given).toEqual([2, 2, 2, 0]);
    expect(a.vicdan?.yeniYolToplam).toBe(6);
    expect(a.eksenKova?.merhamet).toBe('pos');
    expect(a.gunluk).toHaveLength(8);
    expect(a.gunluk.at(-1)).toMatchObject({ eksen: 'merhamet', yeniYolTavan: true });
    expect(a.gunluk.at(-1)?.moral).toBeUndefined();
    expect(a.gunluk.at(-3)?.yeniYolTavan).toBeUndefined();
  });
  it('tavan sonrası etiket değişimi: dokuz kareli etiket ve geçmişi yine değişir', () => {
    const a: Alignment = { ...at(0, 0, { hukuk: 30 }), vicdan: { yeniYolToplam: 6 } };
    const r = applyAlignAct(a, free('duzen', 10), 'gm', Z, ctx(3, 20)); // Rules 30 → 40 (yeni yol eşiği), Düzen 8 → 18 (etiket eşiği)
    expect([r.delta, r.nedenler, r.alignment.kova?.duzen, r.alignment.etiketGecmisi?.length]).toEqual([0, [], 'pos', 1]);
    expect(r.alignment.gunluk.at(-1)?.yeniYolTavan).toBe(true);
    const tp = applyTurningPoint(a, { duzen: -60, iyilik: 0 }, 'B', 'g', 'gm', Z, ctx(3, 20));
    expect([tp.delta, tp.alignment.kova?.duzen, tp.alignment.gunluk.at(-1)?.yeniYolTavan]).toEqual([0, 'neg', true]);
  });
  it('tek olayda çok eksen: kalan hak kadar verilir', () => {
    const r = applyAlignAct(at(0, 30), free('iyilik', 6), 'gm', Z, ctx(3, 20)); // sekiz eksen birden eşiği aşar: 16 değil 6
    expect([r.delta, r.alignment.gunluk.at(-1)?.yeniYolTavan]).toEqual([6, true]);
  });
  it('eski kayıtta sayaç 0\'dan başlar; geri alma sayaca dokunmaz', () => {
    const m = migrateAlignment({ duzen: 0, iyilik: 15, baslangic: { duzen: 0, iyilik: 15 }, baslangicTuru: 'gm', gunluk: [], vicdan: { yeniYol: { duzen: true, iyilik: true } as never } });
    expect(m.vicdan?.yeniYolToplam).toBeUndefined();
    const r = applyAlignAct(m, free('sevgi', 10), 'gm', Z, ctx(3));
    expect([r.delta, r.alignment.vicdan]).toEqual([2, { gun: '2026-11-05', kayip: 0, yeniYol: { sevgi: true }, yeniYolToplam: 2 }]);
    expect(toggleUndo(r.alignment, r.alignment.gunluk[0]!.id).vicdan?.yeniYolToplam).toBe(2);
  });
});
