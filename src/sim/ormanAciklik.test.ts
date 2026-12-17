/**
 * Görev KADIM-ACIKLIK (plan harita/belgeler/ORMAN-ACIKLIK-PLAN.md): Kadim Yeşil (`ancient-green-dragon`) v2 Kadim Açıklık'ta
 * (`orman-aciklik`, 41×21, 3 ft, çok altıgen açık): Gargantuan tam gövdeyle (37 altıgen) açıklıkta yerleşir (gövdenin altında ağaç,
 * dere ya da siper yok), eşlikçiler de yerleşir ve iki taraf yürüyerek birbirine ulaşır. Gündüz ve gece aynı ızgara (tek zemin).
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

type Satir = { id: string; senaryo: string; seviye: number; normal: Record<string, number>; kolay: Record<string, number> };
const satir = (boss.bosslar as unknown as Satir[]).find((b) => b.id === 'ancient-green-dragon')!;

function kur(liste: Record<string, number>): BattleState {
  const base = SCENARIOS.find((s) => s.id === satir.senaryo)!;
  return setupBattle({ ...base, byLevel: { ...base.byLevel, [satir.seviye]: liste } }, seeded(1), satir.seviye);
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

describe('Kadim Açıklık: Kadim Yeşil', () => {
  it('satır Kadim Açıklık senaryosunda; harita v2, 41×21, 3 ft, gündüz + gece aynı zemin', () => {
    expect(satir.senaryo).toBe('orman-aciklik');
    const s = kur(satir.normal);
    const m = haritaOf(s.map)!;
    expect([s.map?.izgara, s.hexFeet, m.size.cols, m.size.rows]).toEqual([2, 3, 41, 21]);
    expect(m.variants.map((v) => v.id)).toEqual(['gunduz', 'gece']);
    expect(m.variants.every((v) => !v.tiles)).toBe(true);
  });
  for (const zorluk of ['normal', 'kolay'] as const) {
    it(`${zorluk}: herkes yerleşir, Gargantuan 37 altıgen açıklıkta, iki taraf yürüyerek birbirine ulaşır`, () => {
      const s = kur(satir[zorluk]);
      expect(s.multiHex).toBe(true);
      const hepsi = Object.values(s.combatants) as Combatant[];
      for (const c of hepsi) expect(c.pos, c.name).toBeTruthy();
      const parti = hepsi.filter((c) => c.side === 'party'), dusman = hepsi.filter((c) => c.side !== 'party');
      const ejder = dusman.find((c) => c.size === 'G')!;
      const govde = bodyOf(s, ejder);
      expect(govde).toHaveLength(37);
      // Gövde açık çimende: ağaç, dere ya da siper altıgeni yok.
      expect(govde.map((h) => s.map!.tiles[h.row]![h.col]).join('')).toBe('.'.repeat(37));
      expect(parti.every((p) => footprintDistance(bodyOf(s, p), govde) > 1)).toBe(true);
      expect(ulasir(s, ejder, parti)).toBe(true);
      for (const p of parti) expect(ulasir(s, p, [ejder]), p.name).toBe(true);
    });
  }
});
