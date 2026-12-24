/**
 * Görev SIPER-GIZLEN (188+): gizlenme yeri harita listesine bağlı değil: Game Master seçicisindeki her 3 ft haritanın her varyantında,
 * düşman kendi başlangıç bölgesindeyken en az bir siperli gizlenme altıgeni var (`hide.adjacentTo`'su olmayan Lav Gölü, Malek
 * kraterleri ve Lav Salonu dahil).
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { startBattle } from '../battle/create';
import { mk } from '../battle/fixtures';
import { bodyFitProblem, terrainAt } from '../battle/movement';
import { gizlenBaglami, hideCheck, hideSpot } from '../battle/stealth';
import type { BattleState, Combatant } from '../battle/types';
import { getMap, maps, pickerVisible, setVarsayilanIzgara, type BattleMap } from './maps';

beforeAll(() => setVarsayilanIzgara(2));
afterAll(() => setVarsayilanIzgara(1));

const haritalar = () => maps.filter((m) => pickerVisible(m) && m.hexFeet === 3);
/** Düşman, başlangıç bölgesinin ortasındaki altıgende (gecede de görsün diye karanlık görüşlü); partiden biri sorulan yerde. */
function sahne(m: BattleMap, variantId: string, surum?: number): BattleState {
  const { state } = startBattle('s', 'd-z-zemin', [mk('A'), mk('B', { side: 'enemies', darkvision: 300 })], () => 0.5, { map: { id: m.id, variantId }, ...(surum ? { kuralSurumu: surum } : {}) });
  const b = state.combatants.B as Combatant;
  const uygun = getMap(m.id, { variantId }).startZones.enemies.filter((h) => terrainAt(state, h).movement !== 'blocked' && !bodyFitProblem(state, b, h));
  return { ...state, status: 'active', groups: undefined, combatants: { A: { ...(state.combatants.A as Combatant), pos: { col: 0, row: 0 } }, B: { ...b, pos: uygun[Math.floor(uygun.length / 2)] ?? null } } };
}

describe('SIPER-GIZLEN: her 3 ft haritada siperli gizlenme yeri', () => {
  it('bütün varyantlar', () => {
    const eksik: string[] = [];
    let sayi = 0;
    for (const m of haritalar()) for (const v of m.variants) {
      const s = sahne(m, v.id);
      const a = s.combatants.A as Combatant;
      expect([m.id, !!s.combatants.B?.pos, s.hexFeet]).toEqual([m.id, true, 3]);
      const bag = gizlenBaglami(s, a);
      sayi++;
      const var_ = s.map!.tiles.some((r, row) => [...r].some((_, col) => {
        const at = { col, row };
        return terrainAt(s, at).movement !== 'blocked' && !bodyFitProblem(s, a, at) && hideCheck(s, a, at, bag).spot?.tur === 'siper' && hideCheck(s, a, at, bag).ok;
      }));
      if (!var_) eksik.push(`${m.id}/${v.id}`);
    }
    expect(sayi).toBeGreaterThan(40);
    expect(eksik).toEqual([]);
  });
  it('187\'de hiç gizlenme yeri olmayan haritalar artık dahil', () => {
    const hic = haritalar().filter((m) => { const s = sahne(m, m.variants[0]!.id); return !s.map!.tiles.some((r, row) => [...r].some((_, col) => hideSpot(s, { col, row }) !== null)); }).map((m) => m.id);
    expect(hic).toEqual(expect.arrayContaining(['malek-kizil', 'malek-kara', 'derinlikler-lav-salonu', 'volkan']));
  });
});
