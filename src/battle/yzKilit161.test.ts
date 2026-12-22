/**
 * Görev YZ-KILIT-161 (kural sürümü 161, `yzKilit161Surum.ts`): yalnız yapay zekâ.
 * (1) Batık yüzücü turunu art arda `k161.batikBosTur` kez batık ve eylemsiz bitirdiyse tehdit sürse de batık kalmaz (Alphatiny);
 * (2) yaklaşma alanı çok altıgenli düşmanda gövdenin komşularından başlar (Gammanite). 160 ve altı eski davranış.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { mk } from './fixtures';
import { execute, startBattle } from './index';
import { chooseCommand } from './ai';
import { approachField } from './ai/k73a';
import { combatantFromMonster, setDefaultRuleVersion } from './create';
import { CURRENT_RULES } from './ruleVersion';
import { YZ_KILIT161_VERSION, yzKilit161On } from './yzKilit161Surum';
import { syncAuras } from './auras';
import { getMonster } from '../data';
import aiData from '../../data/yapay-zeka.json';
import type { Offset } from '../rules/hex';
import type { AttackOption, BattleState, Combatant } from './types';

const V = YZ_KILIT161_VERSION;
const ESIK = aiData.k161.batikBosTur;
const H = (col: number, row = 3): Offset => ({ col, row });
const GM = { playerId: 'gm', isGm: true };
const of = (s: BattleState, id: string) => s.combatants[id] as Combatant;
const BITE = [{ name: 'Bite', bonus: 5, damageDice: '1d6', damageType: 'piercing', repeat: 1, ranged: false, reachFt: 5, text: 'Bite' }] as never;
const bow: AttackOption = { label: 'Longbow', attackBonus: 6, damage: '1d8+3', damageType: 'piercing', ranged: true, spell: false, range: [150, 600], tag: 'longbow' };
const A = () => mk('A', { ownerId: 'p1', speed: 30, weaponOptions: [bow], hp: 30, maxHp: 30 });
/** Canı kaçış eşiğinin altında (140+ kaçış dalışı) köpekbalığı. */
const SHARK = (p: Partial<Combatant> = {}) => mk('S', { side: 'enemies', monsterId: 'reef-shark', speed: 30, attacks: BITE, hp: 8, maxHp: 30, ...p });
const lake = () => Array.from({ length: 7 }, () => Array.from({ length: 15 }, (_, c) => (c >= 7 ? 'w' : '.')).join(''));

function field(ver: number, shark: Partial<Combatant>, alt?: number): BattleState {
  const parts = [A(), SHARK(shark)];
  const s = startBattle('y161', 'l-kavurucu-s-cak', parts, () => 0.5, { kuralSurumu: ver, map: { id: 'col', variantId: 'gunduz', ruleToggles: { darkness: false, trap: false } } } as never).state;
  const combatants = { ...s.combatants, A: { ...of(s, 'A'), pos: H(3) }, S: { ...of(s, 'S'), pos: H(10), ...(alt ? { altitudeFt: alt } : {}) } };
  const order = ['A', 'S'];
  return syncAuras({ ...s, status: 'active', order, turnIndex: 1, combatants, map: { ...(s.map as NonNullable<BattleState['map']>), tiles: lake(), objects: [] } });
}
const up = { type: 'vertical_move', actorId: 'S', toFt: 0 };
const dive = { type: 'vertical_move', actorId: 'S', toFt: -5 };

afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('YZ-KILIT-161', () => {
  it('161 kapısı', () => {
    expect(yzKilit161On({ kuralSurumu: V })).toBe(true);
    expect(yzKilit161On({ kuralSurumu: V - 1 })).toBe(false);
  });
});

describe('Batık bekleme sayacı (reducer)', () => {
  const ended = (ver: number, p: Partial<Combatant>) => {
    const r = execute(field(ver, p, -5), { type: 'end_turn', actorId: 'S' }, GM, () => 0.5);
    expect(r.ok).toBe(true);
    return of(r.ok ? r.state : field(ver, p, -5), 'S');
  };
  it('161: batık ve eylemsiz biten tur +1; batıkken eylemli tur sıfırlar; 160 sayaç yok', () => {
    expect(ended(V, {}).batikBos).toBe(1);
    expect(ended(V, { batikBos: 1 }).batikBos).toBe(2);
    const acted = { batikBos: 3, economy: { ...SHARK().economy, action: true } };
    expect(ended(V, acted).batikBos).toBeUndefined();
    expect(ended(V - 1, {}).batikBos).toBeUndefined();
  });
  it('161: yüzeyde biten tur sayacı değiştirmez', () => {
    const r = execute(field(V, { batikBos: ESIK }), { type: 'end_turn', actorId: 'S' }, GM, () => 0.5);
    expect(r.ok && of(r.state, 'S').batikBos).toBe(ESIK);
  });
});

describe('Batık yüzücü yapay zekâsı', () => {
  it('161: kaçarak dalmış, art arda eşik kadar boş beklemiş yüzücü yüzeye çıkar; altında ve 160 batık kalır', () => {
    expect(chooseCommand(field(V, { batikBos: ESIK }, -5))).toMatchObject(up);
    expect(chooseCommand(field(V, { batikBos: ESIK - 1 }, -5))).not.toMatchObject(up);
    expect(chooseCommand(field(V - 1, { batikBos: ESIK }, -5))).not.toMatchObject(up);
  });
  it('161: kilidi kırılmış yüzücü yüzeyde yeniden kaçış dalışı yapmaz; sayaçsız ve 160 dalar', () => {
    expect(chooseCommand(field(V, { batikBos: ESIK }))).not.toEqual(dive);
    expect(chooseCommand(field(V, {}))).toEqual(dive);
    expect(chooseCommand(field(V - 1, { batikBos: ESIK }))).toEqual(dive);
  });
});

describe('Yaklaşma alanı çok altıgenli düşmanda gövdeden', () => {
  /** Gargantuan Kara Kadim ve uzakta tek kahraman; çok altıgen açık. */
  function sahne(kuralSurumu: number): BattleState {
    const dragon = { ...combatantFromMonster(getMonster('ancient-black-dragon'), { id: 'D', kuralSurumu }), side: 'enemies' as const };
    const started = startBattle('y161b', 'd-z-zemin', [mk('A', { ownerId: 'p1' }), dragon], () => 0.5, { map: { id: 'col' }, multiHex: true });
    const tiles = Array.from({ length: 11 }, () => '.'.repeat(21));
    const D: Combatant = { ...(started.state.combatants.D as Combatant), pos: { col: 4, row: 5 }, fly: 0, altitudeFt: 0 };
    const Ac: Combatant = { ...(started.state.combatants.A as Combatant), pos: { col: 13, row: 5 } };
    return { ...started.state, kuralSurumu, status: 'active', order: ['A', 'D'], turnIndex: 0,
      map: { ...(started.state.map as NonNullable<BattleState['map']>), tiles }, combatants: { ...started.state.combatants, D, A: Ac } } as BattleState;
  }
  it('161: kahraman Gargantuan ejderhaya yürüme mesafesi bulur; 160 erişilemez sanır', () => {
    const at = (v: number) => { const s = sahne(v); const a = of(s, 'A'); return approachField(s, a, [of(s, 'D')])(a.pos as Offset); };
    expect(Number.isFinite(at(V))).toBe(true);
    expect(at(V - 1)).toBe(Infinity);
  });
});
