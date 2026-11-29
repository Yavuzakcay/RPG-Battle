/**
 * Görev SAKATLIK-S3-A: şifa yolları (kural sürümü 111 kapısı, kayıt sürümü 29 olayı `injury_healed`). Lay On Hands sakatlık
 * seçeneği (5/10/20, yalnız tapınaklık sakatlıkta red), Lesser/Greater Restoration ve Heal eşlemesi (veriden), döküm başına tek
 * sakatlık, Greater Restoration'ın HP/yetenek seçiminin sakatlık payını geri vermemesi, S2-1 (kural kapalı savaşta mevcut
 * sakatlık uygulanır, yenisi oluşmaz), Serüven kampı (`sakatlik_sifa`) ve tapınak günlerinin uzun dinlenme sayılması.
 */
import { describe, expect, it } from 'vitest';
import { combatantFromSheet, execute, replay, startBattle } from './index';
import type { BattleEvent, BattleState, Combatant, Command } from './index';
import { GM, P1, mk } from './fixtures';
import { damageEffects } from './damage-effects';
import { sakatlikLohMaliyet, sakatlikStart, type SakatlikKaydi } from './sakatlik';
import { SAKATLIK_VERSION } from './sakatlikSurum';
import { CURRENT_RULES } from './ruleVersion';
import { applyBattleResult } from '../app/partyStatus';
import type { CharacterSheet } from '../rules/stats';
import type { SavedCharacter } from '../rules/builder';
import { fullStatus, longRestStatus } from '../rules/characterRest';
import { partyAt } from '../sim/balance';
import { executeSeruven, type SeruvenState } from '../journey/seruven';
import { sakatlikTapinak } from './sakatlik';
import type { Offset } from '../rules/hex';

const V = CURRENT_RULES;
const o = (col: number, row: number): Offset => ({ col, row });
const zero = { str: 0, dex: 0, con: 2, int: 1, wis: 3, cha: 0 };

/** Başında kayıtlı sakatlıklarıyla C (parti kâğıdı), şifacı A, düşman B. */
function field(a: Combatant, rec: SakatlikKaydi[], opts: { v?: number; house?: boolean } = {}): BattleState {
  const c = mk('C', { ownerId: 'p1', raceId: 'human', hp: 30, maxHp: 40, modifiers: zero, saves: zero, sakatliklar: rec });
  const b = mk('B', { side: 'enemies', hp: 40, maxHp: 40 });
  const s = startBattle('s3', 'd-z-zemin', [a, c, b], () => 0.5, { kuralSurumu: opts.v ?? V, map: { id: 'col' }, ...(opts.house ? { houseRules: { sakatlik: true } } : {}) } as never).state;
  const pos: Record<string, Offset> = { A: o(3, 3), C: o(4, 4), B: o(8, 3) };
  const combatants = Object.fromEntries(Object.entries(s.combatants).map(([k, x]) => [k, { ...x, pos: pos[k] ?? null }]));
  return { ...s, status: 'active', order: ['A', 'C', 'B'], turnIndex: 0, combatants, map: { ...(s.map as NonNullable<BattleState['map']>), tiles: Array.from({ length: 7 }, () => '.'.repeat(15)) } };
}
const run = (s: BattleState, cmd: Command) => {
  const r = execute(s, cmd, P1, () => 0.5);
  if (!r.ok) throw new Error(r.error);
  expect(replay([{ type: 'battle_started', state: s }, ...r.events] as BattleEvent[])).toEqual(r.state);
  return r;
};
const no = (s: BattleState, cmd: Command) => { const r = execute(s, cmd, P1, () => 0.5); return r.ok ? '' : r.error; };
const C = (s: BattleState) => s.combatants.C as Combatant;
const paladin = () => combatantFromSheet({
  name: 'Aria', raceId: 'human', classId: 'paladin', level: 5, armorName: 'Chain Mail', shield: true, itemNames: [],
  baseScores: { str: 15, dex: 10, con: 13, int: 8, wis: 12, cha: 14 }, backgroundBonuses: { str: 2, cha: 1 },
  weapons: [{ name: 'Longsword' }], subclassId: 'oath-of-devotion',
} as CharacterSheet, { id: 'A', ownerId: 'p1' });
const cleric = () => mk('A', { ownerId: 'p1', spellNames: ['Lesser Restoration', 'Greater Restoration'], spellSlots: [4, 3, 3, 3, 3, 0, 0, 0, 0], spellSaveDc: 15, spellMod: 3, casterTag: 'cleric' });

const KORLUK: SakatlikKaydi = { id: 'korluk', kademe: 'orta', tur: 'radiant' };
const YARA: SakatlikKaydi = { id: 'yara-izi', kademe: 'hafif', tur: 'fire' };
const SOLGUN: SakatlikKaydi = { id: 'solgunluk', kademe: 'orta', tur: 'necrotic', hp: 8 };
const ZIHIN: SakatlikKaydi = { id: 'zihin-yarasi', kademe: 'hafif', tur: 'psychic', yetenek: { ability: 'wis', amount: 1, mod: 0 } };

describe('SAKATLIK-S3-A: S2-1 kural kapalı savaşta mevcut sakatlık', () => {
  it('kural kapalı: kayıt uygulanır (Blinded), yeni sakatlık oluşmaz; 110: uygulanmaz', () => {
    const s = field(mk('A', { ownerId: 'p1' }), [KORLUK]);
    expect(C(s).conditions).toContain('Blinded');
    expect(C(s).sakatlikOn).toBeUndefined();
    expect(damageEffects({ ...C(s), hp: 10 }, 40, 'necrotic', false, () => 0.5).effects.some((e) => e.kind === 'dying' && e.injury)).toBe(false);
    expect(C(field(mk('A', { ownerId: 'p1' }), [KORLUK], { v: SAKATLIK_VERSION - 1 })).conditions).not.toContain('Blinded');
  });
});

describe('SAKATLIK-S3-A: Lay On Hands', () => {
  it('orta körlük 10 puan, Blinded ve kayıt kalkar; savaş sonu karaktere boş liste yazar', () => {
    const s = field(paladin(), [KORLUK]);
    const before = (s.combatants.A as Combatant).resources.layOnHands ?? 0;
    const r = run(s, { type: 'use_feature', actorId: 'A', feature: 'paladin:lay-on-hands', targetId: 'C', amount: 0, injury: 'korluk' });
    expect(C(r.state).sakatliklar).toEqual([]);
    expect(C(r.state).conditions).not.toContain('Blinded');
    expect((r.state.combatants.A as Combatant).resources.layOnHands).toBe(before - sakatlikLohMaliyet('orta'));
    const ch = { id: 'C', sheet: partyAt(3)[0]!, status: { ...fullStatus(partyAt(3)[0]!), sakatliklar: [KORLUK] } } as SavedCharacter;
    const end = { ...r.state, status: 'finished' as const, combatants: { ...r.state.combatants, C: { ...C(r.state), ownerId: 'C' } } };
    expect(applyBattleResult([ch], end)[0]!.status?.sakatliklar).toBeUndefined();
  });
  it('yara izi yalnız tapınakta; havuz yetmezse red', () => {
    expect(no(field(paladin(), [YARA]), { type: 'use_feature', actorId: 'A', feature: 'paladin:lay-on-hands', targetId: 'C', amount: 0, injury: 'yara-izi' })).toMatch(/tapınak/);
    const s = field(paladin(), [{ ...KORLUK, kademe: 'agir' }]);
    const poor = { ...s, combatants: { ...s.combatants, A: { ...(s.combatants.A as Combatant), resources: { ...(s.combatants.A as Combatant).resources, layOnHands: 19 } } } };
    expect(no(poor, { type: 'use_feature', actorId: 'A', feature: 'paladin:lay-on-hands', targetId: 'C', amount: 0, injury: 'korluk' })).toMatch(/Havuzda/);
  });
});

describe('SAKATLIK-S3-A: büyüler (eşleme veriden)', () => {
  it('Lesser Restoration: Blinded sakatlıktan geliyorsa sakatlık kalkar (seçimsiz); uymayan sakatlıkta red', () => {
    const r = run(field(cleric(), [KORLUK]), { type: 'cast_spell', actorId: 'A', spellName: 'Lesser Restoration', targetId: 'C', slotLevel: 2 });
    expect(C(r.state).sakatliklar).toEqual([]);
    expect(C(r.state).conditions).not.toContain('Blinded');
    expect(no(field(cleric(), [SOLGUN]), { type: 'cast_spell', actorId: 'A', spellName: 'Lesser Restoration', targetId: 'C', slotLevel: 2, choice: 'sakatlik:solgunluk' })).toMatch(/sakatlık yok/);
  });
  it('Greater Restoration: seçilen tek sakatlık (azami HP geri gelir); HP seçimi sakatlık payını geri vermez', () => {
    const s = field(cleric(), [SOLGUN, ZIHIN]);
    expect(C(s).maxHp).toBe(32);
    const r = run(s, { type: 'cast_spell', actorId: 'A', spellName: 'Greater Restoration', targetId: 'C', slotLevel: 5, choice: 'sakatlik:solgunluk' });
    expect(C(r.state).maxHp).toBe(40);
    expect(C(r.state).sakatliklar?.map((x) => x.id)).toEqual(['zihin-yarasi']);
    // Sakatlık payından başka azalma yoksa HP/yetenek seçimi sunulmaz; ek azalmada yalnız fazlası geri gelir.
    expect(no(s, { type: 'cast_spell', actorId: 'A', spellName: 'Greater Restoration', targetId: 'C', slotLevel: 5, choice: 'gr-maxhp' })).not.toBe('');
    const drained = { ...s, combatants: { ...s.combatants, C: { ...C(s), maxHp: 27, maxHpLoss: 13 } } };
    const g = run(drained, { type: 'cast_spell', actorId: 'A', spellName: 'Greater Restoration', targetId: 'C', slotLevel: 5, choice: 'gr-maxhp' });
    expect(C(g.state).maxHp).toBe(32);
    expect(C(g.state).maxHpLoss).toBe(8);
    expect(C(g.state).sakatliklar?.length).toBe(2);
  });
  it('Heal (savaş): iyileştirdiği hedefin uyan bütün sakatlıkları kalkar (veride `hepsi`), uymayan kalır', () => {
    const a = mk('A', { ownerId: 'p1', spellNames: ['Heal'], spellSlots: [4, 3, 3, 3, 3, 1, 0, 0, 0], spellSaveDc: 15, spellMod: 3, casterTag: 'cleric', level: 11 });
    const r = run(field(a, [KORLUK, { id: 'zehir-izi', kademe: 'orta', tur: 'poison', yetenek: { ability: 'con', amount: 2, mod: -1 } }, YARA]),
      { type: 'cast_spell', actorId: 'A', spellName: 'Heal', targetId: 'C', slotLevel: 6 });
    expect(C(r.state).sakatliklar?.map((x) => x.id)).toEqual(['yara-izi']);
    expect(C(r.state).modifiers.con).toBe(2);
  });
  it('kâğıt düşmandaki kayıt savaşta uygulanmaz (sakatlikStart yalnız parti kâğıdında)', () => {
    const foe = mk('K', { side: 'enemies', raceId: 'human', hp: 40, maxHp: 40, sakatliklar: [SOLGUN] });
    const s = startBattle('k', 'd-z-zemin', [foe], () => 0.5, { kuralSurumu: V, houseRules: { sakatlik: true } } as never).state;
    expect((s.combatants.K as Combatant).maxHp).toBe(40);
    expect(sakatlikStart({ ...foe, side: 'party' }).maxHp).toBe(32);
    void GM;
  });
});

describe('SAKATLIK-S3-A: Serüven kampı ve tapınak', () => {
  const begin = (): SeruvenState => {
    const r = executeSeruven(null, { type: 'start', id: 's', seed: 1, toggles: { irkBaslangic: false }, party: partyAt(3).map((sh, i) => ({ id: `p${i + 1}`, name: sh.name, sheet: sh })) });
    if (!r.ok) throw new Error(r.error);
    return r.state;
  };
  const hurt = (s: SeruvenState, list: SakatlikKaydi[]): SeruvenState =>
    ({ ...s, party: s.party.map((m, i) => (i === 0 ? { ...m, status: { ...m.status, sakatliklar: list } } : m)) });
  const withSpell = (s: SeruvenState, id: string, names: string[]): SeruvenState =>
    ({ ...s, party: s.party.map((m) => (m.id === id ? { ...m, sheet: { ...m.sheet, spellNames: [...(m.sheet.spellNames ?? []), ...names] }, status: { ...m.status, slots: [4, 3, 3, 3, 3, 1, 1, 0, 0] } } : m)) });
  it('büyü: bilen üye slot harcar, sakatlık kalkar; bilmeyen ve uymayan red; ölü hedef red', () => {
    let s = withSpell(hurt(begin(), [KORLUK, YARA]), 'p2', ['Lesser Restoration']);
    const r = executeSeruven(s, { type: 'sakatlik_sifa', memberId: 'p1', id: 'korluk', casterId: 'p2', yol: 'lesser-restoration' });
    if (!r.ok) throw new Error(r.error);
    expect(r.state.party[0]!.status.sakatliklar).toEqual([YARA]);
    expect(r.state.party[1]!.status.slots[1]).toBe(2);
    expect(executeSeruven(s, { type: 'sakatlik_sifa', memberId: 'p1', id: 'yara-izi', casterId: 'p2', yol: 'lesser-restoration' }).ok).toBe(false);
    expect(executeSeruven(s, { type: 'sakatlik_sifa', memberId: 'p1', id: 'korluk', casterId: 'p3', yol: 'lesser-restoration' }).ok).toBe(false);
    s = { ...s, party: s.party.map((m, i) => (i === 0 ? { ...m, status: { ...m.status, dead: true } } : m)) };
    expect(executeSeruven(s, { type: 'sakatlik_sifa', memberId: 'p1', id: 'korluk', casterId: 'p2', yol: 'lesser-restoration' }).ok).toBe(false);
  });
  it('Regenerate (kamp): uyan bütün uzuv sakatlıkları birlikte kalkar', () => {
    const s = withSpell(hurt(begin(), [{ id: 'kirik-bacak', kademe: 'orta', tur: 'bludgeoning' }, { id: 'yarali-kol', kademe: 'hafif', tur: 'slashing' }, YARA]), 'p2', ['Regenerate']);
    const r = executeSeruven(s, { type: 'sakatlik_sifa', memberId: 'p1', id: 'kirik-bacak', casterId: 'p2', yol: 'regenerate' });
    if (!r.ok) throw new Error(r.error);
    expect(r.state.party[0]!.status.sakatliklar).toEqual([YARA]);
    expect(r.state.party[1]!.status.slots[6]).toBe(0);
  });
  it('tapınak: kasabada da var; gün başına uzun dinlenme (parti dinlenir), rests artar', () => {
    let s = hurt(begin(), [KORLUK]);
    s = { ...s, gold: 500, yerlesim: { id: 'kasaba-ornek', map: null, from: null, seen: [] },
      party: s.party.map((m, i) => (i === 1 ? { ...m, status: { ...m.status, hp: 1 } } : m)) };
    const r = executeSeruven(s, { type: 'sakatlik_tedavi', memberId: 'p1', id: 'korluk' });
    if (!r.ok) throw new Error(r.error);
    expect(r.state.gold).toBe(500 - sakatlikTapinak('orta').altin);
    expect(r.state.rests ?? 0).toBe((s.rests ?? 0) + sakatlikTapinak('orta').gun);
    expect(r.state.party[1]!.status.hp).toBe(longRestStatus(s.party[1]!.sheet, s.party[1]!.status).hp);
    expect(r.state.party[0]!.status.sakatliklar).toBeUndefined();
  });
});
