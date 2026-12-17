/**
 * Görev EJDER-BIYOM (kullanıcı kararı 2026-12-17): renkli ejderha boss satırlarının haritası ailenin yaşam alanında
 * (`data/ejder-biyom.json`). Kadim satırlarında ve bu görevde taşınan satırlarda (v2, 3 ft, çok altıgen açık) herkes yerleşir,
 * Large/Huge/Gargantuan gövde kırpılmaz; taşınan satırlarda iki taraf yürüyerek birbirine ulaşır.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import boss from '../../data/sim-boss.json';
import biyom from '../../data/ejder-biyom.json';
import senaryolar from '../../data/sim-senaryolar.json';
import { getMap, setVarsayilanIzgara } from '../map/maps';
import { bodyAt, bodyOf } from '../battle/body';
import { moveCostFn } from '../battle/movement';
import { footprintDistance, shapesFor } from '../rules/footprint';
import { neighbors, type Offset } from '../rules/hex';
import type { BattleState, Combatant } from '../battle/types';
import { SCENARIOS, seeded, setPartyKind, setupBattle } from './balance';

type Satir = { id: string; renkli?: boolean; aile?: string; evre?: number; senaryo: string; kolaySenaryo?: string; seviye: number; kolaySeviye?: number; normal: Record<string, number>; kolay: Record<string, number> };
const RENKLI = (boss.bosslar as unknown as Satir[]).filter((b) => b.renkli);
const AILE = biyom.aileler as Record<string, { biyom: string; bolgeler: string[] }>;
const HARITA = new Map((senaryolar as unknown as { scenarios: { id: string; map?: { mapId: string } }[] }).scenarios.map((s) => [s.id, s.map?.mapId]));
const senaryoOf = (b: Satir, d: 'normal' | 'kolay') => (d === 'kolay' ? b.kolaySenaryo : undefined) ?? b.senaryo;
/** Bu görevde taşınan satırlar (Altın ailesi yerleşimlerden, Kadim Kızıl 35×17 Volkan'dan). */
const TASINAN = ['gold-dragon-wyrmling', 'young-gold-dragon', 'adult-gold-dragon', 'ancient-gold-dragon', 'ancient-red-dragon'];

describe('EJDER-BIYOM: renkli ejderha satırları yaşam alanında', () => {
  it('10 aile tanımlı, her satırın Normal ve Kolay haritası ailesinin bölgelerinden', () => {
    expect(Object.keys(AILE).sort()).toEqual([...new Set(RENKLI.map((b) => b.aile!))].sort());
    for (const b of RENKLI) for (const d of ['normal', 'kolay'] as const) {
      const mapId = HARITA.get(senaryoOf(b, d));
      expect(AILE[b.aile!]!.bolgeler, `${b.id} ${d}: ${senaryoOf(b, d)} (${mapId})`).toContain(getMap(mapId!)?.bolge);
    }
  });
});

describe('EJDER-BIYOM: Kadim ve taşınan satırlar v2 haritada kurulur', () => {
  beforeAll(() => { setVarsayilanIzgara(2); setPartyKind('k18-fighter'); });
  afterAll(() => { setVarsayilanIzgara(1); setPartyKind('standart'); });
  function kur(b: Satir, d: 'normal' | 'kolay'): BattleState {
    const base = SCENARIOS.find((s) => s.id === senaryoOf(b, d))!;
    const lvl = (d === 'kolay' ? b.kolaySeviye : undefined) ?? b.seviye;
    return setupBattle({ ...base, byLevel: { ...base.byLevel, [lvl]: b[d] } }, seeded(1), lvl);
  }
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
  const ulasir = (s: BattleState, c: Combatant, h: Combatant[]) => erisilen(s, c).some((a) => h.some((x) => footprintDistance(bodyAt(s, c, a), bodyOf(s, x)) <= 1));
  for (const b of RENKLI.filter((x) => x.evre === 4 || TASINAN.includes(x.id))) {
    for (const d of ['normal', 'kolay'] as const) {
      it(`${b.id} ${d} (${senaryoOf(b, d)}): herkes yerleşir, gövde kırpılmaz${TASINAN.includes(b.id) ? ', iki taraf ulaşır' : ''}`, () => {
        const s = kur(b, d);
        expect([s.map?.izgara, s.hexFeet, s.multiHex]).toEqual([2, 3, true]);
        const hepsi = Object.values(s.combatants) as Combatant[];
        for (const c of hepsi) expect(c.pos, c.name).toBeTruthy();
        const sekil = shapesFor(3);
        const dusman = hepsi.filter((c) => c.side !== 'party');
        for (const c of dusman) if (c.size === 'L' || c.size === 'H' || c.size === 'G') expect(bodyOf(s, c), `${c.name} ${c.size}`).toHaveLength(sekil[c.size].length);
        if (!TASINAN.includes(b.id)) return;
        const parti = hepsi.filter((c) => c.side === 'party');
        const ejder = [...dusman].sort((x, y) => bodyOf(s, y).length - bodyOf(s, x).length)[0]!;
        expect(ulasir(s, ejder, parti)).toBe(true);
        for (const p of parti) expect(ulasir(s, p, [ejder]), p.name).toBe(true);
      });
    }
  }
});
