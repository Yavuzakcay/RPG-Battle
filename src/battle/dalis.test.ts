/**
 * Görev ALPHAZAR-DALIS (kural sürümü 126): veride işaretli canavarın bonus eylemli dalışı ve partinin tepkiyle Athletics
 * yakalaması; elle zar modunda tepki sorusu; eski sürüm (125) eski davranışta.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { mk, P1 } from './fixtures';
import { execute, startBattle } from './index';
import { replay } from './reduce';
import { chooseCommand } from './ai';
import { setDefaultRuleVersion } from './create';
import { CURRENT_RULES } from './ruleVersion';
import { DALIS_VERSION } from './dalisSurum';
import { dalisSpec, diveGrabbers } from './dalis';
import { newBook, runStep, enterReaction, type DiceBook } from '../rules/manualDice';
import type { ReactionRequest } from '../rules/reactionChoice';
import type { Offset } from '../rules/hex';
import type { Rng } from '../rules/dice';
import type { BattleEvent, BattleState, Combatant, Command } from './types';

const H = (col: number, row = 3): Offset => ({ col, row });
// 7–14. sütun derin su.
const lake = () => Array.from({ length: 7 }, () => Array.from({ length: 15 }, (_, c) => (c >= 7 ? 'w' : '.')).join(''));
const BITE = [{ name: 'Bite', bonus: 10, damageDice: '2d10', damageType: 'piercing', repeat: 1, ranged: false, reachFt: 15, text: 'Bite' }] as never;
const sword = { label: 'Longsword', attackBonus: 7, damage: '1d8+4', damageType: 'slashing', ranged: false, spell: false, tag: 'longsword' } as never;
const GM = { playerId: 'gm', isGm: true };

const WYRM = (p: Partial<Combatant> = {}) => mk('W', {
  side: 'enemies', monsterId: 'alphawyrm', swimFt: 60, attacks: BITE, hp: 300, maxHp: 300, size: 'G', reach: 15,
  economy: { ...mk('x').economy, action: true }, ...p,
} as Partial<Combatant>);
const FIGHTER = (id: string, p: Partial<Combatant> = {}) => mk(id, {
  ownerId: 'p1', weaponOptions: [sword], hp: 40, maxHp: 40, modifiers: { str: 4, dex: 1, con: 2, int: 0, wis: 0, cha: 0 },
  skills: { athletics: 10 }, proficiency: 6, ...p,
});

function field(parts: Combatant[], pos: Record<string, [Offset, number?]>, ver = DALIS_VERSION): BattleState {
  const s = startBattle('dalis', 'l-kavurucu-s-cak', parts, () => 0.5, {
    kuralSurumu: ver, map: { id: 'col', variantId: 'gunduz', ruleToggles: { darkness: false, trap: false } },
  } as never).state;
  const combatants = { ...s.combatants };
  for (const [id, [p, alt]] of Object.entries(pos)) combatants[id] = { ...(combatants[id] as Combatant), pos: p, ...(alt ? { altitudeFt: alt } : {}) };
  const order = parts.map((c) => c.id);
  return { ...s, status: 'active', order, turnIndex: order.indexOf('W'), combatants,
    map: { ...(s.map as NonNullable<BattleState['map']>), tiles: lake(), objects: [] } };
}
const of = (s: BattleState, id: string) => s.combatants[id] as Combatant;
const dive: Command = { type: 'dive', actorId: 'W' };
const grabs = (ev: BattleEvent[]) => ev.filter((e): e is Extract<BattleEvent, { type: 'dive_grab' }> => e.type === 'dive_grab');
/** Erişimde bir savaşçı (8, bitişik su kenarı kıyısında 6), Alphatain 7'de değil: 8 sütunundaki derin suda. */
const scene = (ver = DALIS_VERSION, f: Partial<Combatant> = {}, w: Partial<Combatant> = {}) =>
  field([WYRM(w), FIGHTER('F', f)], { W: [H(9)], F: [H(8)] }, ver);

afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('ALPHAZAR-DALIS', () => {
  it('yakalama başarılı: dalış iptal, bonus eylem harcandı, yüzeyde kalır, tepki harcandı', () => {
    const s = scene();
    expect(diveGrabbers(s, of(s, 'W')).map((c) => c.id)).toEqual(['F']);
    const r = execute(s, dive, GM, () => 0.99);
    if (!r.ok) throw new Error(r.error);
    const g = grabs(r.events);
    expect(g).toHaveLength(1);
    expect(g[0]).toMatchObject({ actorId: 'F', targetId: 'W', skill: 'athletics', dc: 18, success: true });
    expect(r.events.some((e) => e.type === 'altitude_changed')).toBe(false);
    expect([of(r.state, 'W').altitudeFt ?? 0, of(r.state, 'W').economy.bonus, of(r.state, 'F').economy.reaction]).toEqual([0, true, true]);
    expect(of(r.state, 'W').conditions).not.toContain('grappled');
  });
  it('yakalama başarısız: dalar (−5 ft)', () => {
    const r = execute(scene(), dive, GM, () => 0.01);
    if (!r.ok) throw new Error(r.error);
    expect(grabs(r.events).map((e) => e.success)).toEqual([false]);
    expect([of(r.state, 'W').altitudeFt, of(r.state, 'W').economy.bonus, of(r.state, 'F').economy.reaction]).toEqual([-5, true, true]);
  });
  it('tepkisi olmayan ya da erişim dışındaki yakalayamaz: doğrudan dalar', () => {
    const used = scene(DALIS_VERSION, { economy: { ...mk('x').economy, reaction: true } });
    expect(diveGrabbers(used, of(used, 'W'))).toEqual([]);
    const far = field([WYRM(), FIGHTER('F')], { W: [H(12)], F: [H(3)] });
    for (const s of [used, far]) {
      const r = execute(s, dive, GM, () => 0.99);
      if (!r.ok) throw new Error(r.error);
      expect(grabs(r.events)).toEqual([]);
      expect(of(r.state, 'W').altitudeFt).toBe(-5);
    }
  });
  it('elle zar modunda oyuncuya sorulur (trigger dive); "Hayır" dalar, "Evet" kontrol atar; replay aynı durum', () => {
    const s = scene();
    const rng: Rng = () => 0.99;
    const opts = { ask: () => false, auto: rng, reaction: () => 'ask' as const };
    const first = runStep((r) => execute(s, dive, GM, r), newBook(), opts);
    expect(first.ok).toBe(false);
    const req = (first as { reaction: ReactionRequest }).reaction;
    expect(req).toMatchObject({ reactorId: 'F', trigger: 'dive', sourceId: 'W', options: [{ id: 'dalis:yakala' }], suggested: { option: 'dalis:yakala' } });
    const book: DiceBook = newBook();
    const no = runStep((r) => execute(s, dive, GM, r), enterReaction(book, null), opts);
    if (!no.ok || !no.value.ok) throw new Error('çalışmadı');
    expect([grabs(no.value.events).length, of(no.value.state, 'W').altitudeFt, of(no.value.state, 'F').economy.reaction]).toEqual([0, -5, false]);
    const yes = runStep((r) => execute(s, dive, GM, r), enterReaction(newBook(), { option: 'dalis:yakala' }), opts);
    if (!yes.ok || !yes.value.ok) throw new Error('çalışmadı');
    expect(grabs(yes.value.events).map((e) => e.success)).toEqual([true]);
    const startEvents: BattleEvent[] = [{ type: 'battle_started', state: s }];
    expect(replay([...startEvents, ...yes.value.events])).toEqual(yes.value.state);
  });
  it('başka canavar dalamaz; eylemsiz dalış yok', () => {
    const other = scene(DALIS_VERSION, {}, { monsterId: 'reef-shark' });
    expect(dalisSpec(other, of(other, 'W'))).toBeNull();
    expect(execute(other, dive, GM, () => 0.5).ok).toBe(false);
    const fresh = scene(DALIS_VERSION, {}, { economy: mk('x').economy });
    expect(execute(fresh, dive, GM, () => 0.5).ok).toBe(false);
  });
  it('125 kaydı eski davranışta: dive reddedilir, YZ dalış komutu seçmez', () => {
    const old = scene(DALIS_VERSION - 1);
    expect(dalisSpec(old, of(old, 'W'))).toBeNull();
    expect(execute(old, dive, GM, () => 0.5).ok).toBe(false);
    const cmd = chooseCommand(old);
    expect(cmd?.type).not.toBe('dive');
  });
  it('YZ (126): eylemini kullanmış yüzeydeki Alphatain dalar; batıkken turunun başında yüzeye çıkar', () => {
    expect(chooseCommand(scene())).toEqual(dive);
    const sunk = scene(DALIS_VERSION, {}, { economy: mk('x').economy });
    const s = { ...sunk, combatants: { ...sunk.combatants, W: { ...of(sunk, 'W'), altitudeFt: -5 } } };
    expect(chooseCommand(s)).toEqual({ type: 'vertical_move', actorId: 'W', toFt: 0 });
  });
  it('oyuncu komutu kendi canavarı değilken reddedilir', () => {
    expect(execute(scene(), dive, P1, () => 0.5).ok).toBe(false);
  });
});
