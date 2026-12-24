/**
 * Görev ITME-DUVAR (kural sürümü 178): Shove ve Grapple, yakın dövüş saldırısı gibi, araya giren büyü duvarının ötesine işlemez. 3 ft ızgarada Medium
 * gövde de birkaç altıgendir: gövdeler değerken çapaların arasından duvar geçebilir. Ölçü `checkReach` (5 ft yakın dövüş).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { setVarsayilanIzgara } from '../map/maps';
import { line, type Offset } from '../rules/hex';
import { startBattle } from './create';
import { executeGrapple, executeShove } from './forced';
import { mk, sword } from './fixtures';
import { gap } from './body';
import { adjacentHexes } from '../rules/hexScale';
import { checkReach } from './range';
import { S178_VERSION } from './s178Surum';
import type { BattleState, SpellZone } from './types';

afterEach(() => { setVarsayilanIzgara(1); });
const h = (col: number, row: number): Offset => ({ col, row });

function sahne(v: number, a: Offset, b: Offset, duvar: Offset[], spellId = 'wall-of-force'): BattleState {
  setVarsayilanIzgara(2);
  const parts = [mk('A', { ownerId: 'p1', hp: 50, maxHp: 50, weaponOptions: [sword] }), mk('T', { side: 'enemies', hp: 50, maxHp: 50, saves: { str: -30, dex: -30, con: 0, int: 0, wis: 0, cha: 0 } })];
  const st = startBattle('itme', 'itme', parts.map((p) => ({ ...p, pos: null })), () => 0.5, { kuralSurumu: v, map: { id: 'col', variantId: 'gunduz' } }).state;
  const zone = { id: 'z', spellId, name: 'Duvar', casterId: 'T', side: 'enemies', dc: 15, slotLevel: 5, hexes: duvar } as unknown as SpellZone;
  return { ...st, status: 'active', round: 1, order: ['A', 'T'], turnIndex: 0, map: { ...st.map!, tiles: st.map!.tiles.map((t) => '.'.repeat(t.length)), objects: [], zones: duvar.length ? [zone] : [] },
    combatants: { A: { ...st.combatants.A!, pos: a }, T: { ...st.combatants.T!, pos: b } } };
}
const it_ = (s: BattleState, e: 'push' | 'prone') => executeShove(s, s.combatants.A!, 'T', e, () => 0.5);
const tut = (s: BattleState) => executeGrapple(s, s.combatants.A!, 'T', () => 0.5);
const vurur = (s: BattleState) => checkReach(s, s.combatants.A!, s.combatants.T!, { kind: 'melee', reachFt: 5 });

describe('ITME-DUVAR: aradaki duvar itmeyi ve yakalamayı keser', () => {
  const a = h(12, 6), b = h(10, 5), duvar = line(h(9, 3), h(13, 7));
  it('Wall of Force ve Wall of Stone arada: 178 reddeder (vuruş da reddedilir), 177 aynen', () => {
    for (const id of ['wall-of-force', 'wall-of-stone']) for (const e of ['push', 'prone'] as const) {
      const s = sahne(S178_VERSION, a, b, duvar, id);
      expect(vurur(s)).toMatchObject({ ok: false });
      const r = it_(s, e);
      expect(r.ok ? '' : r.error, `${id} ${e}`).toMatch(/arada Duvar var/);
      expect(it_(sahne(S178_VERSION - 1, a, b, duvar, id), 'prone').ok).toBe(true);
    }
  });
  it('duvar yoksa ya da yandaysa itilir; duvar olmayan alan (Fog Cloud) kesmez', () => {
    for (const s of [sahne(S178_VERSION, a, b, []), sahne(S178_VERSION, a, b, line(h(9, 9), h(13, 9))), sahne(S178_VERSION, a, b, duvar, 'fog-cloud')]) {
      expect(vurur(s)).toMatchObject({ ok: true });
      expect([it_(s, 'push').ok, it_(s, 'prone').ok]).toEqual([true, true]);
    }
  });
  it('yakalama da aynı: büyü duvarı ve taş duvar keser, 177 aynen; duvarsız, yanda ya da siste yakalanır', () => {
    for (const id of ['wall-of-force', 'wall-of-stone']) {
      const r = tut(sahne(S178_VERSION, a, b, duvar, id));
      expect(r.ok ? '' : r.error, id).toMatch(/yakalanamaz: arada Duvar var/);
      expect(tut(sahne(S178_VERSION - 1, a, b, duvar, id)).ok).toBe(true);
    }
    for (const s of [sahne(S178_VERSION, a, b, []), sahne(S178_VERSION, a, b, line(h(9, 9), h(13, 9))), sahne(S178_VERSION, a, b, duvar, 'fog-cloud')]) {
      const r = tut(s);
      expect(r.ok && r.state.combatants.T!.grapple?.by).toBe('A');
    }
  });
  it('değen her konumda, büyü duvarı ve zemin duvarı (s) için: vuruş, itme ve yakalama aynı karar', () => {
    let red = 0, gecen = 0;
    const eksenler = [line(h(9, 3), h(13, 7)), line(h(11, 2), h(11, 9)), line(h(8, 6), h(15, 5)), line(h(13, 3), h(10, 9))];
    for (let c = 9; c <= 15; c += 1) for (let r = 3; r <= 9; r += 1) for (const eksen of eksenler) for (const tur of ['wall-of-force', 'zemin'] as const) {
      const bos = sahne(S178_VERSION, a, h(c, r), []);
      if (gap(bos, bos.combatants.A!, bos.combatants.T!) !== adjacentHexes(bos)) continue;
      const s = tur === 'zemin' ? { ...bos, map: { ...bos.map!, tiles: bos.map!.tiles.map((t, row) => [...t].map((x, col) => (eksen.some((d) => d.col === col && d.row === row) ? 's' : x)).join('')) } }
        : sahne(S178_VERSION, a, h(c, r), eksen);
      const v = vurur(s).ok;
      expect([it_(s, 'prone').ok, tut(s).ok], `${c},${r} ${tur}`).toEqual([v, v]);
      if (v) gecen += 1; else red += 1;
    }
    expect(red).toBeGreaterThan(5);
    expect(gecen).toBeGreaterThan(5);
  });
});
