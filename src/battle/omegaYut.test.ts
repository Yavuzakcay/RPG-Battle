/**
 * Görev OMEGA-YUT (kural sürümü 139): Omega Bite yakalamasının menzili Bite erişimi (SRD 5.2.1 Grappled: "the grapple's
 * range"); 138 ve altı yalnız bitişikte tutar. Yutacağı hedefi tutan Omega kazmaz (imza, K73e, Kadim zorunlu kazı).
 */
import { describe, expect, it } from 'vitest';
import { getMonster } from '../data';
import { combatantFromMonster, startBattle } from './create';
import { applyEvents } from './reduce';
import { grappleCleanup } from './grapple';
import { omegaSwallowEvents } from './gemTam2';
import { gemImzaAiCommand, omegaHolding } from './gemImza';
import { omegaGrappleRangeFt } from './gemTam2Core';
import { OMEGA_YUT_VERSION, omegaYutOn } from './omegaYutSurum';
import { mk, scripted } from './fixtures';
import type { BattleEvent, BattleState, Combatant } from './types';

function arena(monsterId: string, others: Combatant[], v: number): BattleState {
  const d = { ...combatantFromMonster(getMonster(monsterId), { id: 'D', kuralSurumu: v }), initiativeBonus: 30 };
  const parts = [d, ...others];
  const started = startBattle('yut', 'd-z-zemin', parts, scripted(...parts.map(() => [20, 10] as [number, number])), { map: { id: 'col' }, kuralSurumu: v });
  const cs = { ...started.state.combatants };
  cs.D = { ...(cs.D as Combatant), pos: { col: 3, row: 3 } };
  for (const o of others) if (o.pos) cs[o.id] = { ...(cs[o.id] as Combatant), pos: o.pos };
  const tiles = Array.from({ length: 7 }, () => '.'.repeat(15));
  return { ...started.state, status: 'active', combatants: cs, map: { ...(started.state.map as NonNullable<BattleState['map']>), tiles, objects: [] } };
}
const foe = (id: string, col: number) => mk(id, { ownerId: 'p1', hp: 100, maxHp: 100, size: 'M', pos: { col, row: 3 } });
const bite: BattleEvent = { type: 'attack_resolved', actorId: 'D', targetId: 'A', hit: true, label: 'Bite' } as BattleEvent;

/** Omeganite (Yetişkin, Bite 15 ft) 3 altıgen uzaktaki hedefi Bite ile yakalar. */
function grabbed(v: number): BattleState {
  const s = arena('omegadrake', [foe('A', 6)], v);
  return applyEvents(s, omegaSwallowEvents(s, [bite]));
}

describe('OMEGA-YUT (139)', () => {
  it('sürüm kapısı ve menzil', () => {
    expect(omegaYutOn({ kuralSurumu: OMEGA_YUT_VERSION - 1 })).toBe(false);
    expect(omegaYutOn({ kuralSurumu: OMEGA_YUT_VERSION })).toBe(true);
    const d = (v: number, id: string) => arena(id, [], v).combatants.D as Combatant;
    expect(omegaGrappleRangeFt({ kuralSurumu: 139 }, d(139, 'omegadrake'))).toBe(15);
    expect(omegaGrappleRangeFt({ kuralSurumu: 138 }, d(138, 'omegadrake'))).toBeNull();
    // Yavru yutmaz: menzil kuralı da yok.
    expect(omegaGrappleRangeFt({ kuralSurumu: 139 }, d(139, 'omeglet'))).toBeNull();
  });

  it('15 ft Bite yakalaması 139\'da sürer, ikinci Bite yutar; 138\'de bitişik olmadığı için biter', () => {
    const yeni = grabbed(139);
    expect(yeni.combatants.A?.grapple?.by).toBe('D');
    expect(grappleCleanup(yeni)).toEqual([]);
    const yut = omegaSwallowEvents(yeni, [bite]);
    expect(yut.some((e) => e.type === 'effect_added' && e.effect.swallowedBy === 'D')).toBe(true);

    const eski = grabbed(138);
    expect(eski.combatants.A?.grapple?.by).toBe('D');
    expect(grappleCleanup(eski).map((e) => e.type)).toEqual(['grapple_ended']);
  });

  it('139: menzil dışına çıkınca yine biter', () => {
    const s = grabbed(139);
    const uzak = { ...s, combatants: { ...s.combatants, A: { ...(s.combatants.A as Combatant), pos: { col: 8, row: 3 } } } };
    expect(grappleCleanup(uzak).map((e) => e.type)).toEqual(['grapple_ended']);
  });

  it('yutacağı hedefi tutan Omega imzayla kazmaz; 0 HP hedef tutulmuş sayılmaz', () => {
    const s = grabbed(139);
    const d = s.combatants.D as Combatant;
    expect(omegaHolding(s, d)).toBe(true);
    expect(gemImzaAiCommand(s, d, () => true)).toBeNull();
    const dusuk = { ...s, combatants: { ...s.combatants, A: { ...(s.combatants.A as Combatant), hp: 0 } } };
    expect(omegaHolding(dusuk, d)).toBe(false);
    expect(omegaHolding(grabbed(138), grabbed(138).combatants.D as Combatant)).toBe(false);
  });
});
