/**
 * ALT-SINIF-KAPI-3: Serüven'de alt sınıfa geçiş komutu (`subclass_gate` → `seruven_subclass`). Kapılar kurgusal (test içinde
 * veriye eklenir, sonra geri alınır): Birlik Manastırı mentor, Champion eşya, tanımı olmayan uydurma alt sınıf.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { blankCharacter, suggestedScores } from '../rules/builder';
import { pendingChoices } from '../rules/levelChoices';
import type { CharacterSheet } from '../rules/stats';
import { KAPI_VERISI, kapiAnahtari, type AltSinifKapisi } from './altSinifKapi';
import { executeSeruven, memberSlots, openSubclassGates, replaySeruven, subclassGatePassed, type SeruvenEvent, type SeruvenState } from './seruven';

const KAPILAR: AltSinifKapisi[] = [
  { altSinif: 'imza_birlik', sinif: 'cleric', tur: 'mentor', ad: { tr: 'Deneme Rahibi', en: 'Test Priest' }, nerede: 'dag', aciklama: { tr: 'Kurgusal.', en: 'Fictional.' } },
  { altSinif: 'champion', sinif: 'fighter', tur: 'esya', ad: { tr: 'Deneme Madalyası', en: 'Test Medal' }, nerede: 'col', aciklama: { tr: 'Kurgusal.', en: 'Fictional.' } },
  { altSinif: 'uydurma-alt', sinif: 'fighter', tur: 'esya', ad: { tr: 'Uydurma', en: 'Made up' }, nerede: 'col', aciklama: { tr: 'Kurgusal.', en: 'Fictional.' } },
];
let saved: AltSinifKapisi[] = [];
beforeEach(() => { saved = [...KAPI_VERISI.kapilar]; KAPI_VERISI.kapilar.splice(0, KAPI_VERISI.kapilar.length, ...KAPILAR); });
afterEach(() => { KAPI_VERISI.kapilar.splice(0, KAPI_VERISI.kapilar.length, ...saved); });

const sheetOf = (classId: string, level: number, patch: Partial<CharacterSheet> = {}): CharacterSheet =>
  ({ ...blankCharacter('k3').sheet, name: 'Deneme', classId, level, baseScores: suggestedScores(classId), ...patch });
function begin(sheet: CharacterSheet, extra: Partial<SeruvenState> = {}): { state: SeruvenState; events: SeruvenEvent[] } {
  const r = executeSeruven(null, { type: 'start', id: 's', seed: 1, party: [{ id: 'p1', name: 'Deneme', sheet }], toggles: { irkBaslangic: false } });
  if (!r.ok) throw new Error(r.error);
  return { state: { ...r.state, ...extra }, events: r.events };
}
const gate = (s: SeruvenState, subclassId: string) => executeSeruven(s, { type: 'subclass_gate', memberId: 'p1', subclassId });

describe('ALT-SINIF-KAPI-3: alt sınıfa geçiş', () => {
  it('kapı koşulu yoksa red (eşya yok, mentor bulunmadı, seviye düşük); kapı açılmaz', () => {
    expect(gate(begin(sheetOf('fighter', 3)).state, 'champion')).toEqual({ ok: false, error: 'Kapı eşyası envanterde yok.' });
    expect(gate(begin(sheetOf('cleric', 3)).state, 'imza_birlik')).toEqual({ ok: false, error: 'Mentor henüz bulunmadı.' });
    const low = begin(sheetOf('fighter', 2), { items: [kapiAnahtari('champion')] }).state;
    expect(gate(low, 'champion').ok).toBe(false);
    expect(openSubclassGates(low, low.party[0]!)).toEqual([]);
  });
  it('eşya kapısı: envanterde eşya + kabul (komut): alt sınıf yazılır, eşya harcanır, replay aynı', () => {
    const b = begin(sheetOf('fighter', 3), { items: [kapiAnahtari('champion'), 'potion'] });
    expect(openSubclassGates(b.state, b.state.party[0]!)).toEqual(['champion']);
    const r = gate(b.state, 'champion');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.state.party[0]!.sheet.subclassId).toBe('champion');
    expect(r.state.items).toEqual(['potion']);
    expect(r.events).toEqual([{ type: 'seruven_subclass', memberId: 'p1', classId: 'fighter', subclassId: 'champion', kapi: 'esya', spent: 'kapi:champion' }]);
    // Replay: başlangıç olayındaki durum (eşyalı) + geçiş olayı aynı durumu verir.
    const start = { ...b.events[0]!, state: b.state } as SeruvenEvent;
    expect(replaySeruven([start, ...r.events])?.party[0]!.sheet.subclassId).toBe('champion');
  });
  it('mentor kapısı: bayrakla açılır, bayrak kalır; yeni alt sınıf kaynağı dolu gelir', () => {
    const b = begin(sheetOf('cleric', 5), { flags: [kapiAnahtari('imza_birlik')] });
    expect(b.state.party[0]!.status.resources.imzaBag).toBeUndefined();
    const r = gate(b.state, 'imza_birlik');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const m = r.state.party[0]!;
    expect(m.sheet.subclassId).toBe('imza_birlik');
    expect(r.state.flags).toContain('kapi:imza_birlik');
    expect(m.status.resources.imzaBag).toBeGreaterThan(0);
    expect(m.status.resources.imzaBag).toBe(m.status.resourceMax?.imzaBag);
  });
  it('alt sınıfla giren üye: kapı yine geçilir (ALT-SINIF-KAPI-7), yuva değişmez, yeni alt sınıf açık listede', () => {
    const b = begin(sheetOf('fighter', 3, { subclassId: 'battle-master' }), { items: [kapiAnahtari('champion')] });
    expect(subclassGatePassed(b.state.party[0]!)).toBe(true);
    expect(openSubclassGates(b.state, b.state.party[0]!)).toEqual(['champion']);
    const r = gate(b.state, 'champion');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.state.party[0]!.sheet.subclassId).toBe('battle-master');
    expect(r.state.items).toEqual([]);
    expect(memberSlots(r.state, r.state.party[0]!).acik).toContain('fighter/champion');
  });
  it('tanımı yüklenmemiş (paket yok) alt sınıfın kapısı red ve listede yok; kapısı yazılmamış alt sınıf red', () => {
    const b = begin(sheetOf('fighter', 3), { items: [kapiAnahtari('uydurma-alt')] });
    expect(gate(b.state, 'uydurma-alt')).toEqual({ ok: false, error: 'Bu alt sınıfın içeriği yüklü değil.' });
    expect(openSubclassGates(b.state, b.state.party[0]!)).toEqual([]);
    // Yüklü (SRD fikstürü) ama kapısı yazılmamış alt sınıf: Serüven'de kapalı.
    const c = begin(sheetOf('cleric', 3), { items: [kapiAnahtari('life-domain')] });
    expect(gate(c.state, 'life-domain')).toEqual({ ok: false, error: 'Bu alt sınıfın kapısı yok.' });
    expect(openSubclassGates(c.state, c.state.party[0]!)).toEqual([]);
  });
  it('set_choices Serüven\'de alt sınıfı reddeder (boştan seçime ve değişime); alt sınıf bekleyen seçim değil', () => {
    const b = begin(sheetOf('fighter', 3, { advancements: [{ level: 1, featId: 'defense' }], weaponMasteries: ['longsword', 'greatsword', 'shortbow'] }));
    expect(pendingChoices(b.state.party[0]!.sheet)).not.toContain('subclassId');
    const r = executeSeruven(b.state, { type: 'set_choices', memberId: 'p1', sheet: { subclassId: 'champion' } });
    expect(r).toEqual({ ok: false, error: 'Serüven\'de alt sınıf yalnız kapıyla (eşya ya da mentor) seçilir.' });
    const sub = begin(sheetOf('fighter', 3, { subclassId: 'champion' }));
    expect(executeSeruven(sub.state, { type: 'set_choices', memberId: 'p1', sheet: { subclassId: 'battle-master' } }).ok).toBe(false);
  });
});
