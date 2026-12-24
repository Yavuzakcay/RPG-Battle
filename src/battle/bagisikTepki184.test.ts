/**
 * Görev BAGISIK-TEPKI-2 (kural sürümü 184; DECISIONS.md BAGISIK-TEPKI-2): büyü seviyesine bağışıklık tepkiyle yapılan büyüde de geçerli:
 * Hellish Rebuke, Counterspell, Hazırla ile salınan büyü. Kapalı seçenek istemde görünür ama tepki ve slot harcanamaz. 183 ve altı aynen.
 */
import { describe, expect, it } from 'vitest';
import type { Offset } from '../rules/hex';
import type { Rng } from '../rules/dice';
import { alwaysAnswer, decideBy, type ReactionAnswer, type ReactionRequest } from '../rules/reactionChoice';
import { reactionButtons, reactionImmuneNote } from '../ui/ReactionPrompt';
import { arena, caster } from './b93fixtures';
import { GM, P1 } from './fixtures';
import { TEPKI184_VERSION as YENI } from './tepki184Surum';
import type { AttackOption, BattleEvent, Combatant, Command } from './types';

const ESKI = YENI - 1;
const o = (col: number, row: number): Offset => ({ col, row });
const REBUKE = [{ id: 'spells:hellish-rebuke', name: 'Hellish Rebuke', kind: 'rebuke', slot: true, save: 'dex', spell: 'Hellish Rebuke' }] as unknown as Combatant['reactions'];
const COUNTER = [{ id: 'spells:counterspell', name: 'Counterspell', kind: 'counterspell', slot: true, save: 'con', rangeFt: 60, spell: 'Counterspell' }] as unknown as Combatant['reactions'];
const slots = (...x: number[]) => [...x, ...Array.from({ length: 9 - x.length }, () => 0)];
const kilic: AttackOption = { label: 'Longsword', attackBonus: 25, damage: '1d8+3', damageType: 'slashing', ranged: false, spell: false, tag: 'longsword', weaponId: 'longsword' };
const boss = (p: Partial<Combatant> = {}): Partial<Combatant> => ({ hp: 400, maxHp: 400, buyuSeviyeBagisik: 6, weaponOptions: [kilic], ...p });
/** İstemleri toplar; `cevap` verilmezse motorun önerisi. */
function kanca(cevap?: (r: ReactionRequest) => ReactionAnswer) {
  const istemler: ReactionRequest[] = [];
  const rng = Object.assign(() => 0.5, { react: (r: ReactionRequest) => { istemler.push(r); return cevap ? cevap(r) : r.suggested; } }) as Rng;
  return { istemler, rng };
}
const tepki = (evs: BattleEvent[]) => evs.filter((e) => e.type === 'reaction_used' && e.actorId === 'A');
const vur: Command = { type: 'attack', actorId: 'B', targetId: 'A', option: kilic };

/** B (bağışık) sırasında A'ya vurur. */
function vurus(rules: number, a: Partial<Combatant>, b: Partial<Combatant> = {}, cevap?: (r: ReactionRequest) => ReactionAnswer) {
  const r = arena(caster({ hp: 200, maxHp: 200, reactions: REBUKE, spellNames: ['Hellish Rebuke'], ...a }), [['B', boss(b), o(4, 3)]], { rules });
  r.state = { ...r.state, turnIndex: 1 };
  r.events = [{ type: 'battle_started', state: r.state }];
  const k = kanca(cevap);
  const evs = r.do(vur, GM, k.rng);
  r.replays();
  return { r, evs, istem: k.istemler.find((x) => x.trigger === 'damaged') };
}

describe('BAGISIK-TEPKI-2: Hellish Rebuke', () => {
  it('bağışık hedefe işlemez: tepki hakkı ve slot kalır, "yine de kullan" cevabı da geçmez; 183\'te eskisi gibi vurur', () => {
    for (const cevap of [undefined, () => ({ option: 'spells:hellish-rebuke' }), () => ({ option: 'spells:hellish-rebuke', choice: '3' })]) {
      const y = vurus(YENI, { spellSlots: slots(4, 3, 3) }, {}, cevap);
      expect(tepki(y.evs)).toEqual([]);
      expect(y.r.c('B').hp).toBe(400);
      expect(y.r.c('A').spellSlots).toEqual(slots(4, 3, 3));
      expect(y.r.c('A').economy.reaction).toBe(false);
      expect(y.istem?.options).toEqual([{ id: 'spells:hellish-rebuke', name: 'Hellish Rebuke', bagisik: 6 }]);
      expect(y.istem?.suggested).toBeNull();
    }
    const e = vurus(ESKI, { spellSlots: slots(4, 3, 3) });
    expect(tepki(e.evs)).toHaveLength(1);
    expect(e.r.c('B').hp).toBeLessThan(400);
    expect(e.r.c('A').spellSlots[0]).toBe(3);
    expect(e.istem?.options[0]).not.toHaveProperty('bagisik');
  });
  it('bağışıklığın üstündeki slotla işler: düşük slotlar kapalı, öneri en ucuz yeterli slot', () => {
    const y = vurus(YENI, { spellSlots: slots(4, 3, 3, 3, 3, 1, 1, 1) });
    expect(y.istem?.options[0]?.choices?.map((c) => [c.id, c.bagisik])).toEqual([['1', 6], ['2', 6], ['3', 6], ['4', 6], ['5', 6], ['6', 6], ['7', undefined], ['8', undefined]]);
    expect(tepki(y.evs)).toHaveLength(1);
    expect(y.r.c('A').spellSlots).toEqual(slots(4, 3, 3, 3, 3, 1, 0, 1));
    expect(y.r.c('B').hp).toBeLessThan(400);
    const dusuk = vurus(YENI, { spellSlots: slots(4, 0, 0, 0, 0, 0, 1) }, {}, () => ({ option: 'spells:hellish-rebuke', choice: '1' }));
    expect(tepki(dusuk.evs)).toEqual([]);
    expect(dusuk.r.c('A').spellSlots).toEqual(slots(4, 0, 0, 0, 0, 0, 1));
  });
  it('slotsuz tür hakkı (Tiefling): yeterli slot yoksa durur, varsa büyü slotla yapılır ve hak durur', () => {
    const tur = { freeSpells: { 'Hellish Rebuke': 'infernal:hellish-rebuke' }, resources: { 'infernal:hellish-rebuke': 1 } } as unknown as Partial<Combatant>;
    const yok = vurus(YENI, { ...tur, spellSlots: slots(4) });
    expect(tepki(yok.evs)).toEqual([]);
    expect(yok.r.c('A').resources['infernal:hellish-rebuke']).toBe(1);
    const var_ = vurus(YENI, { ...tur, spellSlots: slots(4, 0, 0, 0, 0, 0, 1) });
    expect(tepki(var_.evs)).toHaveLength(1);
    expect(var_.r.c('A').resources['infernal:hellish-rebuke']).toBe(1);
    expect(var_.r.c('A').spellSlots).toEqual(slots(4));
    const eski = vurus(ESKI, { ...tur, spellSlots: slots(4) });
    expect(eski.r.c('A').resources['infernal:hellish-rebuke']).toBe(0);
  });
  it('bağışık olmayan hedefte istem, öneri ve sonuç 183 ile aynı; büyü olmayan karşılık (Burning Note) bağışık hedefe işler', () => {
    const [y, e] = [YENI, ESKI].map((v) => vurus(v, { spellSlots: slots(4, 3, 3) }, { buyuSeviyeBagisik: undefined }));
    expect(y!.evs).toEqual(e!.evs);
    expect(y!.istem).toEqual(e!.istem);
    const not = [{ id: 'koro-yi-nisyan:burning-note', name: 'Burning Note', kind: 'rebuke', dc: 21, save: 'dex', rangeFt: 60 }] as unknown as Combatant['reactions'];
    expect(vurus(YENI, { reactions: not }).r.c('B').hp).toBeLessThan(400);
  });
});

describe('BAGISIK-TEPKI-2: Counterspell', () => {
  const buyu = (rules: number, a: Partial<Combatant>, slotLevel = 3, cevap?: (r: ReactionRequest) => ReactionAnswer) => {
    const r = arena(caster({ hp: 300, maxHp: 300, reactions: COUNTER, spellNames: ['Counterspell'], ...a }), [['B', boss({ spellNames: ['Fireball'], spellSlots: slots(4, 3, 3, 3, 3, 1, 1, 1, 1), spellSaveDc: 20 }), o(9, 3)]], { rules });
    r.state = { ...r.state, turnIndex: 1 };
    r.events = [{ type: 'battle_started', state: r.state }];
    const k = kanca(cevap);
    const evs = r.do({ type: 'cast_spell', actorId: 'B', spellName: 'Fireball', targetHex: o(3, 3), slotLevel }, GM, k.rng);
    r.replays();
    return { r, evs, istem: k.istemler.find((x) => x.trigger === 'cast'), kesildi: r.c('A').hp === 300 };
  };
  it('bağışık büyücünün büyüsü 6 ve altı slotla kesilemez; tepki ve slot kalır; 183\'te kesilir', () => {
    const y = buyu(YENI, { spellSlots: slots(4, 3, 3) });
    expect(y.kesildi).toBe(false);
    expect(tepki(y.evs)).toEqual([]);
    expect(y.r.c('A').spellSlots).toEqual(slots(4, 3, 3));
    expect(y.istem?.options[0]).toMatchObject({ bagisik: 6 });
    const e = buyu(ESKI, { spellSlots: slots(4, 3, 3) });
    expect(e.kesildi).toBe(true);
    expect(e.r.c('A').spellSlots).toEqual(slots(4, 3, 2));
  });
  it('7. seviye slot keser; öneri yalnız o slota değen büyüde, oyuncu isterse her zaman', () => {
    const yuksek = buyu(YENI, { spellSlots: slots(4, 3, 3, 0, 0, 0, 1) }, 8);
    expect(yuksek.kesildi).toBe(true);
    expect(yuksek.r.c('A').spellSlots).toEqual(slots(4, 3, 3));
    const dusuk = buyu(YENI, { spellSlots: slots(4, 3, 3, 0, 0, 0, 1) }, 3);
    expect(dusuk.istem?.suggested).toBeNull();
    expect(dusuk.kesildi).toBe(false);
    expect(buyu(YENI, { spellSlots: slots(4, 3, 3, 0, 0, 0, 1) }, 3, () => ({ option: 'spells:counterspell', choice: '7' })).kesildi).toBe(true);
  });
});

describe('BAGISIK-TEPKI-2: hazırlanan büyü', () => {
  const kur = (rules: number, spellName: string, slotLevel: number | undefined, foes: Array<[string, Partial<Combatant>, Offset]>, cevap?: (r: ReactionRequest) => ReactionAnswer) => {
    const r = arena(caster({ hp: 300, maxHp: 300, spellNames: [spellName], spellSlots: slots(4, 3, 3, 3, 3, 1, 1), spellAttack: 30 }), foes, { rules });
    r.events = [{ type: 'battle_started', state: r.state }];
    r.do({ type: 'ready', actorId: 'A', trigger: 'yakina-gelir', response: { kind: 'spell', spellName, ...(slotLevel ? { slotLevel } : {}) } } as Command, P1);
    r.do({ type: 'end_turn', actorId: 'A' }, P1);
    const k = kanca(cevap);
    const evs = r.do({ type: 'move', actorId: 'B', to: o(7, 3) }, GM, k.rng);
    r.replays();
    return { r, evs, istem: k.istemler.find((x) => x.trigger === 'ready') };
  };
  it('tek hedefli büyü bağışığa salınamaz: tepki kalır, hazırlık sürer, istemde not; 183\'te salınır ve vurur', () => {
    const y = kur(YENI, 'Guiding Bolt', 2, [['B', boss({ ac: 5 }), o(11, 3)]]);
    expect(y.istem?.options[0]?.choices?.find((c) => c.id === 'B')).toMatchObject({ bagisik: 6 });
    expect(tepki(y.evs)).toEqual([]);
    expect(y.r.c('A').readied).toBeTruthy();
    expect(y.r.c('B').hp).toBe(400);
    const e = kur(ESKI, 'Guiding Bolt', 2, [['B', boss({ ac: 5 }), o(11, 3)]]);
    expect(tepki(e.evs)).toHaveLength(1);
    expect(e.r.c('B').hp).toBeLessThan(400);
  });
  it('alan büyüsü salınır: bağışık etkilenmez (ve hasar tepkisi vermez), yanındaki etkilenir; bağışıklığın üstünde o da', () => {
    const bYe = () => ({ option: 'ready', choice: 'B' });
    const y = kur(YENI, 'Fireball', 3, [['B', boss({ reactions: REBUKE, spellSlots: slots(4) }), o(11, 3)], ['E', { hp: 90, maxHp: 90 }, o(6, 3)]], bYe);
    expect(y.evs.some((e) => e.type === 'spell_immune' && e.targetId === 'B')).toBe(true);
    expect(y.r.c('B')).toMatchObject({ hp: 400, spellSlots: slots(4) });
    expect(y.r.c('E').hp).toBeLessThan(90);
    expect(kur(YENI, 'Fireball', 7, [['B', boss(), o(11, 3)], ['E', { hp: 90, maxHp: 90 }, o(6, 3)]], bYe).r.c('B').hp).toBeLessThan(400);
  });
});

describe('BAGISIK-TEPKI-2: istem', () => {
  const istem = (options: ReactionRequest['options']): ReactionRequest => ({ reactorId: 'A', trigger: 'damaged', sourceId: 'B', options, suggested: null });
  it('kapalı seçenek düğmede kapalı ve notlu; "Her zaman" kapalı olanı atlar', () => {
    const hepsi = istem([{ id: 'r', name: 'Hellish Rebuke', bagisik: 6 }]);
    expect(reactionButtons(hepsi)).toEqual([expect.objectContaining({ kapali: true })]);
    expect(reactionImmuneNote(hepsi)).toMatch(/Hedef bağışık: 6\. seviye ve altı/);
    expect(alwaysAnswer(hepsi)).toBeNull();
    expect(decideBy('ask', hepsi)).toBe('ask');
    const yarim = istem([{ id: 'r', name: 'Hellish Rebuke', choices: [{ id: '1', label: '1', bagisik: 6 }, { id: '7', label: '7' }] }]);
    expect(reactionButtons(yarim).map((b) => !!b.kapali)).toEqual([true, false]);
    expect(alwaysAnswer(yarim)).toEqual({ option: 'r', choice: '7' });
    const acik = istem([{ id: 'r', name: 'Hellish Rebuke' }]);
    expect(reactionButtons(acik)).toEqual([{ key: 'r', label: 'Hellish Rebuke', answer: { option: 'r' }, suggested: false }]);
    expect(reactionImmuneNote(acik)).toBeNull();
  });
});
