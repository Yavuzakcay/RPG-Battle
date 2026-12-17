/**
 * Görev V2-HARITA B (PR-B3, kural sürümü 133): ince (3 ft) ızgara altyapısı. Fikstür `src/map/fixtures/ucFt.ts` (25×12, hexFeet 3):
 * ölçek durumda (yalnız 133+), çok altıgen varsayılan açık, ayak izi (M 3, L 7), hareket bütçesi, erişim, alan geometrisi,
 * kalkma ve koşu maliyeti, alan sınırları, kayıt sürümü 38 ve replay; 132'de aynı harita 5 ft.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { mk, P1 } from './fixtures';
import { execute, replay, startBattle, speedHexes } from './index';
import { bodyOf, gap, isMultiHex } from './body';
import { standUpCost } from './grapple';
import { HEX_V2_VERSION } from './hexV2Surum';
import { areaHexes } from '../rules/area';
import { adjacentFt, areaHexesAt, costHexes, dikeyFtWithin, dikeyHexes, hexesWithin, linearHexesAt, withinFt } from '../rules/hexScale';
import { fireSideHexes } from './walls';
import { conditionAura } from './mind';
import { gargantuanMinGrid } from '../rules/footprint';
import { gargantuanTooBig } from '../app/setup';
import { MAX_GRID, validateMap } from '../map/maps';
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

  it('133: ölçek ve çok altıgen durumda; 132: aynı harita 5 ft (alan yok)', () => {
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
    // YAKINDA-SIFIR Tur 7: 39 (`imza_kurulum` olayı); 38 hâlâ yüklenir.
    expect(SAVE_VERSION).toBeGreaterThanOrEqual(38);
    const back = restoreSession(serializeSession(createSession(state, events)));
    expect(back.ok && back.session.state.hexFeet).toBe(3);
  });

  it('B3 kararları: su azalması alan oranıyla (1 → 3), doku yarıçapı uzunlukla (1 → 5/3)', () => {
    const s = battle().state;
    expect(areaHexesAt(1, s)).toBe(3);
    expect(areaHexesAt(1, null)).toBe(1);
    expect(linearHexesAt(1, s)).toBeCloseTo(5 / 3);
    expect(linearHexesAt(1, null)).toBe(1);
  });

  it('Gargantuan sınırı fiziksel: 5 ft 21×11, 3 ft 35×18; dar 3 ft fikstürde Huge kırpması', () => {
    expect(gargantuanMinGrid(null)).toEqual({ cols: 21, rows: 11 });
    expect(gargantuanMinGrid({ hexFeet: 3 })).toEqual({ cols: 35, rows: 18 });
    const g = [{ monster: { size: 'G' as const } }];
    expect(gargantuanTooBig({ cols: 21, rows: 11 }, g, true)).toBe(false);
    expect(gargantuanTooBig({ cols: 21, rows: 11 }, g, true, 3)).toBe(true);
    expect(gargantuanTooBig({ cols: 34, rows: 18 }, g, true, 3)).toBe(true);
    expect(gargantuanTooBig({ cols: 35, rows: 18 }, g, true, 3)).toBe(false);
    expect(gargantuanTooBig({ cols: 52, rows: 28 }, g, true, 3)).toBe(false);
    expect(battle().state.multiHexMax).toBe('H');
  });

  it('en büyük harita 62×31 (LAV-GOLU-153: Lav Gölü; önce 52×28 = 31×17 @5 ft)', () => {
    expect(MAX_GRID).toEqual({ cols: 62, rows: 31 });
    // Kabul / ret (62×31 geçerli, 63 sütun geçersiz) src/ui/camera.test.ts'te MAX_GRID üzerinden.
  });
});

describe('V2-HARITA-MEKANIK 1B: dikey hareket ve kalan 5 ft varsayımları', () => {
  it('dikey maliyet: 5 ft ızgarada ft / 5 × çarpan, 3 ft ızgarada tam altıgene yukarı; tersi bütçeyi aşmaz', () => {
    expect([dikeyHexes(20, 2, null), dikeyHexes(15, 3, null), dikeyHexes(0, 1, null)]).toEqual([8, 9, 0]);
    const s3 = { hexFeet: 3 };
    expect([dikeyHexes(5, 1, s3), dikeyHexes(5, 2, s3), dikeyHexes(20, 2, s3), dikeyHexes(30, 1, s3)]).toEqual([2, 4, 14, 10]);
    for (const src of [null, s3]) for (const k of [1, 2, 3]) for (let h = 0; h <= 20; h++) {
      const ft = dikeyFtWithin(h, k, src);
      expect(ft % 5).toBe(0);
      expect(dikeyHexes(ft, k, src)).toBeLessThanOrEqual(h);
      expect(dikeyHexes(ft + 5, k, src)).toBeGreaterThan(h);
    }
  });

  const ucan = (ver = HEX_V2_VERSION) => placed(battle(ver, [mk('A', { ownerId: 'p1', size: 'T', fly: 30 }), mk('G', { side: 'enemies' })]).state, { A: H(3), G: H(21) });

  it('uçuş: 30 ft hızla 3 ft ızgarada da en çok 30 ft yükselir (10 altıgen); 35 ft yetmez', () => {
    const s = ucan();
    const r = execute(s, { type: 'vertical_move', actorId: 'A', toFt: 30 }, P1, () => 0.5);
    expect(r.ok && [r.state.combatants.A?.altitudeFt, r.state.combatants.A?.movementUsed]).toEqual([30, 10]);
    expect(execute(s, { type: 'vertical_move', actorId: 'A', toFt: 35 }, P1, () => 0.5).ok).toBe(false);
    const s5 = ucan(HEX_V2_VERSION - 1);
    const r5 = execute(s5, { type: 'vertical_move', actorId: 'A', toFt: 30 }, P1, () => 0.5);
    expect(r5.ok && r5.state.combatants.A?.movementUsed).toBe(6);
  });

  it('birleşik uçuş: çapraz adım altıgen ile 5 ft düzeyin uzunu; toplam tam altıgen', () => {
    const git = (s: BattleState, to: Offset, toFt: number) => { const r = execute(s, { type: 'move', actorId: 'A', to, toFt }, P1, () => 0.5); return r.ok ? r.state.combatants.A?.movementUsed : r.error; };
    // 3 ft: 3 altıgen (9 ft) + 15 ft = üç çapraz adım = 15 ft = 5 altıgen; düz 3 altıgen = 3.
    expect(git(ucan(), H(6), 15)).toBe(5);
    expect(git(ucan(), H(3), 5)).toBe(2);
    expect(git(ucan(), H(6), 0)).toBe(3);
    expect(git(ucan(HEX_V2_VERSION - 1), H(6), 15)).toBe(3);
  });

  it('Paladin aurası 10 ft (3 ft ızgarada 3 altıgen), Wall of Fire yanan yüzü 10 ft', () => {
    const parts = [mk('A', { ownerId: 'p1', size: 'T', traits: ['aura-of-courage'] }), mk('B', { ownerId: 'p1', size: 'T' }), mk('G', { side: 'enemies' })];
    const at = (ver: number, d: number) => conditionAura(placed(battle(ver, parts).state, { A: H(3), B: H(3, 5 + d), G: H(21) }), 'B', 'Frightened');
    expect([at(133, 3), at(133, 4)]).toEqual([true, false]);
    expect([at(132, 2), at(132, 3)]).toEqual([true, false]);
    const yuz = (ver: number) => { const s = ucan(ver); return new Set(fireSideHexes(s, s.combatants.A as Combatant, [H(8, 5)], 'far').map((h) => h.col)); };
    expect(Math.max(...yuz(133))).toBe(11);
    expect(Math.max(...yuz(132))).toBe(10);
  });
});
