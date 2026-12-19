/**
 * Görev GOVDE-158 (kural sürümü 158): çok altıgenli yaratığın kendinden çıkan alanı gövdeden (kenar altıgeni, yayılım
 * gövdenin her altıgeninden), sahibi kendi alanında değil; yapay zekâ hasar türüne bağışık, ek etkisiz dostu vurulan dost saymaz.
 * 157 ve altı ile tek altıgenli yaratık aynen.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { registerFixtureMap, UC_FT } from '../map/fixtures/ucFt';
import { combatantFromMonster, startBattle } from './create';
import { areaHarmlessTo, bestAim, pickArea } from './areaAttack';
import { chooseCommand } from './ai';
import { bodyFitProblem } from './movement';
import { bodyOf } from './body';
import { getMonster } from '../data';
import { mk } from './fixtures';
import { GOVDE158_VERSION, govde158On } from './govde158Surum';
import { CURRENT_RULES } from './ruleVersion';
import { distance, type Offset } from '../rules/hex';
import type { AreaTargetSpec } from './areaAttack';
import type { BattleState, Combatant } from './types';

/** Gargantuan Kadim Bronz (D), yanında Genç Bronz dostu (Y, yıldırıma bağışık) ve iki kahraman; çok altıgen açık/kapalı. */
function sahne(kuralSurumu: number, multiHex = true): BattleState {
  const D0 = { ...combatantFromMonster(getMonster('ancient-bronze-dragon'), { id: 'D', kuralSurumu }), side: 'enemies' as const };
  const Y0 = { ...combatantFromMonster(getMonster('young-bronze-dragon'), { id: 'Y', kuralSurumu }), side: 'enemies' as const };
  const started = startBattle('a158', 'd-z-zemin', [mk('A', { ownerId: 'p1' }), mk('B', { ownerId: 'p1' }), D0, Y0], () => 0.5, { map: { id: 'col' }, multiHex });
  const tiles = Array.from({ length: 11 }, () => '.'.repeat(21));
  const c = started.state.combatants;
  const D: Combatant = { ...(c.D as Combatant), pos: { col: 4, row: 5 }, fly: 0, altitudeFt: 0 };
  const Y: Combatant = { ...(c.Y as Combatant), pos: { col: 9, row: 5 }, fly: 0, altitudeFt: 0 };
  const A: Combatant = { ...(c.A as Combatant), pos: { col: 13, row: 5 } };
  const B: Combatant = { ...(c.B as Combatant), pos: { col: 16, row: 5 } };
  return { ...started.state, kuralSurumu, status: 'active', order: ['D', 'Y', 'A', 'B'], turnIndex: 0,
    map: { ...(started.state.map as NonNullable<BattleState['map']>), tiles }, combatants: { ...c, D, Y, A, B } } as BattleState;
}

const nefes = (s: BattleState): { i: number; spec: AreaTargetSpec } => {
  const D = s.combatants.D as Combatant;
  const i = D.attacks.findIndex((a) => a.name === 'Lightning Breath');
  return { i, spec: D.attacks[i]!.area as AreaTargetSpec };
};
const ids = (s: BattleState, spec: AreaTargetSpec, aim: Offset | null) => {
  const p = pickArea(s, s.combatants.D as Combatant, spec, 0, aim);
  if ('ok' in p) throw new Error(p.error);
  return p;
};

beforeAll(() => registerFixtureMap());

/** 3 ft fikstür haritası: Medium büyücü 3 altıgen kaplar (çok altıgen açık), önünde bir düşman. */
function ince(kuralSurumu: number): BattleState {
  const s = startBattle('a158i', 'yeralt-ma-ara', [mk('W', { ownerId: 'p1' }), { ...mk('E'), side: 'enemies' as const }], () => 0.5,
    { kuralSurumu, map: { id: UC_FT.id, variantId: 'varsayilan' } } as never).state;
  const W: Combatant = { ...(s.combatants.W as Combatant), pos: { col: 5, row: 5 } };
  const E: Combatant = { ...(s.combatants.E as Combatant), pos: { col: 9, row: 5 } };
  return { ...s, kuralSurumu, status: 'active', combatants: { ...s.combatants, W, E } } as BattleState;
}

describe('GOVDE-158', () => {
  it('sürüm sabiti 158, güncel sürüm en az 158', () => {
    expect(GOVDE158_VERSION).toBe(158);
    expect(CURRENT_RULES).toBeGreaterThanOrEqual(GOVDE158_VERSION);
    expect(govde158On({ kuralSurumu: 157 })).toBe(false);
    expect(govde158On({ kuralSurumu: 158 })).toBe(true);
  });

  it('158: nefes gövde kenarından çıkar, sahibi ve gövdesi alanda değil', () => {
    const s = sahne(158);
    const D = s.combatants.D as Combatant;
    const body = bodyOf(s, D);
    expect(body.length).toBeGreaterThan(1);
    const p = ids(s, nefes(s).spec, { col: 13, row: 5 });
    expect(p.reached.map((x) => x.c.id)).not.toContain('D');
    expect(p.reached.map((x) => x.c.id)).toContain('A');
    expect(body.some((b) => b.col === p.origin.col && b.row === p.origin.row)).toBe(true);
    expect(distance(p.origin, D.pos as Offset)).toBeGreaterThan(0);
    expect(p.hexes.some((h) => body.some((b) => b.col === h.col && b.row === h.row))).toBe(false);
  });

  it('157: eski davranış (çapadan çıkar, gövdesi alana değer)', () => {
    const s = sahne(157);
    const p = ids(s, nefes(s).spec, { col: 13, row: 5 });
    expect(p.reached.map((x) => x.c.id)).toContain('D');
    expect(p.origin).toEqual(s.combatants.D!.pos);
  });

  it('158: yayılım gövdenin her altıgeninden ölçülür', () => {
    const spec: AreaTargetSpec = { shape: 'emanation', sizeFt: 10, origin: 'self', targets: 'all' };
    const yeni = ids(sahne(158), spec, null);
    const eski = ids(sahne(157), spec, null);
    const D = sahne(158).combatants.D as Combatant;
    const r = Math.max(...bodyOf(sahne(158), D).map((b) => distance(b, D.pos as Offset)));
    expect(Math.max(...yeni.hexes.map((h) => distance(h, D.pos as Offset)))).toBeGreaterThan(r);
    expect(yeni.hexes.length).toBeGreaterThan(eski.hexes.length);
  });

  it('çok altıgen kapalı: 158 ile 157 aynı alan', () => {
    const a = ids(sahne(158, false), nefes(sahne(158, false)).spec, { col: 13, row: 5 });
    const b = ids(sahne(157, false), nefes(sahne(157, false)).spec, { col: 13, row: 5 });
    expect(a.hexes).toEqual(b.hexes);
    expect(a.reached.map((x) => x.c.id)).toEqual(b.reached.map((x) => x.c.id));
  });

  it('3 ft harita: Medium büyücü kendi konisinde değil (158), 157 ve altında gövdesi koniye değebilir', () => {
    const cone: AreaTargetSpec = { shape: 'cone', sizeFt: 15, origin: 'self', targets: 'all' };
    const yeni = ince(158);
    expect(bodyOf(yeni, yeni.combatants.W as Combatant).length).toBe(3);
    for (const aim of [{ col: 9, row: 5 }, { col: 5, row: 1 }, { col: 1, row: 5 }, { col: 5, row: 10 }, { col: 8, row: 2 }, { col: 2, row: 8 }]) {
      const p = pickArea(yeni, yeni.combatants.W as Combatant, cone, 0, aim);
      if ('ok' in p) throw new Error(p.error);
      expect(p.reached.map((x) => x.c.id)).not.toContain('W');
    }
    const eski = ince(157);
    const kendine = [{ col: 9, row: 5 }, { col: 5, row: 1 }, { col: 1, row: 5 }, { col: 5, row: 10 }, { col: 8, row: 2 }, { col: 2, row: 8 }]
      .some((aim) => { const p = pickArea(eski, eski.combatants.W as Combatant, cone, 0, aim); return !('ok' in p) && p.reached.some((x) => x.c.id === 'W'); });
    expect(kendine).toBe(true);
  });

  it('yüzücü gövde: derin su 158\'de sığar, 157\'de sığmaz; yüzmeyen 158\'de de sığmaz', () => {
    const gol = (v: number) => { const s = sahne(v); return { ...s, map: { ...s.map!, tiles: s.map!.tiles.map((r) => 'w'.repeat(r.length)) } } as BattleState; };
    const D = gol(158).combatants.D as Combatant;
    const yuzen = { ...D, swimFt: 40 };
    const to = { col: 5, row: 5 };
    expect(bodyFitProblem(gol(158), yuzen, to)).toBeNull();
    expect(bodyFitProblem(gol(157), yuzen, to)).not.toBeNull();
    expect(bodyFitProblem(gol(158), { ...D, swimFt: 0 }, to)).not.toBeNull();
  });

  it('yapay zekâ: yıldırıma bağışık dost zararsız, ek etkili nefeste değil', () => {
    const s = sahne(158);
    const D = s.combatants.D as Combatant;
    const Y = s.combatants.Y as Combatant;
    const { i, spec } = nefes(s);
    expect(areaHarmlessTo(s, D, i, Y)).toBe(true);
    expect(areaHarmlessTo(s, D, i, s.combatants.A as Combatant)).toBe(false);
    const rep = D.attacks.findIndex((a) => a.name === 'Repulsion Breath');
    expect(areaHarmlessTo(s, D, rep, Y)).toBe(false);
    const sees = (c: Combatant) => c.side === 'party';
    const eski = bestAim(s, D, spec, 0, sees);
    const yeni = bestAim(s, D, spec, 0, sees, { harmless: (c) => areaHarmlessTo(s, D, i, c) });
    expect(yeni?.allies).toBe(0);
    expect(yeni!.foes).toBeGreaterThanOrEqual(eski!.foes);
    expect(yeni!.foes).toBe(2);
  });

  it('yapay zekâ: Multiattack\'ı olan çok altıgenli canavar uzun erişimli tek saldırıda durmaz, Multiattack yerine yürür (157: Tail)', () => {
    const sahneA = (v: number, multiHex = true): BattleState => {
      const D0 = { ...combatantFromMonster(getMonster('alphadrake'), { id: 'D', kuralSurumu: v }), side: 'enemies' as const };
      const st = startBattle('m158', 'd-z-zemin', [mk('A', { ownerId: 'p1' }), D0], () => 0.5, { map: { id: 'col' }, multiHex }).state;
      const c = st.combatants;
      // Nefes ve Tidal Surge harcanmış; kahramanın canı Tail'le düşmeyecek kadar (yoksa iki seçenek de eşit puan alır).
      const D: Combatant = { ...(c.D as Combatant), pos: { col: 4, row: 5 }, rechargeUsed: (c.D as Combatant).attacks.map((_, i) => i) };
      const A: Combatant = { ...(c.A as Combatant), pos: { col: multiHex ? 9 : 8, row: 5 }, hp: 300, maxHp: 300 };
      return { ...st, kuralSurumu: v, status: 'active', order: ['D', 'A'], turnIndex: 0,
        map: { ...(st.map as NonNullable<BattleState['map']>), tiles: Array.from({ length: 11 }, () => '.'.repeat(21)) }, combatants: { ...c, D, A } } as BattleState;
    };
    // Huge gövde (7 altıgen): 20 ft Tail kahramana yetişiyor, 15 ft Bite/Claw yetişmiyor.
    const eski = chooseCommand(sahneA(157));
    expect(eski.type === 'monster_attack' && eski.attackIndex).toBe(2);
    const yeni = chooseCommand(sahneA(158));
    expect(yeni.type).toBe('move');
    if (yeni.type === 'move') expect(distance(yeni.to, { col: 9, row: 5 })).toBeLessThanOrEqual(2);
    // Tek altıgenli gövdede 158 = 157 (yalnız çok altıgen).
    const tek = chooseCommand(sahneA(158, false));
    expect(tek.type === 'monster_attack' && tek.attackIndex).toBe(2);
  });
});
