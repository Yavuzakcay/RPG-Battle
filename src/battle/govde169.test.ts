/**
 * Görev MESAFE-GOVDE-3 (kural sürümü 169): ince ızgarada (3 ft) hedefin yanına varış, yüzey tepkimeleri/yüzeyde durma ve yapay
 * zekânın aramaları gövdeden. 166 ve altı ile 5 ft ızgara aynen.
 */
import { describe, expect, it } from 'vitest';
import { GM, mk, P1 } from './fixtures';
import { bodyAt, gap } from './body';
import { approachField } from './ai/k73a';
import { chooseCommand } from './ai';
import { cagriYerleri165, yanindaYer169 } from './cagriYeri165';
import { execute } from './commands';
import { combatantFromMonster, startBattle } from './create';
import { ayak169, govde169On, GOVDE169_VERSION, uzak169, yakinCapalar169 } from './govde169';
import { incomingOf } from './hexResolver';
import { walkPath, moveCostFn, arrivalEnterEvents } from './movement';
import { roundStartMapEvents } from './maprules';
import { weaponHexNear } from './features';
import { moveHex } from './paket/p9';
import { replay } from './reduce';
import { surfaceEvent } from './surfaces';
import { applyEvents } from './reduce';
import { terrainEndangersSide } from './terrainSpell';
import { CURRENT_RULES } from './ruleVersion';
import { getMonster } from '../data';
import { seededRng as seeded } from '../rules/dice';
import { registerFixtureMap } from '../map/fixtures/ucFt';
import { distance, type Offset } from '../rules/hex';
import type { BattleEvent, BattleState, Combatant } from './types';

registerFixtureMap();
const SIZE = { cols: 41, rows: 31 };
const O: Offset = { col: 20, row: 15 };
const key = (h: Offset) => `${h.col},${h.row}`;
const BOYLAR = ['T', 'S', 'M', 'L', 'H', 'G'] as const;
type Opt = { surum?: number; ft?: 3 | 5; su?: Offset[]; harf?: string };

function sahne(cs: Combatant[], { surum = 169, ft = 3, su = [], harf = 'f' }: Opt = {}): BattleState {
  const s0 = startBattle('g169', 'g169', cs, () => 0.5, { kuralSurumu: surum, map: { id: ft === 3 ? 'uc-ft-ornek' : 'col' } } as never).state;
  const { hexFeet: _h, ...base } = s0 as BattleState & { hexFeet?: number };
  const combatants = Object.fromEntries(Object.values(s0.combatants).map((c) => [c.id, { ...c, pos: cs.find((x) => x.id === c.id)!.pos }]));
  const wet = new Set(su.map(key));
  const tiles = Array.from({ length: SIZE.rows }, (_, row) => Array.from({ length: SIZE.cols }, (_x, col) => (wet.has(`${col},${row}`) ? harf : '.')).join(''));
  return { ...base, ...(ft === 3 ? { hexFeet: 3 } : {}), multiHex: ft === 3, status: 'active', order: cs.map((c) => c.id), turnIndex: 0, combatants,
    map: { ...(s0.map as NonNullable<BattleState['map']>), tiles, objects: [], zones: [] } } as BattleState;
}
const kisi = (id: string, size: Combatant['size'], pos: Offset, ek: Partial<Combatant> = {}): Combatant => ({ ...mk(id, { hp: 200, maxHp: 200, ...ek }), size, pos }) as Combatant;
const of = (s: BattleState, id: string) => s.combatants[id] as Combatant;
const carpisma = (s: BattleState, a: Combatant, b: Combatant) => bodyAt(s, a, a.pos as Offset).some((x) => bodyAt(s, b, b.pos as Offset).some((y) => key(x) === key(y)));

describe('MESAFE-GOVDE-3 kapısı', () => {
  it('169+ ve yalnız 5 ft altı ızgarada açık', () => {
    expect(GOVDE169_VERSION).toBe(169);
    expect(CURRENT_RULES).toBeGreaterThanOrEqual(169);
    expect([169, 166].map((v) => govde169On({ kuralSurumu: v, hexFeet: 3 }))).toEqual([true, false]);
    expect(govde169On({ kuralSurumu: 169 })).toBe(false);
  });
  it('ölçüler: açıkken gövde, kapalıyken çapa', () => {
    const a = kisi('A', 'H', O), b = kisi('B', 'L', { col: 20, row: 22 });
    const s = sahne([a, b]);
    expect(uzak169(s, a, b)).toBe(gap(s, a, b));
    expect(ayak169(s, a)).toHaveLength(bodyAt(s, a, O).length);
    for (const e of [sahne([a, b], { surum: 166 }), sahne([a, b], { ft: 5 })]) {
      expect(uzak169(e, a, b)).toBe(7);
      expect(ayak169(e, a)).toEqual([O]);
    }
    expect(ayak169(s, { size: 'M', pos: null })).toEqual([]);
  });
});

describe('(a) hedefin yanına varış', () => {
  it('her boy çiftinde gövdenin dışında, tam bitişik ve çakışmasız', () => {
    for (const x of BOYLAR) for (const y of BOYLAR) {
      const a = kisi('A', x, { col: 6, row: 15 }), b = kisi('B', y, { col: 26, row: 15 });
      const s = sahne([a, b]);
      const to = yanindaYer169(s, of(s, 'A'), of(s, 'B'), () => true) as Offset;
      const me = { ...of(s, 'A'), pos: to };
      expect(gap(s, me, of(s, 'B')), `${x}→${y}`).toBe(1);
      expect(carpisma(s, me, of(s, 'B')), `${x}→${y}`).toBe(false);
    }
  });
  it('kendi eski gövdesi yeri kapatmaz, başkasınınki kapatır; çağırma varsayılanı değişmedi', () => {
    const a = kisi('A', 'L', { col: 16, row: 15 }), b = kisi('B', 'H', O), c = kisi('C', 'H', { col: 20, row: 9 });
    const s = sahne([a, b, c]);
    const to = yanindaYer169(s, of(s, 'A'), of(s, 'B'), () => true) as Offset;
    expect(carpisma(s, { ...of(s, 'A'), pos: to }, of(s, 'C'))).toBe(false);
    expect(cagriYerleri165(s, { size: 'H', pos: O }, 'L', 3, 1, () => true)).toHaveLength(3);
  });
  const leap = (surum: number, ft: 3 | 5 = 3) => {
    const m = { ...combatantFromMonster(getMonster('bulette'), { id: 'X', kuralSurumu: surum }), side: 'enemies' as const, pos: { col: 13, row: 15 } } as Combatant;
    const s = sahne([m, kisi('A', 'H', ft === 3 ? O : { col: 16, row: 15 }, { ownerId: 'p1' })], { surum, ft });
    return { s, r: execute(s, { type: 'monster_ability', actorId: 'X', abilityId: 'leap', targetId: 'A' }, GM, seeded(3)) };
  };
  it('Bulette Leap: Huge hedefin yanına iner (166: gövdesinin içine ya da hiç)', () => {
    const { s, r } = leap(169);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const t = r.events.find((e) => e.type === 'teleported') as Extract<BattleEvent, { type: 'teleported' }>;
    expect(gap(s, { ...of(s, 'X'), pos: t.to }, of(s, 'A'))).toBe(1);
    expect(replay([{ type: 'battle_started', state: s }, ...r.events])).toEqual(r.state);
    const eski = leap(166);
    const e = eski.r.ok ? eski.r.events.find((x) => x.type === 'teleported') as typeof t | undefined : undefined;
    expect(!!e && !carpisma(eski.s, { ...of(eski.s, 'X'), pos: e.to }, of(eski.s, 'A'))).toBe(false);
  });
  it('5 ft: Leap 169 = 166', () => {
    const [a, b] = [leap(169, 5).r, leap(166, 5).r];
    expect(a.ok && a.events).toEqual(b.ok && b.events);
  });
  it('Spiritual Weapon gücü hedefin gövdesinin yanında; paket yaklaşması gövdeden', () => {
    const b = kisi('B', 'H', O), g = kisi('G', 'M', { col: 20, row: 26 });
    const s = sahne([b, g]);
    expect(uzak169(s, of(s, 'B'), weaponHexNear(s, of(s, 'B'), { col: 20, row: 26 }) as Offset)).toBe(1);
    const e = sahne([b, g], { surum: 166 });
    expect(distance(O, weaponHexNear(e, of(e, 'B'), { col: 20, row: 26 }) as Offset)).toBe(1);
    const to = moveHex(s, of(s, 'G'), of(s, 'B'), 'yakin') as Offset;
    expect(uzak169(s, { ...of(s, 'G'), pos: to }, of(s, 'B'))).toBeLessThan(uzak169(s, of(s, 'G'), of(s, 'B')));
  });
});

describe('(b) yüzeyler kaplanan altıgenlerden, bir kez', () => {
  const b = kisi('B', 'H', O, { side: 'enemies' });
  const kenar = (s: BattleState): Offset => bodyAt(s, of(s, 'B'), O).find((h) => distance(h, O) === 2) ?? (bodyAt(s, of(s, 'B'), O)[1] as Offset);
  it('element dokunuşu gövdenin bütün altıgenlerine, olay başına tek girdi', () => {
    const ev = { type: 'attack_resolved', actorId: 'A', targetId: 'B', hit: true, damageType: 'fire', rawDamage: 5, label: 'x' } as unknown as BattleEvent;
    for (const [surum, n] of [[169, 19], [166, 1]] as const) {
      const s = sahne([kisi('A', 'M', { col: 5, row: 5 }), b], { surum });
      const inc = incomingOf(s, [ev]) as Array<{ hexes: Offset[] }>;
      expect(inc).toHaveLength(1);
      expect(inc[0]?.hexes).toHaveLength(n);
    }
  });
  it('yalnız kenarı yağa basan Huge yaratığa ateş isabeti yağı tutuşturur, yanma hasarı bir kez (166: tutuşmaz)', () => {
    const dene = (surum: number) => {
      const bos = sahne([b]);
      const a = kisi('A', 'M', yakinCapalar169(bos, { size: 'M' }, b, SIZE)[0] as Offset, { ownerId: 'p1', weaponOptions: [{ weapon: 'Test', label: 'Test', attackBonus: 50, damage: '1d1+1', damageType: 'fire', ranged: false, reachFt: 5 }] as never });
      let s = sahne([a, b], { surum });
      s = applyEvents(s, [surfaceEvent(s, 'oil', [kenar(s)], 'A', 'party')]);
      const r = execute(s, { type: 'attack', actorId: 'A', targetId: 'B', option: of(s, 'A').weaponOptions[0]! }, P1, seeded(4));
      if (!r.ok) throw new Error(r.error);
      return r.events;
    };
    const yeni = dene(169);
    expect(yeni.filter((e) => e.type === 'surface_reacted')).toHaveLength(1);
    expect(yeni.filter((e) => e.type === 'save_resolved' && e.targetId === 'B').length).toBeLessThanOrEqual(1);
    expect(dene(166).some((e) => e.type === 'surface_reacted')).toBe(false);
  });
  it('yürümeden varışta zemin türü başına bir kez (alev zemini)', () => {
    const s = sahne([b]);
    const alev = bodyAt(s, of(s, 'B'), O).filter((h) => distance(h, O) === 2);
    const say = (surum: number) => arrivalEnterEvents(sahne([b], { surum, su: alev }), b, null, O, seeded(1)).filter((e) => e.type === 'map_effect').length;
    expect([say(169), say(166)]).toEqual([1, 0]);
  });
  it('yükselen lav gövdenin iki altıgenine gelse de yaratık bir kez düşer', () => {
    const lav = (surum: number) => {
      const s = sahne([b], { surum });
      const hexes = bodyAt(s, of(s, 'B'), O).filter((h) => key(h) !== key(O)).slice(0, 2);
      return roundStartMapEvents({ ...s, round: 3, map: { ...s.map!, lavaWarning: { round: 2, hexes } } } as BattleState).filter((e) => e.type === 'fell_into_lava').length;
    };
    expect([lav(169), lav(166)]).toEqual([1, 0]);
  });
});

describe('(c) yapay zekâ aramaları', () => {
  it('yaklaşma alanı her boy çiftinde sonlu ve yanında 0 (166: Huge → Large erişilemez)', () => {
    for (const x of ['M', 'L', 'H', 'G'] as const) for (const y of ['M', 'L', 'G'] as const) {
      const s = sahne([kisi('A', x, { col: 8, row: 15 }), kisi('F', y, { col: 28, row: 15 }, { side: 'enemies' })]);
      const f = approachField(s, of(s, 'A'), [of(s, 'F')]);
      expect(Number.isFinite(f({ col: 8, row: 15 })), `${x}→${y}`).toBe(true);
      const yer = yakinCapalar169(s, of(s, 'A'), of(s, 'F'), SIZE);
      expect(yer.length, `${x}→${y}`).toBeGreaterThan(0);
      for (const h of yer) expect(f(h)).toBe(0);
    }
    const e = sahne([kisi('A', 'H', { col: 8, row: 15 }), kisi('F', 'L', { col: 28, row: 15 }, { side: 'enemies' })], { surum: 166 });
    expect(approachField(e, of(e, 'A'), [of(e, 'F')])({ col: 8, row: 15 })).toBe(Infinity);
  });
  it('yürüyüş yolu tehlikeli altıgene gövdenin kenarıyla da basmaz', () => {
    // Yolun bir altıgen yanında alev şeridi: çapa basmaz ama Large gövde basar.
    const alev = Array.from({ length: 8 }, (_, i) => ({ col: 16 + i, row: 16 }));
    const cap = (surum: number) => {
      const s = sahne([kisi('A', 'H', { col: 10, row: 14 }, { speed: 90 })], { surum, su: alev });
      const p = walkPath(s, of(s, 'A'), { col: 29, row: 14 }, moveCostFn(s, of(s, 'A')), 60);
      return p!.path.some((h) => bodyAt(s, of(s, 'A'), h).some((x) => alev.some((y) => key(x) === key(y))));
    };
    expect(cap(169)).toBe(false);
  });
  it('dost gövdesinin kenarındaki arazi alevi tehlike sayılır', () => {
    const s = sahne([kisi('B', 'H', O)]), e = sahne([kisi('B', 'H', O)], { surum: 166 });
    const h = bodyAt(s, of(s, 'B'), O).find((x) => distance(x, O) === 2) as Offset;
    const ev = [{ type: 'surface_reacted', reaction: 'terrain', hexes: [h], sourceId: 'x', label: 'x' }] as unknown as BattleEvent[];
    expect([terrainEndangersSide(s, ev, 'party'), terrainEndangersSide(e, ev, 'party')]).toEqual([true, false]);
  });
  it('Huge yapay zekâ Large düşmana yürür, adımları onu yaklaştırır', () => {
    const m = { ...combatantFromMonster(getMonster('hill-giant'), { id: 'X', kuralSurumu: 169 }), side: 'enemies' as const, pos: { col: 6, row: 15 } } as Combatant;
    const s = sahne([m, kisi('A', 'L', { col: 34, row: 15 }, { ownerId: 'p1' })]);
    const cmd = chooseCommand(s);
    expect(cmd.type).toBe('move');
    if (cmd.type === 'move') expect(uzak169(s, { ...of(s, 'X'), pos: cmd.to }, of(s, 'A'))).toBeLessThan(uzak169(s, of(s, 'X'), of(s, 'A')));
  });
});
