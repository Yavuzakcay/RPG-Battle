/**
 * Görev GEM-TAM Faz 1 (kural sürümü 132): taş ejderha hatlarının yapı ve kaynak eksikleri. Her parça 131'de kapalı
 * (eski kayıt/replay aynen; ayrıntılı eski = yeni imzası `src/sim/gemTamRegresyon.test.ts`).
 */
import { describe, expect, it } from 'vitest';
import { getMonster } from '../data';
import { combatantFromMonster, startBattle } from './create';
import { syncAuras } from './auras';
import { effectiveAc } from './divine';
import { teleportProblem } from './teleport';
import { riderOf } from './riders';
import { riderExtras } from './riders';
import { applyEvents } from './reduce';
import { mountBondEvents } from './katalog109Ozel';
import { alfaBondEvents, gemKilitId, omegaFallenEvents } from './gemTam';
import { moveCostFn } from './movement';
import { diggable } from './burrow';
import { saveMode } from './durations';
import { saveDice } from './effectDice';
import { GEM_TAM1_VERSION } from './gemTamSurum';
import { CURRENT_RULES } from './ruleVersion';
import { mk, scripted } from './fixtures';
import type { BattleState, Combatant } from './types';

const V = GEM_TAM1_VERSION;
/** katalog109.test.ts `arena109` ile aynı (test dosyası içe aktarılınca onun testleri de koşar). */
function arena109(monsterId: string, others: Combatant[], v = CURRENT_RULES, bossPos = { col: 3, row: 3 }): BattleState {
  const d = { ...combatantFromMonster(getMonster(monsterId), { id: 'D', kuralSurumu: v }), initiativeBonus: 30 };
  const parts = [d, ...others];
  const started = startBattle('k109', 'd-z-zemin', parts, scripted(...parts.map(() => [20, 10] as [number, number])), { map: { id: 'col' }, kuralSurumu: v });
  const cs = { ...started.state.combatants };
  cs.D = { ...(cs.D as Combatant), pos: bossPos };
  for (const o of others) if (o.pos) cs[o.id] = { ...(cs[o.id] as Combatant), pos: o.pos };
  return { ...started.state, status: 'active', combatants: cs };
}
const C = (s: BattleState, id: string) => s.combatants[id] as Combatant;
const foe = (id: string, col: number, p: Partial<Combatant> = {}) => mk(id, { ownerId: 'p1', hp: 100, maxHp: 100, pos: { col, row: 3 }, ...p });
const ally = (id: string, col: number) => mk(id, { side: 'enemies', hp: 100, maxHp: 100, pos: { col, row: 3 } } as Partial<Combatant>);
const ground = (s: BattleState, tiles?: string[]): BattleState => ({ ...s, map: { ...(s.map as NonNullable<BattleState['map']>), tiles: tiles ?? Array.from({ length: 7 }, () => '.'.repeat(15)), objects: [] } });

describe('GEM-TAM Faz 1: sürüm ve veri', () => {
  it('132 güncel; Kadim CR 26–30, Alphatain Thunder Breath', () => {
    expect(V).toBe(132);
    expect(CURRENT_RULES).toBeGreaterThanOrEqual(V);
    expect(['sigmawyrm', 'omegawyrm', 'deltawyrm', 'alphawyrm', 'gammawyrm'].map((id) => getMonster(id).cr)).toEqual(['26', '27', '28', '29', '30']);
    // GEM-TAM Faz 2 (133): kayıtta imza adı; 132 savaşçısı eski adla.
    expect(combatantFromMonster(getMonster('alphawyrm'), { id: 'W', kuralSurumu: 132 }).attacks.map((a) => a.name)).toContain('Thunder Breath');
    expect(getMonster('alphawyrm').attacks.map((a) => a.name)).not.toContain('Ice Breath');
  });
});

describe('E1: Attribute 20 Lock (Yetişkin, Kadim)', () => {
  it('Alfa: 60 ft içindeki dostlara AC +2 (kendisi hariç); 131 yok', () => {
    for (const v of [V, V - 1]) {
      const s = syncAuras(arena109('alphadrake', [ally('E', 6), foe('A', 4)], v));
      const want = v >= V ? 2 : 0;
      expect(C(s, 'E').auraAc ?? 0).toBe(want);
      expect(effectiveAc(s, C(s, 'E'))).toBe(C(s, 'E').ac + want);
      expect(C(s, 'D').auraAc ?? 0).toBe(0);
      expect(C(s, 'A').auraAc ?? 0).toBe(0);
    }
  });

  it('Alfa: Aberration hedefe yakın dövüş vuruşlarında +2d10 gök gürültüsü (Bite, Claw, Tail); 131 yok', () => {
    const spec = riderOf('alphawyrm', 'Claw', V);
    expect(spec?.conditional).toEqual([{ dice: '2d10', type: 'thunder', when: 'aberration' }]);
    expect(riderOf('alphawyrm', 'Claw', V - 1)).toBeUndefined();
    const actor = mk('D', {}), plain = mk('T', {}), abe = mk('T', { creatureType: 'aberration' } as Partial<Combatant>);
    expect(riderExtras(spec, { mode: 'normal', critical: false, actor, target: plain }, scripted([5, 5]))).toHaveLength(0);
    expect(riderExtras(spec, { mode: 'normal', critical: false, actor, target: abe }, scripted([5, 5]))[0]).toMatchObject({ type: 'thunder' });
  });

  it('Gamma: 60 ft içindeki düşman ışınlanamaz; 131 ışınlanır', () => {
    for (const v of [V, V - 1]) {
      const s = ground(syncAuras(arena109('gammadrake', [foe('A', 6)], v)));
      const why = teleportProblem(s, C(s, 'A'), { col: 9, row: 3 }, { rangeFt: 30, sight: false });
      expect(why === null).toBe(v < V);
    }
  });

  it('Omega: 60 ft içinde düşen rakipten 25 geçici can ve rakibe iyileşme kilidi; 131 yok, uzaktaki sayılmaz', () => {
    for (const v of [V, V - 1]) {
      const before = arena109('omegadrake', [foe('A', 2), foe('B', 14)], v, { col: 0, row: 3 });
      const after = { ...before, combatants: { ...before.combatants, A: { ...C(before, 'A'), hp: 0 }, B: { ...C(before, 'B'), hp: 0 } } };
      const ev = omegaFallenEvents(before, after);
      if (v < V) { expect(ev).toHaveLength(0); continue; }
      expect(ev).toEqual([{ type: 'temp_hp', targetId: 'D', amount: 25, label: 'Attribute 20 Lock' },
        { type: 'effect_added', targetId: 'A', effect: expect.objectContaining({ id: gemKilitId('D'), noHeal: true }) }]);
      const s = applyEvents(after, ev);
      expect(C(s, 'D').tempHp).toBe(25);
      const healed = applyEvents(s, [{ type: 'healed', actorId: 'A', targetId: 'A', label: 'x', amount: 10, targetHpAfter: 10 }]);
      expect(C(healed, 'A').hp).toBe(0);
    }
  });
});

describe('D: Omega Toprak Bükme', () => {
  const tiles = ['...............', '...............', '...............', '...tt.ww.n.....', '...............', '...............', '...............'];
  it('zorlu araziyi yok sayar, suya giremez; 131 eski yürüyüş', () => {
    for (const v of [V, V - 1]) {
      const s = ground(arena109('omeglet', [foe('A', 12)], v), tiles);
      const cost = moveCostFn(s, C(s, 'D'));
      if (v >= V) {
        expect(cost({ col: 4, row: 3 }, { col: 3, row: 3 })).toBe(1);
        expect(cost({ col: 6, row: 3 }, { col: 5, row: 3 })).toBeNull();
        expect(cost({ col: 9, row: 3 }, { col: 8, row: 3 })).toBeNull();
      } else {
        expect(cost({ col: 4, row: 3 }, { col: 3, row: 3 })).toBe(2);
      }
    }
  });
  it('kazma dikey.json listesinden bağımsız (taş zeminde de), suda değil', () => {
    const rock = ['sssssssssssssss', ...Array.from({ length: 6 }, () => '...............')].map((r, i) => (i === 3 ? '...ww..........' : r));
    const s = ground(arena109('omegadrake', [foe('A', 12)], V), rock.map((r, i) => (i === 3 ? r : r)));
    const d = C(s, 'D');
    expect(diggable(s, { col: 7, row: 3 }, d)).toBe(true);
    expect(diggable(s, { col: 3, row: 3 }, d)).toBe(false);
    const old = ground(arena109('omegadrake', [foe('A', 12)], V - 1), rock);
    expect(diggable(old, { col: 3, row: 3 }, C(old, 'D'))).toBe(false);
  });
});

describe('E2/E3: Genç bağları ve binek', () => {
  const ride = (id: string, v = V) => {
    const s = ground(arena109(id, [foe('A', 4)], v));
    const r = { ...s, combatants: { ...s.combatants, A: { ...C(s, 'A'), riding: 'D' } } };
    return applyEvents(r, mountBondEvents(r));
  };
  it('her bağlı hat eğitimli binek; bağın etkisi hatta göre (131 yalnız direnç)', () => {
    for (const id of ['sigmyr', 'omegyr', 'deltyr', 'alphyr', 'gammyr']) expect(C(ride(id), 'D').egitimli).toBe(true);
    const bag = (id: string, v = V) => C(ride(id, v), 'A').effects?.find((e) => e.id === 'k109:bag:D');
    expect(bag('sigmyr')).toMatchObject({ resist: ['radiant'], gemReroll: true });
    expect(bag('deltyr')).toMatchObject({ resist: ['psychic'], saveAdvKind: ['trap', 'illusion'] });
    expect(bag('gammyr')).toMatchObject({ resist: ['force'], fallMult: 0 });
    expect(bag('sigmyr', V - 1)?.gemReroll).toBeUndefined();
    expect(bag('deltyr', V - 1)?.saveAdvKind).toBeUndefined();
  });
  it('Sigma: binicinin d20 yeniden atması ejderhanın 2 hakkından; hak bitince bayrak kalkar', () => {
    const s = ride('sigmyr');
    expect(C(s, 'D').resources.gemBagYeniden).toBe(2);
    expect(saveDice(C(s, 'A'), 'dex').some((x) => x.label === 'Sigma Bağı' && x.holderId === 'D')).toBe(true);
    const spent = { ...s, combatants: { ...s.combatants, D: { ...C(s, 'D'), resources: { ...C(s, 'D').resources, gemBagYeniden: 0 } } } };
    const after = applyEvents(spent, mountBondEvents(spent));
    expect(C(after, 'A').effects?.find((e) => e.id === 'k109:bag:D')?.gemReroll).toBeUndefined();
  });
  it('Delta: tuzak ve yanılsama kurtarması avantajlı', () => {
    const a = C(ride('deltyr'), 'A');
    expect(saveMode('normal', a, 'dex', undefined, { kind: 'trap' })).toBe('advantage');
    expect(saveMode('normal', a, 'wis', undefined, { kind: 'illusion' })).toBe('advantage');
    expect(saveMode('normal', a, 'dex', undefined, {})).toBe('normal');
  });
  it('Alfa: binicinin yakın dövüş isabetinde tepkiyle Bite', () => {
    const s0 = ride('alphyr');
    const s = { ...s0, combatants: { ...s0.combatants, A: { ...C(s0, 'A'), pos: { col: 3, row: 3 } }, T: { ...mk('T', { side: 'enemies', hp: 100, maxHp: 100, pos: { col: 4, row: 3 } } as Partial<Combatant>) } } };
    const ev = alfaBondEvents(s as BattleState, 'A', 'T', { melee: true, hit: true }, scripted(...Array.from({ length: 10 }, () => [15, 15] as [number, number])));
    expect(ev[0]).toMatchObject({ type: 'reaction_used', actorId: 'D' });
    expect(ev.some((e) => e.type === 'attack_resolved')).toBe(true);
    expect(alfaBondEvents(s as BattleState, 'A', 'T', { melee: false, hit: true }, scripted([15, 15]))).toHaveLength(0);
  });
  it('Alfa Sea Camouflage: suda Gizlen avantajı (bütün evreler); 131 yok', () => {
    const fx = (v: number) => C(arena109('alphlet', [foe('A', 9)], v), 'D').effects?.flatMap((e) => e.checkAdvSkill ?? []) ?? [];
    expect(fx(V)).toEqual([{ skill: 'stealth', when: 'water' }]);
    expect(fx(V - 1)).toEqual([]);
  });
});
