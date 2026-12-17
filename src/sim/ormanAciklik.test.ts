/**
 * Görev ORMAN-ACIKLIK: Kadim Yeşil (Gargantuan) satırı v2 Orman Açıklığı'nda (41×21, 3 ft, çok altıgen açık; gündüz + gece aynı
 * ızgara): ejderha tam gövdeyle (37 altıgen) yerleşir, başlangıçta kimse bitişik değil ve iki taraf yürüyerek birbirine ulaşır.
 * Senaryonun 1/3/5. seviye listeleri Patika'nınki (ortam listesi `monster-ortamlari.json`'da).
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import boss from '../../data/sim-boss.json';
import { haritaOf, setVarsayilanIzgara } from '../map/maps';
import { bodyAt, bodyOf } from '../battle/body';
import { moveCostFn } from '../battle/movement';
import { footprintDistance } from '../rules/footprint';
import { neighbors, type Offset } from '../rules/hex';
import type { BattleState, Combatant } from '../battle/types';
import { SCENARIOS, seeded, setPartyKind, setupBattle } from './balance';

beforeAll(() => { setVarsayilanIzgara(2); setPartyKind('k18-fighter'); });
afterAll(() => { setVarsayilanIzgara(1); setPartyKind('standart'); });

type Satir = { id: string; senaryo: string; seviye: number; normal: Record<string, number> };
const satir = (id: string): Satir => (boss.bosslar as unknown as Satir[]).find((b) => b.id === id)!;

function kur(tohum: number): BattleState {
  const b = satir('ancient-green-dragon');
  const base = SCENARIOS.find((s) => s.id === b.senaryo)!;
  return setupBattle({ ...base, byLevel: { ...base.byLevel, [b.seviye]: b.normal } }, seeded(tohum), b.seviye);
}
function erisilen(s: BattleState, c: Combatant): Offset[] {
  const cost = moveCostFn(s, c);
  const { cols, rows } = { cols: s.map!.tiles[0]!.length, rows: s.map!.tiles.length };
  const seen = new Set([`${c.pos!.col},${c.pos!.row}`]), out: Offset[] = [c.pos!], q: Offset[] = [c.pos!];
  while (q.length) {
    const h = q.shift()!;
    for (const n of neighbors(h, { cols, rows })) {
      const k = `${n.col},${n.row}`;
      if (seen.has(k) || cost(n, h) === null) continue;
      seen.add(k); out.push(n); q.push(n);
    }
  }
  return out;
}
const ulasir = (s: BattleState, c: Combatant, hedefler: Combatant[]): boolean =>
  erisilen(s, c).some((a) => hedefler.some((h) => footprintDistance(bodyAt(s, c, a), bodyOf(s, h)) <= 1));

describe('Orman Açıklığı: Kadim Yeşil', () => {
  it('satır Orman Açıklığı senaryosunda; harita v2, 41×21, 3 ft, gündüz + gece', () => {
    expect(satir('ancient-green-dragon').senaryo).toBe('orman-aciklik');
    const s = kur(1);
    const m = haritaOf(s.map)!;
    expect([s.map?.izgara, s.hexFeet, m.size.cols, m.size.rows]).toEqual([2, 3, 41, 21]);
    expect(m.variants.map((v) => v.id)).toEqual(['gunduz', 'gece']);
  });
  for (const tohum of [1, 2, 3]) {
    it(`tohum ${tohum}: herkes yerleşir, ejderha 37 altıgen, iki taraf yürüyerek birbirine ulaşır`, () => {
      const s = kur(tohum);
      expect(s.multiHex).toBe(true);
      const hepsi = Object.values(s.combatants) as Combatant[];
      for (const c of hepsi) expect(c.pos, c.name).toBeTruthy();
      const parti = hepsi.filter((c) => c.side === 'party');
      const ejder = hepsi.find((c) => c.side !== 'party' && c.size === 'G')!;
      expect(bodyOf(s, ejder)).toHaveLength(37);
      expect(parti.every((p) => footprintDistance(bodyOf(s, p), bodyOf(s, ejder)) > 1)).toBe(true);
      expect(ulasir(s, ejder, parti)).toBe(true);
      for (const p of parti) expect(ulasir(s, p, [ejder]), p.name).toBe(true);
    });
  }
});
