/**
 * Görev DOKUNMA (madde 1, 2): üç altıgenli gövdenin ortasına dokunuş (kendi, düşman, dost), hedef boyaması ve hangi dokunuşun jetona
 * sayıldığı. Ekranda uçtan uca (gerçek dokunuş): `node scripts/dokunma-e2e.mjs`.
 */
import { describe, expect, it } from 'vitest';
import { mk } from '../battle/fixtures';
import { bodyOf } from '../battle/body';
import type { BattleState, Combatant } from '../battle/types';
import { hexKey, neighbors, withinRange, type Offset } from '../rules/hex';
import { hexCenter } from './mapView';
import { dokunmaSirasi, govdeAltigenleri, govdedeki, jetonaMi, JETON_KIPLERI, kendiGovdesi, kendiYigini } from './dokunma';

const SIZE = { cols: 25, rows: 17 };
const yer = { ben: { col: 6, row: 8 }, dost: { col: 11, row: 8 }, dusman: { col: 16, row: 8 } };
const yaratik = (id: string, side: Combatant['side'], pos: Offset, ek: Partial<Combatant> = {}): Combatant => ({ ...mk(id), side, size: 'M', pos, ...ek }) as Combatant;
function durum(cs: Combatant[]): BattleState {
  return { id: 'dokunma', kuralSurumu: 183, multiHex: true, hexFeet: 3, round: 1, turnIndex: 0, status: 'active', order: cs.map((c) => c.id), log: [],
    combatants: Object.fromEntries(cs.map((c) => [c.id, c])), map: { mapId: 'd', variantId: 'v', tiles: Array.from({ length: SIZE.rows }, () => '.'.repeat(SIZE.cols)), zones: [], objects: [] } } as unknown as BattleState;
}
const ben = yaratik('ben', 'party', yer.ben), dost = yaratik('dost', 'party', yer.dost), dusman = yaratik('dusman', 'enemies', yer.dusman);
const s = durum([ben, dost, dusman]);
const sirali = [ben, dost, dusman];
/** Gövdenin resim ortası (üç altıgenin birleştiği nokta) ve oraya dokununca tarayıcının verebileceği altıgenler. */
function ortadakiler(c: Combatant): Offset[] {
  const g = bodyOf(s, c).map(hexCenter);
  const o = { x: g.reduce((n, p) => n + p.x, 0) / g.length, y: g.reduce((n, p) => n + p.y, 0) / g.length };
  const uz = withinRange(c.pos as Offset, 3, SIZE).map((h) => ({ h, d: Math.hypot(hexCenter(h).x - o.x, hexCenter(h).y - o.y) }));
  const en = Math.min(...uz.map((x) => x.d));
  return uz.filter((x) => x.d < en * 1.02).map((x) => x.h);
}

describe('üç altıgenli gövdeye dokunuş', () => {
  it('3 ft ızgarada Medium üç altıgen; ortasına dokunuş her üç altıgende de o yaratık', () => {
    for (const c of sirali) {
      expect(bodyOf(s, c)).toHaveLength(3);
      const orta = ortadakiler(c);
      expect(orta.map(hexKey).sort()).toEqual(bodyOf(s, c).map(hexKey).sort());
      for (const h of orta) expect(govdedeki(s, sirali, h)?.id).toBe(c.id);
      // Gövdenin dışındaki komşu kimsenin değil.
      const dis = neighbors(c.pos as Offset, SIZE).filter((h) => !bodyOf(s, c).some((b) => hexKey(b) === hexKey(h)));
      for (const h of dis) expect(govdedeki(s, sirali, h)).toBeNull();
    }
  });
  it('listede olmayan (gizli, siste, başka hava düzeyinde) yaratık dokunuşla ele verilmez', () => {
    expect(govdedeki(s, [ben, dost], yer.dusman)).toBeNull();
  });
  it('üst üste gelende sıradaki en üstteki: paylaşan sürü > yerdeki > havadaki', () => {
    const uçan = yaratik('uçan', 'enemies', yer.dusman, { altitudeFt: 20 }), suru = yaratik('suru', 'enemies', yer.dusman);
    const sira = dokunmaSirasi([{ c: suru }, { c: dusman }, { c: uçan }], { paylasan: (c) => c.id === 'suru', havada: (c) => (c.altitudeFt ?? 0) > 0 }).map((x) => x.c.id);
    expect(sira).toEqual(['uçan', 'dusman', 'suru']);
  });
});

describe('dokunuş jetona mı altıgene mi', () => {
  const temel = { actorId: 'ben', parlayan: new Set<string>(), yurunur: false, ozel: false };
  it('boşta: kendi, dost ve düşman gövdesi jeton; yürünebilen altıgen (Yürü seçili, paylaşılan) altıgen', () => {
    for (const c of sirali) expect(jetonaMi({ ...temel, mode: 'idle', c }), c.id).toBe(true);
    expect(jetonaMi({ ...temel, mode: 'idle', c: ben, yurunur: true })).toBe(false);
    expect(jetonaMi({ ...temel, mode: 'idle', c: null })).toBe(false);
  });
  it('saldırı ve büyü: parlayan hedef jeton; parlamayan yaratık altıgenin kendi işini engellemez', () => {
    const parlayan = new Set(['dusman']);
    for (const mode of ['attack', 'spell', 'shove', 'help']) {
      expect(jetonaMi({ ...temel, mode, c: dusman, parlayan }), mode).toBe(true);
      expect(jetonaMi({ ...temel, mode, c: dost, parlayan }), mode).toBe(false);
    }
    expect(jetonaMi({ ...temel, mode: 'attack', c: ben, parlayan })).toBe(true);
    expect(jetonaMi({ ...temel, mode: 'spell', c: ben, parlayan, ozel: true })).toBe(false);
  });
  it('altıgen seçilen kipler (alan nişanı, ışınlanma, çağırma, yerleştirme…) hep altıgen', () => {
    const parlayan = new Set(['dusman', 'ben']);
    for (const mode of ['aim', 'teleport', 'summon', 'steer', 'pickHex', 'followHex', 'sphere', 'shift', 'jump', 'erupt', 'distract', 'readyHex', 'gmSurface', 'gmObject', 'tk', 'object', 'throwObj']) {
      expect(JETON_KIPLERI.has(mode), mode).toBe(false);
      for (const c of [ben, dusman]) expect(jetonaMi({ ...temel, mode, c, parlayan }), mode).toBe(false);
    }
  });
});

describe('boyama', () => {
  it('hedefin bütün altıgenleri boyanır (yalnız çapa değil)', () => {
    const b = govdeAltigenleri(s, ['dusman', 'dost']);
    expect(b).toHaveLength(6);
    expect(new Set(b)).toEqual(new Set([...bodyOf(s, dusman), ...bodyOf(s, dost)].map(hexKey)));
    expect(govdeAltigenleri(s, ['yok'])).toEqual([]);
  });
  it('kendi gövdesi yürüme hedefi değildir; binek yığını birlikte sayılır', () => {
    expect(kendiGovdesi(s, 'ben')).toEqual(new Set(bodyOf(s, ben).map(hexKey)));
    const at = yaratik('at', 'party', yer.ben, { size: 'L', rider: 'ben' } as Partial<Combatant>), binici = { ...ben, riding: 'at' } as Combatant;
    expect(kendiYigini(durum([binici, at]), 'ben')).toEqual(new Set(['ben', 'at']));
  });
});
