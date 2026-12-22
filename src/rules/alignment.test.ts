/**
 * Kuyruk K51: hizalanma. Başlangıç hesabı (kırpma, tabloda olmayan kalem, ırk anahtarı), üç geçiş seçeneği ve gizlenme,
 * alt sınıf sonradan (kabul/geçiş), günlük ekle/geri al, azalan getiri, histerezis, Game Master yeniden belirleme,
 * eski kayıt, oluşturucu adımı yalnız kural açıkken, duman testi (12 sınıf × geçmiş × ırk).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import {
  addEvent, addFree, alignmentLabel, alignmentOf, applyStartKind, bucketOf, gmRedetermine, labelOf, newAlignment, onSubclassChange, averageOf, axisValues, purify, spreadGood, VIRTUES,
  rejectOptions, startContributions, startValue, toggleUndo, ALIGN_EVENTS, repeatFactor, turningPoint, correctValue, labelPath, lastAnchorIndex, type Alignment,
} from './alignment';
import { alignmentLongRest } from './alignmentRest';
import { evenAxes, migrateAlignment, TASIMA_CARPANI } from './alignmentMigrate';
import cfg from '../../data/hizalanma.json';
import { CHARACTER_SAVE_VERSION, loadCharacters, saveCharacters } from '../app/storage';
import { exportCharacter, parseCharacterFile } from '../screens/sheet/io';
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
afterEach(() => { setRoomOverlay(null); try { localStorage.removeItem('rpg-battle-deneysel'); } catch { /* yok */ } });

// SD12: tablo değerleri ×1 çarpanla sınanır (katkiCarpani yalnız yeni karakterlerin hesabını ölçekler); dağılım ve çarpan testleri aşağıda.
describe('başlangıç hesabı', () => {
  it('katkılar toplanır, her eksen ayrı ±100 kırpılır, İyilik ortalama; ırk satırı en sonda; tabloda olmayan kalem 0 (çökme yok)', () => {
    const list = startContributions(sheet({ classId: 'paladin', backgroundId: 'acolyte', subclassId: 'oath-of-devotion', raceId: 'dwarf' }), true, 1);
    expect(list.map((x) => x.kaynak)).toEqual(['sinif', 'gecmis', 'altSinif', 'irk']);
    // Düzen 2 × (20+10+13+8) = 102 → 100. Ham ortalama 62; Merhamet ve Cesaret 100'e kırpılınca ortalama 59.
    expect(startValue(list)).toMatchObject({ duzen: 100, iyilik: 59, eksenler: { cesaret: 100 } });
    const g = { gerekce: { tr: '', en: '' } };
    // Taşan kısım başka eksene yayılmaz; ortalama kırpılmış eksenlerden: (−100 + 7 × 0) / 8 = −12,5 → −13.
    const one = (n: number) => ({ ...evenAxes(0), merhamet: n });
    const v = startValue([{ kaynak: 'sinif', id: 'a', duzen: 80, iyilik: 0, eksenler: one(-90), ...g }, { kaynak: 'irk', id: 'b', duzen: 60, iyilik: 0, eksenler: one(-90), ...g }]);
    expect(v).toEqual({ duzen: 100, iyilik: -13, eksenler: one(-100) });
    const unknown = startContributions(sheet({ classId: 'yok-sinif', backgroundId: 'yok', subclassId: 'yok', raceId: 'yok' }));
    expect(unknown).toEqual([]);
    expect(startValue(unknown)).toEqual({ duzen: 0, iyilik: 0, eksenler: evenAxes(0) });
  });
  it('ırk anahtarı kapalıyken ırk satırı yok', () => {
    expect(startContributions(sheet({ raceId: 'dwarf' }), false).some((x) => x.kaynak === 'irk')).toBe(false);
    expect(startContributions(sheet({ raceId: 'dwarf' }), true).some((x) => x.kaynak === 'irk')).toBe(true);
  });
});

// HIZALANMA-8EKSEN: Düzen × 2; İyilik = eksen başına ±100 kırpılmış sekiz eksenin ortalaması, bu yüzden eski İyilik × 2'den küçük
// kalabilir (Paladin 96 → 79). Ozanlar ×1 çarpanda eşiğin (34) altına iner: ham 36/40, Love 150/169 → 100. Oyundaki ×1,8 çarpanda
// sekiz build'in hepsi eski etiketinde (aşağıdaki test).
describe('uç buildler (taslak v1.1, 3. seviye)', () => {
  const cases: Array<[string, string, string, string, number, number, string]> = [
    ['paladin', 'acolyte', 'imza_hizir', 'celestial', 90, 79, 'Lawful Good'],
    ['bard', 'criminal', 'imza_sair', 'elf', -72, 30, 'Chaotic Neutral'],
    ['fighter', 'soldier', 'imza_imparator', 'goliath', 72, -59, 'Lawful Evil'],
    ['rogue', 'criminal', 'imza_infazci', 'tiefling', -90, -81, 'Chaotic Evil'],
  ];
  for (const [classId, backgroundId, subclassId, raceId, d, g, label] of cases) {
    it(`${classId} + ${backgroundId} + ${subclassId} + ${raceId} = (${d}, ${g}) ${label}`, () => {
      const v = startValue(startContributions({ classId, backgroundId, subclassId, raceId }, true, 1));
      expect(v).toMatchObject({ duzen: d, iyilik: g });
      expect(v.iyilik).toBe(averageOf(v.eksenler));
      expect(labelOf(newAlignment(v, 'otomatik'), 'tr')).toBe(label);
    });
  }
  // Kuyruk AS1a/AS1a-2: aynı dört uç build alt soyla (alt soy satırı ırk satırının yerine geçer; soysuz kayıt yukarıdaki eski değere düşer; değerler AS1a-2 doğru tablosundan).
  const altCases: Array<[string, string, string, string, string, number, number, number, string]> = [
    ['paladin', 'acolyte', 'imza_hizir', 'celestial', 'parlayan-ruh', 3, 94, 78, 'Lawful Good'],
    ['bard', 'criminal', 'imza_sair', 'elf', 'wood-elf', 3, -76, 31, 'Chaotic Neutral'],
    ['fighter', 'soldier', 'imza_imparator', 'goliath', 'stone', 3, 76, -53, 'Lawful Evil'],
    ['rogue', 'criminal', 'imza_infazci', 'tiefling', 'abyssal', 3, -90, -85, 'Chaotic Evil'],
  ];
  for (const [classId, backgroundId, subclassId, raceId, lin, level, d, g, label] of altCases) {
    it(`alt soyla: ${classId} + ${backgroundId} + ${subclassId} + ${raceId}/${lin} = (${d}, ${g}) ${label}`, () => {
      const sh = { classId, backgroundId, subclassId, raceId, level, ...(raceId === 'celestial' ? { celestialAwakening: lin } : { lineageId: lin }) };
      const v = startValue(startContributions(sh, true, 1));
      expect(v).toMatchObject({ duzen: d, iyilik: g });
      expect(v.iyilik).toBe(averageOf(v.eksenler));
      expect(labelOf(newAlignment(v, 'otomatik'), 'tr')).toBe(label);
    });
  }
  it('oyundaki çarpanla (×1,8) sekiz uç build eski etiketini korur', () => {
    const label = (sh: Parameters<typeof startContributions>[0]) => labelOf(newAlignment(startValue(startContributions(sh)), 'otomatik'), 'tr');
    const want = ['Lawful Good', 'Chaotic Good', 'Lawful Evil', 'Chaotic Evil'];
    expect(cases.map(([classId, backgroundId, subclassId, raceId]) => label({ classId, backgroundId, subclassId, raceId }))).toEqual(want);
    expect(altCases.map(([classId, backgroundId, subclassId, raceId, lin, level]) =>
      label({ classId, backgroundId, subclassId, raceId, level, ...(raceId === 'celestial' ? { celestialAwakening: lin } : { lineageId: lin }) }))).toEqual(want);
  });
  it('"Kabul etme" artık çoğu karakterde görünür (Paladin + Soldier + Human)', () => {
    expect(rejectOptions(startValue(startContributions({ classId: 'paladin', backgroundId: 'soldier', raceId: 'human' }, true, 1)))).toContain('orta');
  });
});

describe('etiket ve histerezis', () => {
  it('9 etiket; eşik ±34; 4 puan histerezis', () => {
    // Görev SD4: etiket adları her arayüz dilinde İngilizce (kimlikler ve kayıt biçimi aynı).
    expect(alignmentLabel('pos', 'pos', 'tr')).toBe('Lawful Good');
    expect(alignmentLabel('neg', 'neg', 'tr')).toBe('Chaotic Evil');
    expect(alignmentLabel('neu', 'neu', 'tr')).toBe('True Neutral');
    expect(alignmentLabel('neg', 'neg', 'en')).toBe('Chaotic Evil');
    expect(bucketOf(34)).toBe('pos');
    expect(bucketOf(33)).toBe('neu');
    expect(bucketOf(-34)).toBe('neg');
    expect(bucketOf(30, 'pos')).toBe('pos'); // histerezis: 34−4
    expect(bucketOf(29, 'pos')).toBe('neu');
    expect(bucketOf(33, 'neu')).toBe('neu');
  });
});

describe('başlangıç seçenekleri', () => {
  it('üç geçiş; orta çizgideki seçenek gizli; True Neutral ise kabul etmeme yok', () => {
    expect(rejectOptions({ duzen: 40, iyilik: 40 })).toEqual(['orta', 'satir-orta', 'sutun-orta']);
    expect(rejectOptions({ duzen: 10, iyilik: 40 })).toEqual(['orta', 'sutun-orta']);
    expect(rejectOptions({ duzen: 40, iyilik: -6 })).toEqual(['orta', 'satir-orta']);
    expect(rejectOptions({ duzen: 6, iyilik: -6 })).toEqual([]);
    expect(applyStartKind('orta', { duzen: 40, iyilik: 36 })).toEqual({ duzen: 0, iyilik: 0 });
    expect(applyStartKind('satir-orta', { duzen: 40, iyilik: 36 })).toEqual({ duzen: 0, iyilik: 36 });
    expect(applyStartKind('sutun-orta', { duzen: 40, iyilik: 36 })).toEqual({ duzen: 40, iyilik: 0 });
  });
  it('alt sınıf sonradan: kabul etmişse güncellenir ve günlüğe yazılır; orta çizgiye geçmişse değişmez, öneri döner', () => {
    const auto = newAlignment({ duzen: 20, iyilik: 10 }, 'otomatik');
    const r = onSubclassChange(auto, { duzen: 36, iyilik: 26 }, 'oluşturucu', Z);
    expect(r.changed).toBe(true);
    expect(r.alignment.baslangic).toMatchObject({ duzen: 36, iyilik: 26 });
    expect(r.alignment.gunluk.at(-1)?.tur).toBe('altSinif');
    const mid = newAlignment({ duzen: 40, iyilik: 10 }, 'satir-orta');
    const r2 = onSubclassChange(mid, { duzen: 50, iyilik: 18 }, 'oluşturucu', Z);
    expect(r2.changed).toBe(false);
    expect(r2.alignment).toBe(mid);
    expect(r2.suggested).toMatchObject({ duzen: 50, iyilik: 18 });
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
    a = addFree(a, 'duzen', 80, 'deneme', 'gm', Z);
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
    const b = addFree(addFree(addFree(newAlignment({ duzen: 0, iyilik: 0 }, 'otomatik'), 'iyilik', -8, 'x', 'gm', Z), 'iyilik', -8, 'x', 'gm', Z), 'iyilik', -8, 'x', 'gm', Z);
    expect(b.iyilik).toBe(-24);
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
    const old: Alignment = { ...newAlignment({ duzen: 0, iyilik: 0 }, 'otomatik'), gunluk: Array.from({ length: 6 }, (_, i) => ({ id: `o${i}`, tur: 'olay' as const, kim: 'gm', olay: 'zulum', duzen: 0, iyilik: -10, gerekce: 'x', zaman: Z })) };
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
    expect(turningPoint(t, { duzen: 0, iyilik: -80 }, 'Daha da', 'x', 'gm', Z).etiketGecmisi?.length).toBe(1);
    // gizli
    expect(turningPoint(a, { duzen: 0, iyilik: 0 }, 'B', 'g', 'gm', Z, true).gizli).toBe(true);
    // Düzelt: değer değişir, günlüğe "düzelt", geçmiş ve sayaçlar aynı
    const f = correctValue(t, { duzen: 0, iyilik: -20 }, 'gm', Z);
    expect(f.iyilik).toBe(-20);
    expect(f.gunluk.at(-1)?.tur).toBe('duzelt');
    expect(f.etiketGecmisi?.length).toBe(1);
    expect(f.pencereBas).toBe(t.pencereBas);
    // dönüm noktasından önceki kayıt artık geri alınamaz (arayüz), son çapa dizini
    expect(lastAnchorIndex(t)).toBe(t.gunluk.length - 1);
  });
  it('AL2 etiket geçmişi histerezisi korur: eşiğin hemen altına inince etiket geri dönmez', () => {
    let a = newAlignment({ duzen: 0, iyilik: 36 }, 'otomatik'); // Good (≥34)
    a = addFree(a, 'iyilik', -4, 'azaldı', 'gm', Z); // 32: histerezis (≥30) → hâlâ Good, geçmiş yok
    expect(a.etiketGecmisi ?? []).toEqual([]);
    a = addFree(a, 'iyilik', -4, 'daha azaldı', 'gm', Z); // 28 < 30 → Neutral
    expect(a.etiketGecmisi?.length).toBe(1);
  });
  it('Game Master yeniden belirler: yeni başlangıç, günlük kaydı, değişimler korunur', () => {
    let a = addEvent(newAlignment({ duzen: 20, iyilik: 20 }, 'otomatik'), 'yardim', 'gm', Z);
    a = gmRedetermine(a, { duzen: -40, iyilik: 0 }, 'gm', Z, 'yeniden');
    expect(a.baslangicTuru).toBe('gm');
    expect(a.duzen).toBe(-40);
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
      for (const x of [v.duzen, v.iyilik, ...Object.values(v.eksenler)]) expect(Math.abs(x)).toBeLessThanOrEqual(100);
      n++;
    }
    expect(n).toBeGreaterThanOrEqual(12 * bgs.length * races.length);
  });
});

import tablo from '../../data/hizalanma-8eksen.json';
import eylem from '../../data/hizalanma-eylem-eksen.json';
import { KATKI_CARPANI, newAlignmentAt, squareCenter, squareOf } from './alignment';
import { alignDiceOf, withAlignDice } from './alignDice';
import { blankCharacter } from './builder';
import { classes, races } from '../data';

describe('SD12: katkı çarpanı ve kare seçimi', () => {
  it('çarpan veride tek değer; dağılım makul aralıkta (alt sınıfsız True Neutral %15–40)', () => {
    expect(KATKI_CARPANI).toBe(1.8);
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
    expect(tn / n).toBeGreaterThan(0.15); expect(tn / n).toBeLessThan(0.4); // HIZALANMA-8EKSEN: eksen başına kırpma ortalamayı 0'a çeker (kırpmasız %32,4, kırpmalı %35,2)
    expect(seen.size).toBeGreaterThanOrEqual(8);
  });
  it('karenin merkezi: kare → değerler; True Neutral 0,0; kare seçimi kayıtta başlangıç türü kare', () => {
    expect(squareCenter('neu', 'neu')).toEqual({ duzen: 0, iyilik: 0 });
    const a = newAlignmentAt('pos', 'neg');
    expect([a.baslangic, a.baslangicTuru, a.duzen, a.iyilik]).toEqual([{ duzen: 66, iyilik: -66 }, 'kare', 66, -66]);
    expect(alignDiceOf(a)).toBe('hizalanma-lawful-evil');
    const tn = newAlignmentAt('neu', 'neu');
    expect(alignDiceOf(tn)).toBe('hizalanma-true-neutral');
  });
  it('otomatik hesap çarpanı kayda yazar; eski karakter (çarpan yok) ×1 ile hesaplanır, değeri değişmez', () => {
    const v = { duzen: 20, iyilik: 20 };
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
  });
});

describe('HIZALANMA-8EKSEN', () => {
  const T = tablo as unknown as Record<'sinif' | 'gecmis' | 'altSinif' | 'irk' | 'altSoy', Record<string, { duzen: number; eksenler: number[]; gerekce: { tr: string; en: string } }>>;
  // Eski (±50, tek İyilik) kayıt: olay, geri alınmış olay, dönüm noktası, düzeltme.
  const eski = (): Alignment => ({
    duzen: 12, iyilik: -20, baslangic: { duzen: 10, iyilik: -16 }, baslangicTuru: 'otomatik', pencereBas: 1, kova: { duzen: 'neu', iyilik: 'neg' },
    gunluk: [
      { id: 'a', tur: 'olay', kim: 'gm', olay: 'zulum', duzen: 0, iyilik: -5, gerekce: 'Zorbalık/işkence', zaman: Z, geriAlindi: true },
      { id: 'b', tur: 'donum', kim: 'gm', duzen: 0, iyilik: 0, gerekce: 'Yemin: x', zaman: Z, donum: { baslik: 'Yemin', eski: { duzen: 20, iyilik: 0, kova: { duzen: 'pos', iyilik: 'neu' } }, yeni: { duzen: 10, iyilik: -16, kova: { duzen: 'neu', iyilik: 'neu' } } } },
      { id: 'c', tur: 'duzelt', kim: 'gm', duzen: 0, iyilik: 0, gerekce: '20/0 → 10/-16', zaman: Z },
      { id: 'd', tur: 'serbest', kim: 'gm', duzen: 2, iyilik: -4, gerekce: 'x', zaman: Z },
    ],
    vicdan: { gun: '2026-11-05', kayip: 1, yeniYol: { iyilik: true } },
  });
  it('tablo: 12 sınıf, 12 geçmiş, 121 alt sınıf, 10 ırk, 41 alt soy; satır başına 8 eksen ±100, TR/EN gerekçe', () => {
    expect(Object.fromEntries(Object.entries(T).filter(([k]) => k !== 'not').map(([k, v]) => [k, Object.keys(v).length]))).toEqual({ sinif: 12, gecmis: 12, altSinif: 121, irk: 10, altSoy: 41 });
    for (const k of ['sinif', 'gecmis', 'altSinif', 'irk', 'altSoy'] as const) for (const [id, r] of Object.entries(T[k])) {
      expect(r.eksenler.length, id).toBe(8);
      for (const x of [r.duzen, ...r.eksenler]) expect(Number.isInteger(x) && Math.abs(x) <= 100, id).toBe(true);
      // Satır ortalaması = eski İyilik × 2 (çift tam sayı).
      expect(Math.abs(r.eksenler.reduce((s, x) => s + x, 0) % 16), id).toBe(0);
      expect(r.gerekce.tr.length > 5 && r.gerekce.en.length > 5, id).toBe(true);
    }
    expect(T.altSinif['varis-yolu']?.eksenler.reduce((s, x) => s + x, 0)).toBe(0); // eski tabloda yoktu: ortalama 0, yalnız vurgu
  });
  it('olay dağılımı: toplam pay İyilik × 8 (ortalama aynı), vurgulu eksen en çok; listede yoksa eşit; eşleme kimlikleri geçerli', () => {
    for (const id of Object.keys(eylem.olaylar)) expect(ALIGN_EVENTS.some((e) => e.id === id && e.iyilik !== 0), id).toBe(true);
    for (const e of ALIGN_EVENTS) for (const g of [e.iyilik, -e.iyilik, 6]) expect(Object.values(spreadGood(g, e.id)).reduce((s, x) => s + x, 0), e.id).toBe(g * 8 || 0);
    const m = spreadGood(6, 'merhamet');
    expect(VIRTUES.every((v) => m[v] > 0 && m[v] <= m.merhamet)).toBe(true);
    expect(m.merhamet).toBeGreaterThan(m.sevgi);
    expect(spreadGood(-8, 'yok-olay')).toEqual(evenAxes(-8));
    const a = addEvent(newAlignment({ duzen: 0, iyilik: 0 }, 'otomatik'), 'merhamet', 'gm', Z);
    expect([a.iyilik, a.eksenler]).toEqual([6, m]);
  });
  it('tek eksene serbest giriş yalnız o ekseni değiştirir; Game Master sekiz ekseni ayrı düzenler', () => {
    let a = addFree(newAlignment({ duzen: 0, iyilik: 0 }, 'otomatik'), 'cesaret', -16, 'kaçtı', 'gm', Z);
    expect([a.eksenler, a.iyilik]).toEqual([{ ...evenAxes(0), cesaret: -16 }, -2]);
    const to = { ...evenAxes(10), iffet: -90, sevgi: 100 };
    a = correctValue(a, { duzen: 5, iyilik: 0, eksenler: to }, 'gm', Z);
    expect([a.duzen, a.eksenler, a.iyilik]).toEqual([5, to, 9]); // (6 × 10 − 90 + 100) / 8 = 8,75
    a = turningPoint(a, { duzen: 5, iyilik: 0, eksenler: evenAxes(-50) }, 'Düşüş', 'x', 'gm', Z);
    expect(a.gunluk.at(-1)?.donum?.eski.eksenler).toEqual(to);
    expect(labelOf(a, 'en')).toBe('Neutral Evil');
  });
  it('arınma: sekiz eksenin negatif yarısı kilitlenir, Düzen etkilenmez; Game Master da 0 altına indiremez', () => {
    let a = newAlignment({ duzen: -80, iyilik: 0, eksenler: { ...evenAxes(20), merhamet: -90, tevazu: -40 } }, 'otomatik');
    a = purify(a, 'Hex zırhından arındı', 'gm', Z);
    expect([a.duzen, a.eksenler]).toEqual([-80, { ...evenAxes(20), merhamet: 0, tevazu: 0 }]);
    a = addFree(a, 'merhamet', 10, 'ilk iyilik', 'gm', Z);
    expect(a.eksenler?.merhamet).toBe(10); // eski −90 borcu kalmaz
    for (let i = 0; i < 4; i++) a = addFree(a, 'iyilik', -20, 'x', 'gm', Z);
    expect(axisValues(a)).toEqual(evenAxes(0));
    expect(correctValue(a, { duzen: -90, iyilik: -50 }, 'gm', Z)).toMatchObject({ duzen: -90, iyilik: 0 });
    expect(purify(a, 'x', 'gm', Z)).toBe(a);
  });
  it('eski kayıt taşınır: Düzen × 2, her eksen eski İyilik × 2, etiket ve günlük korunur, ikinci taşıma değiştirmez', () => {
    expect(TASIMA_CARPANI).toBe(cfg.tasimaCarpani);
    expect(VIRTUES).toEqual(Object.keys(evenAxes(0)) as typeof VIRTUES);
    const o = eski(), a = migrateAlignment(o);
    expect([a.duzen, a.iyilik, a.eksenler]).toEqual([24, -40, evenAxes(-40)]);
    expect(labelOf(a, 'en')).toBe(alignmentLabel('neu', 'neg', 'en'));
    expect(a.gunluk.map((e) => [e.id, e.duzen, e.iyilik, !!e.geriAlindi])).toEqual([['a', 0, -10, true], ['b', 0, 0, false], ['c', 0, 0, false], ['d', 4, -8, false]]);
    expect(a.gunluk[1]?.donum?.yeni).toMatchObject({ duzen: 20, iyilik: -32, kova: { duzen: 'neu', iyilik: 'neu' } });
    expect(a.gunluk[2]?.gerekce).toBe('40/0 → 20/-32');
    expect(a.vicdan).toEqual(o.vicdan!);
    expect(migrateAlignment(a)).toBe(a);
    // Yeniden hesap aynı değeri verir (başlangıç ve günlük aynı ölçekte).
    expect(toggleUndo(toggleUndo(a, 'd'), 'd')).toMatchObject({ duzen: 24, iyilik: -40, eksenler: evenAxes(-40) });
  });
  it('karakter kaydı 5: eski liste ve eski karakter dosyası yüklenirken taşınır; bozuk hizalanma listeyi düşürmez', () => {
    expect(CHARACTER_SAVE_VERSION).toBe(5);
    const c = blankCharacter('x');
    const bozuk = { duzen: 5, iyilik: 5 } as unknown as Alignment;
    localStorage.setItem('rpg-battle-characters', JSON.stringify([{ ...c, surum: 4, hizalanma: eski() }, { ...c, id: 'y', surum: 4 }, { ...c, id: 'z', surum: 2, hizalanma: bozuk }]));
    const list = loadCharacters();
    expect(list.map((x) => x.hizalanma?.iyilik)).toEqual([-40, undefined, 10]);
    saveCharacters(list);
    expect(loadCharacters().map((x) => [x.surum, x.hizalanma?.iyilik])).toEqual([[5, -40], [5, undefined], [5, 10]]);
    const dosya = exportCharacter({ ...c, hizalanma: eski() });
    const r = parseCharacterFile(dosya);
    expect(r.ok && r.character.hizalanma?.eksenler).toEqual(evenAxes(-40));
    localStorage.removeItem('rpg-battle-characters');
  });
  it('taşınmış karakter: kaynaklar aynıysa düzenlemede değeri değişmez, alt sınıf değişince yeni tabloyla hesaplanır', () => {
    const a = migrateAlignment(eski());
    const v1 = startValue(startContributions(sheet({ classId: 'rogue', subclassId: 'thief' }), true, 1)), v2 = startValue(startContributions(sheet({ classId: 'rogue', subclassId: 'imza_infazci' }), true, 1));
    expect(onSubclassChange(a, v1, 'oluşturucu', Z, v1).alignment).toBe(a);
    const r = onSubclassChange(a, v2, 'oluşturucu', Z, v1);
    expect([r.changed, r.alignment.baslangic, r.alignment.tasindi]).toEqual([true, v2, undefined]);
    expect(r.alignment.gunluk.length).toBe(a.gunluk.length + 1);
  });
  it('arayüz: oluşturucu, kart ve Game Master panelinde sekiz eksen çubuğu; adlar İngilizce', async () => {
    const { AlignmentPanel } = await import('../ui/gm/AlignmentPanel');
    const c = { ...blankCharacter('x'), hizalanma: newAlignment({ duzen: 0, iyilik: 0, eksenler: { ...evenAxes(0), iffet: -30 } }, 'otomatik') };
    for (const html of [renderToStaticMarkup(createElement(Builder, { initial: blankCharacter('x'), onSave: () => {}, onCancel: () => {}, step: 'alignment' })),
      renderToStaticMarkup(createElement(AlignmentPanel, { characters: [c], onUpdate: () => {} }))]) {
      expect((html.match(/data-eksen=/g) ?? []).length).toBe(8);
      for (const s of ['Sekiz eksen', 'Pride', 'Humility', 'Cowardice', 'Courage']) expect(html).toContain(s);
    }
  });
});
