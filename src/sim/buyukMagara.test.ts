/**
 * Görev BUYUK-MAGARA (plan harita/belgeler/DERINLIK-MAGARA-PLAN.md): klasik Mağara'nın 15. seviye listesi (Purple Worm 1, Behir 2,
 * Aboleth 1, Stone Golem 1) v2 Büyük Mağara'da (`derinlikler-buyuk-magara`, 41×21, 3 ft, tavan 60 ft, çok altıgen açık):
 * Purple Worm tam gövdeyle (37 altıgen) taş zeminde yerleşir, iki taraf yürüyerek birbirine ulaşır, yarıktaki 7 hücrelik taş geçitten
 * doğu girintisine geçer; tavan uçuşu sınırlar, havuz derin su, zemin kazılmaz. Klasik `magara` 15. seviyede 5. seviye listesine düşer.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { haritaOf, setVarsayilanIzgara } from '../map/maps';
import { bodyAt, bodyOf } from '../battle/body';
import { moveCostFn, terrainAt } from '../battle/movement';
import { altitudeCapFt } from '../battle/altitude';
import { diggable } from '../battle/burrow';
import { footprintDistance } from '../rules/footprint';
import { neighbors, type Offset } from '../rules/hex';
import type { BattleState, Combatant } from '../battle/types';
import { SCENARIOS, enemiesAt, seeded, setPartyKind, setupBattle } from './balance';

beforeAll(() => { setVarsayilanIzgara(2); setPartyKind('k18-fighter'); });
afterAll(() => { setVarsayilanIzgara(1); setPartyKind('standart'); });

const SEVIYE = 15;
const senaryo = () => SCENARIOS.find((s) => s.id === 'buyuk-magara')!;
const kur = (): BattleState => setupBattle(senaryo(), seeded(1), SEVIYE);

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
const ulasir = (s: BattleState, c: Combatant, hedefler: Combatant[], yerler = erisilen(s, c)): boolean =>
  yerler.some((a) => hedefler.some((h) => footprintDistance(bodyAt(s, c, a), bodyOf(s, h)) <= 1));

describe('Büyük Mağara: Purple Worm', () => {
  it('senaryo 15. seviyede; harita v2, 41×21, 3 ft, tek karanlık varyant, tavan 60 ft', () => {
    expect(enemiesAt(senaryo(), SEVIYE)).toEqual({ 'purple-worm': 1, behir: 2, aboleth: 1, 'stone-golem': 1 });
    const s = kur();
    const m = haritaOf(s.map)!;
    expect([s.map?.izgara, s.hexFeet, m.size.cols, m.size.rows]).toEqual([2, 3, 41, 21]);
    expect(m.variants.map((v) => [v.id, v.tavanFt])).toEqual([['karanlik', 60]]);
    expect(m.variants[0]!.rules.find((r) => r.id === 'darkness')?.lights).toEqual([]);
  });
  it('klasik Mağara 15. seviyede 5. seviye listesine düşer (liste Büyük Mağara\'ya taşındı)', () => {
    const m = SCENARIOS.find((s) => s.id === 'magara')!;
    expect(enemiesAt(m, SEVIYE)).toEqual(enemiesAt(m, 5));
  });
  it('herkes yerleşir; Purple Worm 37 altıgen taş zeminde; iki taraf yürüyerek birbirine ulaşır', () => {
    const s = kur();
    expect(s.multiHex).toBe(true);
    const hepsi = Object.values(s.combatants) as Combatant[];
    for (const c of hepsi) expect(c.pos, c.name).toBeTruthy();
    const parti = hepsi.filter((c) => c.side === 'party'), dusman = hepsi.filter((c) => c.side !== 'party');
    const solucan = dusman.find((c) => c.size === 'G')!;
    const govde = bodyOf(s, solucan);
    expect(govde).toHaveLength(37);
    expect(govde.map((h) => s.map!.tiles[h.row]![h.col]).join('')).toBe('.'.repeat(37));
    expect(parti.every((p) => footprintDistance(bodyOf(s, p), govde) > 1)).toBe(true);
    const yerler = erisilen(s, solucan);
    expect(ulasir(s, solucan, parti, yerler)).toBe(true);
    for (const p of parti) expect(ulasir(s, p, [solucan]), p.name).toBe(true);
    // Yarıktaki taş geçit: Purple Worm doğu girintisine (sütun 30+, 0 tabanlı 29+) yürür; yarığın kalanı 3 altıgen uçurum.
    expect(Math.max(...yerler.map((a) => a.col))).toBeGreaterThanOrEqual(29);
    expect(s.map!.tiles.join('').split('u').length - 1).toBe(3);
  });
  it('tavan uçuşu sınırlar (tavan − boy), havuz derin su, zemin kazılmaz', () => {
    const s = kur();
    const hepsi = Object.values(s.combatants) as Combatant[];
    const solucan = hepsi.find((c) => c.size === 'G')!;
    const medium = hepsi.find((c) => c.side === 'party' && c.size === 'M')!;
    expect(altitudeCapFt(s, solucan)).toBe(40);
    expect(altitudeCapFt(s, medium)).toBe(55);
    const tiles = s.map!.tiles;
    const su: Offset[] = [], hepsiHex: Offset[] = [];
    tiles.forEach((satir, row) => [...satir].forEach((ch, col) => { hepsiHex.push({ col, row }); if (ch === 'w') su.push({ col, row }); }));
    expect(su.length).toBeGreaterThan(20);
    expect(su.every((h) => terrainAt(s, h).rule === 'deepWater')).toBe(true);
    expect((solucan.burrowFt ?? 0)).toBeGreaterThan(0);
    expect(hepsiHex.filter((h) => diggable(s, h, solucan))).toEqual([]);
  });
});
