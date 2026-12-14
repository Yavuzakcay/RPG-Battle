/** Görev V2-HARITA-MEKANIK: hızlı hareket menzili (ortak adım maliyeti + tek arama) her altıgeni ayrı denemekle aynı sonucu verir. */
import { afterAll, describe, expect, it } from 'vitest';
import { getMonster } from '../data';
import { createMapBattle, planParticipants } from '../app/setup';
import { demoCharacters } from '../screens/fixtures';
import { execute } from '../battle';
import { kenarsiz } from '../battle/darKenar';
import { setVarsayilanIzgara } from '../map/maps';
import { seeded } from '../sim/balance';
import { contextFor, dispatch } from './session';
import { allHexes, movableHexes } from './mapView';

afterAll(() => setVarsayilanIzgara(1));
describe('hareket menzili', () => {
  it.each([['orman-ork-kampi', 1], ['dungeon', 1], ['dag-kopru', 2], ['volkan', 1]] as const)('%s (ızgara %s): tek tek denemekle aynı', (mapId, izgara) => {
    setVarsayilanIzgara(izgara);
    const plan = { party: demoCharacters().slice(0, 2).map((c) => ({ id: c.id, sheet: c.sheet })), enemies: [{ monster: getMonster('wolf'), count: 1 }, { monster: getMonster('giant-spider'), count: 1 }], mapId };
    const rng = seeded(3);
    let s = dispatch(createMapBattle(planParticipants(plan as never), plan as never, rng), { type: 'start_battle' }, rng);
    for (let i = 0; i < (izgara === 2 ? 1 : 3); i++) {
      const id = s.state.order[s.state.turnIndex] as string;
      const size = { cols: s.state.map!.tiles[0]!.length, rows: s.state.map!.tiles.length };
      const deneme = kenarsiz(s.state, id), tek = new Map<string, number>();
      for (const h of allHexes(size)) {
        // Taze durum nesnesi: ortak bellek kullanılmaz.
        const r = execute({ ...deneme }, { type: 'move', actorId: id, to: h }, contextFor(deneme, id), () => 0.5);
        const ev = r.ok ? r.events[0] : undefined, last = ev?.type === 'moved' ? ev.path.at(-1) : undefined;
        if (ev?.type === 'moved' && last?.col === h.col && last.row === h.row) tek.set(`${h.col},${h.row}`, ev.cost);
      }
      expect([...movableHexes(s.state, id)]).toEqual([...tek]);
      s = dispatch(s, { type: 'end_turn', actorId: id }, rng);
    }
  }, 120_000);
});
