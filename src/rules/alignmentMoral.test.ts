/**
 * Kuyruk K52: hizalanma ↔ Moral bağı. Vicdan çatışması (±34, ≥6, ≥10), olay ve gün üst sınırları, iç huzur (uzun dinlenme
 * başına 1), Moral 1 tabanı, simetri, yeni yol (Düzen + sekiz eksen, eksen başına bir kez, toplam tavan 6), savrulma ×1.5, anahtarlar, olay listesi (taslak).
 */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { ALIGN_EVENTS, addEvent, labelOf, newAlignment, VIRTUES, type Alignment } from './alignment';
import { evenAxes, migrateAlignment } from './alignmentMigrate';
import { ALIGN_MORAL, alignmentLongRest, alignmentMoralOn, applyAlignAct, applyTurningPoint, swingOf, type MoralCtx } from './alignmentMoral';

const Z = '2026-11-05T10:00:00.000Z';
const ctx = (moral: number, max = 6, day = '2026-11-05'): MoralCtx => ({ moral, max, day });
const at = (duzen: number, iyilik: number): Alignment => newAlignment({ duzen, iyilik }, 'otomatik');
const ev = (id: string) => ({ kind: 'olay' as const, olayId: id });
const free = (eksen: 'duzen' | 'iyilik', miktar: number) => ({ kind: 'serbest' as const, eksen, miktar, gerekce: 'x' });

describe('olay listesi (taslak "GM aracı")', () => {
  it('9 taslak olayı adı ve puanıyla; her olay tek hizalanmaEtki', () => {
    const want: Record<string, [string, number, number]> = {
      merhamet: ['Merhamet gösterdi', 0, 6], 'teslim-oldurdu': ['Teslim olanı öldürdü', -4, -10], 'soz-tuttu': ['Söz tuttu', 6, 0],
      'soz-bozdu': ['Yeminini bozdu', -10, 0], 'yasa-cigner': ['Yasayı çiğnedi (haklı gerekçeyle)', -6, 0], yardim: ['Masumu korudu', 0, 8],
      zulum: ['Zorbalık/işkence', 0, -10], hirsizlik: ['Rüşvet/hırsızlık', -6, -4], fedakarlik: ['Kendini feda etti', 0, 10],
    };
    for (const [id, [ad, d, g]] of Object.entries(want)) {
      const e = ALIGN_EVENTS.find((x) => x.id === id)!;
      expect([e.ad.tr, e.hizalanmaEtki.duzen, e.hizalanmaEtki.iyilik]).toEqual([ad, d, g]);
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
    expect(applyAlignAct(at(0, 60), ev('hirsizlik'), 'gm', Z, ctx(5)).delta).toBe(0); // İ −4 (< 6) çatışma değil; Düzen 0 (tarafsız)
    expect(applyAlignAct(at(0, 60), free('iyilik', -6), 'gm', Z, ctx(5)).delta).toBe(-1);
    expect(applyAlignAct(at(0, 60), free('iyilik', -10), 'gm', Z, ctx(5)).delta).toBe(-2);
    expect(applyAlignAct(at(0, 60), free('iyilik', -4), 'gm', Z, ctx(5)).delta).toBe(0);
    expect(applyAlignAct(at(0, 32), free('iyilik', -10), 'gm', Z, ctx(5)).delta).toBe(0);
    expect(applyAlignAct(at(0, 34), free('iyilik', -10), 'gm', Z, ctx(5)).nedenler).toContain('vicdan');
  });
  it('olay başına en çok −2 (iki eksende çatışsa da), günde en çok −3; yeni gün sayaç sıfırlanır', () => {
    expect(applyAlignAct(at(60, 60), ev('teslim-oldurdu'), 'gm', Z, ctx(6)).delta).toBe(-2); // D −4 (<6) + İ −10 → −2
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
    // HIZALANMA-8EKSEN: yeni yol artık İyilik ortalamasına değil Düzen + sekiz eksene bakar; tek eksen aşınca +2.
    const tek = (v: number): Alignment => newAlignment({ duzen: 0, iyilik: 0, eksenler: { ...evenAxes(0), sevgi: v } }, 'otomatik');
    const r = applyAlignAct(tek(30), { kind: 'serbest', eksen: 'sevgi', miktar: 6, gerekce: 'x' }, 'gm', Z, ctx(3));
    expect(r.nedenler).toEqual(['yeniYol']);
    expect(r.delta).toBe(2);
    const back = applyAlignAct(r.alignment, { kind: 'serbest', eksen: 'sevgi', miktar: -20, gerekce: 'x' }, 'gm', Z, ctx(r.moral)); // Love → tarafsız: aynı eksende ikinci kez yok
    expect(back.nedenler).not.toContain('yeniYol');
    const other = applyAlignAct(r.alignment, free('duzen', 20), 'gm', Z, ctx(4));
    expect(applyAlignAct(other.alignment, free('duzen', 20), 'gm', Z, ctx(4)).nedenler).toContain('yeniYol');
  });
  it('dönüşüm: kötü → tarafsız eşiği geçince yeni yol (çatışma Moral\'i 1\'de tutar)', () => {
    let a = at(0, -40); let m = 2;
    const r = applyAlignAct(a, free('iyilik', 12), 'gm', Z, ctx(m));
    a = r.alignment; m = r.moral;
    expect(r.nedenler).toEqual(['vicdan', 'yeniYol']);
    expect(m).toBe(6); // 2 → 1 (taban) → sekiz eksen birden aşar: 8 × 2 yerine tavan +6 → en çok 6
  });
  it('Moral ≤ 1/3 iken olay puanı ×1.5 (yarım yukarı); > 1/3 iken ×1; azalan getiri de geçerli', () => {
    expect(swingOf({ moral: 2, max: 6 })).toBe(1.5);
    expect(swingOf({ moral: 3, max: 6 })).toBe(1);
    expect(applyAlignAct(at(0, 0), ev('zulum'), 'gm', Z, ctx(2)).alignment.iyilik).toBe(-16); // −10 × 1.5 = −15 → −16 (olayAdimi 2)
    expect(applyAlignAct(at(0, 0), ev('zulum'), 'gm', Z, ctx(4)).alignment.iyilik).toBe(-10);
    let a = at(0, 0);
    for (let i = 0; i < 3; i++) a = applyAlignAct(a, ev('zulum'), 'gm', Z, ctx(2)).alignment;
    expect(a.gunluk.map((e) => e.iyilik)).toEqual([-16, -10, -6]); // AL2: eski −8, −5, −3'ün × 2'si
  });
});

describe('AL2 dönüm noktası ↔ Moral "yeni yol"', () => {
  it('etiket eşiği aşarak değişirse yeni yol kuralıyla Moral, eksen başına bir kez (sekiz eksen birden: tavan); kapalıyken ya da etiket değişmezse yok', () => {
    const a = at(50, 50);
    const r = applyTurningPoint(a, { duzen: 50, iyilik: -60 }, 'İhanet', 'Yemini bozdu', 'gm', Z, ctx(3, 12));
    expect(r.nedenler).toEqual(['yeniYol']);
    expect(r.delta).toBe(6); expect(r.moral).toBe(9);
    expect(r.alignment.vicdan?.yeniYol).toEqual(Object.fromEntries(VIRTUES.map((v) => [v, true])));
    expect(r.alignment.gunluk.at(-1)?.moral).toEqual({ delta: 6, nedenler: ['yeniYol'], tavan: true });
    // aynı eksende ikinci dönüm noktası: yeni yol bir kez
    const again = applyTurningPoint(r.alignment, { duzen: 50, iyilik: 60 }, 'Kurtuluş', 'Af', 'gm', Z, ctx(5));
    expect(again.delta).toBe(0);
    // bağ kapalı / Moral etkisi yok seçeneği
    expect(applyTurningPoint(a, { duzen: 50, iyilik: -60 }, 'x', 'y', 'gm', Z, null).delta).toBe(0);
    expect(applyTurningPoint(a, { duzen: 50, iyilik: -60 }, 'x', 'y', 'gm', Z, ctx(3), true).delta).toBe(0);
    // etiket aynı kalırsa Moral yok
    expect(applyTurningPoint(a, { duzen: 60, iyilik: 60 }, 'x', 'y', 'gm', Z, ctx(3)).delta).toBe(0);
  });
});

describe('HIZALANMA-8EKSEN: yeni yol tavanı (karakter başına toplam en çok +6)', () => {
  const max = 20;
  it('dokuz eksen (Düzen + sekiz) sayılır; ödül toplamı tavanı aşmaz, taşan eksende günlük notu düşer', () => {
    expect(ALIGN_MORAL.yeniYolTavan).toBe(6);
    let a = at(0, 0), m = 5;
    const deltas: number[] = [];
    // Her eksen tek başına 0 → 20 → 40: eşiği (34) ikinci girişte aşar.
    for (const v of ['tevazu', 'comertlik', 'sevgi', 'merhamet'] as const) for (let i = 0; i < 2; i++) {
      const r = applyAlignAct(a, { kind: 'serbest', eksen: v, miktar: 20, gerekce: 'x' }, 'gm', Z, ctx(m, max));
      a = r.alignment; m = r.moral; if (i) deltas.push(r.delta);
    }
    expect(deltas).toEqual([2, 2, 2, 0]);
    expect([m, a.vicdan?.yeniYolToplam]).toEqual([11, 6]);
    expect(a.gunluk.at(-1)?.moral).toEqual({ delta: 0, nedenler: [], tavan: true });
    expect(a.gunluk.filter((e) => e.moral?.tavan).length).toBe(1);
  });
  it('tek kayıtta sekiz eksen birden aşarsa da en çok +6 (tavan notuyla)', () => {
    const r = applyTurningPoint(at(0, 0), { duzen: 80, iyilik: 80 }, 'Aydınlanma', 'x', 'gm', Z, ctx(1, max));
    expect([r.delta, r.tavan]).toEqual([6, true]);
    expect(r.alignment.gunluk.at(-1)?.moral).toEqual({ delta: 6, nedenler: ['yeniYol'], tavan: true });
  });
  it('tavan dolduktan sonra etiket değişimi, etiket geçmişi ve günlük yine işlenir', () => {
    const full = applyTurningPoint(at(0, 0), { duzen: 0, iyilik: 80 }, 'A', 'x', 'gm', Z, ctx(1, max)).alignment;
    const r = applyAlignAct(full, free('duzen', 20), 'gm', Z, ctx(7, max));
    const r2 = applyAlignAct(r.alignment, free('duzen', 20), 'gm', Z, ctx(7, max));
    expect(r2.delta).toBe(0);
    expect(labelOf(r2.alignment, 'en')).toBe('Lawful Good');
    expect(r2.alignment.etiketGecmisi?.length).toBe((full.etiketGecmisi?.length ?? 0) + 1);
    expect(r2.alignment.gunluk.at(-1)).toMatchObject({ duzen: 20, moral: { delta: 0, nedenler: [], tavan: true } });
    const down = applyTurningPoint(r2.alignment, { duzen: 0, iyilik: -80 }, 'B', 'x', 'gm', Z, ctx(7, max));
    expect([down.delta, labelOf(down.alignment, 'en')]).toEqual([0, 'Neutral Evil']);
  });
  it('eski kayıtta sayaç 0\'dan başlar (eski ödülü almış olsa da)', () => {
    const old = migrateAlignment({ duzen: 0, iyilik: 20, baslangic: { duzen: 0, iyilik: 20 }, baslangicTuru: 'otomatik', gunluk: [], vicdan: { yeniYol: { iyilik: true } } });
    expect(old.vicdan?.yeniYolToplam).toBeUndefined();
    const r = applyTurningPoint(old, { duzen: 0, iyilik: 0 }, 'A', 'x', 'gm', Z, ctx(1, max));
    expect([r.delta, r.alignment.vicdan?.yeniYolToplam]).toEqual([6, 6]);
  });
  it('panel: tavan notu günlükte, kartta boş Moral bildirimi yok', async () => {
    const { AlignmentPanel } = await import('../ui/gm/AlignmentPanel');
    const { default: AlignmentBadge } = await import('../ui/AlignmentBadge');
    const { demoCharacters } = await import('../screens/fixtures');
    const full = applyTurningPoint(at(0, 0), { duzen: 0, iyilik: 80 }, 'A', 'x', 'gm', Z, ctx(1, max)).alignment;
    const a = applyTurningPoint(full, { duzen: 80, iyilik: 80 }, 'B', 'x', 'gm', Z, ctx(7, max)).alignment;
    const html = renderToStaticMarkup(createElement(AlignmentPanel, { characters: [{ ...demoCharacters()[0]!, hizalanma: a }], onUpdate: () => {}, moralBond: true }));
    expect(html).toContain('tavan doldu');
    expect(renderToStaticMarkup(createElement(AlignmentBadge, { value: a }))).not.toContain('align-note');
  });
});
