/**
 * Görev METIN-SON (kural sürümü 213; DECISIONS.md METIN-SON): büyü saldırısında turda tek tepki; yuva geri veren sınıf ve alt sınıf
 * özellikleri yalnız harcanmış yuvayı geri verir. 212 ve altı eskisi gibi.
 */
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { classData, loadClassData } from '../data';
import { loadLocalFolder } from '../content/store';
import type { Rng } from '../rules/dice';
import type { Offset } from '../rules/hex';
import type { ReactionAnswer, ReactionRequest } from '../rules/reactionChoice';
import { setExternalSubclasses } from '../rules/subclasses';
import { blankCharacter } from '../rules/builder';
import type { CharacterSheet } from '../rules/stats';
import { reasonText } from '../ui/reasons';
import { arena, caster } from './b93fixtures';
import { combatantFromSheet, setDefaultRuleVersion, startBattle } from './create';
import { execute } from './commands';
import { P1, mk } from './fixtures';
import { METIN_SON_VERSION as YENI } from './metinSonSurum';
import { applyEvents } from './reduce';
import { CURRENT_RULES } from './ruleVersion';
import type { BattleEvent, BattleState, Combatant, Command } from './types';

const o = (col: number, row: number): Offset => ({ col, row });
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('büyü saldırısında turda tek tepki', () => {
  const UD = { id: 'rogue:uncanny-dodge', name: 'Uncanny Dodge', kind: 'halve' };
  const SHIELD = { id: 'spells:shield', name: 'Shield', kind: 'shield', acBonus: 5, slot: true };
  const TAS = { id: 'species:goliath/stones-endurance', name: "Stone's Endurance", kind: 'reduce', dice: '1d12+2', resource: 'giantAncestry', anyDamage: true };
  /** Sorulan her tepkiyi verir. */
  const hep = (istek: ReactionRequest[] = []): Rng => {
    const r = (() => 0.5) as Rng & { react: (q: ReactionRequest) => ReactionAnswer };
    r.react = (q) => { istek.push(q); return { option: q.options[0]!.id }; };
    return r;
  };
  const oyna = (rules: number, tepkiler: object[], spell = 'Fire Bolt', p: Partial<Combatant> = {}) => {
    const r = arena(caster({ hp: 100, maxHp: 100, level: 5, spellNames: [spell], spellSlots: [4, 3, 3, 0, 0, 0, 0, 0, 0] }),
      [['B', { hp: 300, maxHp: 300, ac: 5, spellSlots: [2], resources: { giantAncestry: 3 }, reactions: tepkiler as unknown as Combatant['reactions'], ...p }, o(5, 3)]], { rules });
    const evs = r.do({ type: 'cast_spell', actorId: 'A', spellName: spell, targetId: 'B' } as Command, P1, hep());
    r.replays();
    const kullanilan = evs.filter((e) => e.type === 'reaction_used' && e.actorId === 'B').length;
    const tas = evs.filter((e) => e.type === 'attack_resolved' && e.effects.some((x) => x.kind === 'stone_endurance')).length;
    return { r, isabet: kullanilan, tas };
  };
  it('isabet tepkisini kullanan hedef aynı hasarda ikinci tepkiyi veremez; 212 ve altında veriyordu', () => {
    const yeni = oyna(YENI, [UD, TAS]);
    expect(yeni).toMatchObject({ isabet: 1, tas: 0 });
    expect(yeni.r.c('B').resources.giantAncestry).toBe(3);
    expect(yeni.r.c('B').economy.reaction).toBe(true);
    expect(oyna(YENI - 1, [UD, TAS])).toMatchObject({ isabet: 1, tas: 1 });
  });
  it('ilk tepki verilmediyse hasar tepkisi çalışır; çok ışınlı büyüde de turda bir', () => {
    expect(oyna(YENI, [TAS])).toMatchObject({ isabet: 0, tas: 1 });
    const cok = oyna(YENI, [UD, TAS], 'Scorching Ray');
    expect(cok.isabet + cok.tas).toBe(1);
    expect(oyna(YENI, [TAS], 'Scorching Ray').tas).toBe(1);
  });
  it('Shield tutmasa da hak gitmiştir', () => {
    // Shield istenir (karar kancası), isabet yine geçer: AC 5 + 5, toplam yüksek.
    const r = arena(caster({ hp: 100, maxHp: 100, level: 5, spellAttack: 20, spellNames: ['Fire Bolt'] }),
      [['B', { hp: 300, maxHp: 300, ac: 5, spellSlots: [2], resources: { giantAncestry: 3 }, reactions: [SHIELD, TAS] as unknown as Combatant['reactions'] }, o(5, 3)]], { rules: YENI });
    const istekler: ReactionRequest[] = [];
    const res = execute(r.state, { type: 'cast_spell', actorId: 'A', spellName: 'Fire Bolt', targetId: 'B' } as Command, P1, hep(istekler));
    if (!res.ok) throw new Error(res.error);
    expect(res.events.filter((e) => e.type === 'reaction_used')).toHaveLength(1);
    expect(istekler.map((q) => q.trigger)).toEqual(['hit']);
  });
});

describe('yuva geri veren sınıf özellikleri', () => {
  const FILES = import.meta.glob('../../icerik/ek-*.json', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;
  const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } }; };
  const saved = [...classData.subclasses];
  // Paketin SRD alt sınıfları fikstürdekilerle aynı kimlikte: yalnız bizimkiler kalır.
  beforeAll(async () => { await loadClassData(); classData.subclasses = saved.filter((x) => x.ev); await loadLocalFolder(mem(), FILES); });
  afterAll(async () => { classData.subclasses = saved; await loadLocalFolder(mem(), {}); setExternalSubclasses([]); });
  /** Verilen seviyelerden birer yuva harcanmış. */
  const sahne = (sheet: Partial<CharacterSheet>, harcanan: number[], surum: number, ek: Partial<Combatant> = {}): BattleState => {
    setDefaultRuleVersion(surum);
    const s = { ...blankCharacter('p1').sheet, name: 'Kahraman', weapons: [{ name: 'Dagger' }], ...sheet } as CharacterSheet;
    const s0 = startBattle('son', 'd-z-zemin', [{ ...combatantFromSheet(s, { id: 'A', ownerId: 'p1' }), id: 'A', ownerId: 'p1' }, mk('B', { side: 'enemies', hp: 200, maxHp: 200 })], () => 0.5, { map: { id: 'col' } }).state;
    const a = s0.combatants.A!;
    return { ...s0, status: 'active', round: 2, order: ['A', 'B'], turnIndex: 0, combatants: {
      A: { ...a, pos: o(4, 3), spellSlots: a.spellSlots.map((n, i) => (harcanan.includes(i + 1) ? n - 1 : n)), ...ek, ...(ek.resources ? { resources: { ...a.resources, ...ek.resources } } : {}) }, B: { ...s0.combatants.B!, pos: o(7, 3) } } };
  };
  const yap = (s: BattleState, cmd: Record<string, unknown>) => {
    const r = execute(s, { actorId: 'A', ...cmd } as unknown as Command, P1, () => 0.5);
    if (r.ok) expect(applyEvents(s, r.events)).toEqual(r.state);
    return r;
  };
  const gelen = (e: BattleEvent[]) => e.flatMap((x) => (x.type === 'slot_created' ? [x.level] : []));

  it('Wild Resurgence: 1. seviye yuvalar doluyken reddedilir, hak ve kullanım yerinde; harcanmışsa geri gelir', () => {
    const druid = { classId: 'druid', level: 5, subclassId: 'circle-of-the-land' }, cmd = { type: 'wild_resurgence', mode: 'toSlot' };
    const dolu = yap(sahne(druid, [], YENI), cmd);
    expect(dolu.ok).toBe(false);
    if (!dolu.ok) { expect(dolu.error).toBe('Harcanmış 1. seviye büyü yuvan yok.'); expect(reasonText(dolu.error, 'en')).toBe('You have no expended level 1 spell slot.'); }
    const s = sahne(druid, [1], YENI), r = yap(s, cmd);
    expect(r.ok && gelen(r.events)).toEqual([1]);
    if (r.ok) expect(r.state.combatants.A!.spellSlots).toEqual(r.state.combatants.A!.yuvaTam);
    // Yalnız 2. seviye harcanmış: 1. seviye yuva gelmez.
    expect(yap(sahne(druid, [2], YENI), cmd).ok).toBe(false);
    const eski = yap(sahne(druid, [], YENI - 1), cmd);
    expect(eski.ok && gelen(eski.events)).toEqual([1]);
  });
  it('Nature Magician: yalnız harcanmış olan seviyeye çevrilir', () => {
    const druid = { classId: 'druid', level: 20, subclassId: 'circle-of-the-land' }, kul = { resources: { wildShape: 4 } };
    const cmd = (uses: number) => ({ type: 'wild_resurgence', mode: 'magician', uses });
    const s = sahne(druid, [4], YENI, kul);
    const r = yap(s, cmd(2));
    expect(r.ok && gelen(r.events)).toEqual([4]);
    const bos = yap(s, cmd(3));
    expect(bos.ok).toBe(false);
    if (!bos.ok) expect(bos.error).toBe('Harcanmış 6. seviye büyü yuvan yok.');
    expect(yap(sahne(druid, [], YENI - 1, kul), cmd(3)).ok).toBe(true);
  });
  it('Uzman Kahin: harcanandan düşük, gerçekten harcanmış yuva gelir; yoksa turdaki hak yanmaz', () => {
    const wiz = { classId: 'wizard', level: 6, subclassId: 'kehanet-ogretisi', spellNames: ['See Invisibility', 'Mind Spike', 'Detect Magic'] };
    const cast = (slotLevel: number) => ({ type: 'cast_spell', spellName: 'See Invisibility', slotLevel, targetId: 'A' });
    const verir = (harcanan: number[], slot: number, surum = YENI) => { const r = yap(sahne(wiz, harcanan, surum), cast(slot)); if (!r.ok) throw new Error(r.error); return { g: gelen(r.events), hak: r.events.some((e) => e.type === 'trait_turn' && e.trait.includes('uzman-kahin')) }; };
    expect(verir([], 3)).toEqual({ g: [], hak: false });
    expect(verir([1], 3)).toEqual({ g: [1], hak: true });
    expect(verir([1, 2], 3)).toEqual({ g: [2], hak: true });
    // Harcanan yuvanın kendi seviyesi geri gelmez.
    expect(verir([], 2)).toEqual({ g: [], hak: false });
    expect(verir([], 3, YENI - 1)).toEqual({ g: [2], hak: true });
  });
});
