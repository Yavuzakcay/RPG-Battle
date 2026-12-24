/** `bestAim`in hızlı koni yolu eski taramayla (her yönde `pickArea`) aynı yönü ve sayıları verir. */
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
