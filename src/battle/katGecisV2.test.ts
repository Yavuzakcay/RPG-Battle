/**
 * Görev V2-HARITA-MEKANIK: kat geçişi v2 (3 ft) haritalarda. Maden Ocağı ↔ Lav Salonu iki katta da 3 ft; Mezar Labirenti'nin v2
 * görseli yok: parti oraya inince ölçek 5 ft ve tek altıgen olur, dönünce 3 ft ve gövdeli hâline gelir.
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { execute } from './commands';
import { startBattle } from './create';
import { replay } from './reduce';
import { floorLinksOf } from './floors';
import { bodyOf } from './body';
import { P1, mk } from './fixtures';
import { setVarsayilanIzgara } from '../map/maps';
import { hexKey, type Offset } from '../rules/hex';
import type { BattleEvent, BattleState, Combatant, Command } from './types';

beforeAll(() => setVarsayilanIzgara(2));
afterAll(() => setVarsayilanIzgara(1));
const C = (s: BattleState, id: string) => s.combatants[id] as Combatant;
const PARTI = ['A', 'B', 'D', 'E'];

/** Savaş: A `to` bağının altıgeninde, öbürleri haritada başka yerde (geçişte hepsi taşınır). */
function kur(mapId: string, to: string): BattleState {
  const st = startBattle('kat-v2', 'magara', [...PARTI.map((id) => mk(id, { ownerId: 'p1', hp: 30, maxHp: 30 })), mk('X', { side: 'enemies', hp: 20, maxHp: 20 })],
    () => 0.5, { map: { id: mapId }, flags: ['mora-oldu'] }).state;
  return yerlestir(st, to);
}
function yerlestir(s: BattleState, to: string): BattleState {
  const bag = floorLinksOf(s).find((l) => l.to === to);
  const at = bag?.at[0] as Offset;
  return { ...s, status: 'active', order: [...PARTI, 'X'], turnIndex: 0, combatants: { ...s.combatants, A: { ...C(s, 'A'), pos: at, movementUsed: 0 } } } as BattleState;
}
function gec(s: BattleState): BattleState {
  const r = execute(s, { type: 'change_floor', actorId: 'A' } as Command, P1, () => 0.3);
  if (!r.ok) throw new Error(r.error);
  expect(replay([{ type: 'battle_started', state: s }, ...r.events] as BattleEvent[])).toEqual(r.state);
  return r.state;
}
/** Herkes haritanın içinde, gövdeler örtüşmüyor. */
function yerlesik(s: BattleState): void {
  const dolu = new Set<string>();
  for (const id of PARTI) {
    const c = C(s, id);
    expect(c.pos, id).not.toBeNull();
    for (const h of bodyOf(s, c)) {
      expect(s.map?.tiles[h.row]?.[h.col], `${id} ${hexKey(h)}`).toMatch(/[^#~]/);
      expect(dolu.has(hexKey(h)), `${id} ${hexKey(h)}`).toBe(false);
      dolu.add(hexKey(h));
    }
  }
}

describe('v2 kat geçişi', () => {
  it('Maden Ocağı ↔ Lav Salonu: iki yönde 3 ft, gövdeler sığar, replay aynı', () => {
    const s = gec(kur('derinlikler-magara-karakol', 'derinlikler-lav-salonu'));
    expect([s.map?.id, s.map?.izgara, s.hexFeet, s.multiHex]).toEqual(['derinlikler-lav-salonu', 2, 3, true]);
    yerlesik(s);
    const g = gec(yerlestir(s, 'derinlikler-magara-karakol'));
    expect([g.map?.id, g.map?.izgara, g.hexFeet]).toEqual(['derinlikler-magara-karakol', 2, 3]);
    yerlesik(g);
  });
  it('YZ-KARANLIK (193): bakılan ve son görülen yerler bırakılan haritanındır, kat değişince silinir', () => {
    const iz = { party: { son: [{ col: 3, row: 3 }], bakilan: [{ col: 5, row: 5, r: 3 }] } };
    expect(gec({ ...kur('derinlikler-magara-karakol', 'derinlikler-lav-salonu'), karanlikIz: iz }).karanlikIz).toBeUndefined();
  });
  it.each(['derinlikler-magara-karakol', 'derinlikler-mantar-magarasi'])('%s ↔ Mezar Labirenti: 3 ft → 5 ft → 3 ft, replay aynı', (id) => {
    const s = gec(kur(id, 'derinlikler-mezar-labirenti'));
    expect(s.map?.id).toBe('derinlikler-mezar-labirenti');
    expect([s.map?.izgara, s.hexFeet, s.multiHex]).toEqual([undefined, undefined, undefined]);
    yerlesik(s);
    const g = gec(yerlestir(s, id));
    expect([g.map?.id, g.map?.izgara, g.hexFeet, g.multiHex]).toEqual([id, 2, 3, true]);
    yerlesik(g);
  });
});
