/**
 * Görev V2-HARITA B (PR-B3, kural sürümü 132): ince (3 ft) ızgara altyapısı. Fikstür `src/map/fixtures/ucFt.ts` (25×12, hexFeet 3):
 * ölçek durumda (yalnız 132+), çok altıgen varsayılan açık, ayak izi (M 3, L 7), hareket bütçesi, erişim, alan geometrisi,
 * kalkma ve koşu maliyeti, alan sınırları, kayıt sürümü 38 ve replay; 131'de aynı harita 5 ft.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { mk, P1 } from './fixtures';
import { execute, replay, startBattle, speedHexes } from './index';
import { bodyOf, gap, isMultiHex } from './body';
import { standUpCost } from './grapple';
import { HEX_V2_VERSION } from './hexV2Surum';
import { areaHexes } from '../rules/area';
import { adjacentFt, areaHexesAt, costHexes, hexesWithin, withinFt } from '../rules/hexScale';
import { validateMap } from '../map/maps';
import { registerFixtureMap, UC_FT } from '../map/fixtures/ucFt';
import { createSession } from '../ui/session';
import { restoreSession, SAVE_VERSION, serializeSession } from '../app/battleSave';
import type { Offset } from '../rules/hex';
import type { BattleState, Combatant } from './types';

const H = (col: number, row = 5): Offset => ({ col, row });

beforeAll(() => registerFixtureMap());

function battle(ver = HEX_V2_VERSION, parts: Combatant[] = [mk('A', { ownerId: 'p1' }), mk('G', { side: 'enemies' })]) {
  return startBattle('b3', 'yeralt-ma-ara', parts, () => 0.5, { kuralSurumu: ver, map: { id: UC_FT.id, variantId: 'varsayilan' } } as never);
}
function placed(s: BattleState, pos: Record<string, Offset>): BattleState {
  const combatants = { ...s.combatants };
  for (const [id, p] of Object.entries(pos)) combatants[id] = { ...(combatants[id] as Combatant), pos: p };
  return { ...s, status: 'active', order: Object.keys(pos), turnIndex: 0, combatants };
}

describe('V2-HARITA B3: 3 ft fikstürü', () => {
  it('fikstür geçerli; desteklenmeyen hexFeet reddedilir', () => {
    expect(validateMap(UC_FT)).toEqual([]);
    expect(validateMap({ ...UC_FT, hexFeet: 4 }).some((e) => e.includes('hexFeet 4'))).toBe(true);
  });

  it('132: ölçek ve çok altıgen durumda; 131: aynı harita 5 ft (alan yok)', () => {
    const s = battle().state;
    expect(s.hexFeet).toBe(3);
    expect(s.multiHex).toBe(true);
    const old = battle(HEX_V2_VERSION - 1).state;
    expect(old.hexFeet).toBeUndefined();
    expect(old.multiHex).toBeUndefined();
  });

  it('ayak izi: Medium 3, Large 7, Tiny 1 altıgen; üçgen bitişik (iki sütun paritesinde)', () => {
    const s = battle().state;
    for (const at of [H(4, 5), H(5, 5)]) {
      const m = bodyOf(s, { size: 'M', pos: at });
      expect(m).toHaveLength(3);
      expect(gap(s, { size: 'T', pos: m[1] as Offset }, { size: 'T', pos: m[2] as Offset })).toBe(1);
    }
    expect(bodyOf(s, { size: 'L', pos: H(6) })).toHaveLength(7);
    expect(isMultiHex(s, { size: 'T' })).toBe(false);
    expect(isMultiHex(s, { size: 'M' })).toBe(true);
  });

  it('hareket bütçesi: 30 ft hız 3 ft ızgarada 10, 5 ft ızgarada 6 altıgen; yürüyüş bütçeyle sınırlı', () => {
    const s = placed(battle().state, { A: H(2), G: H(22) });
    const a = s.combatants.A as Combatant;
    expect(speedHexes(a, s)).toBe(10);
    expect(speedHexes(a, null)).toBe(6);
    expect(execute(s, { type: 'move', actorId: 'A', to: H(10) }, P1, () => 0.5).ok).toBe(true);
    expect(execute(s, { type: 'move', actorId: 'A', to: H(13, 1) }, P1, () => 0.5).ok).toBe(false);
  });

  it('mesafe: 5 ft = 1 altıgen (bitişik), 10 ft = 3, 60 ft = 20; hareket maliyeti 5 ft = 2, 10 ft = 4', () => {
    const s = battle().state;
    expect(adjacentFt(1, s)).toBe(true);
    expect(adjacentFt(2, s)).toBe(false);
    expect(withinFt(3, 10, s)).toBe(true);
    expect(hexesWithin(60, s)).toBe(20);
    expect(costHexes(5, s)).toBe(2);
    expect(costHexes(10, s)).toBe(4);
    expect(costHexes(5, null)).toBe(1);
  });

  it('alan: 20 ft küre yarıçapı 6 altıgen (127), 5 ft ızgarada 4 (61); alan sınırı alan oranıyla', () => {
    const s = battle().state;
    const sphere = { shape: 'sphere', sizeFt: 20, origin: 'point', targets: 'all' } as never;
    const big = { cols: 40, rows: 40 };
    expect(areaHexes(sphere, H(20, 20), H(20, 20), big, s)).toHaveLength(127);
    expect(areaHexes(sphere, H(20, 20), H(20, 20), big, null)).toHaveLength(61);
    expect(areaHexesAt(40, s)).toBe(111);
    expect(areaHexesAt(40, null)).toBe(40);
  });

  it('kalkma hızın yarısı (3 ft ızgarada 30 ft → 5 altıgen)', () => {
    const s = battle().state;
    const a = { ...(s.combatants.A as Combatant), conditions: ['Prone'], srd96: true } as Combatant;
    expect(standUpCost(a, s)).toBe(5);
    expect(standUpCost(a, null)).toBe(3);
  });

  it('replay ve kayıt: başlangıç olayından aynı durum, kayıt sürümü 38 ölçeği taşır', () => {
    const { state, events } = battle();
    expect(replay(events)).toEqual(state);
    expect(SAVE_VERSION).toBe(38);
    const back = restoreSession(serializeSession(createSession(state, events)));
    expect(back.ok && back.session.state.hexFeet).toBe(3);
  });
});
