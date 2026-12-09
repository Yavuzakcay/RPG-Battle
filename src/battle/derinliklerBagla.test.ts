/**
 * DERINLIKLER-BAGLA + DERINLIKLER-GERI-AL: Derinlikler kat bağları (bir haritada birden çok `floorLink`) ve Mora kapısı
 * (`mora-oldu` bayrağı). Maden Ocağı, Mezar Labirenti, Mantar Mağarası eski zeminde, Lav Salonu v2 zemininde.
 * Koordinatlar 0 tabanlı (JSON'daki 1 tabanlı değer − 1).
 */
import { describe, it, expect } from 'vitest';
import { execute } from './commands';
import { startBattle } from './create';
import { replay } from './reduce';
import { floorLinksOf } from './floors';
import { moveCostFn } from './movement';
import { P1, mk } from './fixtures';
import type { Offset } from '../rules/hex';
import type { BattleEvent, BattleState, Combatant, Command } from './types';

const o = (col: number, row: number): Offset => ({ col, row });
const low = () => 0.3;
const C = (s: BattleState, id: string) => s.combatants[id] as Combatant;

function at(mapId: string, a: Offset, flags?: string[]): BattleState {
  const parts = [mk('A', { ownerId: 'p1', hp: 30, maxHp: 30 }), mk('B', { side: 'enemies', hp: 20, maxHp: 20 })];
  const st = startBattle('dbagla', 'magara', parts, () => 0.5, { map: { id: mapId }, ...(flags ? { flags } : {}) }).state;
  const enemy = ({ 'derinlikler-lav-salonu': o(2, 3), 'derinlikler-magara-karakol': o(25, 3), 'derinlikler-mezar-labirenti': o(20, 6), 'derinlikler-mantar-magarasi': o(19, 8) } as Record<string, Offset>)[mapId] as Offset;
  const combatants = { A: { ...C(st, 'A'), pos: a }, B: { ...C(st, 'B'), pos: enemy } };
  return { ...st, status: 'active', order: ['A', 'B'], turnIndex: 0, combatants } as BattleState;
}
const go = (s: BattleState) => execute(s, { type: 'change_floor', actorId: 'A' } as Command, P1, low);

describe('DERINLIKLER-BAGLA: kat bağları', () => {
  const LINKS: Array<[string, Offset, string]> = [
    ['derinlikler-magara-karakol', o(14, 8), 'derinlikler-mezar-labirenti'],
    ['derinlikler-mezar-labirenti', o(1, 7), 'derinlikler-magara-karakol'],
    ['derinlikler-mezar-labirenti', o(30, 13), 'derinlikler-mantar-magarasi'],
    ['derinlikler-mantar-magarasi', o(0, 7), 'derinlikler-mezar-labirenti'],
  ];
  it.each(LINKS)('%s %o → %s; iniş geçilebilir altıgende; replay aynı', (from, hex, to) => {
    const s0 = at(from, hex);
    const r = go(s0);
    if (!r.ok) throw new Error(r.error);
    expect(r.state.map?.id).toBe(to);
    const a = C(r.state, 'A');
    expect(a.pos).not.toBeNull();
    expect(r.state.map?.tiles[a.pos!.row]![a.pos!.col]).toMatch(/[.pnol]/);
    expect(replay([{ type: 'battle_started', state: s0 }, ...r.events] as BattleEvent[])).toEqual(r.state);
  });
  it('aynı haritada iki bağ: durulan altıgenin bağı seçilir', () => {
    expect(floorLinksOf(at('derinlikler-mezar-labirenti', o(1, 7))).map((l) => l.to)).toEqual(['derinlikler-magara-karakol', 'derinlikler-mantar-magarasi']);
  });
});

describe('DERINLIKLER-BAGLA: Mora kapısı (`mora-oldu`)', () => {
  it('bayrak yokken: kapı nesnesi yok, altıgen geçilmez, bağ yok', () => {
    for (const [id, door, near] of [['derinlikler-magara-karakol', o(1, 1), o(2, 2)], ['derinlikler-lav-salonu', o(20, 5), o(19, 5)]] as const) {
      const s = at(id, near);
      expect(s.map?.objects?.some((x) => x.id === 'lav-kapisi'), id).toBe(false);
      expect(floorLinksOf(s).some((l) => l.bayrak), id).toBe(false);
      expect(moveCostFn(s, C(s, 'A'))(door, near), id).toBeNull();
      expect(go({ ...s, combatants: { ...s.combatants, A: { ...C(s, 'A'), pos: door } } }).ok, id).toBe(false);
    }
  });
  it('bayrakla: açık kapı geçilir, Maden Ocağı ↔ Lav Salonu iki yönde; replay aynı', () => {
    const k0 = at('derinlikler-magara-karakol', o(2, 2), ['mora-oldu']);
    expect(k0.flags).toEqual(['mora-oldu']);
    expect(k0.map?.objects?.find((x) => x.id === 'lav-kapisi')?.state).toBe('open');
    expect(moveCostFn(k0, C(k0, 'A'))(o(1, 1), o(2, 2))).not.toBeNull();
    const down = go({ ...k0, combatants: { ...k0.combatants, A: { ...C(k0, 'A'), pos: o(1, 1) } } });
    if (!down.ok) throw new Error(down.error);
    expect(down.state.map?.id).toBe('derinlikler-lav-salonu');
    expect(down.state.map?.objects?.some((x) => x.id === 'lav-kapisi')).toBe(true);
    expect(replay([{ type: 'battle_started', state: k0 }, ...down.events] as BattleEvent[])).toEqual(down.state);
    const l0 = at('derinlikler-lav-salonu', o(20, 5), ['mora-oldu']);
    const up = go(l0);
    if (!up.ok) throw new Error(up.error);
    expect(up.state.map?.id).toBe('derinlikler-magara-karakol');
    expect(C(up.state, 'A').pos).not.toBeNull();
  });
});
