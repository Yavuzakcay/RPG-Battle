/**
 * Kuyruk K51: hizalanma. Başlangıç hesabı (kırpma, tabloda olmayan kalem, ırk anahtarı), üç geçiş seçeneği ve gizlenme,
 * alt sınıf sonradan (kabul/geçiş), günlük ekle/geri al, azalan getiri, histerezis, Game Master yeniden belirleme,
 * eski kayıt, oluşturucu adımı yalnız kural açıkken, duman testi (12 sınıf × geçmiş × ırk).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import {
  addEvent, addFree, alignmentLabel, alignmentOf, applyStartKind, axisBucketOf, bucketOf, gmRedetermine, labelOf, newAlignment, onSubclassChange,
  rejectOptions, startContributions, startValue, toggleUndo, ALIGN_EVENTS, repeatFactor, turningPoint, correctValue, labelPath, lastAnchorIndex, type Alignment,
  EKSENLER, ERDEM_EKSENLERI, axesOf, equalAxes, eventWeights, migrateAlignment, pointOf, setPurified, spreadAxes, ALIGN, type Axes,
} from './alignment';
import { alignmentLongRest } from './alignmentRest';
import backgrounds from '../../data/backgrounds.json';
import { wizardSteps } from '../screens/Builder';
import { alignmentEnabled, characterHouseRules, setAlignmentEnabled } from '../app/features';
import { Builder } from '../screens/Builder';
import { characterIssues } from './builder';
import { globalRules } from '../screens/OdaScreens';
import { DEFAULT_KURALLAR, newRoom, overlayOf } from '../oda/model';
import { setRoomOverlay } from '../oda/active';
import AlignmentBadge from '../ui/AlignmentBadge';

// Test ortamında localStorage yok: basit bellek deposu.
const mem = new Map<string, string>();
(globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => { mem.set(k, v); }, removeItem: (k: string) => { mem.delete(k); } };
const sheet = (p: Record<string, string>) => ({ classId: 'fighter', raceId: 'human', ...p });
const Z = '2026-11-05T10:00:00.000Z';
/** Sekiz erdem ekseni (Düzen eksenleri 0) ya da on ikisi, `EKSENLER` sırasıyla. */
const ax = (...w: number[]): Axes => ax12(...(w.length === 8 ? [0, 0, 0, 0, ...w] : w));
const ax12 = (...v: number[]): Axes => Object.fromEntries(EKSENLER.map((k, i) => [k, v[i]])) as Axes;
afterEach(() => { setRoomOverlay(null); try { localStorage.removeItem('rpg-battle-deneysel'); } catch { /* yok */ } });

// SD12: tablo değerleri ×1 çarpanla sınanır (katkiCarpani yalnız yeni karakterlerin hesabını ölçekler); dağılım ve çarpan testleri aşağıda.
describe('başlangıç hesabı', () => {
  it('katkılar toplanır, her eksen ayrı ±100 kırpılır, ortalama kırpılmıştan; ırk satırı en sonda; tabloda olmayan kalem 0 (çökme yok)', () => {
    const list = startContributions(sheet({ classId: 'paladin', backgroundId: 'acolyte', subclassId: 'oath-of-devotion', raceId: 'dwarf' }), true, 1);
    expect(list.map((x) => x.kaynak)).toEqual(['sinif', 'gecmis', 'altSinif', 'irk']);
    expect(startValue(list)).toEqual({ duzen: 86, iyilik: 62, eksenler: ax(100, 100, 45, 100, 80, -21, 31, 91, 67, 48, 100, 100) }); // Düzen ham 102, üç ekseni kırpılır: 86; Courage 120 ve (HIZALANMA-UC, Sadakat Töresi +62 → +100) Chastity 117 → 100
    const g = { gerekce: { tr: '', en: '' } };
    expect(startValue([{ kaynak: 'sinif', id: 'a', duzen: 80, iyilik: -80, ...g }, { kaynak: 'irk', id: 'b', duzen: 60, iyilik: -60, ...g }])).toEqual({ duzen: 100, iyilik: -100, eksenler: equalAxes(100, -100) });
    const unknown = startContributions(sheet({ classId: 'yok-sinif', backgroundId: 'yok', subclassId: 'yok', raceId: 'yok' }));
    expect(unknown).toEqual([]);
    expect(startValue(unknown)).toEqual({ duzen: 0, iyilik: 0, eksenler: equalAxes(0, 0) });
  });
  it('ırk anahtarı kapalıyken ırk satırı yok', () => {
    expect(startContributions(sheet({ raceId: 'dwarf' }), false).some((x) => x.kaynak === 'irk')).toBe(false);
    expect(startContributions(sheet({ raceId: 'dwarf' }), true).some((x) => x.kaynak === 'irk')).toBe(true);
  });
});

describe('uç buildler (taslak v1.1, 3. seviye)', () => {
  // HIZALANMA-8EKSEN: eski beklentiler (±50, tek İyilik) yerine kırpılmış on iki eksen; Düzen ilk dördün, İyilik son sekizin ortalaması. Kırpılan eksen ortalamayı
  // merkeze çeker: Paladin İyilik 96 → 79, Düzen 90 → 82, Imparator −72 → −59, İnfazcı −96 → −81; Bard'da Love 150 → 100 ile 36 → 30; etiket
  // eşiği 12 olduğundan (kullanıcı kararı, HIZALANMA-ESIK-12) Good.
  // GECMIS-GUNCELLE: Acolyte, Criminal ve Soldier satırları değişti (Paladin Düzen 82 → 79, Bard İyilik 30 → 44, Imparator −59 → −61, İnfazcı −81 → −72); dört etiket aynı.
  const cases: Array<[string, string, string, string, string | undefined, number, number, Axes, string]> = [
    ['paladin', 'acolyte', 'imza_hizir', 'celestial', undefined, 79, 79, ax(100, 62, 52, 100, 97, 100, 48, 100, 48, 65, 73, 100), 'Lawful Good'],
    ['bard', 'criminal', 'imza_sair', 'elf', undefined, -59, 44, ax(-100, -53, -34, -49, -11, 49, 100, 73, 27, 89, -6, 27), 'Chaotic Good'],
    ['fighter', 'soldier', 'imza_imparator', 'goliath', undefined, 56, -61, ax(100, 22, 66, 34, -100, -94, -100, -100, -16, -58, -58, 41), 'Lawful Evil'],
    ['rogue', 'criminal', 'imza_infazci', 'tiefling', undefined, -69, -72, ax(-51, -27, -100, -100, -100, -100, -100, -100, -65, -65, -65, 15), 'Chaotic Evil'],
    // Kuyruk AS1a/AS1a-2: aynı dört uç build alt soyla (alt soy satırı ırk satırının yerine geçer).
    ['paladin', 'acolyte', 'imza_hizir', 'celestial', 'parlayan-ruh', 82, 78, ax(100, 69, 58, 100, 98, 100, 49, 100, 49, 66, 63, 100), 'Lawful Good'],
    ['bard', 'criminal', 'imza_sair', 'elf', 'wood-elf', -67, 45, ax(-100, -71, -50, -46, 29, 51, 100, 100, 29, 29, -5, 28), 'Chaotic Good'],
    ['fighter', 'soldier', 'imza_imparator', 'goliath', 'stone', 59, -54, ax(100, 45, 50, 40, -100, -96, -59, -100, 13, -35, -60, 1), 'Lawful Evil'],
    ['rogue', 'criminal', 'imza_infazci', 'tiefling', 'abyssal', -69, -76, ax(-51, -27, -99, -100, -100, -100, -67, -100, -68, -68, -88, -17), 'Chaotic Evil'],
  ];
  const sheetOf = (classId: string, backgroundId: string, subclassId: string, raceId: string, lin?: string) => ({ classId, backgroundId, subclassId, raceId,
    ...(lin ? { level: 3, ...(raceId === 'celestial' ? { celestialAwakening: lin } : { lineageId: lin }) } : {}) });
  for (const [c, b, s, r, lin, d, g, eksenler, label] of cases) {
    it(`${c} + ${b} + ${s} + ${r}${lin ? `/${lin}` : ''} = (${d}, ${g}) ${label}`, () => {
      const v = startValue(startContributions(sheetOf(c, b, s, r, lin), true, 1));
      expect(v).toEqual({ duzen: d, iyilik: g, eksenler });
      expect(v).toEqual(pointOf(v.eksenler));
      expect(labelOf(newAlignment(v, 'otomatik'), 'tr')).toBe(label);
    });
  }
  it('yeni karakterin çarpanıyla (×0,7) dört uç build dört köşede', () => {
    const l = cases.slice(0, 4).map(([c, b, s, r]) => labelOf(newAlignment(startValue(startContributions(sheetOf(c, b, s, r))), 'otomatik'), 'en'));
    expect(l).toEqual(['Lawful Good', 'Chaotic Good', 'Lawful Evil', 'Chaotic Evil']);
  });
  it('"Kabul etme" artık çoğu karakterde görünür (Paladin + Soldier + Human)', () => {
    expect(rejectOptions(startValue(startContributions({ classId: 'paladin', backgroundId: 'soldier', raceId: 'human' }, true, 1)))).toContain('orta');
  });
});

describe('etiket ve histerezis', () => {
  it('9 etiket; eşik ±12; 3 puan histerezis; yeni yol eksen kovası ayrı (34 / 4)', () => {
    // Görev SD4: etiket adları her arayüz dilinde İngilizce (kimlikler ve kayıt biçimi aynı).
    expect(alignmentLabel('pos', 'pos', 'tr')).toBe('Lawful Good');
    expect(alignmentLabel('neg', 'neg', 'tr')).toBe('Chaotic Evil');
    expect(alignmentLabel('neu', 'neu', 'tr')).toBe('True Neutral');
    expect(alignmentLabel('neg', 'neg', 'en')).toBe('Chaotic Evil');
    expect([bucketOf(12), bucketOf(11), bucketOf(-12)]).toEqual(['pos', 'neu', 'neg']);
    expect([bucketOf(9, 'pos'), bucketOf(8, 'pos'), bucketOf(11, 'neu')]).toEqual(['pos', 'neu', 'neu']); // histerezis: 12−3
    expect([axisBucketOf(34), axisBucketOf(33), axisBucketOf(-34), axisBucketOf(30, 'pos'), axisBucketOf(29, 'pos')]).toEqual(['pos', 'neu', 'neg', 'pos', 'neu']);
  });
  it('ızgara ibresi etiketin karesinde: sınır etiket eşiğinde, uçlar kenarda', () => {
    const cell = (v: number) => Math.floor(gridPos(v) / (100 / 3));
    expect([100, 34, 12, 11, 0, -11, -12, -34].map(cell)).toEqual([0, 0, 0, 1, 1, 1, 2, 2]);
    expect([gridPos(100), gridPos(0), gridPos(-100)].map((x) => Math.round(x))).toEqual([0, 50, 100]);
  });
  it('eski eşikle (34) yazılmış kova: etiket, zar ve etiket geçmişi bugünkü eşikle okunur', () => {
    const eski: Alignment = { ...newAlignment({ duzen: 0, iyilik: 20 }, 'otomatik'), kova: { duzen: 'neu', iyilik: 'neu' } };
    expect(labelOf(eski, 'en')).toBe('Neutral Good');
    expect(alignDiceOf(eski)).toBe('hizalanma-neutral-good');
    const a = addFree(eski, 'iyilik', -10, 'x', 'gm', Z); // 10: histerezis (≥ 9) Good'da tutar; eşik değişimi geçmişe yazılmaz
    expect([a.kova?.iyilik, a.etiketGecmisi ?? []]).toEqual(['pos', []]);
    expect(alignDiceOf(a)).toBe('hizalanma-neutral-good');
  });
});

describe('başlangıç seçenekleri', () => {
  it('üç geçiş; orta çizgideki seçenek gizli; True Neutral ise kabul etmeme yok', () => {
    expect(rejectOptions({ duzen: 40, iyilik: 40 })).toEqual(['orta', 'satir-orta', 'sutun-orta']);
    expect(rejectOptions({ duzen: 10, iyilik: 40 })).toEqual(['orta', 'sutun-orta']);
    expect(rejectOptions({ duzen: 40, iyilik: -6 })).toEqual(['orta', 'satir-orta']);
    expect(rejectOptions({ duzen: 3, iyilik: -3 })).toEqual([]);
    expect(applyStartKind('orta', { duzen: 20, iyilik: 18 })).toEqual({ duzen: 0, iyilik: 0, eksenler: equalAxes(0, 0) });
    expect(applyStartKind('satir-orta', { duzen: 20, iyilik: 18 })).toEqual({ duzen: 0, iyilik: 18, eksenler: equalAxes(0, 18) });
    expect(applyStartKind('sutun-orta', { duzen: 20, iyilik: 18 })).toEqual({ duzen: 20, iyilik: 0, eksenler: equalAxes(20, 0) });
  });
  it('alt sınıf sonradan: kabul etmişse güncellenir ve günlüğe yazılır; orta çizgiye geçmişse değişmez, öneri döner', () => {
    const auto = newAlignment({ duzen: 10, iyilik: 5 }, 'otomatik');
    const r = onSubclassChange(auto, { duzen: 18, iyilik: 13 }, 'oluşturucu', Z);
    expect(r.changed).toBe(true);
    expect(r.alignment.baslangic).toEqual({ duzen: 18, iyilik: 13, eksenler: equalAxes(18, 13) });
    expect(r.alignment.gunluk.at(-1)?.tur).toBe('altSinif');
    const mid = newAlignment({ duzen: 20, iyilik: 5 }, 'satir-orta');
    const r2 = onSubclassChange(mid, { duzen: 25, iyilik: 9 }, 'oluşturucu', Z);
    expect(r2.changed).toBe(false);
    expect(r2.alignment).toBe(mid);
    expect(r2.suggested).toEqual({ duzen: 25, iyilik: 9 });
  });
});

describe('günlük', () => {
  it('olay ekle, geri al, geri getir; serbest giriş −20…+20', () => {
    let a = newAlignment({ duzen: 0, iyilik: 0 }, 'otomatik');
    a = addEvent(a, 'fedakarlik', 'gm', Z);
    expect(a.iyilik).toBe(10);
    a = toggleUndo(a, a.gunluk[0]!.id);
    expect(a.iyilik).toBe(0);
    a = toggleUndo(a, a.gunluk[0]!.id);
    expect(a.iyilik).toBe(10);
    a = addFree(a, 'duzen', 40, 'deneme', 'gm', Z);
    expect(a.duzen).toBe(20);
    expect(a.gunluk.at(-1)).toMatchObject({ tur: 'serbest', kim: 'gm', gerekce: 'deneme' });
  });
  it('AL2 tekrar azalımı: pencerede aynı olay 1. tam, 2. yarı, 3. çeyrek, 4+ etkisiz; serbest giriş muaf', () => {
    let a = newAlignment({ duzen: 0, iyilik: 0 }, 'otomatik');
    for (let i = 0; i < 5; i++) a = addEvent(a, 'zulum', 'gm', Z);
    expect(a.gunluk.map((e) => e.iyilik)).toEqual([-10, -6, -4, 0, 0]);
    expect(a.gunluk.map((e) => e.azalim)).toEqual([undefined, 0.5, 0.25, 0, 0]);
    expect(a.gunluk[1]?.yarim).toBe(true);
    expect(repeatFactor(a, 'zulum')).toBe(0);
    expect(repeatFactor(a, 'merhamet')).toBe(1); // başka olay türü ayrı sayılır (art arda olmak gerekmez)
    const mid = addEvent(addEvent(addEvent(newAlignment({ duzen: 0, iyilik: 0 }, 'otomatik'), 'zulum', 'gm', Z), 'merhamet', 'gm', Z), 'zulum', 'gm', Z);
    expect(mid.gunluk.filter((e) => e.olay === 'zulum').map((e) => e.azalim)).toEqual([undefined, 0.5]);
    const b = addFree(addFree(addFree(newAlignment({ duzen: 0, iyilik: 0 }, 'otomatik'), 'iyilik', -4, 'x', 'gm', Z), 'iyilik', -4, 'x', 'gm', Z), 'iyilik', -4, 'x', 'gm', Z);
    expect(b.iyilik).toBe(-12);
  });
  it('AL2 uzun dinlenme sayacı sıfırlar; Geri al sayacı da geri alır; eski kayıt bozulmaz', () => {
    let a = newAlignment({ duzen: 0, iyilik: 0 }, 'otomatik');
    a = addEvent(addEvent(a, 'zulum', 'gm', Z), 'zulum', 'gm', Z);
    expect(repeatFactor(a, 'zulum')).toBe(0.25);
    const rested = alignmentLongRest({ hizalanma: a }).hizalanma as Alignment;
    expect(repeatFactor(rested, 'zulum')).toBe(1);
    expect(addEvent(rested, 'zulum', 'gm', Z).gunluk.at(-1)?.azalim).toBeUndefined();
    // geri al: 2. kayıt geri alınınca sayaç 1'e iner
    const undone = toggleUndo(a, a.gunluk[1]!.id);
    expect(repeatFactor(undone, 'zulum')).toBe(0.5);
    // eski kayıt (pencereBas yok, uzun günlük): ilk olay tam etkili, sayaç oradan başlar
    const old: Alignment = { ...newAlignment({ duzen: 0, iyilik: 0 }, 'otomatik'), gunluk: Array.from({ length: 6 }, (_, i) => ({ id: `o${i}`, tur: 'olay' as const, kim: 'gm', olay: 'zulum', duzen: 0, iyilik: -5, gerekce: 'x', zaman: Z })) };
    expect(repeatFactor(old, 'zulum')).toBe(1);
    expect(addEvent(old, 'zulum', 'gm', Z).gunluk.at(-1)?.iyilik).toBe(-10);
  });
  it('AL2 dönüm noktası: ◆ kaydı, etiket geçmişi (yalnız etiket değişince), sayaç sıfırlanır; Düzelt geçmişe girmez', () => {
    let a = newAlignment({ duzen: 50, iyilik: 50 }, 'otomatik'); // Lawful Good
    a = addEvent(a, 'zulum', 'gm', Z);
    expect(a.etiketGecmisi ?? []).toEqual([]); // etiket değişmedi
    const t = turningPoint(a, { duzen: 0, iyilik: -60 }, 'İhanet', 'Yemini bozdu', 'gm', Z);
    expect(t.duzen).toBe(0); expect(t.iyilik).toBe(-60);
    const e = t.gunluk.at(-1)!;
    expect(e.tur).toBe('donum');
    expect(e.donum?.eski.kova).toEqual({ duzen: 'pos', iyilik: 'pos' });
    expect(e.donum?.yeni.kova).toEqual({ duzen: 'neu', iyilik: 'neg' });
    expect(e.gerekce).toContain('İhanet');
    expect(t.etiketGecmisi?.length).toBe(1);
    expect(labelPath(t, 'en')).toEqual(['Lawful Good', 'Neutral Evil']);
    expect(repeatFactor(t, 'zulum')).toBe(1); // sayaç sıfırlandı
    // aynı etiket içinde dönüm noktası geçmişe girmez
    expect(turningPoint(t, { duzen: 0, iyilik: -40 }, 'Daha da', 'x', 'gm', Z).etiketGecmisi?.length).toBe(1);
    // gizli
    expect(turningPoint(a, { duzen: 0, iyilik: 0 }, 'B', 'g', 'gm', Z, true).gizli).toBe(true);
    // Düzelt: değer değişir, günlüğe "düzelt", geçmiş ve sayaçlar aynı
    const f = correctValue(t, { duzen: 0, iyilik: -10 }, 'gm', Z);
    expect(f.iyilik).toBe(-10);
    expect(f.gunluk.at(-1)?.tur).toBe('duzelt');
    expect(f.etiketGecmisi?.length).toBe(1);
    expect(f.pencereBas).toBe(t.pencereBas);
    // dönüm noktasından önceki kayıt artık geri alınamaz (arayüz), son çapa dizini
    expect(lastAnchorIndex(t)).toBe(t.gunluk.length - 1);
  });
  it('AL2 etiket geçmişi histerezisi korur: eşiğin hemen altına inince etiket geri dönmez', () => {
    let a = newAlignment({ duzen: 0, iyilik: 14 }, 'otomatik'); // Good (≥12)
    a = addFree(a, 'iyilik', -4, 'azaldı', 'gm', Z); // 10: histerezis (≥9) → hâlâ Good, geçmiş yok
    expect(a.etiketGecmisi ?? []).toEqual([]);
    a = addFree(a, 'iyilik', -4, 'daha azaldı', 'gm', Z); // 6 < 9 → Neutral
    expect(a.etiketGecmisi?.length).toBe(1);
  });
  it('Game Master yeniden belirler: yeni başlangıç, günlük kaydı, değişimler korunur', () => {
    let a = addEvent(newAlignment({ duzen: 10, iyilik: 10 }, 'otomatik'), 'yardim', 'gm', Z);
    a = gmRedetermine(a, { duzen: -20, iyilik: 0 }, 'gm', Z, 'yeniden');
    expect(a.baslangicTuru).toBe('gm');
    expect(a.duzen).toBe(-20);
    expect(a.iyilik).toBe(8); // K52: Masumu korudu İ +4 (taslak) × 2
    expect(a.gunluk.at(-1)?.tur).toBe('yeniden');
  });
  it('eski kayıt (alan yok) 0/0 açılır; etiket True Neutral', () => {
    const a = alignmentOf(undefined);
    expect([a.duzen, a.iyilik]).toEqual([0, 0]);
    expect(labelOf(a, 'tr')).toBe('True Neutral');
    expect(blankCharacter('x').hizalanma).toBeUndefined();
  });
});

describe('kural her zaman açık (ALIGNMENT-HER-ZAMAN-ACIK)', () => {
  // Gerekçe: Alignment artık anahtar beklemiyor; eski "yalnız kural açıkken" varsayımı geçersiz.
  // ARAYUZ-SADE-2 (kullanıcı kararı 2026-11-29): Alignment ayrı adım değil, son adımın ("Özet ve kaydet") katı; adım listesinde yok.
  it('oluşturucu: kayıt yokken de, eski "kapalı" kaydında da son adımda (katlı)', () => {
    const s = blankCharacter('x').sheet;
    expect(wizardSteps(s).at(-1)).toBe('summary');
    setAlignmentEnabled(false);
    expect(alignmentEnabled()).toBe(true);
    expect(wizardSteps(s)).not.toContain('alignment');
    expect(characterHouseRules().hizalanma).toBe(true);
    expect(characterHouseRules().hizalanmaMoral).toBeUndefined(); // Moral bağının varsayılanı değişmedi
  });
  it('yalnız etkin odanın kuralı kapatabilir; yeni oda açık başlar', () => {
    expect(DEFAULT_KURALLAR.hizalanma).toBe(true);
    expect(globalRules().hizalanma).toBe(true);
    setRoomOverlay(overlayOf(newRoom('a', 'A', 'now', { ...DEFAULT_KURALLAR, hizalanma: false })));
    expect(alignmentEnabled()).toBe(false);
    expect(wizardSteps(blankCharacter('x').sheet)).not.toContain('alignment');
    setRoomOverlay(null);
    expect(alignmentEnabled()).toBe(true);
  });
  it('Karakterlerim oluşturucusu: Alignment adımında önerilen kare seçili gelir; eksik sayılmaz', () => {
    const c = blankCharacter('x');
    const v = startValue(startContributions(c.sheet, true));
    const sq = squareOf(v);
    const html = renderToStaticMarkup(createElement(Builder, { initial: c, onSave: () => {}, onCancel: () => {}, step: 'alignment' }));
    expect(html).toContain('align-picker');
    expect(html).toMatch(new RegExp(`aria-checked="true"[^>]*data-kare="${sq.d}-${sq.g}"`));
    expect(characterIssues(c).some((i) => (i.step as string) === 'alignment')).toBe(false);
  });
  it('kart etiketi: gizli işaretliyse çizilmez', () => {
    const a = newAlignment({ duzen: 40, iyilik: 40 }, 'otomatik');
    expect(renderToStaticMarkup(createElement(AlignmentBadge, { value: a }))).toContain('Lawful Good');
    expect(renderToStaticMarkup(createElement(AlignmentBadge, { value: { ...a, gizli: true } }))).toBe('');
  });
});

describe('duman testi', () => {
  it('12 sınıf × bütün geçmişler × bütün ırklar: çökme yok, her eksen ±100 içinde', () => {
    const bgs = (backgrounds as unknown as { backgrounds: Array<{ id: string }> }).backgrounds.map((b) => b.id);
    let n = 0;
    for (const c of classes) for (const b of bgs) for (const r of races) for (const irk of [true, false]) {
      const v = startValue(startContributions({ classId: c.id, backgroundId: b, raceId: r.id }, irk, 1));
      expect(Math.max(Math.abs(v.duzen), ...Object.values(v.eksenler).map(Math.abs))).toBeLessThanOrEqual(100);
      n++;
    }
    expect(n).toBeGreaterThanOrEqual(12 * bgs.length * races.length);
  });
});

import tablo from '../../data/hizalanma-8eksen.json';
import eylem from '../../data/hizalanma-eylem-eksen.json';
import { KATKI_CARPANI, newAlignmentAt, squareCenter, squareOf } from './alignment';
import { alignDiceOf, withAlignDice } from './alignDice';
import { gridPos } from '../ui/AlignmentGrid';
import { blankCharacter } from './builder';
import { CHARACTER_SAVE_VERSION, loadCharacters, saveCharacters } from '../app/storage';
import { classes, races } from '../data';

/** Kaydet + yükle: karakterin hizalanması. */
const migrateRoundTrip = (a: Alignment) => { saveCharacters([{ ...blankCharacter('m'), hizalanma: a }]); return loadCharacters().map((x) => x.hizalanma as Alignment); };

describe('SD12: katkı çarpanı ve kare seçimi', () => {
  it('çarpan veride tek değer; dağılım raporundaki aralıkta (True Neutral %15–35)', () => {
    expect(KATKI_CARPANI).toBe(0.7);
    const bgs = Object.keys((tablo as unknown as { gecmis: Record<string, unknown> }).gecmis);
    const variants: Array<{ raceId: string; lineageId?: string }> = [];
    for (const r of races) { if (r.lineages?.length) for (const l of r.lineages) variants.push({ raceId: r.id, lineageId: l.id }); else variants.push({ raceId: r.id }); }
    let tn = 0, n = 0;
    const seen = new Set<string>();
    for (const cl of classes) for (const bg of bgs) for (const rv of variants) {
      const v = startValue(startContributions({ classId: cl.id, backgroundId: bg, ...rv }));
      const sq = squareOf(v); seen.add(`${sq.d}-${sq.g}`);
      if (sq.d === 'neu' && sq.g === 'neu') tn++; n++;
    }
    expect(tn / n).toBeGreaterThan(0.15); expect(tn / n).toBeLessThan(0.35);
    expect(seen.size).toBeGreaterThanOrEqual(8);
  });
  it('seçilen kare (±25) Moral eksen eşiğinin (34) altında başlar: yeni yol kovası aynı yöne 9 puanda değişir', () => {
    const a = newAlignmentAt('pos', 'neg');
    expect(new Set(Object.values(a.eksenKova!))).toEqual(new Set(['neu']));
    expect(addFree(a, 'hukuk', 8, 'x', 'gm', Z).eksenKova?.hukuk).toBe('neu');
    expect(addFree(a, 'hukuk', 9, 'x', 'gm', Z).eksenKova?.hukuk).toBe('pos');
    expect(addFree(a, 'hukuk', -20, 'x', 'gm', Z).eksenKova?.hukuk).toBe('neu');
  });
  it('seçilen dokuz karenin (±25) her biri kendi etiketinde başlar; eski ±66 ve ±35 seçimi kayıtta aynen kalır', () => {
    const B = ['pos', 'neu', 'neg'] as const;
    for (const d of B) for (const g of B) expect(squareOf(newAlignmentAt(d, g))).toEqual({ d, g });
    for (const m of [66, 35]) {
      const p = pointOf(equalAxes(m, -m));
      const [c] = migrateRoundTrip({ ...newAlignmentAt('pos', 'neg'), ...p, baslangic: p });
      expect([c!.baslangic.duzen, c!.duzen, c!.iyilik]).toEqual([m, m, -m]);
      expect(addFree(c!, 'hukuk', 4, 'x', 'gm', Z).duzen).toBe(m + 1); // sonraki olay da eski başlangıçtan sürer
    }
  });
  it('karenin merkezi: kare → değerler; True Neutral 0,0; kare seçimi kayıtta başlangıç türü kare', () => {
    expect(squareCenter('neu', 'neu')).toEqual({ duzen: 0, iyilik: 0, eksenler: equalAxes(0, 0) });
    const a = newAlignmentAt('pos', 'neg');
    expect([a.baslangic, a.baslangicTuru, a.duzen, a.iyilik]).toEqual([{ duzen: 25, iyilik: -25, eksenler: equalAxes(25, -25) }, 'kare', 25, -25]);
    expect(alignDiceOf(a)).toBe('hizalanma-lawful-evil');
    const tn = newAlignmentAt('neu', 'neu');
    expect(alignDiceOf(tn)).toBe('hizalanma-true-neutral');
  });
  it('otomatik hesap çarpanı kayda yazar; eski karakter (çarpan yok) ×1 ile hesaplanır, değeri değişmez', () => {
    const v = { duzen: 10, iyilik: 10 };
    expect(newAlignment(v, 'otomatik').katkiCarpani).toBe(KATKI_CARPANI);
    const old = newAlignment(v, 'otomatik', 1);
    delete (old as { katkiCarpani?: number }).katkiCarpani;
    const sheet = { classId: 'paladin', backgroundId: 'acolyte', raceId: 'dwarf' };
    const withOld = startValue(startContributions(sheet, true, old.katkiCarpani ?? 1));
    expect(withOld).toEqual(startValue(startContributions(sheet, true, 1)));
    // Seçilen karenin zarı kayıtla açılır (SD8 kancası)
    const c = withAlignDice({ ...blankCharacter('x'), hizalanma: newAlignmentAt('neg', 'pos') });
    expect(c.hizalanmaZarlar).toEqual(['hizalanma-chaotic-good']);
  });
});

describe('AL2 panel', () => {
  it('Game Master paneli: Dönüm noktası + Düzelt düğmeleri, ◆ günlük satırı, yol haritası, tekrar çarpanı; çapadan önceki kayıtta Geri al yok', async () => {
    const { AlignmentPanel } = await import('../ui/gm/AlignmentPanel');
    const { demoCharacters } = await import('../screens/fixtures');
    let a = newAlignment({ duzen: 50, iyilik: 50 }, 'otomatik');
    a = addEvent(addEvent(a, 'zulum', 'gm', Z), 'zulum', 'gm', Z);
    a = turningPoint(a, { duzen: 0, iyilik: -60 }, 'İhanet', 'Yemini bozdu', 'gm', Z);
    const c = { ...demoCharacters()[0]!, hizalanma: a };
    const html = renderToStaticMarkup(createElement(AlignmentPanel, { characters: [c], onUpdate: () => {} }));
    expect(html).toContain('Dönüm noktası'); expect(html).toContain('Düzelt');
    expect(html).toContain('◆ İhanet'); expect(html).toContain('Yol:'); expect(html).toContain('Lawful Good → Neutral Evil');
    expect(html).not.toContain('×0.'); // dönüm noktası sayaçları sıfırladı
    expect(html).not.toContain('Geri al');
    // HIZALANMA-8EKSEN: on iki eksen katlı bölümde ve serbest girişte
    for (const x of ['Pride', 'Humility', 'Cowardice', 'Courage', 'Freedom', 'Authority', 'Pragmatism', 'Rules']) expect(html).toContain(x);
    expect(html.match(/data-eksen=/g)).toHaveLength(12);
    expect(html).toContain('Hex&#x27;in arınması');
  });
});

/** HIZALANMA-UC (kullanıcı seçimi): `ERDEM_EKSENLERI` sırasıyla [günah ucu, erdem ucu]. */
const UCLAR: Array<[string, string]> = [['zafer-yemini', 'kefaret-yemini'], ['thief', 'melek'], ['illuzyonist', 'yakamoz-alani'], ['path-of-the-berserker', 'azizlik-disiplini'],
  ['imza_dunganga', 'demirci-alani'], ['ilkelligin-yolu', 'circle-of-the-land'], ['arzu-koleji', 'oath-of-devotion'], ['cift-dikis', 'samuray']];

describe('HIZALANMA-8EKSEN', () => {
  type Row = { eksenler: number[]; gerekce: { tr: string; en: string }; gerekceDuzen: { tr: string; en: string } };
  const D = tablo as unknown as Record<string, Record<string, Row>>;
  it('veri: 12 sınıf, 18 geçmiş, 121 alt sınıf, 10 ırk, 41 alt soy; satırda 12 değer ±100, grup ortalamaları çift tam sayı, TR + EN gerekçe', () => {
    expect(['sinif', 'gecmis', 'altSinif', 'irk', 'altSoy'].map((k) => Object.keys(D[k]!).length)).toEqual([12, 18, 121, 10, 41]);
    expect((tablo as { sira: string[] }).sira).toEqual([...EKSENLER]);
    expect(ALIGN.eksenler.map((x) => x.id)).toEqual([...EKSENLER]);
    for (const k of ['sinif', 'gecmis', 'altSinif', 'irk', 'altSoy']) for (const [id, r] of Object.entries(D[k]!)) {
      expect(r.eksenler, id).toHaveLength(12);
      expect(r.eksenler.every((v) => Number.isInteger(v) && Math.abs(v) <= 100), id).toBe(true);
      const sum = (x: number[]) => x.reduce((n, v) => n + v, 0);
      // HIZALANMA-UC: ekseninin ucu olan 16 alt sınıfta İyilik ortalaması artık çift tam sayı olmak zorunda değil.
      // GECMIS-GUNCELLE: geçmiş satırları kullanıcının tablosundan eksen eksen yazıldı; ortalamaları tam sayı olmak zorunda değil (`pointOf` yuvarlar).
      if (k !== 'gecmis') expect([Math.abs(sum(r.eksenler.slice(0, 4)) % 8), k === 'altSinif' && UCLAR.flat().includes(id) ? 0 : Math.abs(sum(r.eksenler.slice(4)) % 16)], id).toEqual([0, 0]); // eski Düzen × 2 ve İyilik × 2 (tam)
      expect(r.gerekce.tr.length > 4 && r.gerekce.en.length > 4, id).toBe(true);
    }
  });
  it('GECMIS-GUNCELLE: geçmiş satırları kullanıcının tablosundaki değerlerde', () => {
    expect(Object.fromEntries(Object.entries(D.gecmis!).map(([id, r]) => [id, r.eksenler]))).toEqual({
      acolyte: [30, 25, 5, 5, 30, 5, 5, 5, 5, 22, 4, 4], criminal: [-15, -10, -20, -35, 0, -25, 0, 0, 0, 0, 0, 0],
      sage: [-3, 0, -3, 15, -10, -1, -1, -1, 32, -1, -2, -2], soldier: [40, 5, 30, 5, -3, -3, -3, -25, -3, -3, -3, 25],
      'buz-madencisi': [5, 15, 26, 4, 0, 21, 0, 0, 28, 0, 0, -1], ciftci: [-3, 26, 20, -3, 6, 6, 15, 6, 34, 6, 6, 6],
      tuccar: [6, 6, -18, 15, -3, -25, -3, -3, 26, -3, -3, -3], denizci: [-54, -6, 18, 10, 2, 2, 2, 2, 2, -15, 2, 46],
      'gezgin-ozan': [-40, -30, -5, -5, 30, 5, 5, 5, 5, 5, -15, 5], 'sifaci-yardimcisi': [0, -1, 26, -1, 13, 35, 13, 50, 13, 13, 13, 13],
      'avci-izci': [11, 11, -20, -26, -4, -20, -4, -8, -5, -5, -5, -5], soylu: [52, 39, 7, 6, -15, 24, 2, 2, 1, 1, 1, 1],
      'akhalat-korsani': [-30, 0, 25, 10, 0, -15, 0, 0, 0, 0, 0, 0], yetim: [-10, -5, 0, -20, 20, 5, -15, 20, 10, -10, 0, 10],
      // GECMIS-SON: Claude'un önerdiği değerler (kullanıcı onayına sunuldu).
      zanaatkar: [5, 25, 10, 20, -10, 0, 0, 0, 32, 5, 0, 0],
      esnaf: [10, 15, 25, 10, 0, -15, 10, 0, 20, 0, 0, -10],
      sanatkar: [-25, -30, -15, -5, -20, 5, 20, 5, 15, -5, -10, 5],
      munzevi: [-15, 10, -40, 5, 20, 0, 0, 5, 10, 30, 20, 0],
    });
    // Her geçmişin satırı var, satırı olmayan geçmiş yok.
    expect(Object.keys(D.gecmis!)).toEqual((backgrounds as unknown as { backgrounds: Array<{ id: string }> }).backgrounds.map((b) => b.id));
  });
  it('HIZALANMA-UC: sekiz erdem ekseninin iki ucunda (−100 / +100) yalnız seçilen alt sınıf; metni eksenin ucunu anlatır', () => {
    ERDEM_EKSENLERI.forEach((e, i) => {
      const at = EKSENLER.indexOf(e), [gunah, erdem] = UCLAR[i]!;
      const v = (id: string) => D.altSinif![id]!.eksenler[at]!;
      expect([v(gunah), v(erdem)], e).toEqual([-100, 100]);
      for (const id of Object.keys(D.altSinif!)) if (id !== gunah && id !== erdem) expect(Math.abs(v(id)), `${e} ${id}`).toBeLessThanOrEqual(95);
      const ad = ALIGN.eksenler.find((x) => x.id === e)!;
      for (const [id, l] of [[gunah, ad.neg], [erdem, ad.pos]] as const) for (const g of [D.altSinif![id]!.gerekce.tr, D.altSinif![id]!.gerekce.en]) expect(g, id).toContain(`(${l})`);
    });
    expect(D.altSinif!['zafer-yemini']!.eksenler[EKSENLER.indexOf('cesaret')]).toBe(32);
    // İffet: Arzu Koleji −100, ikinci Karadul Çemberi −86 (satırı değişmedi).
    const iffet = Object.entries(D.altSinif!).map(([id, r]) => [r.eksenler[EKSENLER.indexOf('iffet')]!, id] as const).sort((x, y) => x[0] - y[0]);
    expect(iffet.slice(0, 2)).toEqual([[-100, 'arzu-koleji'], [-86, 'karadul-cemberi']]);
    expect([D.altSinif!.imza_imparator, D.altSinif!.imza_infazci, D.altSinif!.imza_hizir].map((r) => r!.eksenler)).toEqual([
      [93, 12, 12, -21, -95, -79, -42, -95, -42, -42, -42, -43], [-6, -7, -39, -52, -95, -51, -51, -95, -52, -52, -52, 32], [5, 30, 40, 5, 20, 72, 20, 95, 20, 20, 20, 53]]);
  });
  it('HIZALANMA-GEREKCE: gerekçeler xlsx "Tema" ve "Tema (Düzen)" metni; eksen adları iki dilde İngilizce (Türkçe eksen etiketi yok)', () => {
    const tr = /(?<![\p{L}])(Kibir|Tevazu|Açgözlülük|Cömertlik|Haset|Sevgi|Öfke|Merhamet|Tembellik|Gayret|Oburluk|İtidal|Şehvet|İffet|Korkaklık|Cesaret|Özgürlük|Otorite|Değişim|Gelenek|Bireycilik|Toplulukçuluk|Pragmatizm|Kuralcılık)(?![\p{L}])/u;
    const ad = new Set(ALIGN.eksenler.flatMap((x) => [x.neg, x.pos]));
    // Parantez içindeki etiketler (iki dilde aynı) eksen adıdır ve iki metinde aynı sırada geçer.
    const etiket = (x: string) => [...x.matchAll(/\(([^)]*)\)/g)].flatMap((m) => m[1]!.split(/[,:]\s*/)).filter((w) => ad.has(w));
    for (const k of ['sinif', 'gecmis', 'altSinif', 'irk', 'altSoy']) for (const [id, r] of Object.entries(D[k]!)) {
      for (const g of [r.gerekce, r.gerekceDuzen]) {
        expect(g.tr.length > 4 && g.en.length > 4, `${k}.${id}`).toBe(true);
        // Cümle başındaki büyük harf etiket değil, olağan sözcüktür ("Gelenek ve zanaat emeği").
        expect(tr.test(g.tr.replace(/(^|[.:;!?]\s+)\p{L}+/gu, '$1')), `${k}.${id}`).toBe(false);
        expect(etiket(g.en), `${k}.${id}`).toEqual(etiket(g.tr));
      }
    }
    expect(D.sinif!.barbarian!.gerekce.tr).toBe('Öfkesini savaşta salar (Wrath) ve korkusuzca öne atılır (Courage).');
    expect(D.sinif!.barbarian!.gerekceDuzen).toEqual({ tr: 'Kimseden buyruk almaz, öfkesinin sesini dinler.', en: 'Takes orders from no one, listens to the voice of their rage.' });
  });
  it('kırpma eksen başına: taşan pay başka eksene geçmez', () => {
    const g = { gerekce: { tr: '', en: '' } };
    const v = startValue([1, 2].map((i) => ({ kaynak: 'sinif' as const, id: `${i}`, duzen: 0, iyilik: 0, eksenler: ax(90, -10, 0, 0, 0, 0, 0, 0), ...g })));
    expect(v.eksenler).toEqual(ax(100, -20, 0, 0, 0, 0, 0, 0));
    expect(v.iyilik).toBe(10);
  });
  it('olay dağılımı: payların ortalaması tam Düzen ve İyilik etkisi; eşlemesi olmayan eşit; eşlemedeki kimlikler geçerli', () => {
    for (const e of ALIGN_EVENTS) {
      const x = Object.values(spreadAxes(e.duzen, e.iyilik, eventWeights(e.id)));
      expect([x.slice(0, 4).reduce((n, v) => n + v, 0), x.slice(4).reduce((n, v) => n + v, 0)], e.id).toEqual([e.duzen * 4, e.iyilik * 8]);
    }
    expect(spreadAxes(4, -6)).toEqual(equalAxes(4, -6));
    for (const [id, w] of Object.entries(eylem.olaylar)) {
      expect(ALIGN_EVENTS.some((e) => e.id === id), id).toBe(true);
      expect(Object.keys(w).every((k) => (EKSENLER as readonly string[]).includes(k)), id).toBe(true);
    }
    const a = addEvent(newAlignment({ duzen: 0, iyilik: 0 }, 'otomatik'), 'merhamet', 'gm', Z);
    expect(a.iyilik).toBe(6);
    expect(a.eksenler!.merhamet).toBeGreaterThan(a.eksenler!.sevgi);
    expect(a.eksenler!.sevgi).toBeGreaterThan(a.eksenler!.iffet);
    const i = addEvent(a, 'isyan', 'gm', Z); // Düzen −8: en çok Yönetim (Freedom)
    expect([i.duzen, i.iyilik]).toEqual([-8, 6]);
    expect(Math.min(...Object.values(i.eksenler!))).toBe(i.eksenler!.yonetim);
    expect(i.gunluk.at(-1)?.eksenler?.yonetim).toBe(i.eksenler!.yonetim);
  });
  it('tek eksene serbest giriş yalnız o ekseni oynatır; İyilik ortalamayla değişir; geri alınır', () => {
    const a = addFree(newAlignment({ duzen: 0, iyilik: 0 }, 'otomatik'), 'cesaret', -16, 'kaçtı', 'gm', Z);
    expect(a.eksenler).toEqual(ax(0, 0, 0, 0, 0, 0, 0, -16));
    expect([a.iyilik, a.duzen, a.gunluk[0]?.eksen]).toEqual([-2, 0, 'cesaret']);
    expect(toggleUndo(a, a.gunluk[0]!.id).eksenler).toEqual(equalAxes(0, 0));
    const h = addFree(a, 'hukuk', 20, 'x', 'gm', Z);
    expect([h.eksenler!.hukuk, h.eksenler!.yonetim, h.duzen, h.iyilik]).toEqual([20, 0, 5, -2]);
    expect(addFree(a, 'duzen', 20, 'x', 'gm', Z).eksenler).toEqual(ax(20, 20, 20, 20, 0, 0, 0, 0, 0, 0, 0, -16));
  });
  it('dönüm noktası ve Düzelt eksenleri ayrı ayrı yazar', () => {
    const to = { duzen: 10, iyilik: 0, eksenler: ax(40, -100, 60, 40, 50, -40, 0, 0, 0, 0, 0, 100) };
    const a = addEvent(newAlignment({ duzen: 50, iyilik: 50 }, 'otomatik'), 'zulum', 'gm', Z);
    expect(turningPoint(a, to, 'B', 'g', 'gm', Z).eksenler).toEqual(to.eksenler);
    expect(correctValue(a, to, 'gm', Z).eksenler).toEqual(to.eksenler);
  });
  it('Hex\'in arınması: negatif yarı kilitli (sekiz erdem ekseni 0\'ın altına inmez), Düzen eksenleri etkilenmez; kaldırılınca yine inebilir', () => {
    const start = newAlignment({ duzen: -50, iyilik: 0, eksenler: ax(-50, -50, -50, -50, -80, 40, -10, 0, 0, 0, 0, 0) }, 'otomatik');
    const p = setPurified(start, true, 'gm', Z);
    expect(p.eksenler).toEqual(ax(-50, -50, -50, -50, 0, 40, 0, 0, 0, 0, 0, 0));
    expect([p.duzen, p.iyilik]).toEqual([-50, 5]);
    const down = addEvent(p, 'masum-oldurdu', 'gm', Z);
    expect(Math.min(...Object.values(down.eksenler!).slice(4))).toBe(0);
    expect(down.duzen).toBe(-54);
    expect(addFree(p, 'tevazu', 10, 'x', 'gm', Z).eksenler!.tevazu).toBe(10); // eski eksi borç kalmaz
    const off = setPurified(p, false, 'gm', Z);
    expect(off.eksenler).toEqual(p.eksenler);
    expect(addFree(off, 'tevazu', -10, 'x', 'gm', Z).eksenler!.tevazu).toBe(-10);
  });
});

describe('HIZALANMA-8EKSEN: eski kaydın taşınması (kayıt sürümü 5)', () => {
  const eski = (): Alignment => ({
    duzen: 13, iyilik: 16, baslangic: { duzen: 15, iyilik: 20 }, baslangicTuru: 'otomatik', kova: { duzen: 'neu', iyilik: 'pos' }, pencereBas: 1,
    gunluk: [
      { id: 'a', tur: 'olay', kim: 'gm', olay: 'teslim-oldurdu', duzen: -2, iyilik: -5, gerekce: 'Teslim olanı öldürdü 1/2', zaman: Z },
      { id: 'b', tur: 'serbest', kim: 'gm', duzen: 0, iyilik: 4, gerekce: 'geri', zaman: Z, geriAlindi: true },
      { id: 'c', tur: 'serbest', kim: 'gm', duzen: 0, iyilik: 1, gerekce: 'x', zaman: Z },
      { id: 'd', tur: 'duzelt', kim: 'gm', duzen: 0, iyilik: 0, gerekce: '-5/10 → 13/16', zaman: Z },
    ],
    vicdan: { gun: '2026-11-05', kayip: 1, yeniYol: { duzen: true, iyilik: true } as never },
  });
  it('Düzen ×2 dört, İyilik ×2 sekiz eksene eşit; günlük ve geri alma korunur, etiket bugünkü eşikle okunur; ikinci kez taşınmaz', () => {
    const m = migrateAlignment(eski());
    expect([m.duzen, m.iyilik]).toEqual([26, 32]);
    expect(m.eksenler).toEqual(equalAxes(26, 32));
    expect(labelOf(m, 'en')).toBe('Lawful Good'); // HIZALANMA-ESIK-12: 26 ve 32 ≥ 12 (eski eşikte Neutral Good)
    expect(labelOf(eski(), 'en')).toBe('Lawful Good');
    expect(m.gunluk.map((e) => [e.id, e.duzen, e.iyilik, e.geriAlindi])).toEqual([['a', -4, -10, undefined], ['b', 0, 8, true], ['c', 0, 2, undefined], ['d', 0, 0, undefined]]);
    expect(m.gunluk.map((e) => e.gerekce)).toEqual(['Teslim olanı öldürdü 1/2', 'geri', 'x', '-10/20 → 26/32']);
    expect(axesOf(m.gunluk[0]!)).toEqual(equalAxes(-4, -10));
    const back = toggleUndo(m, 'b');
    expect([back.duzen, back.iyilik]).toEqual([26, 40]);
    expect(m.vicdan).toEqual({ gun: '2026-11-05', kayip: 1 });
    expect(migrateAlignment(m)).toBe(m);
  });
  it('localStorage: eski liste yüklenirken taşınır, sürüm 5 ile yazılır', () => {
    const c = { ...blankCharacter('x'), hizalanma: eski(), surum: 4 };
    localStorage.setItem('rpg-battle-characters', JSON.stringify([c, { ...blankCharacter('y') }]));
    const list = loadCharacters();
    expect(list[0]!.hizalanma!.eksenler).toEqual(equalAxes(26, 32));
    expect(list[1]!.hizalanma).toBeUndefined();
    saveCharacters(list);
    const raw = JSON.parse(localStorage.getItem('rpg-battle-characters')!) as Array<{ surum: number }>;
    expect(raw[0]!.surum).toBe(5); expect(CHARACTER_SAVE_VERSION).toBe(5);
    expect(loadCharacters()[0]!.hizalanma).toEqual(list[0]!.hizalanma);
  });
  it('eski karakter düzenlenince başlangıcı oynamaz (eşit dağılım, eski yuvarlama); alt sınıf değişince güncellenir', () => {
    // GECMIS-GUNCELLE: örnek geçmişsiz (Soldier satırı değişti; eski tablodan kalan başlangıcı artık `withAlignment` korur, src/screens/hizalanmaKaydir.test.tsx).
    const sh = { classId: 'cleric', raceId: 'elf', lineageId: 'high-elf' };
    // Eski hesap (±50, ×1,8): Düzen 18 + 2, İyilik 18 + 5
    const old: Alignment = { duzen: 20, iyilik: 23, baslangic: { duzen: 20, iyilik: 23 }, baslangicTuru: 'otomatik', katkiCarpani: 1.8, gunluk: [] };
    const m = migrateAlignment(old);
    const same = startValue(startContributions(sh, true, 1.8, m.esitBaslangic));
    expect(onSubclassChange(m, same, 'x', Z).changed).toBe(false);
    const sub = startValue(startContributions({ ...sh, subclassId: 'life-domain' }, true, 1.8, m.esitBaslangic));
    expect(onSubclassChange(m, sub, 'x', Z).changed).toBe(true);
  });
});
