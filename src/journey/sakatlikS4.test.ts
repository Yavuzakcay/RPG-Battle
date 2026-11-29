/**
 * Görev SAKATLIK-S4 (kural/kayıt sürümü değişmedi): çoklu sınıflı şifacının Lay On Hands havuzu sınıf sırasından bağımsız
 * (kamp `sakatlik_sifa` ve savaş `use_feature`), kampta ayrı Pact Magic yuvasıyla Restoration (yuva seviyesi büyüye yetmeli).
 */
import { describe, expect, it } from 'vitest';
import { executeSeruven, sakatlikSifaSecenekleri, type SeruvenState } from './seruven';
import { combatantFromSheet } from '../battle/create';
import { syncClassFields } from '../rules/multiclass';
import { newCharacter } from '../rules/builder';
import { fullStatus } from '../rules/characterRest';
import type { CharacterSheet, ClassEntry, Scores } from '../rules/stats';
import type { SakatlikKaydi } from '../battle/sakatlik';
import { partyAt } from '../sim/balance';

const scores: Scores = { str: 14, dex: 12, con: 12, int: 10, wis: 14, cha: 14 };
function mc(classes: ClassEntry[], extra: Partial<CharacterSheet> = {}): CharacterSheet {
  const c = newCharacter('s4');
  return syncClassFields({ ...c.sheet, name: 'Şifacı', backgroundBonuses: {}, baseScores: { ...scores }, armorName: 'Zırhsız', shield: false, weapons: [], offHand: undefined, advancements: [], ...extra, classes });
}
const KORLUK: SakatlikKaydi = { id: 'korluk', kademe: 'orta', tur: 'radiant' };

/** p1 sakatlıklı (Körlük), p2 verilen şifacı. */
function camp(healer: CharacterSheet): SeruvenState {
  const sheets = partyAt(3);
  const r = executeSeruven(null, { type: 'start', id: 's', seed: 1, toggles: { irkBaslangic: false },
    party: [{ id: 'p1', name: sheets[0]!.name, sheet: sheets[0]! }, { id: 'p2', name: 'Şifacı', sheet: healer }] });
  if (!r.ok) throw new Error(r.error);
  return { ...r.state, party: r.state.party.map((m) => (m.id === 'p1' ? { ...m, status: { ...m.status, sakatliklar: [KORLUK] } } : m)) };
}
const heal = (s: SeruvenState, yol: string) => executeSeruven(s, { type: 'sakatlik_sifa', memberId: 'p1', id: 'korluk', casterId: 'p2', yol });

describe('SAKATLIK-S4: çoklu sınıfta Lay On Hands', () => {
  const sheet = mc([{ classId: 'fighter', level: 2 }, { classId: 'paladin', level: 3 }]);
  it('Paladin ikinci sınıf: kampta seçenek çıkar, havuzdan 10 puan düşer', () => {
    const res = Object.keys(fullStatus(sheet).resources).find((k) => k.startsWith('layOnHands'))!;
    expect(res).toBeTruthy();
    const s = camp(sheet);
    expect(sakatlikSifaSecenekleri(s, 'p1', 'korluk').find((o) => o.yol === 'loh')).toMatchObject({ ok: true, cost: 10 });
    const before = s.party[1]!.status.resources[res]!;
    const r = heal(s, 'loh');
    if (!r.ok) throw new Error(r.error);
    expect(r.state.party[0]!.status.sakatliklar ?? []).toEqual([]);
    expect(r.state.party[1]!.status.resources[res]).toBe(before - 10);
  });
  it('Paladin üçüncü sınıf da; Paladin yoksa seçenek yok', () => {
    const three = mc([{ classId: 'fighter', level: 1 }, { classId: 'rogue', level: 1 }, { classId: 'paladin', level: 3 }]);
    expect(sakatlikSifaSecenekleri(camp(three), 'p1', 'korluk').some((o) => o.yol === 'loh' && o.ok)).toBe(true);
    const none = mc([{ classId: 'fighter', level: 2 }, { classId: 'rogue', level: 3 }]);
    expect(sakatlikSifaSecenekleri(camp(none), 'p1', 'korluk').some((o) => o.yol === 'loh')).toBe(false);
  });
  it('savaşta: çoklu sınıflı savaşçıda Lay On Hands özelliği ve havuzu var', () => {
    const c = combatantFromSheet(sheet, { id: 'A', ownerId: 'p1' });
    const f = (c.features ?? []).find((x) => x.effect.kind === 'healPool');
    expect(f?.resource).toBeTruthy();
    expect(c.resources[f!.resource!]).toBeGreaterThanOrEqual(10);
  });
});

describe('SAKATLIK-S4: kampta Pact Magic yuvası', () => {
  // Cleric 3 / Warlock 3: ortak dizide 2. seviye 2 slot, ayrı Pact havuzunda 2. seviye 2 yuva.
  const sheet = mc([{ classId: 'cleric', level: 3 }, { classId: 'warlock', level: 3 }], { spellNames: ['Lesser Restoration'] });
  it('eşit seviyede Pact yuvası harcanır, ortak slot kalır', () => {
    const s = camp(sheet);
    const st = s.party[1]!.status;
    expect(st.pactSlots).toBe(2);
    const opt = sakatlikSifaSecenekleri(s, 'p1', 'korluk').find((o) => o.yol === 'lesser-restoration');
    expect(opt).toMatchObject({ ok: true, slot: 2, pact: true });
    const r = heal(s, 'lesser-restoration');
    if (!r.ok) throw new Error(r.error);
    expect(r.state.party[1]!.status.pactSlots).toBe(1);
    expect(r.state.party[1]!.status.slots).toEqual(st.slots);
  });
  it('ortak slot bitince yalnız Pact; Pact da bitince red', () => {
    const s = camp(sheet);
    const noSlot = { ...s, party: s.party.map((m) => (m.id === 'p2' ? { ...m, status: { ...m.status, slots: m.status.slots.map(() => 0) } } : m)) };
    const r = heal(noSlot, 'lesser-restoration');
    if (!r.ok) throw new Error(r.error);
    expect(r.state.party[1]!.status.pactSlots).toBe(1);
    const empty = { ...noSlot, party: noSlot.party.map((m) => (m.id === 'p2' ? { ...m, status: { ...m.status, pactSlots: 0 } } : m)) };
    const bad = heal(empty, 'lesser-restoration');
    expect(bad.ok).toBe(false);
  });
  it('Pact yuvası büyüye yetmiyorsa kullanılmaz (Warlock 2: 1. seviye yuva)', () => {
    const low = mc([{ classId: 'cleric', level: 3 }, { classId: 'warlock', level: 2 }], { spellNames: ['Lesser Restoration'] });
    const s = camp(low);
    const noSlot = { ...s, party: s.party.map((m) => (m.id === 'p2' ? { ...m, status: { ...m.status, slots: m.status.slots.map(() => 0) } } : m)) };
    expect(noSlot.party[1]!.status.pactSlots).toBeGreaterThan(0);
    expect(heal(noSlot, 'lesser-restoration').ok).toBe(false);
  });
});
