/**
 * Görev V2-KILIT PR A (kural sürümü 148): yolu kesen kapı. Yapay zekâ (iki taraf) kapalı kapı düşmana yolu kesiyorsa ve
 * saldıramıyorsa kapıya yürür, açar; kilitliyse kırar. Yaklaşma alanı çok altıgenli düşmanın gövdesinin yanından kurulur.
 * 147 ve altı eski davranış.
 */
import { describe, expect, it } from 'vitest';
import { execute } from './commands';
import { startBattle } from './create';
import { chooseCommand } from './ai';
import { approachField } from './ai/k73a';
import { GM, mk, sword } from './fixtures';
import { registerFixtureMap, UC_FT } from '../map/fixtures/ucFt';
import type { RawMap } from '../map/maps';
import type { Offset } from '../rules/hex';
import type { BattleState, Combatant } from './types';

const o = (col: number, row: number): Offset => ({ col, row });
const high = () => 0.99;

/** 15×7, 5 ft: 7. sütunda duvar, yalnız (7,3) açık (kapı oraya konur). */
const KAPI: RawMap = {
  ...UC_FT,
  id: 'kapi-yol-test',
  name: 'Kapı yolu (test)',
  size: { cols: 15, rows: 7 },
  hexFeet: 5,
  tiles: Array.from({ length: 7 }, (_, r) => Array.from({ length: 15 }, (_, c) => (c === 7 && r !== 3 ? 's' : '.')).join('')),
  startZones: { players: { colRange: [1, 3] }, enemies: { colRange: [13, 15] } },
};
registerFixtureMap(KAPI);
registerFixtureMap(UC_FT);

const ok = (r: ReturnType<typeof execute>): BattleState => { if (!r.ok) throw new Error(r.error); return r.state; };

function arena(at: Record<string, Offset>, surum: number, door: 'closed' | 'locked' | null, map = 'kapi-yol-test', extra: Record<string, Partial<Combatant>> = {}, multiHex = false): BattleState {
  const a = mk('A', { ownerId: 'p1', hp: 30, maxHp: 30, weaponOptions: [sword], ...extra.A });
  const b = mk('B', { side: 'enemies', hp: 50, maxHp: 50, weaponOptions: [sword], ...extra.B });
  const st = startBattle('kapi', 'd-z-zemin', [a, b], () => 0.5, { map: { id: map }, ...(multiHex ? { multiHex: true } : {}) }).state;
  const combatants = Object.fromEntries(Object.entries(st.combatants).map(([id, c]) => [id, { ...(c as Combatant), pos: at[id] ?? null, initiative: id === 'A' ? 15 : 10 }]));
  let s = { ...st, kuralSurumu: surum, status: 'active', order: ['A', 'B'], turnIndex: 0, round: 1, combatants } as BattleState;
  if (door) s = ok(execute(s, { type: 'place_object', kind: 'door', at: o(7, 3), ...(door === 'locked' ? { state: 'locked' } : {}) }, GM, high));
  return s;
}

describe('yolu kesen kapı (148)', () => {
  it('bitişikteki kapalı kapıyı açar (parti de); 147 açmaz', () => {
    const s = arena({ A: o(6, 3), B: o(13, 3) }, 148, 'closed');
    expect(chooseCommand(s)).toMatchObject({ type: 'object_use', actorId: 'A', action: 'open' });
    expect(chooseCommand({ ...s, kuralSurumu: 147 })).not.toMatchObject({ type: 'object_use' });
  });
  it('uzaktaysa kapıya yürür (kapı açık sayılan yolda)', () => {
    const s = arena({ A: o(1, 3), B: o(13, 3) }, 148, 'closed');
    const cmd = chooseCommand(s);
    expect(cmd).toMatchObject({ type: 'move', actorId: 'A' });
    const to = (cmd as { to: Offset }).to;
    expect(to.col).toBeGreaterThan(1);
  });
  it('kilitli kapıyı kırar (bitişik, eylemi var)', () => {
    const s = arena({ A: o(6, 3), B: o(13, 3) }, 148, 'locked');
    expect(chooseCommand(s)).toMatchObject({ type: 'attack_object', actorId: 'A' });
  });
  it('düşman tarafı da kullanır', () => {
    const s = arena({ A: o(1, 3), B: o(8, 3) }, 148, 'closed');
    expect(chooseCommand({ ...s, order: ['B', 'A'] })).toMatchObject({ type: 'object_use', actorId: 'B', action: 'open' });
  });
  it('kapı yolu kesmiyorsa (kapısız yol var) dokunmaz', () => {
    const s = arena({ A: o(6, 3), B: o(13, 3) }, 148, 'closed');
    // Duvarı kaldır: kapının iki yanı açık.
    const open = { ...s, map: { ...s.map!, tiles: s.map!.tiles.map((row) => row.replace(/s/g, '.')) } } as BattleState;
    expect(chooseCommand(open)).not.toMatchObject({ type: 'object_use' });
  });
});

describe('yaklaşma alanı çok altıgenli düşmanın gövdesinden (148)', () => {
  it('Huge düşmanın yanına yol alanı 148+ kurulur, 147 kurulamaz', () => {
    const s = arena({ A: o(3, 6), B: o(18, 6) }, 148, null, 'uc-ft-ornek', { B: { size: 'H' } }, true);
    const a = s.combatants.A as Combatant, b = s.combatants.B as Combatant;
    expect(Number.isFinite(approachField(s, a, [b])(a.pos as Offset))).toBe(true);
    const eski = { ...s, kuralSurumu: 147 } as BattleState;
    expect(approachField(eski, a, [b])(a.pos as Offset)).toBe(Infinity);
  });
});
