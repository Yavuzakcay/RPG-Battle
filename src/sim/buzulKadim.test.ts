/**
 * Görev V2-KILIT-B (B2): Kadim Beyaz ve Kadim Gümüş satırları Açık Buzul'da (`k29-buzul-acik`, v2 35×18, 3 ft, çok altıgen açık).
 * Buz Tapınağı'nda Gargantuan gövdenin (37 altıgen) sığdığı yer yoktu, savaş kurulamıyordu. Burada Normal ve Kolay listelerinde
 * herkes yerleşir, Gargantuan tam gövdeyle durur ve iki taraf yürüyerek birbirine ulaşır.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import boss from '../../data/sim-boss.json';
import { setVarsayilanIzgara } from '../map/maps';
import { bodyAt, bodyOf } from '../battle/body';
import { moveCostFn } from '../battle/movement';
import { footprintDistance } from '../rules/footprint';
import { neighbors, type Offset } from '../rules/hex';
import type { BattleState, Combatant } from '../battle/types';
import { SCENARIOS, seeded, setPartyKind, setupBattle } from './balance';

beforeAll(() => { setVarsayilanIzgara(2); setPartyKind('k18-fighter'); });
afterAll(() => { setVarsayilanIzgara(1); setPartyKind('standart'); });

type Satir = { id: string; senaryo: string; kolaySenaryo?: string; seviye: number; normal: Record<string, number>; kolay: Record<string, number> };
const SATIRLAR = ['ancient-white-dragon', 'ancient-silver-dragon'];
const satir = (id: string): Satir => (boss.bosslar as unknown as Satir[]).find((b) => b.id === id)!;

function kur(id: string, d: 'normal' | 'kolay'): BattleState {
  const b = satir(id);
  const base = SCENARIOS.find((s) => s.id === ((d === 'kolay' ? b.kolaySenaryo : undefined) ?? b.senaryo))!;
  return setupBattle({ ...base, byLevel: { ...base.byLevel, [b.seviye]: b[d] } }, seeded(1), b.seviye);
}
/** `c`'nin yürüyerek erişebildiği çapalar (hareket maliyeti işlevinin geçirdiği adımlar; tur sınırı yok). */
function erisilen(s: BattleState, c: Combatant): Offset[] {
  const cost = moveCostFn(s, c);
  const size = { cols: s.map!.tiles[0]!.length, rows: s.map!.tiles.length };
  const seen = new Set([`${c.pos!.col},${c.pos!.row}`]), out: Offset[] = [c.pos!], q: Offset[] = [c.pos!];
  while (q.length) {
    const h = q.shift()!;
    for (const n of neighbors(h, size)) {
      const k = `${n.col},${n.row}`;
      if (seen.has(k) || cost(n, h) === null) continue;
      seen.add(k); out.push(n); q.push(n);
    }
  }
  return out;
}
const ulasir = (s: BattleState, c: Combatant, hedefler: Combatant[]): boolean =>
  erisilen(s, c).some((a) => hedefler.some((h) => footprintDistance(bodyAt(s, c, a), bodyOf(s, h)) <= 1));

describe('Kadim Beyaz/Gümüş: Açık Buzul', () => {
  for (const id of SATIRLAR) {
    for (const d of ['normal', 'kolay'] as const) {
      it(`${id} ${d}: Açık Buzul, herkes yerleşir, Gargantuan 37 altıgen, iki taraf yürüyerek ulaşır`, () => {
        const b = satir(id);
        expect((d === 'kolay' ? b.kolaySenaryo : undefined) ?? b.senaryo).toBe('k29-buzul-acik');
        const s = kur(id, d);
        expect([s.map?.izgara, s.hexFeet, s.multiHex]).toEqual([2, 3, true]);
        const hepsi = Object.values(s.combatants) as Combatant[];
        for (const c of hepsi) expect(c.pos, c.name).toBeTruthy();
        const parti = hepsi.filter((c) => c.side === 'party');
        const ejder = hepsi.find((c) => c.side !== 'party' && c.size === 'G')!;
        expect(bodyOf(s, ejder)).toHaveLength(37);
        expect(ulasir(s, ejder, parti)).toBe(true);
        for (const p of parti) expect(ulasir(s, p, [ejder]), p.name).toBe(true);
      });
    }
  }
});
