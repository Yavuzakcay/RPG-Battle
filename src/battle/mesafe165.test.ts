/**
 * Görev MESAFE-GOVDE-3FT (kural sürümü 165): ince ızgarada (3 ft) mesafe çapadan değil gövdeden; Control Water girdabı ft
 * toplanıp bir kez yuvarlanır. 164 ve altı, 5 ft ızgara (çok altıgen açıkken de) ve tek altıgenli gövde aynen. Büyülerin uçtan
 * uca 3 ft satırları `src/sim/mekanikMatris.test.ts`'te.
 */
import { describe, expect, it } from 'vitest';
import { spells } from '../data';
import { mk } from './fixtures';
import { bodyAt, gap, gapAt } from './body';
import { handReaches } from './arcaneHand';
import { whirlpoolSize } from './girdap';
import { bodyInZone, zoneHexes } from './zones';
import { senseSees, truesightSees } from './sight';
import { teleportProblem } from './teleport';
import { rainPenalty } from './stealth';
import { webSenseKnows } from './imza122';
import { around165, gap165, hexGap165, MESAFE165_VERSION, mesafe165On } from './mesafe165';
import { CURRENT_RULES } from './ruleVersion';
import { distance, withinRange, type Offset } from '../rules/hex';
import type { BattleState, Combatant, SpellZone } from './types';

const SIZE = { cols: 41, rows: 31 };
const O: Offset = { col: 20, row: 15 };
const at = (d: number): Offset => ({ col: O.col, row: O.row + d });
type Opt = { surum?: number; hexFeet?: number; tiles?: string[]; zones?: SpellZone[] };
function durum(cs: Combatant[], { surum = 165, hexFeet = 3, tiles, zones = [] }: Opt = {}): BattleState {
  return { id: 'm165', kuralSurumu: surum, multiHex: true, ...(hexFeet === 5 ? {} : { hexFeet }), round: 1, turnIndex: 0, status: 'active', order: cs.map((c) => c.id),
    log: [], combatants: Object.fromEntries(cs.map((c) => [c.id, c])),
    map: { mapId: 'm165', variantId: 'v', tiles: tiles ?? Array.from({ length: SIZE.rows }, () => '.'.repeat(SIZE.cols)), zones, objects: [] } } as unknown as BattleState;
}
const yaratik = (id: string, size: Combatant['size'], pos: Offset, ek: Partial<Combatant> = {}): Combatant => ({ ...mk(id), side: 'enemies' as const, size, pos, ...ek }) as Combatant;
const alan = (radius: number): SpellZone => ({ id: 'z', spellId: 'conjure-elemental', name: 'Conjure Elemental', casterId: 'S', side: 'party', dc: 15, slotLevel: 5, hexes: [], anchorId: 'S', radius } as unknown as SpellZone);

describe('MESAFE-GOVDE-3FT kapısı', () => {
  it('165+ ve yalnız 5 ft altı ızgarada açık', () => {
    expect(MESAFE165_VERSION).toBe(165);
    expect(CURRENT_RULES).toBeGreaterThanOrEqual(165);
    expect(mesafe165On({ kuralSurumu: 165, hexFeet: 3 })).toBe(true);
    expect(mesafe165On({ kuralSurumu: 164, hexFeet: 3 })).toBe(false);
    expect(mesafe165On({ kuralSurumu: 165 })).toBe(false);
    expect(mesafe165On(null)).toBe(false);
  });
  it('açıkken gövde ölçüsü `body.ts` ile aynı; kapalıyken çapa', () => {
    for (const size of ['T', 'S', 'M', 'L', 'H', 'G'] as const) for (const d of [2, 5, 9]) {
      const a = yaratik('A', size, O), b = yaratik('B', 'L', at(d));
      const s = durum([a, b]);
      expect(gap165(s, a, b)).toBe(gap(s, a, b));
      expect(hexGap165(s, a, O, at(d))).toBe(gapAt(s, a, O, at(d)));
      for (const eski of [durum([a, b], { surum: 164 }), durum([a, b], { hexFeet: 5 })]) {
        expect(gap165(eski, a, b)).toBe(distance(O, at(d)));
        expect(hexGap165(eski, a, O, at(d))).toBe(distance(O, at(d)));
      }
    }
  });
  it('gövde çevresi = gövdeye uzaklığı ≤ yarıçap olan altıgenler', () => {
    for (const size of ['T', 'M', 'L', 'H', 'G'] as const) {
      const a = yaratik('A', size, O); const s = durum([a]);
      const key = (h: Offset) => `${h.col},${h.row}`;
      const beklenen = withinRange(O, 12, SIZE).filter((h) => gapAt(s, a, O, h) <= 2).map(key).sort();
      expect(around165(s, a, O, 2, SIZE).map(key).sort()).toEqual(beklenen);
    }
  });
  it('binici tek altıgen sayılır', () => {
    const r = yaratik('R', 'M', O, { riding: 'B' } as Partial<Combatant>), b = yaratik('B', 'L', O);
    expect(gap165(durum([r, b]), r, yaratik('X', 'T', at(4)))).toBe(4);
  });
});

describe('Arcane Hand', () => {
  it('Large el gövdeden bitişik Medium hedefe yetişir; 164 ve 5 ft eski seçim', () => {
    const t = yaratik('T', 'M', O);
    const yer = withinRange(O, 6, SIZE).filter((h) => gap(durum([t]), { size: 'L', pos: h }, t) === 1);
    expect(yer.length).toBeGreaterThan(0);
    for (const h of yer) {
      expect(handReaches(durum([t]), h, t)).toBe(true);
      expect(handReaches(durum([t], { surum: 164 }), h, t)).toBe(false);
    }
    expect(handReaches(durum([t], { hexFeet: 5 }), at(1), t)).toBe(true);
    expect(handReaches(durum([t], { hexFeet: 5 }), at(2), t)).toBe(false);
    expect(handReaches(durum([t]), at(8), t)).toBe(false);
  });
});

describe('yaratığa bağlı alan', () => {
  it('Large ruhun 5 ft alanı gövdesinin dışına taşar; bitişik düşman içeride, uzaktaki dışarıda', () => {
    const S = yaratik('S', 'L', O, { side: 'party' });
    const yakin = withinRange(O, 6, SIZE).map((h) => yaratik('T', 'M', h)).find((t) => gap(durum([S]), S, t) === 1)!;
    const uzak = withinRange(O, 8, SIZE).map((h) => yaratik('T', 'M', h)).find((t) => gap(durum([S]), S, t) === 2)!;
    const z = alan(1);
    expect(bodyInZone(durum([S, yakin], { zones: [z] }), z, yakin, yakin.pos)).toBe(true);
    expect(bodyInZone(durum([S, uzak], { zones: [z] }), z, uzak, uzak.pos)).toBe(false);
    expect(bodyInZone(durum([S, yakin], { zones: [z], surum: 164 }), z, yakin, yakin.pos)).toBe(false);
  });
  it('altıgen listesi ile üyelik aynı; 164 ve 5 ft çapanın çevresi', () => {
    for (const size of ['T', 'M', 'L', 'H', 'G'] as const) for (const r of [1, 5]) {
      const S = yaratik('S', size, O); const z = alan(r);
      const probe = (s: BattleState) => withinRange(O, 14, SIZE).filter((h) => bodyInZone(s, z, yaratik('p', 'T', h), h)).length;
      const s = durum([S], { zones: [z] });
      expect(zoneHexes(s, z).length).toBe(probe(s));
      expect(bodyAt(s, S, O).every((b) => zoneHexes(s, z).some((h) => h.col === b.col && h.row === b.row))).toBe(true);
      for (const eski of [durum([S], { zones: [z], surum: 164 }), durum([S], { zones: [z], hexFeet: 5 })]) {
        expect(zoneHexes(eski, z)).toEqual(withinRange(O, r, SIZE));
        expect(probe(eski)).toBe(withinRange(O, r, SIZE).length);
      }
    }
  });
});

describe('Tree Stride', () => {
  const S0 = yaratik('S', 'M', O, { side: 'party' });
  /** Ağaç, gövdenin çapa olmayan bir altıgeninin yanında ama çapaya bitişik değil; varışta çapanın yanında. */
  const sahne = (o: Opt) => {
    const s = durum([S0], { ...o, hexFeet: 3 });
    const agac = withinRange(O, 4, SIZE).find((h) => distance(O, h) === 2 && gapAt(s, S0, O, h) === 1)!;
    const varis = { col: 30, row: 15 };
    const tiles = Array.from({ length: SIZE.rows }, (_, r) => Array.from({ length: SIZE.cols }, (_, c) => ((c === agac.col && r === agac.row) || (c === 30 && r === 14) ? 'a' : '.')).join(''));
    return teleportProblem(durum([S0], { ...o, tiles }), S0, varis, { rangeFt: 500, sight: false, trees: true });
  };
  it('gövdenin herhangi bir altıgeni ağaca bitişikse kabul; 164 red', () => {
    expect(sahne({})).toBeNull();
    expect(sahne({ surum: 164 })).toContain('Tree Stride');
  });
});

describe('duyu menzilleri gövdeden', () => {
  const G = (ek: Partial<Combatant>) => yaratik('G', 'H', O, ek);
  /** Huge gövdeden 3 altıgen (9 ft), çapadan daha uzak bir hedef. */
  const hedef = (s: BattleState, a: Combatant) => withinRange(O, 9, SIZE).map((h) => yaratik('T', 'M', h, { side: 'party' })).find((t) => gap(s, a, t) === 3 && distance(O, t.pos as Offset) > 3)!;
  it('10 ft Blindsight ve Truesight', () => {
    for (const [a, sor] of [[G({ senses: { blindsight: 10 } }), senseSees], [G({ senses: { truesight: 10 } }), truesightSees]] as const) {
      const t = hedef(durum([a]), a);
      expect(sor(durum([a, t]), a, t)).toBe(true);
      expect(sor(durum([a, t], { surum: 164 }), a, t)).toBe(false);
      expect(sor(durum([a, t], { hexFeet: 5 }), a, t)).toBe(false);
    }
  });
  it('gövdeden de menzil dışındaki görülmez', () => {
    const a = G({ senses: { blindsight: 10 } });
    const t = withinRange(O, 12, SIZE).map((h) => yaratik('T', 'M', h)).find((x) => gap(durum([a]), a, x) === 4)!;
    expect(senseSees(durum([a, t]), a, t)).toBe(false);
  });
  it('hava ve gizlenme yolları çökmesiz', () => {
    const a = G({ senses: { blindsight: 10 } });
    expect(rainPenalty(durum([a]), a, at(4))).toBe(0);
    expect(webSenseKnows(durum([a]), a, a)).toBe(false);
  });
});

describe('Control Water girdabı', () => {
  const cw = spells.find((s) => s.id === 'control-water')!;
  const r = (slot: number, s: { hexFeet?: number; kuralSurumu?: number }) => whirlpoolSize(cw, slot, s).radius;
  it('3 ft: ft toplanıp bir kez yuvarlanır (slot 7 = 24 ft)', () => {
    expect([4, 5, 6, 7, 8, 9].map((x) => r(x, { hexFeet: 3, kuralSurumu: 165 }) * 3)).toEqual([9, 15, 18, 24, 24, 24]);
    expect([4, 5, 6, 7, 8, 9].map((x) => r(x, { hexFeet: 3, kuralSurumu: 164 }) * 3)).toEqual([9, 12, 15, 18, 21, 24]);
  });
  it('5 ft: 165 = 164', () => {
    for (let x = 4; x <= 9; x++) expect(whirlpoolSize(cw, x, { kuralSurumu: 165 })).toEqual(whirlpoolSize(cw, x, { kuralSurumu: 164 }));
  });
});
