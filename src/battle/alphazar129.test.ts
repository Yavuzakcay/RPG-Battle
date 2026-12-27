/**
 * Görev ALPHAZAR-RESTRAINED (kural sürümü 129): dalış öncesi başarılı yakalama dalışı iptal eder ve Alphatain'i kendi sonraki
 * turunun başına dek Restrained yapar. 128 ve altında yalnız iptal (eski davranış).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { mk } from './fixtures';
import { execute, startBattle } from './index';
import { setDefaultRuleVersion } from './create';
import { CURRENT_RULES } from './ruleVersion';
import { ALPHAZAR_RESTRAINED_VERSION } from './alphazarRestrainedSurum';
import { dalisSpec } from './dalisCore';
import { syncAuras } from './auras';
import type { Offset } from '../rules/hex';
import type { BattleEvent, BattleState, Combatant, Command } from './types';

const V = ALPHAZAR_RESTRAINED_VERSION;
const H = (col: number, row = 3): Offset => ({ col, row });
const lake = () => Array.from({ length: 7 }, () => Array.from({ length: 15 }, (_, c) => (c >= 7 ? 'w' : '.')).join(''));
const BITE = [{ name: 'Bite', bonus: 30, damageDice: '2d10+10', damageType: 'piercing', repeat: 1, ranged: false, reachFt: 15, text: 'Bite' }] as never;
const sword = { label: 'Longsword', attackBonus: 30, damage: '1d8+4', damageType: 'slashing', ranged: false, spell: false, tag: 'longsword' } as never;
const GM = { playerId: 'gm', isGm: true };
const P1 = { playerId: 'p1', isGm: false };

const WYRM = () => mk('W', { side: 'enemies', monsterId: 'alphawyrm', swimFt: 60, attacks: BITE, hp: 300, maxHp: 300, size: 'G' } as Partial<Combatant>);
const PC = (athletics: number) => mk('F', { ownerId: 'p1', weaponOptions: [sword], hp: 200, maxHp: 200, swimFt: 30, skills: { athletics } } as Partial<Combatant>);

function field(ver: number, athletics: number): BattleState {
  const parts = [WYRM(), PC(athletics)];
  const s = startBattle('a129', 'l-kavurucu-s-cak', parts, () => 0.5, {
    kuralSurumu: ver, map: { id: 'col', variantId: 'gunduz', ruleToggles: { darkness: false, trap: false } },
  } as never).state;
  const combatants = { ...s.combatants, W: { ...(s.combatants.W as Combatant), pos: H(9) }, F: { ...(s.combatants.F as Combatant), pos: H(8) } };
  return syncAuras({ ...s, status: 'active', order: ['W', 'F'], turnIndex: 0, combatants,
    map: { ...(s.map as NonNullable<BattleState['map']>), tiles: lake(), objects: [] } });
}
const of = (s: BattleState, id: string) => s.combatants[id] as Combatant;
const ok = (r: ReturnType<typeof execute>): { state: BattleState; events: BattleEvent[] } => { if (!r.ok) throw new Error(r.error); return r; };
const bite: Command = { type: 'monster_attack', actorId: 'W', targetId: 'F', attackIndex: 0 };
const dive: Command = { type: 'dive', actorId: 'W' };

afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('ALPHAZAR-RESTRAINED (129)', () => {
  it('veri: yakalamaDurumu yalnız 129+ (128\'de düşer)', () => {
    expect(dalisSpec({ kuralSurumu: V }, { monsterId: 'alphawyrm' })?.yakalamaDurumu).toBe('Restrained');
    expect(dalisSpec({ kuralSurumu: V - 1 }, { monsterId: 'alphawyrm' })?.yakalamaDurumu).toBeUndefined();
    expect(dalisSpec({ kuralSurumu: V - 1 }, { monsterId: 'alphawyrm' })?.zorunluDalis).toBe(true);
  });

  it('başarılı yakalama: dalış iptal, Alphatain Restrained (süreli, kendi sonraki turunun başına dek)', () => {
    const a = ok(execute(field(V, 30), bite, GM, () => 0.5));
    const d = ok(execute(a.state, dive, GM, () => 0.99));
    expect(d.events.some((e) => e.type === 'dive_grab' && e.success)).toBe(true);
    const w = of(d.state, 'W');
    expect(w.altitudeFt ?? 0).toBe(0);
    expect(w.conditions).toContain('Restrained');
    expect(w.conditionTimers?.find((t) => t.condition === 'Restrained')).toMatchObject({ ownerId: 'W', end: 'turnStart', count: 1, sourceId: 'F' });
    // Partinin turunda sürer, Alphatain'in sonraki turunun başında biter.
    const e1 = ok(execute(d.state, { type: 'end_turn', actorId: 'W' }, GM, () => 0.5));
    expect(of(e1.state, 'W').conditions).toContain('Restrained');
    const e2 = ok(execute(e1.state, { type: 'end_turn', actorId: 'F' }, P1, () => 0.5));
    expect(of(e2.state, 'W').conditions).not.toContain('Restrained');
  });

  it('başarısız yakalama: dalış olur, Restrained yok', () => {
    const a = ok(execute(field(V, 0), bite, GM, () => 0.5));
    const d = ok(execute(a.state, dive, GM, () => 0.01));
    expect(of(d.state, 'W').altitudeFt).toBe(-5);
    expect(of(d.state, 'W').conditions).not.toContain('Restrained');
  });

  it('128: başarılı yakalama yalnız dalışı iptal eder (Restrained yok)', () => {
    const a = ok(execute(field(V - 1, 30), bite, GM, () => 0.5));
    const d = ok(execute(a.state, dive, GM, () => 0.99));
    expect(d.events.some((e) => e.type === 'dive_grab' && e.success)).toBe(true);
    expect(of(d.state, 'W').conditions).not.toContain('Restrained');
  });
});
