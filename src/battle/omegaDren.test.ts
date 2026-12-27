/**
 * Görev OMEGA-DREN (kural sürümü 142): Omegalith/Omegatain Crimson Smoke'unun "en yüksek can düşüşü" (`drainMax`) alan yolunda
 * `drainEvents` ile; taş ejderha ek kademesiyle (toplam < 15), 141 ve altında yok.
 */
import { describe, expect, it } from 'vitest';
import { getMonster } from '../data';
import { combatantFromMonster, startBattle } from './create';
import { monsterAreaEvents } from './areaAttack';
import { applyEvents } from './reduce';
import { OMEGA_DREN_VERSION, omegaDrenOn } from './omegaDrenSurum';
import { seededRng } from '../rules/dice';
import { mk, scripted } from './fixtures';
import type { BattleEvent, BattleState, Combatant } from './types';

function arena(monsterId: string, v: number, saveMod: number): BattleState {
  const d = { ...combatantFromMonster(getMonster(monsterId), { id: 'D', kuralSurumu: v }), initiativeBonus: 30 };
  const saves = { str: saveMod, dex: saveMod, con: saveMod, int: saveMod, wis: saveMod, cha: saveMod };
  const a = mk('A', { ownerId: 'p1', hp: 400, maxHp: 400, pos: { col: 6, row: 3 }, saves });
  const parts = [d, a];
  const started = startBattle('dren', 'd-z-zemin', parts, scripted(...parts.map(() => [20, 10] as [number, number])), { map: { id: 'col' }, kuralSurumu: v });
  const cs = { ...started.state.combatants };
  cs.D = { ...(cs.D as Combatant), pos: { col: 3, row: 3 } };
  cs.A = { ...(cs.A as Combatant), pos: { col: 6, row: 3 } };
  const tiles = Array.from({ length: 7 }, () => '.'.repeat(15));
  return { ...started.state, status: 'active', combatants: cs, map: { ...(started.state.map as NonNullable<BattleState['map']>), tiles, objects: [] } };
}

function breathe(monsterId: string, v: number, saveMod: number, seed = 7): { events: BattleEvent[]; after: BattleState } {
  const s = arena(monsterId, v, saveMod);
  const d = s.combatants.D as Combatant;
  const idx = d.attacks.findIndex((x) => x.name === 'Crimson Smoke');
  expect(idx).toBeGreaterThanOrEqual(0);
  const r = monsterAreaEvents(s, d, idx, null, 'A', seededRng(seed));
  if (!('events' in r)) throw new Error(r.error);
  return { events: r.events, after: applyEvents(s, r.events) };
}

const drained = (ev: BattleEvent[]) => ev.filter((e) => e.type === 'max_hp_drained');
const dealt = (ev: BattleEvent[]) => ev.flatMap((e) => (e.type === 'save_resolved' && e.targetId === 'A' ? [e.appliedDamage] : []))[0] ?? 0;

describe('OMEGA-DREN (142)', () => {
  it('sürüm', () => {
    expect(OMEGA_DREN_VERSION).toBe(142);
    expect(omegaDrenOn({ kuralSurumu: 142 })).toBe(true);
    expect(omegaDrenOn({ kuralSurumu: 141 })).toBe(false);
  });

  it('Omegalith: kademe > 0 (toplam < 15) hedefin azami canı aldığı hasar kadar düşer; 141 düşmez', () => {
    const yeni = breathe('omegadrake', 142, -20);
    const n = dealt(yeni.events);
    expect(n).toBeGreaterThan(0);
    expect(drained(yeni.events)).toEqual([expect.objectContaining({ targetId: 'A', amount: n })]);
    expect((yeni.after.combatants.A as Combatant).maxHp).toBe(400 - n);
    const eski = breathe('omegadrake', 141, -20);
    expect(drained(eski.events)).toHaveLength(0);
    expect((eski.after.combatants.A as Combatant).maxHp).toBe(400);
  });

  it('Omegatain da düşürür; kademe 0 (toplam ≥ 15) düşürmez; Omegashard\'de azaltma verisi yok', () => {
    expect(drained(breathe('omegawyrm', 142, -20).events)).toHaveLength(1);
    const guclu = breathe('omegadrake', 142, 40);
    expect(dealt(guclu.events)).toBeGreaterThan(0);
    expect(drained(guclu.events)).toHaveLength(0);
    expect(drained(breathe('omegyr', 142, -20).events)).toHaveLength(0);
  });

  it('142 ile 141 arasında Omega dışında fark yok: başka canavarın alan nefesi aynı olayları üretir', () => {
    const ev = (v: number) => {
      const s = arena('adult-red-dragon', v, -20);
      const d = s.combatants.D as Combatant;
      const idx = d.attacks.findIndex((x) => !!x.area);
      const r = monsterAreaEvents(s, d, idx, null, 'A', seededRng(3));
      if (!('events' in r)) throw new Error(r.error);
      return r.events;
    };
    expect(ev(142)).toEqual(ev(141));
  });
});
