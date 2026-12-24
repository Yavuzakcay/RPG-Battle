/** `bestAim`in hızlı yön taraması (koni, çizgi, küp, küre) eski taramayla (her yönde `pickArea`) aynı yönü ve sayıları verir. */
import { beforeAll, expect, it } from 'vitest';
import { kagitSheet, sheetFoeCombatant } from '../app/sheetFoe';
import { createMapBattle } from '../app/setup';
import { partyAt, SCENARIOS, seeded } from '../sim/balance';
import { combatantFromSheet } from './create';
import { bestAim } from './areaAttack';
import { terrainAt } from './movement';
import type { BattleState, Combatant } from './types';

let base: BattleState;
beforeAll(() => {
  const sc = SCENARIOS.find((s) => s.id === 'col')!;
  base = createMapBattle([...partyAt(20, 'boss-hedef-buyulu').map((x, i) => combatantFromSheet(x, { id: `pc${i + 1}`, ownerId: `p${i}` })),
    sheetFoeCombatant(kagitSheet('kagit:malek-ak')!, { id: 'B' })], { ...sc.map!, mirrored: false }, seeded(1)).state;
});
it.each([[30, 'enemies'], [60, 'all'], [15, 'all']] as const)('%i ft koni, hedef %s: rastgele yerleşimlerde aynı sonuç', (sizeFt, targets) => {
  const rng = seeded(sizeFt);
  const rows = base.map!.tiles.length, cols = base.map!.tiles[0]!.length;
  let bulunan = 0;
  for (let i = 0; i < 12; i++) {
    const combatants: Record<string, Combatant> = {};
    const alan = 6 + Math.floor(rng() * 14);
    for (const c of Object.values(base.combatants)) {
      let pos = c.pos!;
      for (let k = 0; k < 40; k++) { const h = { col: Math.min(cols - 1, 3 + Math.floor(rng() * alan)), row: Math.min(rows - 1, 3 + Math.floor(rng() * alan)) }; if (!terrainAt(base, h).blocksSight) { pos = h; break; } }
      combatants[c.id] = { ...c, pos, side: c.id === 'pc3' && i % 3 === 0 ? 'enemies' : c.side };
    }
    const s = { ...base, combatants };
    const spec = { shape: 'cone', sizeFt, origin: 'self', targets } as const;
    for (const id of ['B', 'pc1']) {
      const a = combatants[id]!;
      const sees = (c: Combatant) => c.id !== 'pc2' || i % 2 === 0;
      const yeni = bestAim(s, a, spec, 0, sees);
      expect(yeni).toEqual(bestAim(s, a, spec, 0, sees, { eski: true }));
      if (yeni?.foes) bulunan++;
    }
  }
  expect(bulunan).toBeGreaterThan(3);
}, 60_000);

// Görev YZ-HIZ: çizgi, geniş çizgi, küp, küre; çok altıgenli gövde ve ince ızgara; `enAz` (yetmeyen yön null).
it.each([
  ['çizgi', { shape: 'line', sizeFt: 100 }], ['10 ft geniş çizgi', { shape: 'line', sizeFt: 60, widthFt: 10 }], ['küp', { shape: 'cube', sizeFt: 15 }],
  ['küre', { shape: 'sphere', sizeFt: 20 }], ['koni', { shape: 'cone', sizeFt: 60 }],
] as const)('%s: rastgele yerleşimlerde aynı sonuç', (_ad, sekil) => {
  const rng = seeded(sekil.sizeFt);
  const rows = base.map!.tiles.length, cols = base.map!.tiles[0]!.length;
  let bulunan = 0;
  for (let i = 0; i < 12; i++) {
    const combatants: Record<string, Combatant> = {};
    for (const c of Object.values(base.combatants)) {
      let pos = c.pos!;
      for (let k = 0; k < 40; k++) { const h = { col: Math.min(cols - 1, 2 + Math.floor(rng() * 14)), row: Math.min(rows - 1, 2 + Math.floor(rng() * 12)) }; if (!terrainAt(base, h).blocksSight) { pos = h; break; } }
      combatants[c.id] = { ...c, pos, side: c.id === 'pc3' && i % 3 === 0 ? 'enemies' : c.side, size: c.id === 'B' ? (['M', 'L', 'H', 'G'] as const)[i % 4]! : c.size };
    }
    const s: BattleState = { ...base, combatants, ...(i % 4 ? { multiHex: true } : {}), ...(i % 2 ? { hexFeet: 3 } : {}) };
    const spec = { ...sekil, origin: 'self', targets: 'all' } as const;
    for (const id of ['B', 'pc1']) {
      const a = combatants[id]!;
      const harmless = (c: Combatant) => c.id === 'pc4';
      const tam = bestAim(s, a, spec, 0, undefined, { eski: true, harmless });
      expect(bestAim(s, a, spec, 0, undefined, { harmless })).toEqual(tam);
      for (const enAz of [1, 2, 3]) expect(bestAim(s, a, spec, 0, undefined, { harmless, enAz })).toEqual(tam && tam.allies === 0 && tam.foes >= enAz ? tam : null);
      if (tam?.foes) bulunan++;
    }
  }
  expect(bulunan).toBeGreaterThan(3);
}, 60_000);
