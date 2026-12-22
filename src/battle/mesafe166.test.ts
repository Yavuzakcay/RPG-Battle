/**
 * Görev MESAFE-GOVDE-2 (kural sürümü 166): ince ızgarada (3 ft) auralar ve kalan "N ft içinde" denetimleri gövdeden ölçülür;
 * Flaming Sphere Large ve üstü hedefe çarptırılabilir. 165 ve altı ile 5 ft ızgara aynen.
 */
import { describe, expect, it } from 'vitest';
import { mk, P1 } from './fixtures';
import { bodyAt, gap } from './body';
import { auraSaveOf, countercharmOf } from './auras';
import { inAura } from './features';
import { execute } from './commands';
import { startBattle } from './create';
import { applyEvents, replay } from './reduce';
import { useItemProblem } from './items';
import { ramStop, ramTargets } from './summons';
import { shoveHex } from './forced';
import { chargeHolds } from './grapple';
import { forcedMove } from './motion';
import { stealthAuraFor } from './stealth';
import { litHexes } from './maprules';
import { alanda166, cevre166, menzil166, MESAFE166_VERSION, mesafe166On, nesneUzak166, uzak166 } from './mesafe166';
import { CURRENT_RULES } from './ruleVersion';
import { registerFixtureMap } from '../map/fixtures/ucFt';
import { distance, withinRange, type Offset } from '../rules/hex';
import type { BattleEvent, BattleState, Combatant, Command, MapObject } from './types';

registerFixtureMap();
const SIZE = { cols: 41, rows: 31 };
const O: Offset = { col: 20, row: 15 };
const at = (d: number): Offset => ({ col: O.col, row: O.row + d });
const key = (h: Offset) => `${h.col},${h.row}`;
type Opt = { surum?: number; ft?: 3 | 5; coklu?: boolean };

/** 41 × 31 düz sahne; konumlar yaratıkların `pos` alanından, sıra verilen sırayla. */
function sahne(cs: Combatant[], { surum = 166, ft = 3, coklu = true }: Opt = {}): BattleState {
  const s0 = startBattle('m166', 'm166', cs, () => 0.5, { kuralSurumu: surum, map: { id: ft === 3 ? 'uc-ft-ornek' : 'col' } } as never).state;
  const { hexFeet: _h, ...base } = s0 as BattleState & { hexFeet?: number };
  const combatants = Object.fromEntries(Object.values(s0.combatants).map((c) => [c.id, { ...c, pos: cs.find((x) => x.id === c.id)!.pos }]));
  return { ...base, ...(ft === 3 ? { hexFeet: 3 } : {}), multiHex: coklu, status: 'active', order: cs.map((c) => c.id), turnIndex: 0, combatants,
    map: { ...(s0.map as NonNullable<BattleState['map']>), tiles: Array.from({ length: SIZE.rows }, () => '.'.repeat(SIZE.cols)), objects: [], zones: [] } } as BattleState;
}
const kisi = (id: string, size: Combatant['size'], pos: Offset, ek: Partial<Combatant> = {}): Combatant => ({ ...mk(id, { hp: 40, maxHp: 40, ...ek }), size, pos }) as Combatant;
/** `a`nın gövdesinden tam `n` altıgen uzakta duran `size` boyunda yaratığın yeri (3 ft). */
const uzakta = (a: Combatant, size: Combatant['size'], n: number): Offset => {
  const s = sahne([a]);
  return withinRange(O, 14, SIZE).find((h) => h.row > O.row && gap(s, a, { size, pos: h }) === n)!;
};

describe('MESAFE-GOVDE-2 kapısı', () => {
  it('166+ ve yalnız 5 ft altı ızgarada açık', () => {
    expect(MESAFE166_VERSION).toBe(166);
    expect(CURRENT_RULES).toBeGreaterThanOrEqual(166);
    expect(mesafe166On({ kuralSurumu: 166, hexFeet: 3 })).toBe(true);
    expect(mesafe166On({ kuralSurumu: 165, hexFeet: 3 })).toBe(false);
    expect(mesafe166On({ kuralSurumu: 166 })).toBe(false);
  });
  it('açıkken gövde ölçüsü `body.ts` ile aynı, kapalıyken çapa', () => {
    for (const x of ['T', 'S', 'M', 'L', 'H', 'G'] as const) for (const d of [3, 6, 9]) {
      const a = kisi('A', x, O), b = kisi('B', 'L', at(d));
      const s = sahne([a, b]);
      expect(uzak166(s, a, b)).toBe(gap(s, a, b));
      expect(uzak166(s, a, at(d))).toBe(Math.min(...bodyAt(s, a, O).map((h) => distance(h, at(d)))));
      for (const eski of [sahne([a, b], { surum: 165 }), sahne([a, b], { ft: 5 })]) expect(uzak166(eski, a, b)).toBe(d);
    }
    expect(uzak166(sahne([]), { size: 'M', pos: null }, O)).toBe(Infinity);
  });
  it('nesne, çevre, alan ve sabit menzil', () => {
    const l = kisi('A', 'L', O);
    const s = sahne([l]), e = sahne([l], { surum: 165 });
    const o = { at: at(3) } as MapObject;
    expect([nesneUzak166(s, l, o), nesneUzak166(e, l, o)]).toEqual([2, 3]);
    expect(cevre166(s, l, O, 1, SIZE).map(key).sort()).toEqual(withinRange(O, 2, SIZE).map(key).sort());
    expect(cevre166(e, l, O, 1, SIZE)).toHaveLength(7);
    expect([alanda166(s, l, new Set([key(at(1))])), alanda166(e, l, new Set([key(at(1))]))]).toEqual([true, false]);
    expect([menzil166(s, 10), menzil166(e, 10), menzil166(s, 30), menzil166(e, 30)]).toEqual([3, 2, 10, 6]);
  });
});

describe('auralar gövdeden', () => {
  const paladin = (level = 6) => kisi('P', 'M', O, { ownerId: 'p1', level, traits: ['aura-of-protection'], modifiers: { str: 3, dex: 0, con: 2, int: 0, wis: 0, cha: 3 } });
  it('Aura of Protection 10 ft = gövdeden 3 altıgen (165: çapadan 2)', () => {
    const p = paladin();
    const ic = kisi('C', 'M', uzakta(p, 'M', 3)), dis = kisi('C', 'M', uzakta(p, 'M', 4));
    expect(auraSaveOf(sahne([p, ic]), ic)).toBe(3);
    expect(auraSaveOf(sahne([p, dis]), dis)).toBe(0);
    expect(auraSaveOf(sahne([p, ic], { surum: 165 }), ic)).toBe(0);
    const y = kisi('C', 'M', at(2)), u = kisi('C', 'M', at(3));
    for (const surum of [165, 166]) expect([y, u].map((c) => auraSaveOf(sahne([p, c], { ft: 5, surum, coklu: false }), c))).toEqual([3, 0]);
  });
  it('Countercharm 30 ft = 10 altıgen', () => {
    const b = kisi('D', 'M', O, { ownerId: 'p2', traits: ['countercharm'] });
    const c = kisi('C', 'M', uzakta(b, 'M', 10)), d = kisi('C', 'M', uzakta(b, 'M', 11));
    expect(countercharmOf(sahne([b, c]), c)).toBe('D');
    expect(countercharmOf(sahne([b, d]), d)).toBeUndefined();
    expect(countercharmOf(sahne([b, c], { surum: 165 }), c)).toBeUndefined();
  });
  it('Pass without Trace 30 ft gövdeden', () => {
    const b = kisi('D', 'M', O, { ownerId: 'p2', effects: [{ id: 'x', name: 'Pass without Trace', sourceId: 'D', stealthAura: 6 }] as never });
    const c = kisi('C', 'M', uzakta(b, 'M', 10));
    expect(stealthAuraFor(sahne([b, c]), c)).toBe(true);
    expect(stealthAuraFor(sahne([b, c], { surum: 165 }), c)).toBe(false);
  });
  it('Spirit Guardians 15 ft = gövdeden 5 altıgen', () => {
    const a = kisi('A', 'M', O, { ownerId: 'p1', concentration: { spell: 'Spirit Guardians', slotLevel: 3 } as never });
    const bul = (n: number) => kisi('B', 'L', uzakta(a, 'L', n), { side: 'enemies' });
    const ic = bul(5), dis = bul(6);
    expect(inAura(sahne([a, ic]), a, ic.pos, ic)).toBe(true);
    expect(inAura(sahne([a, dis]), a, dis.pos, dis)).toBe(false);
    expect(inAura(sahne([a, ic], { surum: 165 }), a, ic.pos, ic)).toBe(false);
  });
  it('yaratıktan çıkan ışık gövdenin her altıgeninden', () => {
    const c = kisi('A', 'L', O, { effects: [{ id: 'l', name: 'Light', sourceId: 'A', light: 2 }] as never });
    // Işık yalnız gece/karanlık kuralı olan haritada hesaplanır.
    const isik = (s0: BattleState) => { const s = { ...s0, map: { ...s0.map!, id: 'orman', variantId: 'gece' } } as BattleState; return withinRange(O, 8, SIZE).filter((h) => litHexes(s).has(key(h))).length; };
    expect(isik(sahne([c]))).toBeGreaterThan(isik(sahne([c], { surum: 165 })));
    expect(isik(sahne([c], { ft: 5 }))).toBe(isik(sahne([c], { ft: 5, surum: 165 })));
  });
});

describe('dokunma', () => {
  it('yanındaki dosta iksir: iki Medium gövde bitişikken geçer (165: çapalar 2+ altıgen, reddedilirdi)', () => {
    const a = kisi('A', 'M', O, { ownerId: 'p1', consumables: { 'potion-of-healing': 1 } });
    const c = kisi('C', 'M', uzakta(a, 'M', 1), { hp: 5 }), d = kisi('C', 'M', uzakta(a, 'M', 2), { hp: 5 });
    expect(useItemProblem(sahne([a, c]), a, 'potion-of-healing', 'C')).toBeNull();
    expect(useItemProblem(sahne([a, d]), a, 'potion-of-healing', 'C')).toMatch(/5 ft/);
    expect(useItemProblem(sahne([a, c], { surum: 165 }), a, 'potion-of-healing', 'C')).toMatch(/5 ft/);
  });
});

describe('itme, hücum, çekme', () => {
  const boylar = ['M', 'L', 'H'] as const;
  /** `a`nın gövdesine bitişik bütün yerler. */
  const bitisik = (a: Combatant, size: Combatant['size']) => { const s = sahne([a]); return withinRange(O, 9, SIZE).filter((h) => gap(s, a, { size, pos: h }) === 1); };
  it('bitişik her konumda itme yönü bulunur ve hedef uzaklaşır; 165 çoğunda bulamıyordu', () => {
    let eskiYok = 0, hepsi = 0;
    for (const x of boylar) for (const y of boylar) {
      const a = kisi('A', x, O);
      for (const h of bitisik(a, y)) {
        const b = kisi('B', y, h, { side: 'enemies' }); const s = sahne([a, b]);
        const to = shoveHex(a, b, s)!;
        expect(to, `${x}→${y} ${key(h)}`).not.toBeNull();
        expect(distance(h, to)).toBe(1);
        expect(gap(s, a, { ...b, pos: to })).toBeGreaterThanOrEqual(1);
        expect(distance(O, to)).toBeGreaterThan(distance(O, h));
        hepsi++; if (!shoveHex(a, b, sahne([a, b], { surum: 165 }))) eskiYok++;
      }
      const uzak = kisi('B', y, uzakta(a, y, 2)); expect(shoveHex(a, uzak, sahne([a, uzak]))).toBeNull();
    }
    expect(eskiYok).toBeGreaterThan(hepsi / 2);
  });
  it('hücum: hedef koşu yönünde gövdeden bitişikse tutar, uzaksa ve ters yönde tutmaz', () => {
    const b = kisi('B', 'M', O, { side: 'enemies' });
    const a0 = kisi('A', 'L', uzakta(b, 'L', 1));
    const yon = [0, 1, 2, 3, 4, 5].filter((dir) => chargeHolds({ ...a0, run: { dir, hexes: 8 } } as Combatant, b, 20, sahne([a0, b])));
    expect(yon.length).toBeGreaterThan(0);
    expect(yon.length).toBeLessThan(6);
    const a = { ...a0, run: { dir: yon[0]!, hexes: 8 } } as Combatant;
    expect(chargeHolds({ ...a, run: { dir: yon[0]!, hexes: 3 } } as Combatant, b, 20, sahne([a, b]))).toBe(false);
    expect(chargeHolds({ ...a, pos: uzakta(b, 'L', 2) }, b, 20, sahne([a, b]))).toBe(false);
    expect(chargeHolds(a, b, 20, sahne([a, b], { surum: 165 }))).toBe(false);
  });
  it('çekilen, çekenin gövdesinin dibinde durur ve ona çarpmaz', () => {
    const a = kisi('A', 'L', O), b = kisi('B', 'M', uzakta(a, 'M', 3), { side: 'enemies' });
    const cek = (surum: number) => { const s = { ...sahne([a, b], { surum }), houseRules: { carpmaHasari: true } } as BattleState;
      return { s, evs: forcedMove(s, 'B', 'pull', 30, 'A', () => 0.5, { origin: a.pos! }) }; };
    const y = cek(166); const son = applyEvents(y.s, y.evs);
    expect(gap(son, son.combatants.A!, son.combatants.B!)).toBe(1);
    expect([son.combatants.A!.hp, son.combatants.B!.hp]).toEqual([40, 40]);
    expect(y.evs.every((e) => e.type === 'pushed')).toBe(true);
    const e = cek(165); expect(e.evs.some((x) => x.type !== 'pushed')).toBe(true);
  });
});

describe('Flaming Sphere (3 ft)', () => {
  const LOW = { str: -10, dex: -10, con: -10, int: -10, wis: -10, cha: -10 };
  /** Küre çağrılır, bir tur geçer; sonra çarpma denenir. */
  function kure(size: Combatant['size'], o: Opt = {}) {
    const a = kisi('A', 'M', { col: 12, row: 15 }, { ownerId: 'p1', spellNames: ['Flaming Sphere'], spellSaveDc: 13, spellAttack: 5, spellMod: 3, spellSlots: [4, 3, 3, 0, 0, 0, 0, 0, 0] } as never);
    const b = kisi('B', size, { col: 24, row: 15 }, { side: 'enemies', saves: LOW, hp: 90, maxHp: 90 });
    const s0 = sahne([a, b], o);
    const events: BattleEvent[] = [{ type: 'battle_started', state: s0 }];
    let s = s0;
    const yap = (cmd: Command, ctx = P1) => { const r = execute(s, cmd, ctx, () => 0.5); if (!r.ok) throw new Error(r.error); s = r.state; events.push(...r.events); return r.events; };
    yap({ type: 'cast_spell', actorId: 'A', spellName: 'Flaming Sphere', targetHex: { col: 17, row: 15 } });
    s = { ...s, combatants: { ...s.combatants, A: { ...s.combatants.A!, economy: { ...s.combatants.A!.economy, action: false, bonus: false } } } };
    events.length = 0; events.push({ type: 'battle_started', state: s });
    return { yap, state: () => s, events };
  }
  const sphere = (s: BattleState) => Object.values(s.combatants).find((c) => c.summon?.spell === 'Flaming Sphere')!;

  for (const size of ['S', 'M', 'L', 'H', 'G'] as const) {
    it(`${size} hedefe çarpar: küre gövdenin dibinde durur, bir save`, () => {
      const r = kure(size);
      expect(ramTargets(r.state(), r.state().combatants.A!).map((c) => c.id)).toEqual(['B']);
      const evs = r.yap({ type: 'summon_move', actorId: 'A', to: { col: 24, row: 15 }, ramId: 'B' });
      expect(evs.filter((e) => e.type === 'save_resolved' && e.targetId === 'B')).toHaveLength(1);
      const s = r.state();
      expect(gap(s, sphere(s), s.combatants.B!)).toBe(1);
      expect(s.combatants.B!.hp).toBeLessThan(90);
      expect(replay(r.events)).toEqual(s);
    });
  }
  it('165: Large ve üstüne çarptırılamıyordu; 5 ft ızgarada 165 = 166', () => {
    for (const size of ['L', 'H', 'G'] as const) expect(ramStop(kure(size, { surum: 165 }).state(), kure(size, { surum: 165 }).state().combatants.A!, 'B')).toBeNull();
    for (const size of ['M', 'L', 'H'] as const) for (const coklu of [false, true]) {
      const dur = [165, 166].map((surum) => { const s = kure(size, { surum, ft: 5, coklu }).state(); return ramStop(s, s.combatants.A!, 'B'); });
      expect(dur[1]).toEqual(dur[0]);
    }
  });
});
