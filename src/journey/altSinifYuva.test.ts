/**
 * ALT-SINIF-KAPI-6: karakter başına kapı geçişi ve alt sınıf yuvaları. Kapılar ve yuva açma yerleri kurgusal (test içinde
 * veriye eklenir, sonra geri alınır).
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { blankCharacter, suggestedScores } from '../rules/builder';
import { visibleSubclasses } from '../rules/subclasses';
import type { CharacterSheet } from '../rules/stats';
import { KAPI_VERISI, kapiAnahtari, type AltSinifKapisi } from './altSinifKapi';
import { EK_YUVA_EN_COK, YUVA_VERISI, yuvaAcmaSorunu, type YuvaYeri } from './altSinifYuva';
import { executeSeruven, memberSlots, openSubclassGates, replaySeruven, type SeruvenCommand, type SeruvenEvent, type SeruvenState } from './seruven';
import { SubclassSlots } from '../screens/SubclassSlots';

const KAPILAR: AltSinifKapisi[] = [
  { altSinif: 'imza_birlik', sinif: 'cleric', tur: 'mentor', ad: { tr: 'Deneme Rahibi', en: 'Test Priest' }, nerede: 'dag', aciklama: { tr: 'Kurgusal.', en: 'Fictional.' } },
  { altSinif: 'champion', sinif: 'fighter', tur: 'esya', ad: { tr: 'Deneme Madalyası', en: 'Test Medal' }, nerede: 'col', aciklama: { tr: 'Kurgusal.', en: 'Fictional.' } },
];
const YERLER: YuvaYeri[] = [
  { id: 'y1', ad: { tr: 'Birinci', en: 'First' } },
  { id: 'y2', ad: { tr: 'İkinci', en: 'Second' } },
  { id: 'uzak', ad: { tr: 'Uzak', en: 'Far' }, sayfa: 'yok-boyle-sayfa' },
];
let savedK: AltSinifKapisi[] = [];
let savedY: YuvaYeri[] = [];
beforeEach(() => {
  savedK = [...KAPI_VERISI.kapilar]; KAPI_VERISI.kapilar.splice(0, KAPI_VERISI.kapilar.length, ...KAPILAR);
  savedY = [...YUVA_VERISI.yerler]; YUVA_VERISI.yerler.splice(0, YUVA_VERISI.yerler.length, ...YERLER);
});
afterEach(() => {
  KAPI_VERISI.kapilar.splice(0, KAPI_VERISI.kapilar.length, ...savedK);
  YUVA_VERISI.yerler.splice(0, YUVA_VERISI.yerler.length, ...savedY);
});

const sheetOf = (classId: string, level: number, patch: Partial<CharacterSheet> = {}): CharacterSheet =>
  ({ ...blankCharacter('k6').sheet, name: 'Deneme', classId, level, baseScores: suggestedScores(classId), ...patch });
/** Çoklu sınıflı sayfa (oluşturucu biçimi: `classes`, ilk sınıf aynası). */
const mcSheet = (classes: Array<{ classId: string; level: number; subclassId?: string }>): CharacterSheet =>
  sheetOf(classes[0]!.classId, classes.reduce((n, c) => n + c.level, 0), { classes, ...(classes[0]!.subclassId ? { subclassId: classes[0]!.subclassId } : {}) });
function begin(sheets: CharacterSheet[], extra: Partial<SeruvenState> = {}): { state: SeruvenState; start: SeruvenEvent } {
  const r = executeSeruven(null, { type: 'start', id: 's', seed: 1, party: sheets.map((sheet, i) => ({ id: `p${i + 1}`, name: `Üye ${i + 1}`, sheet })), toggles: { irkBaslangic: false } });
  if (!r.ok) throw new Error(r.error);
  const state = { ...r.state, ...extra };
  return { state, start: { type: 'seruven_started', state } };
}
function run(s: SeruvenState, cmds: SeruvenCommand[]): { state: SeruvenState; events: SeruvenEvent[] } {
  let state = s; const events: SeruvenEvent[] = [];
  for (const c of cmds) {
    const r = executeSeruven(state, c);
    if (!r.ok) throw new Error(`${c.type}: ${r.error}`);
    state = r.state; events.push(...r.events);
  }
  return { state, events };
}
const err = (s: SeruvenState, c: SeruvenCommand): string => { const r = executeSeruven(s, c); return r.ok ? 'ok' : r.error; };
const fighterSubs = () => visibleSubclasses('fighter').map((x) => x.id).filter((x) => x !== 'champion');
const wizardSub = () => visibleSubclasses('wizard')[0]!.id;

describe('ALT-SINIF-KAPI-6: kapı karakter başına', () => {
  it('aynı mentor iki karakter: her biri kendi geçer, bayrak kalır; geçmeyen üye alt sınıfsız kalır', () => {
    const b = begin([sheetOf('cleric', 3), sheetOf('cleric', 3)], { flags: [kapiAnahtari('imza_birlik')] });
    const one = run(b.state, [{ type: 'subclass_gate', memberId: 'p1', subclassId: 'imza_birlik' }]).state;
    expect(one.party[0]!.sheet.subclassId).toBe('imza_birlik');
    expect(one.party[1]!.sheet.subclassId).toBeUndefined();
    expect(one.flags).toContain('kapi:imza_birlik');
    expect(openSubclassGates(one, one.party[0]!)).toEqual([]);
    expect(openSubclassGates(one, one.party[1]!)).toEqual(['imza_birlik']);
    const two = run(one, [{ type: 'subclass_gate', memberId: 'p2', subclassId: 'imza_birlik' }]).state;
    expect(two.party[1]!.sheet.subclassId).toBe('imza_birlik');
  });
  it('eşya kapısı tek kişilik: geçen için harcanır, ikinci üye geçemez', () => {
    const b = begin([sheetOf('fighter', 3), sheetOf('fighter', 3)], { items: [kapiAnahtari('champion')] });
    const one = run(b.state, [{ type: 'subclass_gate', memberId: 'p1', subclassId: 'champion' }]).state;
    expect(one.items).toEqual([]);
    expect(err(one, { type: 'subclass_gate', memberId: 'p2', subclassId: 'champion' })).toBe('Kapı eşyası envanterde yok.');
  });
});

describe('ALT-SINIF-KAPI-6: yuvalar', () => {
  it('kapı yuvadan bağımsız: dolu yuvada geçilir, yuva değişmez; atama serbest; ikinci geçiş zararsız; ölümde kalır; replay aynı', () => {
    const [a] = fighterSubs();
    expect(a).toBeTruthy();
    const b = begin([sheetOf('fighter', 3, { subclassId: a })], { items: [kapiAnahtari('champion'), kapiAnahtari('champion')] });
    const g = run(b.state, [{ type: 'subclass_gate', memberId: 'p1', subclassId: 'champion' }]).state;
    expect(g.party[0]!.sheet.subclassId).toBe(a);
    expect(g.items).toEqual([kapiAnahtari('champion')]);
    // Aynı kapı ikinci kez: zaten açık, eşya harcanmaz.
    expect(err(g, { type: 'subclass_gate', memberId: 'p1', subclassId: 'champion' })).toContain('zaten açık');
    expect(openSubclassGates(g, g.party[0]!)).toEqual([]);
    const r = run(b.state, [
      { type: 'subclass_gate', memberId: 'p1', subclassId: 'champion' },
      { type: 'subclass_slot_assign', memberId: 'p1', classId: 'fighter', subclassId: 'champion' },
    ]);
    expect(r.state.party[0]!.sheet.subclassId).toBe('champion');
    expect(memberSlots(r.state, r.state.party[0]!).acik.sort()).toEqual([`fighter/${a}`, 'fighter/champion'].sort());
    const back = run(r.state, [{ type: 'subclass_slot_assign', memberId: 'p1', classId: 'fighter', subclassId: a! }]).state;
    expect(back.party[0]!.sheet.subclassId).toBe(a);
    // Ölen karakterde de açık kalır.
    const dead = { ...back, party: back.party.map((m) => ({ ...m, status: { ...m.status, dead: true } })) };
    expect(memberSlots(dead, dead.party[0]!).acik).toContain('fighter/champion');
    expect(replaySeruven([b.start, ...r.events])).toEqual(r.state);
  });
  it('yanlış sınıfın alt sınıfı, açılmamış alt sınıf, kapalı yuva reddedilir', () => {
    const b = begin([mcSheet([{ classId: 'fighter', level: 3, subclassId: 'champion' }, { classId: 'wizard', level: 3 }])]);
    expect(err(b.state, { type: 'subclass_slot_assign', memberId: 'p1', classId: 'fighter', subclassId: wizardSub() })).toBe('Bu alt sınıf bu sınıfın yuvasına konmaz.');
    expect(err(b.state, { type: 'subclass_slot_assign', memberId: 'p1', classId: 'fighter', subclassId: fighterSubs()[0]! })).toBe('Bu alt sınıf bu karakterde açılmamış.');
    expect(err(b.state, { type: 'subclass_slot_assign', memberId: 'p1', classId: 'wizard', subclassId: wizardSub() })).toBe('Bu sınıfın yuvası kapalı.');
    expect(err(b.state, { type: 'subclass_slot_assign', memberId: 'p1', classId: 'cleric', subclassId: null })).toBe('Karakterin bu sınıfı yok.');
  });
  it('ek yuva: yerde bir kez açılır, kalıcı, ana sınıf için açılmaz, en çok 2', () => {
    const b = begin([mcSheet([{ classId: 'fighter', level: 3 }, { classId: 'wizard', level: 3 }, { classId: 'cleric', level: 3 }])]);
    expect(err(b.state, { type: 'subclass_slot_open', memberId: 'p1', classId: 'fighter', yer: 'y1' })).toBe('Ana sınıfın yuvası her zaman açık.');
    expect(err(b.state, { type: 'subclass_slot_open', memberId: 'p1', classId: 'wizard', yer: 'yok' })).toBe('Yuva açma yeri yok.');
    expect(err(b.state, { type: 'subclass_slot_open', memberId: 'p1', classId: 'wizard', yer: 'uzak' })).toBe('Parti yuva açma yerinde değil.');
    const one = run(b.state, [{ type: 'subclass_slot_open', memberId: 'p1', classId: 'wizard', yer: 'y1' }]).state;
    expect(err(one, { type: 'subclass_slot_open', memberId: 'p1', classId: 'wizard', yer: 'y2' })).toBe('Bu sınıfın yuvası zaten açık.');
    expect(err(one, { type: 'subclass_slot_open', memberId: 'p1', classId: 'cleric', yer: 'y1' })).toBe('Bu yerde bu karakter için yuva zaten açıldı.');
    const two = run(one, [{ type: 'subclass_slot_open', memberId: 'p1', classId: 'cleric', yer: 'y2' }]).state;
    expect(memberSlots(two, two.party[0]!).ek).toEqual([{ sinif: 'wizard', yer: 'y1' }, { sinif: 'cleric', yer: 'y2' }]);
    // Sınır (sınıf listesi zaten en çok 3; sınır doğrudan da denetlenir).
    expect(EK_YUVA_EN_COK).toBe(2);
    const full = { acik: [], ek: [{ sinif: 'a', yer: 'x1' }, { sinif: 'b', yer: 'x2' }] };
    expect(yuvaAcmaSorunu(two, full, two.party[0]!.sheet, 'wizard', 'y1', YERLER)).toBe('En çok 2 ek yuva açılır.');
    // Açık ek yuvaya kapıdan alınan alt sınıf yazılır (yuva boş); ölümde yuva kapanmaz.
    const dead = { ...two, party: two.party.map((m) => ({ ...m, status: { ...m.status, dead: true } })) };
    expect(memberSlots(dead, dead.party[0]!).ek).toHaveLength(2);
  });
  it('oluşturucudan gelen karakter: seçtiği alt sınıflar açık, ek sınıf yuvası açık', () => {
    const w = wizardSub();
    const b = begin([mcSheet([{ classId: 'fighter', level: 3, subclassId: 'champion' }, { classId: 'wizard', level: 3, subclassId: w }])]);
    const y = memberSlots(b.state, b.state.party[0]!);
    expect(y.acik.sort()).toEqual(['fighter/champion', `wizard/${w}`].sort());
    expect(y.ek).toEqual([{ sinif: 'wizard', yer: 'olusturucu' }]);
    // Yuva boşaltılsa da açık kalır ve alt sınıf geri atanır.
    const r = run(b.state, [
      { type: 'subclass_slot_assign', memberId: 'p1', classId: 'wizard', subclassId: null },
      { type: 'subclass_slot_assign', memberId: 'p1', classId: 'wizard', subclassId: w },
    ]).state;
    expect(r.party[0]!.sheet.classes![1]!.subclassId).toBe(w);
    expect(r.party[0]!.sheet.subclassId).toBe('champion');
  });
  it('bilinmeyen olay yok sayılır; eski kayıt (yuva alanı yok, eski kapı olayı) yüklenir', () => {
    const b = begin([sheetOf('cleric', 3)], { flags: [kapiAnahtari('imza_birlik')] });
    const future = { type: 'seruven_gelecek_surum', x: 1 } as unknown as SeruvenEvent;
    expect(replaySeruven([b.start, future])).toEqual(b.state);
    // ALT-SINIF-KAPI-3 kaydı: altSinifYuva alanı olmayan başlangıç + eski kapı olayı.
    const old: SeruvenEvent = { type: 'seruven_subclass', memberId: 'p1', classId: 'cleric', subclassId: 'imza_birlik', kapi: 'mentor' };
    const s = replaySeruven([b.start, old])!;
    expect(b.state.altSinifYuva).toBeUndefined();
    expect(s.party[0]!.sheet.subclassId).toBe('imza_birlik');
    expect(memberSlots(s, s.party[0]!).acik).toEqual(['cleric/imza_birlik']);
  });
  it('yuva paneli: çoklu sınıfta yuvalar ve açma düğmesi; savaşta seçiciler kapalı', () => {
    const b = begin([mcSheet([{ classId: 'fighter', level: 3, subclassId: 'champion' }, { classId: 'wizard', level: 3 }])]);
    const html = renderToStaticMarkup(createElement(SubclassSlots, { state: b.state, member: b.state.party[0]!, run: () => true }));
    expect(html).toContain('Alt sınıf yuvaları');
    expect(html).toContain('kapalı');
    expect(html).toContain('Yuvayı aç: Birinci');
    const battle = renderToStaticMarkup(createElement(SubclassSlots, { state: b.state, member: b.state.party[0]!, run: () => true, savasta: true }));
    expect(battle).toContain('Savaşta yuva değişmez.');
    expect(battle).toContain('disabled');
    // Tek sınıflı, tek açık alt sınıflı üyede panel yok.
    const single = begin([sheetOf('fighter', 3, { subclassId: 'champion' })]);
    expect(renderToStaticMarkup(createElement(SubclassSlots, { state: single.state, member: single.state.party[0]!, run: () => true }))).toBe('');
  });
});
