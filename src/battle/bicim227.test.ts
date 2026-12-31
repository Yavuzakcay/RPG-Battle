/**
 * Görev BICIM-KALAN (kural sürümü 227): füzyon biçiminin yüzme hızı (Wild Shape, Polymorph), Dev Sivrisinek biçimindeki oyuncunun
 * yapışması ve katalog canavarının Polymorph sınırı. 226'da üçü de eskisi gibi.
 */
import { describe, expect, it } from 'vitest';
import { execute } from './commands';
import { combatantFromMonster, combatantFromSheet, startBattle } from './create';
import { GM, mk, P1 } from './fixtures';
import { blankCharacter, suggestedScores } from '../rules/builder';
import { fuzyonMonsters, getMonster, monsters } from '../data';
import { crNumber } from '../data/monsterEnv';
import { polymorphEvents, polymorphForms, polymorphLimit } from './polymorph';
import { bicimYuzmeFt } from './druid';
import { canEnterVeryDeep } from './deepWater';
import { applyEvents, replay } from './reduce';
import { distance } from '../rules/hex';
import { BICIM227_VERSION as V } from './bicim227Surum';
import { FRESH_ECONOMY, type BattleEvent, type BattleState, type Combatant, type Command } from './types';

const HIGH = () => 0.9;
const at = (col: number, row: number) => ({ col, row });
const druid = (level: number, forms: string[]) => combatantFromSheet({ ...blankCharacter('d').sheet, name: 'Ayla', classId: 'druid',
  subclassId: 'circle-of-the-land', level, baseScores: suggestedScores('druid'), wildShapeForms: forms }, { id: 'A', ownerId: 'p1' });
function arena(v: number, a: Combatant, zemin = '.'): BattleState {
  const t = mk('T', { side: 'enemies', hp: 300, maxHp: 300, ac: 5, level: 20 });
  const s = startBattle('b227', 'd', [a, t], () => 0.5, { kuralSurumu: v, map: { id: 'col' } } as never).state;
  return { ...s, kuralSurumu: v, status: 'active', order: ['A', 'T'], turnIndex: 0, map: { ...s.map!, tiles: Array.from({ length: 9 }, () => zemin.repeat(17)) },
    combatants: { ...s.combatants, A: { ...s.combatants.A!, pos: at(5, 4) }, T: { ...s.combatants.T!, pos: at(6, 4) } } } as BattleState;
}
const poly = (s: BattleState, form: string): BattleState => {
  const a = s.combatants.A as Combatant;
  const p = { ...s, combatants: { ...s.combatants, A: { ...a, effects: [...(a.effects ?? []), { id: 'spells:polymorph', name: 'Polymorph', sourceId: 'T', until: 99, polymorph: true }] } } } as BattleState;
  return applyEvents(p, polymorphEvents(p, p.combatants.T as Combatant, p.combatants.A as Combatant, form));
};
const al = (s: BattleState, cmd: Command, ctx = P1, rng: () => number = HIGH) => { const r = execute(s, cmd, ctx, rng); if (!r.ok) throw new Error(r.error); return r; };
const hata = (s: BattleState, cmd: Command) => { const r = execute(s, cmd, P1, HIGH); return r.ok ? '' : r.error; };
const taze = (s: BattleState): BattleState => ({ ...s, combatants: { ...s.combatants, A: { ...(s.combatants.A as Combatant), economy: { ...FRESH_ECONOMY } } } });
const bagli = (s: BattleState) => s.combatants.T?.effects?.find((e) => e.attachedBy === 'A');

describe('füzyon biçiminin yüzme hızı', () => {
  const yuzen = fuzyonMonsters().filter((m) => m.creatureType === 'beast' && m.swim);
  it('yüzen bütün Beast füzyonlar Polymorph\'ta yüzer, çok derin suya girer; 226\'da yüzmez', () => {
    expect(yuzen.length).toBeGreaterThan(20);
    for (const m of yuzen) {
      const a = poly(arena(V, mk('A', { level: 20, ownerId: 'p1' })), m.id).combatants.A as Combatant;
      expect([a.shape?.form, a.swimFt], m.id).toEqual([m.id, m.swim]);
      expect(canEnterVeryDeep(a, arena(V, a)), m.id).toBe(true);
      expect(poly(arena(V - 1, mk('A', { level: 20, ownerId: 'p1' })), m.id).combatants.A?.swimFt, m.id).toBeUndefined();
    }
  });
  it('Wild Shape: Fener Yunusu yüzer, bırakınca gider; replay aynı; 226\'da yüzmez', () => {
    const s = arena(V, druid(8, ['lanternfin']));
    const r = al(s, { type: 'wild_shape', actorId: 'A', form: 'lanternfin' } as Command);
    expect(r.state.combatants.A?.swimFt).toBe(getMonster('lanternfin').swim);
    expect(replay([{ type: 'battle_started', state: s }, ...r.events])).toEqual(r.state);
    expect(al(taze(r.state), { type: 'wild_shape', actorId: 'A' } as Command).state.combatants.A?.swimFt).toBeUndefined();
    expect(al(arena(V - 1, druid(8, ['lanternfin'])), { type: 'wild_shape', actorId: 'A', form: 'lanternfin' } as Command).state.combatants.A?.swimFt).toBeUndefined();
  });
  it('SRD Beast\'lerinde ve yüzmeyen füzyonda değer sürümle değişmez', () => {
    for (const m of [...monsters, ...fuzyonMonsters().filter((x) => !x.swim)]) expect(bicimYuzmeFt(m, V), m.id).toBe(bicimYuzmeFt(m, V - 1));
  });
});

describe('Dev Sivrisinek biçimindeki oyuncunun yapışması', () => {
  const vur = (s: BattleState): Command => ({ type: 'attack', actorId: 'A', targetId: 'T', option: s.combatants.A!.weaponOptions.find((o) => o.beast?.attack === 'Proboscis') }) as Command;
  const basla = (v = V) => poly(arena(v, mk('A', { level: 9, ownerId: 'p1', speed: 30 })), 'giant-mosquito');
  it('isabette yapışır, yapışıkken Proboscis yok, sivrisineğin tur başında 2d4 Necrotic; replay aynı', () => {
    const s = basla();
    const r = al(s, vur(s));
    expect(bagli(r.state)).toMatchObject({ attachAuto: true, sourceTurnDamage: { dice: '2d4', type: 'necrotic' } });
    expect(replay([{ type: 'battle_started', state: s }, ...r.events])).toEqual(r.state);
    expect(hata(taze(r.state), vur(r.state))).toContain('yapışıkken');
    const t1 = al(r.state, { type: 'end_turn', actorId: 'A' } as Command);
    const t2 = al(t1.state, { type: 'end_turn', actorId: 'T' } as Command, GM);
    expect(t2.events.some((e: BattleEvent) => e.type === 'effect_tick' && e.targetId === 'T' && e.damageType === 'necrotic')).toBe(true);
  });
  it('ıskada yapışmaz; hedef eylemle zarsız ayırır; sivrisinek kendi hareketiyle ayrılır; hedef yürüyünce birlikte gider', () => {
    const s = basla();
    expect(bagli(al(s, vur(s), P1, () => 0.01).state)).toBeUndefined();
    const y = al(s, vur(s)).state;
    const git = al(y, { type: 'move', actorId: 'A', to: at(3, 4) } as Command);
    expect(bagli(git.state)).toBeUndefined();
    const t = al(y, { type: 'end_turn', actorId: 'A' } as Command).state;
    expect(bagli(al(t, { type: 'escape', actorId: 'T' } as Command, GM, () => 0.01).state)).toBeUndefined();
    const yuru = al(t, { type: 'move', actorId: 'T', to: at(10, 4) } as Command, GM);
    expect(bagli(yuru.state)).toBeDefined();
    expect(yuru.events.some((e: BattleEvent) => e.type === 'reaction_used' || e.type === 'attack_resolved')).toBe(false);
    expect(distance(yuru.state.combatants.A!.pos!, yuru.state.combatants.T!.pos!)).toBeLessThan(distance(at(5, 4), at(10, 4)));
  });
  it('biçim bitince yapışma da biter', () => {
    const s = basla();
    const y = al(s, vur(s)).state;
    const r = al({ ...y, combatants: { ...y.combatants, A: { ...(y.combatants.A as Combatant), tempHp: 0 } } }, { type: 'end_turn', actorId: 'A' } as Command);
    expect(r.state.combatants.A?.shape).toBeUndefined();
    expect(bagli(r.state)).toBeUndefined();
  });
  it('226: oyuncu biçiminde yapışma yok', () => {
    const s = basla(V - 1);
    expect(bagli(al(s, vur(s)).state)).toBeUndefined();
  });
});

describe('Polymorph sınırı', () => {
  it('katalog canavarında kendi CR\'si (226: 0); SRD canavarında ve oyuncuda aynı', () => {
    const katalog = combatantFromMonster(getMonster('giant-mosquito'), { id: 'K' });
    expect([polymorphLimit(katalog, V), polymorphLimit(katalog, V - 1)]).toEqual([3, 0]);
    expect(polymorphForms(katalog, V).every((m) => crNumber(m.cr) <= 3)).toBe(true);
    const ogre = combatantFromMonster(getMonster('ogre'), { id: 'O' });
    expect([polymorphLimit(ogre, V), polymorphLimit(ogre, V - 1), polymorphLimit(mk('P', { level: 7 }), V)]).toEqual([2, 2, 7]);
  });
});
