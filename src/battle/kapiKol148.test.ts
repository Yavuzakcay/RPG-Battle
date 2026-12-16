/**
 * Görev V2-KILIT A (kural sürümü 148): yolu kesen kapı yapay zekâsı. Dağ Karakolu (v1 ızgara) zemini duvarlı koridora
 * ezilir: 10. sütun duvar, (10, 5) kapı aralığı; kol batı tarafında. İki taraf, 147 ve altı eski davranış.
 */
import { describe, expect, it } from 'vitest';
import { startBattle } from './create';
import { chooseCommand } from './ai';
import { mk } from './fixtures';
import type { Offset } from '../rules/hex';
import type { AttackOption, BattleState, Combatant, MapObject } from './types';

const o = (col: number, row: number): Offset => ({ col, row });
const club: AttackOption = { label: 'Sopa', attackBonus: 5, damage: '1d6+3', damageType: 'bludgeoning', ranged: false, spell: false, tag: 'x' };
const TILES = Array.from({ length: 11 }, (_, r) => Array.from({ length: 21 }, (_, c) => (c === 10 && r !== 5 ? 's' : '.')).join(''));

function battle(pos: Record<string, Offset>, opt: { gate?: MapObject['state']; v?: number; lever?: Offset | null } = {}): BattleState {
  const parts = [
    mk('A', { ownerId: 'p1', hp: 60, maxHp: 60, weaponOptions: [club] }),
    mk('B', { side: 'enemies', hp: 60, maxHp: 60, weaponOptions: [club] }),
  ];
  const st = startBattle('k148', 'dag', parts, () => 0.5, { map: { id: 'dag-karakol' }, ...(opt.v ? { kuralSurumu: opt.v } : {}) }).state;
  const lever = opt.lever === undefined ? o(8, 3) : opt.lever;
  const objects = (st.map?.objects ?? []).flatMap((x): MapObject[] => {
    if (x.id === 'kapi') return [{ ...x, at: o(10, 5), state: opt.gate ?? 'closed' }];
    if (x.id === 'kol') return lever ? [{ ...x, at: lever }] : [];
    return [];
  });
  const map = { ...st.map!, tiles: TILES, objects, heights: undefined, ramps: undefined };
  const combatants = Object.fromEntries(Object.entries(st.combatants).map(([id, c]) => [id, { ...(c as Combatant), pos: pos[id] ?? null }]));
  return { ...st, map, status: 'active', order: Object.keys(pos), turnIndex: 0, combatants } as BattleState;
}

describe('V2-KILIT A: yolu kesen kapı (148)', () => {
  it('kilitsiz kapıya bitişik parti üyesi kapıyı elle açar; 147 açmaz', () => {
    const s = battle({ A: o(9, 5), B: o(16, 5) });
    expect(chooseCommand(s)).toMatchObject({ type: 'object_use', objectId: 'kapi', action: 'open' });
    expect(chooseCommand(battle({ A: o(9, 5), B: o(16, 5) }, { v: 147 }))).not.toMatchObject({ type: 'object_use', objectId: 'kapi' });
  });
  it('kilitli kapı: kendi tarafındaki kola bitişikse çeker, uzaksa kola yürür', () => {
    expect(chooseCommand(battle({ A: o(8, 4), B: o(16, 5) }, { gate: 'locked' }))).toMatchObject({ type: 'object_use', objectId: 'kol', action: 'pull' });
    const far = chooseCommand(battle({ A: o(1, 9), B: o(16, 5) }, { gate: 'locked' }));
    expect(far.type).toBe('move');
  });
  it('kilitli kapı, kol öbür tarafta: düşman kapıya saldırır; kol yoksa parti de saldırır', () => {
    expect(chooseCommand(battle({ B: o(11, 5), A: o(3, 5) }, { gate: 'locked' }))).toMatchObject({ type: 'attack_object', objectId: 'kapi' });
    expect(chooseCommand(battle({ A: o(9, 5), B: o(16, 5) }, { gate: 'locked', lever: null }))).toMatchObject({ type: 'attack_object', objectId: 'kapi' });
  });
  it('düşmana kapısız yol varken ya da kapı açıkken karışmaz', () => {
    const open = chooseCommand(battle({ A: o(9, 5), B: o(16, 5) }, { gate: 'open' }));
    expect(open).not.toMatchObject({ objectId: 'kapi' });
    expect(open).not.toMatchObject({ objectId: 'kol' });
    expect(chooseCommand(battle({ A: o(5, 5), B: o(7, 5) }, { gate: 'locked' }))).not.toMatchObject({ objectId: 'kol' });
  });
});
