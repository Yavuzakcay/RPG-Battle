/**
 * Görev GEM-TAM Faz 2 (kural sürümü 134): taş ejderha imza güçleri. 132 ve altı aynen (imza adları eski; ayrıntılı eski = yeni
 * imzası `src/sim/gemTamRegresyon.test.ts`).
 */
import { describe, expect, it } from 'vitest';
import { getMonster } from '../data';
import { combatantFromMonster, startBattle } from './create';
import { applyEvents } from './reduce';
import { gemBreathEvents } from './gemTam2Breath';
import { GEM2, gemKademe, gemNefes, gemStormVeilOn } from './gemTam2Core';
import { gemKilitId, omegaFallenEvents } from './gemTam';
import { effectTurnStartEvents } from './effects';
import { damageEffects } from './damage-effects';
import { frozenDreadEvents, korkuBagisikId, korkuId, omegaSwallowEvents as omegaSwallow } from './gemTam2';
import { GEM_TAM2_VERSION } from './gemTam2Surum';
import { incomingOf } from './hexResolver';
import { commandEndHookEvents } from './turnHooks';
import { gucOf } from './katalog109Data';
import { CURRENT_RULES } from './ruleVersion';
import { mk, scripted } from './fixtures';
import './gemImza';
import type { BattleEvent, BattleState, Combatant, Command } from './types';

const V = GEM_TAM2_VERSION;
function arena(monsterId: string, others: Combatant[], v = CURRENT_RULES, bossPos = { col: 3, row: 3 }): BattleState {
  const d = { ...combatantFromMonster(getMonster(monsterId), { id: 'D', kuralSurumu: v }), initiativeBonus: 30 };
  const parts = [d, ...others];
  const started = startBattle('k134', 'd-z-zemin', parts, scripted(...parts.map(() => [20, 10] as [number, number])), { map: { id: 'col' }, kuralSurumu: v });
  const cs = { ...started.state.combatants };
  cs.D = { ...(cs.D as Combatant), pos: bossPos };
  for (const o of others) if (o.pos) cs[o.id] = { ...(cs[o.id] as Combatant), pos: o.pos };
  const tiles = Array.from({ length: 7 }, () => '.'.repeat(15));
  return { ...started.state, status: 'active', combatants: cs, map: { ...(started.state.map as NonNullable<BattleState['map']>), tiles, objects: [] } };
}
const C = (s: BattleState, id: string) => s.combatants[id] as Combatant;
const foe = (id: string, col: number, p: Partial<Combatant> = {}) => mk(id, { ownerId: 'p1', hp: 100, maxHp: 100, pos: { col, row: 3 }, ...p });

describe('GEM-TAM Faz 2: sürüm, ad ve kademe', () => {
  it('134 güncel; imza adları, 132 savaşçısı eski adla, Tidal Surge yalnız 134+', () => {
    expect(V).toBe(134);
    expect(CURRENT_RULES).toBeGreaterThanOrEqual(V);
    const names = (id: string, v: number) => combatantFromMonster(getMonster(id), { id: 'X', kuralSurumu: v }).attacks.map((a) => a.name);
    expect(names('alphadrake', V)).toEqual(expect.arrayContaining(['Blue Lightning', 'Tidal Surge']));
    expect(names('alphadrake', 132)).toEqual(expect.arrayContaining(['Thunder Breath']));
    expect(names('alphadrake', 132)).not.toContain('Tidal Surge');
    expect(['omegyr', 'deltyr', 'sigmyr', 'gammyr'].map((id) => names(id, V).at(-1))).toEqual(['Crimson Smoke', 'Jade Beam', 'Rainbow Burst', 'Violet Soundwave']);
    // Katalog ekleri eski adla da açılır (yarım kalmış 132 savaşı).
    expect(gucOf({ kuralSurumu: 132 }, 'alphadrake')?.ekler?.['Thunder Breath']).toBeDefined();
    expect(gucOf({ kuralSurumu: V }, 'alphadrake')?.ekler?.['Blue Lightning']).toBeDefined();
  });
  it('kademe sınırları: 15 → yok, 14 ve 10 → ×1, 9 → ×2', () => {
    expect([gemKademe(15), gemKademe(14), gemKademe(10), gemKademe(9)]).toEqual([0, 1, 1, 2]);
    expect(gemNefes({ kuralSurumu: 132 }, 'deltlet', 'Jade Beam')).toBeUndefined();
    expect(gemNefes({ kuralSurumu: V }, 'deltlet', 'Psychic Breath')?.ad).toBe('Jade Beam');
  });
  it('Jade Beam (Yavru): ×1 −1d4 + tepki kaybı 1 tur, ×2 −2d4 ve 2 tur', () => {
    const s = arena('deltlet', [foe('A', 5)]);
    const fx = (k: 1 | 2) => gemBreathEvents(s, C(s, 'D'), C(s, 'A'), 'Jade Beam', k, scripted([20, 1]))
      .filter((e): e is Extract<BattleEvent, { type: 'effect_added' }> => e.type === 'effect_added').map((e) => e.effect);
    const one = fx(1), two = fx(2);
    expect(one.find((e) => e.dice)?.dice?.die).toBe('1d4');
    expect(two.find((e) => e.dice)?.dice?.die).toBe('2d4');
    expect(one.find((e) => e.noReactions)?.until).toBe(s.round + 1);
    expect(two.find((e) => e.noReactions)?.until).toBe(s.round + 2);
  });
  it('Blue Lightning: Deafened süresi kademeyle, Prone; Crimson Smoke iyileşme engeli', () => {
    const s = arena('alphlet', [foe('A', 5)]);
    const ev = gemBreathEvents(s, C(s, 'D'), C(s, 'A'), 'Blue Lightning', 2, scripted([20, 1], [20, 1], [20, 1], [20, 1]));
    const deaf = ev.find((e) => e.type === 'condition_changed' && e.condition === 'Deafened');
    expect(deaf && deaf.type === 'condition_changed' ? deaf.timer : undefined).toBeDefined();
    expect(ev.some((e) => e.type === 'condition_changed' && e.condition === 'Prone')).toBe(true);
    const o = arena('omeglet', [foe('A', 5)]);
    const ev2 = gemBreathEvents(o, C(o, 'D'), C(o, 'A'), 'Crimson Smoke', 1, scripted([20, 1]));
    expect(ev2.some((e) => e.type === 'effect_added' && e.effect.noHeal)).toBe(true);
  });
});

describe('GEM-TAM Faz 2: Frozen Dread, Storm Veil, Prism Ward', () => {
  it('Frozen Dread: başarısız Frightened + hız 0; başaran bağışık; Blinded etkilenmez; 132 yok', () => {
    const s = arena('gammyr', [foe('A', 5, { saves: { str: 0, dex: 0, con: 0, int: 0, wis: 10, cha: 0 } }), foe('B', 6, { conditions: ['Blinded'] })]);
    const fail = frozenDreadEvents(s, 'D', scripted([20, 1]));
    const e = fail.find((x) => x.type === 'effect_added');
    expect(e && e.type === 'effect_added' ? [e.targetId, e.effect.id, e.effect.grants, e.effect.speedZero] : null).toEqual(['A', korkuId('D'), ['Frightened'], true]);
    expect(fail.some((x) => 'targetId' in x && x.targetId === 'B')).toBe(false);
    const ok = frozenDreadEvents(s, 'D', scripted([20, 20]));
    const s2 = applyEvents(s, ok);
    expect(C(s2, 'A').effects?.some((x) => x.id === korkuBagisikId('D'))).toBe(true);
    expect(frozenDreadEvents(s2, 'D', scripted([20, 1]))).toEqual([]);
    expect(frozenDreadEvents(arena('gammyr', [foe('A', 5)], 132), 'D', scripted([20, 1]))).toEqual([]);
  });
  it('Storm Veil yalnız Delta\'nın düşmanlarına, yarıçap içinde', () => {
    const s = arena('deltlet', [foe('A', 5), foe('F', 12), mk('M', { side: 'enemies', hp: 50, maxHp: 50, pos: { col: 4, row: 3 } } as Partial<Combatant>)]);
    expect(gemStormVeilOn(s, C(s, 'A'))).toBe(true);
    expect(gemStormVeilOn(s, C(s, 'F'))).toBe(false);
    expect(gemStormVeilOn(s, C(s, 'M'))).toBe(false);
    expect(gemStormVeilOn(arena('deltlet', [foe('A', 5)], 132), C(arena('deltlet', [foe('A', 5)], 132), 'A'))).toBe(false);
  });
  it('Prism Ward: büyü hasarının oranı büyücüye; silah saldırısında yok; yansıyan tekrar yansımaz', () => {
    const s = arena('sigmadrake', [foe('X', 6)]);
    const hit: BattleEvent = { type: 'save_resolved', actorId: 'X', targetId: 'D', label: 'Fire Bolt', ability: 'dex', dc: 15, mode: 'normal', reasons: [], d20: [5], natural: 5,
      total: 5, success: false, damageRolls: [40], rawDamage: 40, appliedDamage: 40, damageType: 'fire', damageNote: null, targetHpAfter: C(s, 'D').hp - 40, effects: [], conditionsAdded: [] } as BattleEvent;
    const next = applyEvents(s, [hit]);
    const run = (cmd: Command, evs: BattleEvent[], before = s, after = next) => commandEndHookEvents(before, after, evs, cmd, scripted([20, 1]), applyEvents);
    const out = run({ type: 'cast_spell', actorId: 'X' } as unknown as Command, [hit]);
    const back = applyEvents(next, out);
    expect(C(back, 'X').hp).toBe(100 - Math.floor(40 * (GEM2.prizma.oran[2] as number)));
    expect(C(applyEvents(next, run({ type: 'monster_attack', actorId: 'X' } as unknown as Command, [hit])), 'X').hp).toBe(100);
    // Yansıyan hasar olayının sahibi yok: yeniden işlense de Sigma'ya geri dönmez.
    const again = run({ type: 'cast_spell', actorId: 'X' } as unknown as Command, out, next, back);
    expect(C(applyEvents(back, again), 'D').hp).toBe(C(back, 'D').hp);
  });
});

describe('GEM-TAM Faz 2: Tidal Surge ve Swallow', () => {
  it('Tidal Surge verisi; Blue Lightning suya yıldırım elementi (134), 132 yok', () => {
    const a = combatantFromMonster(getMonster('alphawyrm'), { id: 'W', kuralSurumu: V }).attacks.find((x) => x.name === 'Tidal Surge')!;
    expect([a.save?.ability, a.area?.shape, a.area?.sizeFt, a.recharge, a.damageType, a.save?.halfOnSave]).toEqual(['str', 'emanation', 30, 5, 'bludgeoning', false]);
    expect(gucOf({ kuralSurumu: V }, 'alphawyrm')?.ekler?.['Tidal Surge']).toMatchObject({ push: { ft: 20 } });
    const area: BattleEvent = { type: 'area_used', actorId: 'D', label: 'Blue Lightning', shape: 'cone', sizeFt: 30, hexes: [{ col: 4, row: 3 }], targetIds: [], damageType: 'thunder', dc: 15 } as BattleEvent;
    const s = arena('alphlet', []);
    expect(incomingOf(s, [area]).map((x) => (x.kind === 'element' ? x.element : ''))).toEqual(['thunder', 'lightning']);
    expect(incomingOf({ ...s, kuralSurumu: 132 }, [area]).map((x) => (x.kind === 'element' ? x.element : ''))).toEqual(['thunder']);
  });
  // Görev OMEGA-YUTMA: 141'den beri tek Bite'ta yutma (`omegaYut141.test.ts`); bu test 140'ın yakalama + ikinci Bite kuralını sınar.
  it('Swallow (≤ 140): Bite önce yakalar, yakaladığını yutar; boyut sınırı; Yavru yok', () => {
    const bite: BattleEvent = { type: 'attack_resolved', actorId: 'D', targetId: 'A', hit: true, label: 'Bite' } as BattleEvent;
    const s = arena('omegyr', [foe('A', 4, { size: 'S' }), foe('B', 4, { size: 'M' })], 140);
    const omegaSwallowEvents = (st: BattleState, ev: BattleEvent[]) => omegaSwallow(st, ev, scripted());
    const g = omegaSwallowEvents(s, [bite]);
    expect(g.map((e) => e.type)).toEqual(['grappled']);
    const s2 = applyEvents(s, g);
    const sw = omegaSwallowEvents(s2, [bite]);
    const eff = sw.find((e) => e.type === 'effect_added');
    expect(eff && eff.type === 'effect_added' ? [eff.effect.swallowedBy, eff.effect.swallow?.dice, eff.effect.swallow?.type, eff.effect.swallow?.escapeDamage] : null)
      .toEqual(['D', '3d6', 'necrotic', Math.ceil(C(s, 'D').maxHp * 0.1)]);
    expect(omegaSwallowEvents(s, [{ ...bite, targetId: 'B' } as BattleEvent])).toEqual([]);
    expect(omegaSwallowEvents(arena('omeglet', [foe('A', 4, { size: 'S' })], 140), [bite])).toEqual([]);
    expect(omegaSwallowEvents(arena('omegyr', [foe('A', 4, { size: 'S' })], 132), [bite])).toEqual([]);
  });
});

describe('GEM-TAM Faz 2: Omega Attribute 20 kilidi (kullanıcı kararı 2026-12-10)', () => {
  const fall = (v: number) => {
    const before = arena('omegadrake', [foe('A', 5), foe('B', 10)], v, { col: 0, row: 3 });
    const after = { ...before, combatants: { ...before.combatants, A: { ...C(before, 'A'), hp: 0 }, B: { ...C(before, 'B'), hp: 0 } } };
    return { after, ev: omegaFallenEvents(before, after) };
  };
  it('menzil 30 ft (25 ft içeride, 50 ft dışarıda); 132–133 eski 60 ft ve noHeal', () => {
    const { ev } = fall(V);
    expect(ev).toEqual([{ type: 'temp_hp', targetId: 'D', amount: 25, label: 'Attribute 20 Lock' },
      { type: 'effect_added', targetId: 'A', effect: expect.objectContaining({ id: gemKilitId('D'), noRegen: true }) }]);
    expect(ev.some((e) => e.type === 'effect_added' && e.effect.noHeal)).toBe(false);
    const old = fall(V - 1).ev;
    expect(old.filter((e) => e.type === 'effect_added').map((e) => e.type === 'effect_added' && e.targetId)).toEqual(['A', 'B']);
    expect(old.every((e) => e.type !== 'effect_added' || e.effect.noHeal)).toBe(true);
  });
  it('kilitli rakip: Ring of Regeneration ve Regenerate tur başı yenilenmesi işlemez, canavar Regeneration ayağa kaldırmaz', () => {
    const { after, ev } = fall(V);
    const regen = (s: BattleState) => ({ ...s, combatants: { ...s.combatants, A: { ...C(s, 'A'), hp: 5, effects: [...(C(s, 'A').effects ?? []),
      { id: 'ring', name: 'Ring of Regeneration', sourceId: 'A', regen: 1 }, { id: 'rg', name: 'Regenerate', sourceId: 'A', regen: 1 }] } } });
    const free = regen(after), locked = regen(applyEvents(after, ev));
    expect(effectTurnStartEvents(free, 'A', scripted()).events.filter((e) => e.type === 'healed')).toHaveLength(2);
    expect(effectTurnStartEvents(locked, 'A', scripted()).events.filter((e) => e.type === 'healed')).toHaveLength(0);
    const troll = { ...C(locked, 'A'), regeneration: 10 } as Combatant;
    expect(damageEffects(troll, 50, 'slashing', false, scripted()).effects.some((e) => e.kind === 'regen_pending')).toBe(false);
    expect(damageEffects({ ...troll, effects: [] }, 50, 'slashing', false, scripted()).effects.some((e) => e.kind === 'regen_pending')).toBe(true);
  });
  it('anlık iyileştirme serbest: iksir ve Healing Word kilitli rakibi kaldırır', () => {
    const { after, ev } = fall(V);
    const s = applyEvents(after, ev);
    for (const label of ['Potion of Healing', 'Healing Word']) {
      const h = applyEvents(s, [{ type: 'healed', actorId: 'B', targetId: 'A', label, amount: 7, targetHpAfter: 7 }]);
      expect(C(h, 'A').hp).toBe(7);
    }
  });
});
