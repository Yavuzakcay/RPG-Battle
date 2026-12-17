/**
 * Görev EJDER-MEZARI: Çöl'ün Gargantuan Kadim ejderha satırları (Brass, Blue, Gold) v2 Ejder Mezarı'nda (35×19, 3 ft, çok altıgen
 * açık): Gargantuan tam gövdeyle (3 ft'te 37 altıgen; 5 ft'in 19'u) yerleşir, eşlikçiler de yerleşir ve iki taraf yürüyerek birbirine
 * ulaşır (ejderha gövdesi bir partiliye bitişen çapaya, partili ejderhaya bitişen altıgene).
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
const SATIRLAR = ['ancient-brass-dragon', 'ancient-blue-dragon', 'ancient-gold-dragon'];
const satir = (id: string): Satir => (boss.bosslar as unknown as Satir[]).find((b) => b.id === id)!;

function kur(id: string): BattleState {
  const b = satir(id);
  const base = SCENARIOS.find((s) => s.id === b.senaryo)!;
  return setupBattle({ ...base, byLevel: { ...base.byLevel, [b.seviye]: b.normal } }, seeded(1), b.seviye);
}
/** `c`'nin yürüyerek (bu tur sınırı olmadan) erişebildiği çapalar: hareket maliyeti işlevinin geçirdiği adımlarla. */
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

describe('Ejder Mezarı: Gargantuan Kadim ejderhalar', () => {
  it('üç satır Ejder Mezarı senaryosunda; harita v2, 35×19, 3 ft, yalnız gündüz', () => {
    for (const id of SATIRLAR) expect(satir(id).senaryo, id).toBe('col-ejder-mezari');
    const s = kur('ancient-gold-dragon');
    const m = haritaOf(s.map)!;
    expect([s.map?.izgara, s.hexFeet, m.size.cols, m.size.rows]).toEqual([2, 3, 35, 19]);
    expect(m.variants.map((v) => v.id)).toEqual(['gunduz']);
  });
  for (const id of SATIRLAR) {
    it(`${id}: herkes yerleşir, Gargantuan 37 altıgen, iki taraf yürüyerek birbirine ulaşır`, () => {
      const s = kur(id);
      expect(s.multiHex).toBe(true);
      const hepsi = Object.values(s.combatants) as Combatant[];
      for (const c of hepsi) expect(c.pos, c.name).toBeTruthy();
      const parti = hepsi.filter((c) => c.side === 'party'), dusman = hepsi.filter((c) => c.side !== 'party');
      const ejder = dusman.find((c) => c.size === 'G')!;
      expect(bodyOf(s, ejder)).toHaveLength(37);
      // Başlangıçta kimse birbirine bitişik değil; ejderha partiye, her partili ejderhaya yürüyerek ulaşır.
      expect(parti.every((p) => footprintDistance(bodyOf(s, p), bodyOf(s, ejder)) > 1)).toBe(true);
      expect(ulasir(s, ejder, parti)).toBe(true);
      for (const p of parti) expect(ulasir(s, p, [ejder]), p.name).toBe(true);
    });
  }
});
