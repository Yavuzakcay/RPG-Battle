/**
 * Görev YZ-DASH (kural sürümü 192): görünen düşmana yetişemeyip koşan (Dash) yaratık ek hareketini aynı düşmana yaklaşmak için
 * kullanır. 191 ve altında Dash'ten sonra tur biterdi.
 */
import { describe, expect, it } from 'vitest';
import { execute, startBattle } from './index';
import type { AttackOption, BattleEvent, BattleState, Combatant, Command } from './index';
import { chooseCommand, chooseEnemyCommand } from './ai';
import { currentActorId } from './common';
import { GM, P1, mk, scripted, sword } from './fixtures';
import { speedHexes } from './reduce';
import { YZ_DASH_VERSION as V } from './yzDashSurum';
import { registerFixtureMap } from '../map/fixtures/ucFt';
import { distance, type Offset } from '../rules/hex';

registerFixtureMap();

const o = (col: number, row: number): Offset => ({ col, row });
const yay: AttackOption = { label: 'Shortbow', attackBonus: 7, damage: '1d6+4', damageType: 'piercing', ranged: true, spell: false, range: [20, 60], tag: 'human rogue shortbow' };
const pence = { name: 'Claw', bonus: 4, damageDice: '1d6+2', damageType: 'slashing', repeat: 1, ranged: false, reachFt: 5, text: '' };
/** Sırası gelen: hızı 20 ft (4 altıgen) yakın dövüşçü düşman. */
const dev = (p: Partial<Combatant> = {}) => mk('B', { side: 'enemies', hp: 60, maxHp: 60, speed: 20, attacks: [pence], ...p });
const kahraman = (p: Partial<Combatant> = {}) => mk('A', { ownerId: 'p1', hp: 60, maxHp: 60, weaponOptions: [sword], ...p });
const satirlar = (patch: Array<[number, number, string]> = [], cols = 15, rows = 7): string[] => {
  const t = Array.from({ length: rows }, () => '.'.repeat(cols).split(''));
  for (const [c, r, ch] of patch) (t[r] as string[])[c] = ch;
  return t.map((r) => r.join(''));
};
/** B önce oynar. */
function sahne(tiles: string[], b: Combatant, parts: Combatant[], at: Record<string, Offset>, surum = V, map = 'volkan'): BattleState {
  const hepsi = [b, ...parts];
  const { state } = startBattle('s', 'd-z-zemin', hepsi, scripted(...hepsi.map((_, i) => [20, 20 - i] as [number, number])), { map: { id: map } });
  const combatants = Object.fromEntries(Object.entries(state.combatants).map(([id, c]) => [id, { ...(c as Combatant), pos: at[id] ?? null }]));
  return { ...state, status: 'active', kuralSurumu: surum, combatants, map: { ...(state.map as NonNullable<BattleState['map']>), tiles, objects: [] } };
}
const c = (s: BattleState, id: string) => s.combatants[id] as Combatant;
/** Sıradakinin turu (tur bitene dek). */
function tur(s: BattleState): { state: BattleState; tipler: string[]; events: BattleEvent[]; adimlar: Command[] } {
  const id = currentActorId(s), adimlar: Command[] = [], events: BattleEvent[] = [];
  for (let i = 0; i < 12; i++) {
    const cmd = c(s, id).side === 'enemies' ? chooseEnemyCommand(s) : chooseCommand(s);
    if (cmd.type === 'end_turn') return { state: s, tipler: adimlar.map((x) => x.type), events, adimlar };
    adimlar.push(cmd);
    const r = execute(s, cmd, c(s, id).side === 'enemies' ? GM : P1, scripted([20, 10], [20, 10], [6, 3], [20, 10], [20, 10], [6, 3]));
    if (!r.ok) throw new Error(`${JSON.stringify(cmd)}: ${r.error}`);
    events.push(...r.events);
    s = r.state;
  }
  throw new Error('tur bitmedi');
}
const ara = (s: BattleState, a = 'B', b = 'A') => distance(c(s, a).pos as Offset, c(s, b).pos as Offset);

describe('yetişemeyen yakın dövüşçü iki yürüyüş ilerler', () => {
  it('düşman: yürür, koşar, yeniden yürür; 191 Dash\'ten sonra durur', () => {
    const s = sahne(satirlar(), dev(), [kahraman()], { B: o(14, 3), A: o(1, 3) });
    const t = tur(s);
    expect(t.tipler).toEqual(['move', 'dash', 'move']);
    expect(ara(t.state)).toBe(ara(s) - 8);
    const eski = tur({ ...s, kuralSurumu: V - 1 });
    expect(eski.tipler).toEqual(['move', 'dash']);
    expect(ara(eski.state)).toBe(ara(s) - 4);
  });
  it('parti yapay zekâsı da', () => {
    const s0 = sahne(satirlar(), dev({ side: 'party', ownerId: 'p1', attacks: [], weaponOptions: [sword] }), [kahraman({ side: 'enemies', ownerId: undefined, attacks: [pence], weaponOptions: [] })], { B: o(14, 3), A: o(1, 3) });
    const t = tur(s0);
    expect(t.tipler).toEqual(['move', 'dash', 'move']);
    expect(ara(t.state)).toBe(ara(s0) - 8);
  });
  it('3 ft ızgarada da: iki yürüyüşlük yol', () => {
    const s = sahne(satirlar([], 25, 12), dev(), [kahraman()], { B: o(24, 5), A: o(1, 5) }, V, 'uc-ft-ornek');
    expect(s.hexFeet).toBe(3);
    const t = tur(s);
    expect(t.tipler).toEqual(['move', 'dash', 'move']);
    expect(ara(t.state)).toBe(ara(s) - 2 * speedHexes(c(s, 'B'), s));
  });
  it('ek hareketle düşmanın yanına varınca durur', () => {
    const t = tur(sahne(satirlar(), dev(), [kahraman()], { B: o(9, 3), A: o(2, 3) }));
    expect(t.tipler).toEqual(['move', 'dash', 'move']);
    expect(ara(t.state)).toBe(1);
  });
  it('engelin arkasındaki düşmana yol mesafesiyle dolaşır', () => {
    const duvar = satirlar([[7, 1, 's'], [7, 2, 's'], [7, 3, 's'], [7, 4, 's'], [7, 5, 's'], [7, 6, 's']]);
    const t = tur(sahne(duvar, dev(), [kahraman()], { B: o(9, 4), A: o(2, 4) }));
    expect(t.tipler).toEqual(['move', 'dash', 'move']);
    // İlk yürüyüş üstteki geçide, ek hareket duvarın öte yanına.
    expect((c(t.state, 'B').pos as Offset).col).toBeLessThan(7);
  });
});

describe('gereksiz Dash yok', () => {
  it('yürüyerek yetişebilen Dash yapmaz, vurur', () => {
    const t = tur(sahne(satirlar(), dev(), [kahraman()], { B: o(6, 3), A: o(2, 3) }));
    expect(t.tipler[0]).toBe('move');
    expect(['monster_attack', 'shove']).toContain(t.tipler[1]);
    expect(t.tipler).not.toContain('dash');
  });
  it('hızı 0 olan Dash yapmaz', () => {
    expect(tur(sahne(satirlar(), dev({ speed: 0 }), [kahraman()], { B: o(12, 3), A: o(2, 3) })).tipler).not.toContain('dash');
    const tutulmus = sahne(satirlar(), dev({ conditions: ['Restrained'] }), [kahraman()], { B: o(12, 3), A: o(2, 3) });
    expect(speedHexes(c(tutulmus, 'B'), tutulmus)).toBe(0);
    expect(tur(tutulmus).tipler).not.toContain('dash');
  });
});

describe('ek hareket yürüyüşün kurallarıyla', () => {
  it('ek yürüyüş lavın içinden geçmez, çevresinden dolaşır', () => {
    const lav = satirlar([[5, 2, '~'], [5, 3, '~'], [5, 4, '~'], [4, 3, '~']]);
    const t = tur(sahne(lav, dev(), [kahraman()], { B: o(10, 3), A: o(1, 3) }));
    expect(t.tipler).toEqual(['move', 'dash', 'move']);
    const yol = t.events.flatMap((e) => (e.type === 'moved' ? e.path : []));
    expect(yol.some((h) => (lav[h.row] as string)[h.col] === '~')).toBe(false);
  });
  it('menzilli yaratık düşmanın yanına koşmaz: menzilinde, hattı açık ilk yerde durur', () => {
    const okcu = dev({ attacks: [{ ...pence, name: 'Shortbow', damageDice: '1d6+4', ranged: true, reachFt: undefined, range: [20, 60] as [number, number] }] });
    const duvar = satirlar([[7, 0, 's'], [7, 1, 's'], [7, 2, 's'], [7, 3, 's'], [7, 4, 's'], [7, 5, 's']]);
    const s = sahne(duvar, okcu, [kahraman({ weaponOptions: [yay] })], { B: o(13, 1), A: o(2, 1) });
    const t = tur(s);
    expect(t.tipler).toContain('dash');
    expect(ara(t.state)).toBeGreaterThan(1);
  });
  it('düşmandan uzaklaşarak koşan ek hareketini yaklaşmaya harcamaz', () => {
    const s = sahne(satirlar(), dev(), [kahraman()], { B: o(12, 3), A: o(2, 3) });
    const b = c(s, 'B');
    const kosmus = (iz: Offset): BattleState => ({ ...s, combatants: { ...s.combatants, B: { ...b, movementUsed: 4, turIzi: [{ ...iz, ft: 0 }], economy: { ...b.economy, action: true, dashes: 1, dashFt: 20 } } } });
    expect(chooseEnemyCommand(kosmus(o(8, 3))).type).toBe('end_turn');
    expect(chooseEnemyCommand(kosmus(o(14, 3))).type).toBe('move');
  });
  it('saldırdıktan sonra (bonus eylemle koşmuşsa) ek hareketle yaklaşmaz', () => {
    const s = sahne(satirlar(), dev(), [kahraman()], { B: o(12, 3), A: o(2, 3) });
    const b = c(s, 'B');
    const e = { ...b.economy, action: true, bonus: true, dashes: 1, dashFt: 20, lastTargetId: 'A' };
    expect(chooseEnemyCommand({ ...s, combatants: { ...s.combatants, B: { ...b, movementUsed: 4, economy: e } } }).type).toBe('end_turn');
  });
});
