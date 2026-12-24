/**
 * Görev ITME-DUVAR (kural sürümü 178): Shove, yakın dövüş saldırısı gibi, araya giren büyü duvarının ötesine işlemez. 3 ft ızgarada Medium
 * gövde de birkaç altıgendir: gövdeler değerken çapaların arasından duvar geçebilir. Ölçü `checkReach` (5 ft yakın dövüş).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { setVarsayilanIzgara } from '../map/maps';
import { line, type Offset } from '../rules/hex';
import { startBattle } from './create';
import { executeShove } from './forced';
import { mk, sword } from './fixtures';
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
const vurur = (s: BattleState) => checkReach(s, s.combatants.A!, s.combatants.T!, { kind: 'melee', reachFt: 5 });

describe('ITME-DUVAR: aradaki duvar itmeyi keser', () => {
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
});
