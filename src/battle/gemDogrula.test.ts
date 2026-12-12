/**
 * Görev GEM-IMZA-DOGRULA (kural sürümü 140, `gemDogrulaSurum.ts`): yüzücü yapay zekâsı menzilli tehditten yalnız kaçarken dalar
 * ve batık kalır (Alphatiny); Omega yutacağı rakibi tutarken kazmaz (yapay zekâ) ve Kadim'in tur sonu zorunlu kazısı işlemez.
 * 139 ve altı eski davranış.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { mk } from './fixtures';
import { execute, startBattle } from './index';
import { chooseCommand } from './ai';
import { setDefaultRuleVersion } from './create';
import { CURRENT_RULES } from './ruleVersion';
import { GEM_DOGRULA_VERSION, gemDogrulaOn } from './gemDogrulaSurum';
import { omegaHolds } from './gemTam2Core';
import { gemImzaAiCommand } from './gemImza';
import { gemFxId, GEM_IMZA_ID } from './gemImzaCore';
import { syncAuras } from './auras';
import type { Offset } from '../rules/hex';
import type { AttackOption, BattleState, Combatant, Command } from './types';

const V = GEM_DOGRULA_VERSION;
const H = (col: number, row = 3): Offset => ({ col, row });
const GM = { playerId: 'gm', isGm: true };
const of = (s: BattleState, id: string) => s.combatants[id] as Combatant;
const BITE = [{ name: 'Bite', bonus: 5, damageDice: '1d6', damageType: 'piercing', repeat: 1, ranged: false, reachFt: 5, text: 'Bite' }] as never;
const bow: AttackOption = { label: 'Longbow', attackBonus: 6, damage: '1d8+3', damageType: 'piercing', ranged: true, spell: false, range: [150, 600], tag: 'longbow' };
const A = (p: Partial<Combatant> = {}) => mk('A', { ownerId: 'p1', speed: 30, weaponOptions: [bow], hp: 30, maxHp: 30, ...p });
const SHARK = (p: Partial<Combatant> = {}) => mk('S', { side: 'enemies', monsterId: 'reef-shark', speed: 30, attacks: BITE, hp: 30, maxHp: 30, ...p });
const lake = () => Array.from({ length: 7 }, () => Array.from({ length: 15 }, (_, c) => (c >= 7 ? 'w' : '.')).join(''));
const ground = () => Array.from({ length: 7 }, () => '.'.repeat(15));

function field(ver: number, parts: Combatant[], pos: Record<string, [Offset, number?]>, tiles: string[], turn: string): BattleState {
  const s = startBattle('g140', 'l-kavurucu-s-cak', parts, () => 0.5, { kuralSurumu: ver, map: { id: 'col', variantId: 'gunduz', ruleToggles: { darkness: false, trap: false } } } as never).state;
  const combatants = { ...s.combatants };
  for (const [id, [p, alt]] of Object.entries(pos)) combatants[id] = { ...(combatants[id] as Combatant), pos: p, ...(alt ? { altitudeFt: alt } : {}) };
  const order = parts.map((c) => c.id);
  return syncAuras({ ...s, status: 'active', order, turnIndex: order.indexOf(turn), combatants, map: { ...(s.map as NonNullable<BattleState['map']>), tiles, objects: [] } });
}
const dive = { type: 'vertical_move', actorId: 'S', toFt: -5 };

afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('GEM-IMZA-DOGRULA: sürüm', () => {
  it('140 kapısı', () => {
    expect(gemDogrulaOn({ kuralSurumu: V })).toBe(true);
    expect(gemDogrulaOn({ kuralSurumu: V - 1 })).toBe(false);
  });
});

describe('Yüzücü yapay zekâsı (Alfa)', () => {
  it('140: canı yüksek yüzücü kıyıdaki okçudan kaçınmak için dalmaz; canı yarıda dalar; 139 her zaman dalar', () => {
    const s = (ver: number, hp: number) => field(ver, [A(), SHARK({ hp })], { A: [H(3)], S: [H(10)] }, lake(), 'S');
    expect(chooseCommand(s(V, 30))).not.toEqual(dive);
    expect(chooseCommand(s(V, 15))).toEqual(dive);
    expect(chooseCommand(s(V - 1, 30))).toEqual(dive);
  });
  it('140: batık, saldıramayan, canı yüksek yüzücü tehdit sürerken yüzeye çıkar; 139 batık kalır', () => {
    const s = (ver: number) => field(ver, [A(), SHARK()], { A: [H(3)], S: [H(10), -5] }, lake(), 'S');
    expect(chooseCommand(s(V))).toMatchObject({ type: 'vertical_move', actorId: 'S', toFt: 0 });
    expect(chooseCommand(s(V - 1))).not.toMatchObject({ type: 'vertical_move', toFt: 0 });
  });
});

describe('Omega Swallow: tutarken kazmaz', () => {
  const sword = { label: 'Longsword', attackBonus: 30, damage: '1d8+4', damageType: 'slashing', ranged: false, spell: false, tag: 'longsword' } as never;
  const DRAGON = (id: string) => mk('D', { side: 'enemies', monsterId: id, attacks: BITE, hp: 400, maxHp: 400, size: 'L' } as Partial<Combatant>);
  const PC = () => mk('F', { ownerId: 'p1', weaponOptions: [sword], hp: 300, maxHp: 300 });
  const held = (ver: number, id: string) => {
    const s = field(ver, [DRAGON(id), PC()], { D: [H(8)], F: [H(7)] }, ground(), 'D');
    return { ...s, combatants: { ...s.combatants, F: { ...of(s, 'F'), grapple: { by: 'D', escapeDc: 20, restrained: false }, conditions: ['Grappled'] } } } as BattleState;
  };
  it('omegaHolds: yalnız Swallow evresi (Genç+), boyutu sığan, canlı rakip', () => {
    expect(omegaHolds(held(V, 'omegadrake'), of(held(V, 'omegadrake'), 'D'))).toBe(true);
    expect(omegaHolds(held(V, 'omeglet'), of(held(V, 'omeglet'), 'D'))).toBe(false);
    // Genç: yalnız Small ve altı (Medium rakip sığmaz).
    expect(omegaHolds(held(V, 'omegyr'), of(held(V, 'omegyr'), 'D'))).toBe(false);
    const down = held(V, 'omegadrake');
    expect(omegaHolds({ ...down, combatants: { ...down.combatants, F: { ...of(down, 'F'), hp: 0 } } }, of(down, 'D'))).toBe(false);
  });
  it('140: imza yapay zekâsı tutarken kazmaz (eylemi kullanılmış olsa da); 139 kazar', () => {
    const used = (s: BattleState) => ({ ...s, combatants: { ...s.combatants, D: { ...of(s, 'D'), economy: { ...of(s, 'D').economy, action: true } } } }) as BattleState;
    const okAll = () => true;
    expect(gemImzaAiCommand(used(held(V, 'omegadrake')), of(used(held(V, 'omegadrake')), 'D'), okAll)).toBeNull();
    expect(gemImzaAiCommand(used(held(V - 1, 'omegadrake')), of(used(held(V - 1, 'omegadrake')), 'D'), okAll)).toMatchObject({ abilityId: GEM_IMZA_ID });
  });
  it('140: Kadim tutarken tur sonunda kendiliğinden kazmaz; 139 kazar', () => {
    const end: Command = { type: 'end_turn', actorId: 'D' };
    const dug = (ver: number) => {
      const r = execute(held(ver, 'omegawyrm'), end, GM, () => 0.5);
      if (!r.ok) throw new Error(r.error);
      return !!of(r.state, 'D').burrowed || !!of(r.state, 'D').effects?.some((e) => e.id === gemFxId('sig', 'D'));
    };
    expect(dug(V)).toBe(false);
    expect(dug(V - 1)).toBe(true);
  });
});
