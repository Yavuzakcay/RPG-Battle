/**
 * Görev ALEV-YAYILMA (kural sürümü 115): alev yüzeyi bitişik yağı, gresi ve ağı tutuşturur; tur başına tek halka.
 * 114'te eski davranış (tek komutta zincir, ağa yayılma yok).
 */
import { describe, expect, it } from 'vitest';
import { execute } from './commands';
import { startBattle } from './create';
import { GM, P1, mk } from './fixtures';
import { applyEvents, replay } from './reduce';
import { surfaceEvent, surfacesAt } from './surfaces';
import { fireSpreadRoundEvents, resolveHexEffects, rowAt, INTERACTIONS, type Incoming } from './hexResolver';
import { ALEV_YAYILMA_VERSION, alevYayilmaOn } from './alevYayilmaSurum';
import { CURRENT_RULES } from './ruleVersion';
import type { Offset } from '../rules/hex';
import type { Rng } from '../rules/dice';
import type { BattleEvent, BattleState, Combatant, SpellZone, SurfaceKind } from './types';

const o = (col: number, row: number): Offset => ({ col, row });
const high: Rng = () => 0.99;
const LOW = { str: -10, dex: -10, con: -10, int: -10, wis: -10, cha: -10 };

function arena(v: number, pos: Record<string, Offset> = {}): BattleState {
  const a = mk('A', { ownerId: 'p1', hp: 80, maxHp: 80, concentration: { spell: 'Web' } as never });
  const b = mk('B', { side: 'enemies', hp: 500, maxHp: 500, saves: LOW });
  const c = mk('C', { ownerId: 'p1', hp: 200, maxHp: 200, saves: LOW });
  const st = startBattle('alev', 'd-z-zemin', [a, b, c], () => 0.5, { map: { id: 'col' }, kuralSurumu: v }).state;
  const at: Record<string, Offset> = { A: o(0, 0), B: o(14, 6), C: o(14, 0), ...pos };
  const combatants = Object.fromEntries(Object.entries(st.combatants).map(([id, c0]) => [id, { ...(c0 as Combatant), pos: at[id] ?? null }]));
  return { ...st, status: 'active', order: ['A', 'B', 'C'], turnIndex: 0, combatants,
    map: { ...(st.map as NonNullable<BattleState['map']>), tiles: Array.from({ length: 7 }, () => '.'.repeat(15)), zones: [], objects: [] } } as BattleState;
}
const surf = (s: BattleState, kind: SurfaceKind, hexes: Offset[]) => applyEvents(s, [surfaceEvent(s, kind, hexes, 'gm', 'enemies')]);
const spellZone = (s: BattleState, spellId: string, hexes: Offset[], extra: Partial<SpellZone> = {}): BattleState => applyEvents(s, [{ type: 'zone_created', zone: {
  id: `${spellId}:z`, spellId, name: spellId, casterId: 'A', side: 'party', dc: 13, slotLevel: 1, hexes, ...extra } }]);
const kinds = (s: BattleState, h: Offset) => surfacesAt(s, h).map((z) => z.surface).sort();
const spellAt = (s: BattleState, id: string, h: Offset) => (s.map?.zones ?? []).some((z) => !z.surface && z.spellId === id && z.hexes.some((x) => x.col === h.col && x.row === h.row));
/** Yeni alev (komutla oluşmuş gibi) ve çözücü. */
function ignite(s0: BattleState, hexes: Offset[]) {
  const ev = surfaceEvent(s0, 'fire', hexes, 'A', 'party');
  const s = applyEvents(s0, [ev]);
  const inc: Incoming[] = [{ kind: 'zone', zoneId: (ev as Extract<BattleEvent, { type: 'zone_created' }>).zone.id }];
  const r = resolveHexEffects(s, inc, high);
  return { ...r, state: applyEvents(s, r.events) };
}
/** Tur başı yayılması (tur ilerlemiş gibi). */
function tick(s0: BattleState) {
  const s = { ...s0, round: s0.round + 1 };
  const ev = fireSpreadRoundEvents(s, s, high);
  return { events: ev, state: applyEvents(s, ev) };
}
/** Yağ (3,3) — gres (4,3) — ağ (5,3),(6,3) sırası; alev (2,3)'te tutuşur. */
const line = (v: number, pos: Record<string, Offset> = {}) => {
  let s = surf(arena(v, pos), 'oil', [o(3, 3)]);
  s = spellZone(s, 'grease', [o(4, 3)], { until: 50 });
  return spellZone(s, 'web', [o(5, 3), o(6, 3)], { concentration: 'Web', until: 50 });
};

describe('ALEV-YAYILMA: sabit ve veri', () => {
  it('kural sürümü 115, güncel sürüm en az 115', () => {
    expect(ALEV_YAYILMA_VERSION).toBe(115);
    expect(CURRENT_RULES).toBeGreaterThanOrEqual(ALEV_YAYILMA_VERSION);
    expect(alevYayilmaOn({ kuralSurumu: 115 })).toBe(true);
    expect(alevYayilmaOn({ kuralSurumu: 114 })).toBe(false);
  });
  it('oilSpread satırı 115 bloğuyla ağı kapsar; 114 satırı aynen', () => {
    const row = INTERACTIONS.find((r) => r.id === 'oilSpread')!;
    expect(rowAt(row, 114)).toBe(row);
    expect(rowAt(row, 114).b.alan).toEqual(['grease']);
    const v104 = rowAt(row, 115);
    expect(v104.b.alan).toEqual(['grease', 'web']);
    expect(v104.a.yuzey).toEqual(['fire', 'burningWeb']);
    expect(v104.gibi).toEqual(['fireOil', 'fireGrease', 'fireWeb']);
    expect(v104.halka).toBe('tur');
  });
});

describe('ALEV-YAYILMA 115: yağ → gres → ağ zinciri, tur başına tek halka', () => {
  it('tutuşmada yalnız ilk halka; sonraki halkalar tur başında birer birer', () => {
    const r0 = ignite(line(115), [o(2, 3)]);
    expect(kinds(r0.state, o(3, 3))).toEqual(['fire']);
    expect(spellAt(r0.state, 'grease', o(4, 3))).toBe(true);
    expect(r0.chainLimited).toBe(false);
    const oilFire = surfacesAt(r0.state, o(3, 3))[0]!;
    expect(oilFire.yayilma).toBe(r0.state.round + 1);
    // Tur 2: yağ alevi gresi tutuşturur; ağ bekler.
    const r1 = tick(r0.state);
    expect(kinds(r1.state, o(4, 3))).toEqual(['fire']);
    expect(spellAt(r1.state, 'grease', o(4, 3))).toBe(false);
    expect(spellAt(r1.state, 'web', o(5, 3))).toBe(true);
    expect(r1.events.some((e) => e.type === 'surface_reacted' && e.row === 'oilSpread')).toBe(true);
    // Tur 3: gres alevi bitişik ağ altıgenini yanan ağa çevirir; uzaktaki ağ altıgeni bekler.
    const r2 = tick(r1.state);
    expect(kinds(r2.state, o(5, 3))).toEqual(['burningWeb']);
    expect(spellAt(r2.state, 'web', o(6, 3))).toBe(true);
    // Tur 4: yanan ağ ağın kalanına.
    const r3 = tick(r2.state);
    expect(kinds(r3.state, o(6, 3))).toEqual(['burningWeb']);
    expect(spellAt(r3.state, 'web', o(6, 3))).toBe(false);
  });
  it('ateş doğrudan ağa: yalnız değen altıgen hemen yanar (SRD Web), komşu ağ sonraki tur başında', () => {
    const s = spellZone(arena(115), 'web', [o(3, 3), o(4, 3)], { concentration: 'Web', until: 50 });
    const r = resolveHexEffects(s, [{ kind: 'element', element: 'fire', hexes: [o(3, 3)], actorId: 'A', dc: 15, damage: 10, hitIds: [], label: 'test' }], high);
    const s1 = applyEvents(s, r.events);
    expect(kinds(s1, o(3, 3))).toEqual(['burningWeb']);
    expect(spellAt(s1, 'web', o(4, 3))).toBe(true);
    expect(surfacesAt(s1, o(3, 3))[0]!.concentration).toBe('Web');
    expect(kinds(tick(s1).state, o(4, 3))).toEqual(['burningWeb']);
  });
  it('art arda yağ birikintileri: komutta yalnız bitişik olan; zincir sınırı yok', () => {
    let s = arena(115);
    for (const c of [3, 4, 5, 6]) s = surf(s, 'oil', [o(c, 3)]);
    const r = ignite(s, [o(2, 3)]);
    expect(kinds(r.state, o(3, 3))).toEqual(['fire']);
    expect(kinds(r.state, o(4, 3))).toEqual(['oil']);
    expect(r.chainLimited).toBe(false);
    const t = tick(r.state);
    expect(kinds(t.state, o(4, 3))).toEqual(['fire']);
    expect(kinds(t.state, o(5, 3))).toEqual(['oil']);
  });
  it('tutuşan yağın üstündeki bir kez yanar; kaynağın tur başı yayılması onu yeniden yakmaz', () => {
    const r0 = ignite(line(115, { B: o(3, 3) }), [o(2, 3)]);
    const hp0 = r0.state.combatants.B!.hp;
    expect(hp0).toBeLessThan(500);
    const hurts = r0.events.filter((e) => (e.type === 'save_resolved' || e.type === 'effect_tick' || e.type === 'map_effect') && 'targetId' in e && e.targetId === 'B');
    expect(hurts.length).toBe(1);
    const r1 = tick(r0.state);
    expect(r1.state.combatants.B!.hp).toBe(hp0);
  });
  it('yayılma satırının anahtarı kapalıyken (mixOilSpread) tur başı yayılması yok', () => {
    let s = line(115);
    s = { ...s, map: { ...s.map!, ruleToggles: { mixOilSpread: false } } };
    const r0 = ignite(s, [o(2, 3)]);
    expect(kinds(r0.state, o(3, 3))).toEqual(['oil']);
    expect(spellAt(r0.state, 'grease', o(4, 3))).toBe(true);
    expect(tick(r0.state).events).toEqual([]);
  });
  it('greaseFlammable kapalıyken gres tutuşmaz, ağ gresin ötesinde kalır', () => {
    let s = line(115);
    s = { ...s, map: { ...s.map!, ruleToggles: { greaseFlammable: false } } };
    const r1 = tick(ignite(s, [o(2, 3)]).state);
    expect(spellAt(r1.state, 'grease', o(4, 3))).toBe(true);
    expect(spellAt(tick(r1.state).state, 'web', o(5, 3))).toBe(true);
  });
});

describe('ALEV-YAYILMA 114: eski davranış', () => {
  it('tek komutta zincir (yağ ve gres birlikte), ağa yayılma yok, tur başı yayılması yok', () => {
    const r0 = ignite(line(114), [o(2, 3)]);
    expect(kinds(r0.state, o(3, 3))).toEqual(['fire']);
    expect(kinds(r0.state, o(4, 3))).toEqual(['fire']);
    expect(spellAt(r0.state, 'web', o(5, 3))).toBe(true);
    expect(surfacesAt(r0.state, o(3, 3))[0]!.yayilma).toBeUndefined();
    expect(tick(r0.state).events).toEqual([]);
  });
});

describe('ALEV-YAYILMA 115: komut akışı ve replay', () => {
  const run = (s: BattleState, cmd: Parameters<typeof execute>[1]) => {
    const who = 'actorId' in cmd ? s.combatants[cmd.actorId as string] : undefined;
    const r = execute(s, cmd, who?.side === 'party' ? P1 : GM, high);
    if (!r.ok) throw new Error(r.error);
    return r;
  };
  const endRound = (s0: BattleState) => {
    let s = s0;
    const events: BattleEvent[] = [];
    const round = s.round;
    for (let i = 0; i < 6 && s.round === round; i++) {
      const r = run(s, { type: 'end_turn', actorId: s.order[s.turnIndex]! });
      events.push(...r.events); s = r.state;
    }
    return { state: s, events };
  };
  it('place_surface ile alev → tur sonları: gres, sonra ağ; yanan ağın süresi dolsa da halka sürer; replay aynı', () => {
    const s0 = line(115);
    const lit = run(s0, { type: 'place_surface', kind: 'fire', hexes: [o(2, 3)] });
    expect(kinds(lit.state, o(3, 3))).toEqual(['fire']);
    expect(spellAt(lit.state, 'grease', o(4, 3))).toBe(true);
    const r1 = endRound(lit.state);
    expect(kinds(r1.state, o(4, 3))).toEqual(['fire']);
    // Komut sonu çözücüsü tur başında yeni tutuşanı ikinci kez yaymaz.
    expect(spellAt(r1.state, 'web', o(5, 3))).toBe(true);
    const r2 = endRound(r1.state);
    expect(spellAt(r2.state, 'web', o(5, 3))).toBe(false);
    expect(spellAt(r2.state, 'web', o(6, 3))).toBe(true);
    const r3 = endRound(r2.state);
    // (5,3) yanan ağı 1 tur sürdü ve bitti; yine de (6,3) bu tur tutuştu.
    expect(kinds(r3.state, o(5, 3))).toEqual([]);
    expect(spellAt(r3.state, 'web', o(6, 3))).toBe(false);
    expect(replay([{ type: 'battle_started', state: s0 }, ...lit.events, ...r1.events, ...r2.events, ...r3.events])).toEqual(r3.state);
  });
});
