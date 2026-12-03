import { afterEach, describe, it, expect } from 'vitest';
import registry from '../../data/kagit-dusmanlar.json';
import katalog from '../../data/items-katalog.json';
import { combatantFromSheet, execute, setDefaultRuleVersion, startBattle } from './index';
import { CURRENT_RULES } from './ruleVersion';
import type { CharacterSheet } from '../rules/stats';
import type { BattleState, Combatant, Command } from './index';
import type { Offset } from '../rules/hex';
import { GM, P1, dice, mk, scripted } from './fixtures';
import { immuneToAll, withoutLr } from './effectDice';
import { expectedTurns, nativeOverUpcast, spellSure } from './ai/evaluate';
import type { Scored } from './ai/evaluate';

// Görev MORA-GUC-BAGLA B2–B3 (kural sürümü 119).
const o = (col: number, row: number): Offset => ({ col, row });
function field(parts: Combatant[], positions: Record<string, Offset>, ver: number): BattleState {
  const { state } = startBattle('a', 'd-z-zemin', parts, scripted(...parts.map((_, i) => [20, 20 - i] as [number, number])), {
    map: { id: 'ada', variantId: 'gunes' },
  });
  const combatants = { ...state.combatants };
  for (const [id, pos] of Object.entries(positions)) combatants[id] = { ...(combatants[id] as Combatant), pos };
  const tiles = Array.from({ length: 7 }, () => '.'.repeat(15));
  return { ...state, status: 'active', combatants, kuralSurumu: ver, map: { ...(state.map as NonNullable<BattleState['map']>), tiles } };
}
const wizard = () => mk('W', {
  ownerId: 'p1', level: 5, spellMod: 4, spellSaveDc: 15, spellAttack: 7, spellNames: ['Fireball'],
  spellSlots: [4, 3, 2, 0, 0, 0, 0, 0, 0], hp: 60, maxHp: 60,
});
const boss = (p: Partial<Combatant>) => mk('B', { side: 'enemies', hp: 200, maxHp: 200, resources: { legendaryResistance: 3 }, ...p });
const fireball = (s: BattleState) => {
  const r = execute(s, { type: 'cast_spell', actorId: 'W', spellName: 'Fireball', targetHex: o(12, 3) } as Command, P1,
    scripted(...dice(6, 3, 3, 3, 3, 3, 3, 3, 3), ...dice(20, 5)));
  if (!r.ok) throw new Error(r.error);
  return r;
};
const lrLeft = (r: ReturnType<typeof fireball>) => (r.ok ? r.state.combatants.B?.resources?.legendaryResistance : undefined);

describe('B3: sonuçsuz başarısız save\'de Legendary Resistance harcanmaz (119+)', () => {
  it('ateşe bağışık boss Fireball\'da: 119 harcamaz, 118 harcar', () => {
    const mkS = (v: number) => field([wizard(), boss({ immunities: ['fire'] })], { W: o(2, 3), B: o(12, 3) }, v);
    expect(lrLeft(fireball(mkS(119)))).toBe(3);
    expect(lrLeft(fireball(mkS(118)))).toBe(2);
  });
  it('bağışık değilse 119\'da da harcar', () => {
    const s = field([wizard(), boss({})], { W: o(2, 3), B: o(12, 3) }, 119);
    expect(lrLeft(fireball(s))).toBe(2);
  });
  it('withoutLr / immuneToAll', () => {
    const lr = { reroll: 'success', resource: 'legendaryResistance' } as never;
    const other = { sides: 4 } as never;
    expect(withoutLr([lr, other], true)).toEqual([other]);
    expect(withoutLr([lr, other], false)).toEqual([lr, other]);
    const prof = { resistances: [], immunities: ['fire'], vulnerabilities: [] } as never;
    expect(immuneToAll(prof, ['fire'], true)).toBe(true);
    expect(immuneToAll(prof, ['fire', 'cold'], true)).toBe(false);
    expect(immuneToAll(prof, [], false)).toBe(true);
  });
});

describe('B2: yukarı yuva yerine yuvanın kendi büyüsü (119+)', () => {
  const sc = (spellName: string, slot: number, score: number) =>
    ({ cmd: { type: 'cast_spell', actorId: 'W', spellName }, score, parts: {}, preview: { spent: { slots: [slot] } } }) as unknown as Scored;
  it('benzer puanlı yuva büyüsü yukarı yuvalı düşük büyünün önüne geçer', () => {
    const up = sc('Magic Missile', 2, 10), nat = sc('Hold Person', 2, 9);
    nativeOverUpcast([up, nat]);
    expect(up.score).toBeLessThan(nat.score);
    expect(up.parts.yukariSlot).toBeLessThan(0);
  });
  it('yukarı yuvalı aday belirgin üstünse dokunulmaz', () => {
    const up = sc('Magic Missile', 2, 20), nat = sc('Hold Person', 2, 9);
    nativeOverUpcast([up, nat]);
    expect(up.score).toBe(20);
  });
  it('tekrar kurtulmalı etki beklenen turu kısaltır, süre tavanlı', () => {
    expect(expectedTurns({ n: 4, repeat: false, breaks: false }, 0.5)).toBeGreaterThan(expectedTurns({ n: 4, repeat: true, breaks: false }, 0.5));
    expect(expectedTurns({ n: 1, repeat: true, breaks: false }, 0.9)).toBe(1);
  });
  it('spellSure yalnız 119+', () => {
    const cmd = { type: 'cast_spell', actorId: 'W', spellName: 'Hold Person' } as Command;
    const s = field([wizard(), boss({})], { W: o(2, 3), B: o(12, 3) }, 118);
    expect(spellSure(s, cmd)).toBeNull();
    const t = spellSure({ ...s, kuralSurumu: 119 }, cmd);
    expect(t?.repeat).toBe(true);
    expect(t?.n).toBeGreaterThanOrEqual(1);
  });
});

describe('B4: Filakteri Sarkacı Korku Beslemesi (paket.s119)', () => {
  const K = (registry as unknown as { kagitlar: Record<string, { sheet: CharacterSheet }> }).kagitlar;
  const PEND = (katalog as unknown as { esyalar: Array<{ id: string; name: string }> }).esyalar.find((i) => i.id === 'abandoned-phylactery-pendulum')!.name;
  const sheet = Object.values(K).find((k) => k.sheet.itemNames.includes(PEND))!.sheet;
  afterEach(() => setDefaultRuleVersion(CURRENT_RULES));
  const run = (ver: number, frightened: boolean, at: Offset) => {
    setDefaultRuleVersion(ver);
    const M = combatantFromSheet(sheet, { id: 'M', ownerId: '', side: 'enemies' });
    const E = mk('E', { ownerId: 'p1', hp: 60, maxHp: 60, conditions: frightened ? ['Frightened'] : [] });
    const { state } = startBattle('b', 'd-z-zemin', [M, E].map((c) => ({ ...c, initiativeBonus: 0 })), () => 0.5, { map: { id: 'kale' } });
    const combatants = { ...state.combatants, M: { ...state.combatants.M!, pos: o(2, 5) }, E: { ...state.combatants.E!, pos: at } };
    const map = { ...(state.map as NonNullable<BattleState['map']>), tiles: Array.from({ length: 11 }, () => '.'.repeat(21)), objects: [], zones: [] };
    const s: BattleState = { ...state, status: 'active', order: ['M', 'E'], turnIndex: 0, combatants, map, kuralSurumu: ver };
    const r = execute(s, { type: 'end_turn', actorId: 'M' }, GM, () => 0.5);
    if (!r.ok) throw new Error(r.error);
    return JSON.stringify(r.events).includes('Korku Beslemesi');
  };
  it('119: 60 ft içindeki Frightened düşman tur başında hasar alır; korkmamış ya da uzak olan almaz; 118\'de yok', () => {
    expect(run(119, true, o(12, 5))).toBe(true);
    expect(run(119, false, o(12, 5))).toBe(false);
    expect(run(119, true, o(16, 5))).toBe(false);
    expect(run(118, true, o(12, 5))).toBe(false);
  });
});
