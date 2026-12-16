/**
 * Görev OMEGA-YZ-150 (kural sürümü 150; yalnız yapay zekâ): kazı sayacı (`yerAltiTur`, reducer `turn_ended`), art arda 2 tur
 * yer altında kalan yüzeye çıkar ve yeniden kazmaz, yüzeye çıkışı engellenen (hücre dolu) çıkılabilir yere yürür. 149 aynen.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { mk } from './fixtures';
import { execute, startBattle } from './index';
import { chooseCommand } from './ai';
import { setDefaultRuleVersion } from './create';
import { CURRENT_RULES } from './ruleVersion';
import type { Offset } from '../rules/hex';
import type { AttackOption, BattleState, Combatant } from './types';

const H = (col: number, row = 3): Offset => ({ col, row });
const open = () => Array.from({ length: 7 }, () => '.'.repeat(15));
function field(parts: Combatant[], pos: Record<string, [Offset, number?]>, ver: number, turn: string): BattleState {
  const s = startBattle('o150', 'l-kavurucu-s-cak', parts, () => 0.5, { kuralSurumu: ver, map: { id: 'col', variantId: 'gunduz', ruleToggles: { darkness: false, trap: false } } } as never).state;
  const combatants = { ...s.combatants };
  for (const [id, [p, alt]] of Object.entries(pos)) combatants[id] = { ...(combatants[id] as Combatant), pos: p, ...(alt ? { altitudeFt: alt, burrowed: true as const } : {}) };
  const order = parts.map((c) => c.id);
  return { ...s, status: 'active', order, turnIndex: order.indexOf(turn), combatants, map: { ...(s.map as NonNullable<BattleState['map']>), tiles: open(), objects: [] } };
}
const BITE = [{ name: 'Bite', bonus: 5, damageDice: '1d6', damageType: 'piercing', repeat: 1, ranged: false, reachFt: 5, text: 'Bite' }] as never;
const mace: AttackOption = { label: 'Mace', attackBonus: 5, damage: '1d6+3', damageType: 'bludgeoning', ranged: false, spell: false, tag: 'mace' };
const A = () => mk('A', { ownerId: 'p1', speed: 30, weaponOptions: [mace], hp: 30, maxHp: 30 });
const DIG = (p: Partial<Combatant> = {}) => mk('D', { side: 'enemies', monsterId: 'goblin', speed: 30, burrowFt: 30, attacks: BITE, hp: 30, maxHp: 30, ...p });
const of = (s: BattleState, id: string) => s.combatants[id] as Combatant;
const GM = { playerId: 'gm', isGm: true };
const up = { type: 'vertical_move', actorId: 'D', toFt: 0 };
const dig = { type: 'vertical_move', actorId: 'D', toFt: -5 };
const withD = (s: BattleState, p: Partial<Combatant>) => ({ ...s, combatants: { ...s.combatants, D: { ...of(s, 'D'), ...p } } });

afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('OMEGA-YZ-150: kazı sayacı', () => {
  it('yer altında biten tur +1, yüzeyde biten tur sayacı kaldırır; 149\'da sayaç yok', () => {
    const end = (s: BattleState) => { const r = execute(s, { type: 'end_turn', actorId: 'D' }, GM, () => 0.5); expect(r.ok).toBe(true); return r.ok ? r.state : s; };
    expect(of(end(field([A(), DIG()], { A: [H(2)], D: [H(9), -5] }, 150, 'D')), 'D').yerAltiTur).toBe(1);
    expect(of(end(withD(field([A(), DIG()], { A: [H(2)], D: [H(9), -5] }, 150, 'D'), { yerAltiTur: 1 })), 'D').yerAltiTur).toBe(2);
    expect('yerAltiTur' in of(end(withD(field([A(), DIG()], { A: [H(2)], D: [H(9)] }, 150, 'D'), { yerAltiTur: 2 })), 'D')).toBe(false);
    expect(of(end(field([A(), DIG()], { A: [H(2)], D: [H(9), -5] }, 149, 'D')), 'D').yerAltiTur).toBeUndefined();
  });
});

describe('OMEGA-YZ-150: art arda 2 tur yer altında', () => {
  it('sınırdaki kazıcı yer altında yaklaşmak yerine yüzeye çıkar (149: yer altında yaklaşır)', () => {
    const s = (ver: number) => withD(field([A(), DIG()], { A: [H(2)], D: [H(9), -5] }, ver, 'D'), { yerAltiTur: 2 });
    expect(chooseCommand(s(150))).toEqual(up);
    expect(chooseCommand(s(149))).not.toEqual(up);
  });
  it('sınırdaki kazıcı canı düşük olsa da bu tur yeniden kazmaz (sayacı olmayan kazar)', () => {
    const s = (ver: number) => withD(field([A(), DIG({ hp: 4 })], { A: [H(3)], D: [H(4)] }, ver, 'D'), { yerAltiTur: 2 });
    expect(chooseCommand(s(150))).not.toEqual(dig);
    expect(chooseCommand(withD(s(150), { yerAltiTur: undefined }))).toEqual(dig);
  });
});

describe('OMEGA-YZ-150: yüzeye çıkış engelli', () => {
  it('üstünde düşman duran kazıcı çıkılabilir yere yürür, sonra çıkar', () => {
    const s = (ver: number) => withD(field([A(), DIG({ hp: 10 })], { A: [H(4)], D: [H(4), -5] }, ver, 'D'), { yerAltiTur: 1 });
    expect(execute(s(150), up as never, GM, () => 0.5).ok).toBe(false);
    const go = chooseCommand(s(150));
    expect(go).toMatchObject({ type: 'move', actorId: 'D' });
    const r = execute(s(150), go, GM, () => 0.5);
    expect(r.ok && chooseCommand(r.state)).toEqual(up);
  });
});
