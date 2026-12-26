/**
 * Görev BUMERANG PR 1 (kural sürümü 147; harita/belgeler/BUMERANG-PLAN.md §2): bumerang bekleme mekaniği ve düz Boomerang.
 * Tur N atılır, N + 1 uçuşta, N + 2 hazır; aynı turda ikinci atış yok; fırsat saldırısı / Hazırla / Haste aynı kapıdan
 * (`weaponAttackEvents`); nesne saldırısı da; bayılınca düşmez; 146 ve altında eşya düz Dart.
 */
import { satirlar } from './silahTestKit';
import { describe, expect, it } from 'vitest';
import { execute } from './commands';
import { combatantFromSheet, setDefaultRuleVersion, startBattle } from './create';
import { weaponAttackEvents } from './features';
import { unconsciousDropEvents } from './heldItems';
import { applyEvents } from './reduce';
import { bumerangPrune } from './bumerang';
import { BUMERANG_VERSION } from './bumerangSurum';
import { itemBag } from './paket/bag';
import { P1, mk } from './fixtures';
import { blankCharacter } from '../rules/builder';
import { CURRENT_RULES } from './ruleVersion';
import type { AttackOption, BattleEvent, BattleState, Combatant } from './types';
import type { CharacterSheet } from '../rules/stats';
import { LOADABLE_VERSIONS, SAVE_VERSION } from '../app/battleSave';

const sheet = (itemNames: string[], weapons: string[]) => ({ ...blankCharacter('p1').sheet, name: 'Atıcı', classId: 'fighter', level: 5,
  weapons: weapons.map((name) => ({ name })), itemNames, weaponMasteries: ['dart'] }) as CharacterSheet;

function arena(v = CURRENT_RULES, itemNames = ['Boomerang'], weapons = ['Dart', 'Shortsword']): BattleState {
  setDefaultRuleVersion(v);
  const a = combatantFromSheet(sheet(itemNames, weapons), { id: 'A', ownerId: 'p1' });
  setDefaultRuleVersion(CURRENT_RULES);
  const parts = [{ ...a, id: 'A', ownerId: 'p1' }, mk('B', { side: 'enemies', hp: 300, maxHp: 300, ac: 5 })];
  const s0 = startBattle('bumerang', 'd-z-zemin', parts, () => 0.5, { kuralSurumu: v, map: { id: 'col' } }).state;
  const combatants = { ...s0.combatants };
  for (const [id, p] of Object.entries({ A: { col: 4, row: 3 }, B: { col: 7, row: 3 } })) combatants[id] = { ...(combatants[id] as Combatant), pos: p };
  return { ...s0, status: 'active', round: 2, order: ['A', 'B'], turnIndex: 0, combatants,
    map: { ...(s0.map as NonNullable<BattleState['map']>), tiles: Array.from({ length: 7 }, () => '.'.repeat(15)) } } as BattleState;
}
const dartOf = (s: BattleState): AttackOption => satirlar(s.combatants.A!.weaponOptions, 'dart').find((o) => o.ranged) as AttackOption;
const throwAt = (s: BattleState, round: number) => execute({ ...s, round }, { type: 'attack', actorId: 'A', targetId: 'B', option: { ...dartOf(s), attackBonus: 30 } }, P1, () => 0.5);
const thrown = (evs: BattleEvent[]) => evs.find((e) => e.type === 'boomerang_thrown') as Extract<BattleEvent, { type: 'boomerang_thrown' }> | undefined;

describe('BUMERANG PR 1: düz Boomerang', () => {
  it('Dart seçeneği: 1d8 ezici, Vex, bumerang (bekleme 1); eşya katmanı 147+', () => {
    const o = dartOf(arena());
    expect(o.bumerang).toEqual({ bekleme: 1 });
    expect(o.damage).toMatch(/^1d8/);
    expect(o.damageType).toBe('bludgeoning');
    expect(o.mastery).toBe('vex');
    expect(itemBag(['Boomerang'], BUMERANG_VERSION - 1)).toBeUndefined();
    expect(itemBag(['Boomerang'], BUMERANG_VERSION)?.bag.ozellikler[0]?.ilkeller.map((p) => p.tur)).toEqual(['silahOzelligi', 'bumerang']);
  });

  it('146 ve altı: eşya düz Dart (1d4 delici, kapı ve kayıt yok)', () => {
    const s = arena(BUMERANG_VERSION - 1);
    const o = dartOf(s);
    expect(o.bumerang).toBeUndefined();
    expect(o.damage).toMatch(/^1d4/);
    expect(o.damageType).toBe('piercing');
    const r = throwAt(s, 2);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(thrown(r.events)).toBeUndefined();
    expect(throwAt({ ...r.state, combatants: { ...r.state.combatants, A: { ...r.state.combatants.A!, economy: { ...r.state.combatants.A!.economy, action: false, attacksLeft: 1 } } } }, 2).ok).toBe(true);
  });

  it('tur N atılır, N + 1 uçuşta, N + 2 hazır; aynı turda ikinci atış (Extra Attack) yok', () => {
    const s = arena();
    const r = throwAt(s, 2);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(thrown(r.events)).toEqual({ type: 'boomerang_thrown', actorId: 'A', weaponId: 'dart#boomerang', donus: 4 });
    expect(r.state.combatants.A!.bumerangUcusta).toEqual({ 'dart#boomerang': 4 });
    // Extra Attack: aynı eylemin ikinci saldırısı.
    const again = throwAt(r.state, 2);
    expect(again.ok).toBe(false);
    if (!again.ok) expect(again.error).toContain('uçuşta');
    const fresh = (st: BattleState): BattleState => ({ ...st, combatants: { ...st.combatants, A: { ...st.combatants.A!, economy: { ...s.combatants.A!.economy } } } });
    expect(throwAt(fresh(r.state), 3).ok).toBe(false);
    expect(throwAt(fresh(r.state), 4).ok).toBe(true);
    // Iska da uçuşa geçer (zar atıldı).
    const miss = execute({ ...s }, { type: 'attack', actorId: 'A', targetId: 'B', option: { ...dartOf(s), attackBonus: -30 } }, P1, () => 0.5);
    expect(miss.ok && thrown(miss.events)?.donus).toBe(4);
    // Diğer silah etkilenmez.
    const sword = r.state.combatants.A!.weaponOptions.find((o) => o.weaponId === 'shortsword' && !o.ranged) as AttackOption;
    const near = { ...r.state, combatants: { ...r.state.combatants, B: { ...r.state.combatants.B!, pos: { col: 5, row: 3 } } } };
    expect(execute(near, { type: 'attack', actorId: 'A', targetId: 'B', option: sword }, P1, () => 0.5).ok).toBe(true);
  });

  it('fırsat saldırısı ve Hazırla (aynı kapı: weaponAttackEvents), komuttan süzülmüş seçenek de', () => {
    const s = arena();
    const r = throwAt(s, 2);
    if (!r.ok) throw new Error(r.error);
    const s3 = { ...r.state, round: 3 };
    const a = s3.combatants.A as Combatant;
    expect(weaponAttackEvents(s3, a, s3.combatants.B as Combatant, dartOf(s3), () => 0.5, true).ok).toBe(false);
    // Seçenekten `bumerang` çıkarılsa da savaşçının seçeneğinden bulunur.
    const { bumerang: _b, ...bare } = dartOf(s3);
    expect(weaponAttackEvents(s3, a, s3.combatants.B as Combatant, bare, () => 0.5).ok).toBe(false);
    const s4 = { ...r.state, round: 4 };
    expect(weaponAttackEvents(s4, s4.combatants.A as Combatant, s4.combatants.B as Combatant, dartOf(s4), () => 0.5, true).ok).toBe(true);
  });

  it('Time Stop: tur ilerlemedikçe uçuşta kalır', () => {
    const r = throwAt(arena(), 2);
    if (!r.ok) throw new Error(r.error);
    const ts = { ...r.state, round: 3, timeStop: { actorId: 'A', left: 2 } } as BattleState;
    expect(weaponAttackEvents(ts, ts.combatants.A as Combatant, ts.combatants.B as Combatant, dartOf(ts), () => 0.5).ok).toBe(false);
  });

  it('bayılınca bumerang düşmez, diğer silah düşer', () => {
    const s = arena();
    const after = { ...s, combatants: { ...s.combatants, A: { ...s.combatants.A!, conditions: ['Unconscious'] } } } as BattleState;
    const drops = unconsciousDropEvents(s, after).filter((e) => e.type === 'item_dropped') as Array<Extract<BattleEvent, { type: 'item_dropped' }>>;
    expect(drops.some((e) => JSON.stringify(e).includes('dart#boomerang'))).toBe(false);
    expect(drops.some((e) => JSON.stringify(e).includes('shortsword'))).toBe(true);
  });

  it('kayıt sahibin tur başında temizlenir; başka olay silmez', () => {
    expect(bumerangPrune({ dart: 4 }, 3)).toEqual({ dart: 4 });
    expect(bumerangPrune({ dart: 4 }, 4)).toBeUndefined();
    const r = throwAt(arena(), 2);
    if (!r.ok) throw new Error(r.error);
    const hurt = applyEvents(r.state, [{ type: 'hp_adjusted', targetId: 'A', hpAfter: r.state.combatants.A!.hp - 1 } as BattleEvent]);
    expect(hurt.combatants.A!.bumerangUcusta).toEqual({ 'dart#boomerang': 4 });
    const mid = applyEvents({ ...r.state, round: 3 }, [{ type: 'turn_ended', actorId: 'B', nextActorId: 'A', round: 3 } as BattleEvent]);
    expect(mid.combatants.A!.bumerangUcusta).toEqual({ 'dart#boomerang': 4 });
    const ended = applyEvents({ ...r.state, round: 3 }, [{ type: 'turn_ended', actorId: 'B', nextActorId: 'A', round: 4 } as BattleEvent]);
    expect(ended.combatants.A!.bumerangUcusta).toBeUndefined();
  });

  it('nesneye atış da uçuşa geçer ve kapıya takılır', () => {
    const s = arena();
    const obj = { id: 'f1', kind: 'table', at: { col: 6, row: 3 } };
    const st = { ...s, map: { ...(s.map as NonNullable<BattleState['map']>), objects: [obj] } } as unknown as BattleState;
    const r = execute(st, { type: 'attack_object', actorId: 'A', objectId: 'f1', option: dartOf(st) }, { ...P1, isGm: true }, () => 0.5);
    if (!r.ok) throw new Error(r.error);
    expect(thrown(r.events)?.donus).toBe(4);
    const again = execute({ ...r.state, round: 3, combatants: { ...r.state.combatants, A: { ...r.state.combatants.A!, economy: { ...s.combatants.A!.economy } } } },
      { type: 'attack', actorId: 'A', targetId: 'B', option: dartOf(st) }, P1, () => 0.5);
    expect(again.ok).toBe(false);
  });

  it('kayıt sürümü 42 (`boomerang_thrown`); 3–41 yüklenir', () => {
    expect(SAVE_VERSION).toBeGreaterThanOrEqual(42);
    expect(LOADABLE_VERSIONS).toContain(41);
    expect(LOADABLE_VERSIONS).toContain(42);
  });
});
