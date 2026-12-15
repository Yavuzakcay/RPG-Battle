/** DUSMUS-GOSTER (yalnız görünüm): uçurumun dibindeki yaratık tanınır; uçan, tutunan, yarıktaki ve yukarıdaki değil. */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mk } from '../battle/fixtures';
import { execute, startBattle } from '../battle';
import { setVarsayilanIzgara } from '../map/maps';
import { P1 } from '../battle/fixtures';
import type { BattleState, Combatant } from '../battle/types';
import { ucurumDibi } from './ucurumDibi';

beforeAll(() => setVarsayilanIzgara(2));
afterAll(() => setVarsayilanIzgara(1));

const savas = (a: Partial<Combatant>, v?: number): BattleState => {
  const st = startBattle('dip', 'dag', [mk('A', { ownerId: 'p1', hp: 90, maxHp: 90, skills: {} }), mk('B', { side: 'enemies' })], () => 0.5, { map: { id: 'dag-kopru' }, ...(v ? { kuralSurumu: v } : {}) }).state;
  return { ...st, status: 'active', order: ['A', 'B'], turnIndex: 0, combatants: { ...st.combatants, A: { ...st.combatants.A!, ...a }, B: { ...st.combatants.B!, pos: { col: 2, row: 2 } } } } as BattleState;
};
const dip = (s: BattleState) => ucurumDibi(s, s.combatants.A!);
const UCURUM = { col: 24, row: 10 };

describe('uçurumun dibi', () => {
  it('uçurum altıgenindeki yaratık 30 ft aşağıda; düz zemindeki, uçan ve tutunan değil', () => {
    expect(dip(savas({ pos: UCURUM }))).toBe(30);
    expect(dip(savas({ pos: { col: 5, row: 8 } }))).toBeNull();
    expect(dip(savas({ pos: UCURUM, fly: 12, altitudeFt: 10 }))).toBeNull();
    expect(dip(savas({ pos: UCURUM, altitudeFt: 15, climbing: true } as Partial<Combatant>))).toBeNull();
    expect(dip(savas({ pos: UCURUM, altitudeFt: -20 }))).toBeNull();
    expect(dip(savas({ pos: null }))).toBeNull();
  });
  it('v1 haritada da (kenar verisi yok, uçurum 30 ft)', () => {
    const s = savas({ pos: null }, 144);
    const row = s.map!.tiles.findIndex((r) => r.includes('u')), col = s.map!.tiles[row]!.indexOf('u');
    expect(dip({ ...s, combatants: { ...s.combatants, A: { ...s.combatants.A!, pos: { col, row } } } })).toBe(30);
  });
  it('dar kenardan düşen motor sonucunda dipte', () => {
    const s = savas({ pos: { col: 26, row: 9 }, size: 'T' });
    const r = execute(s, { type: 'move', actorId: 'A', to: { col: 25, row: 9 } }, P1, () => 0.01);
    if (!r.ok) throw new Error(r.error);
    expect(r.events.some((e) => e.type === 'map_effect' && e.rule === 'fall')).toBe(true);
    expect(dip(r.state)).toBe(30);
  });
});
