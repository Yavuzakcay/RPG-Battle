/**
 * Görev OMEGA-YUTMA (kural sürümü 141): Omega Swallow tek Bite'ta (DEX kurtarması, DC = nefes DC'si), tek yutulan, yutulanın
 * tur sonu STR kurtarmasıyla çıkışı; 140 ve altı yakalama + ikinci Bite.
 */
import { describe, expect, it } from 'vitest';
import { getMonster } from '../data';
import { combatantFromMonster, startBattle } from './create';
import { applyEvents } from './reduce';
import { effectTurnEndEvents } from './effects';
import { GEM2 } from './gemTam2Core';
import { gemBreathDc, omegaSwallowEvents } from './gemTam2';
import { OMEGA_YUT_VERSION } from './omegaYutSurum';
import { CURRENT_RULES } from './ruleVersion';
import { mk, scripted, zero } from './fixtures';
import type { BattleEvent, BattleState, Combatant } from './types';

function arena(monsterId: string, others: Combatant[], v = CURRENT_RULES): BattleState {
  const d = { ...combatantFromMonster(getMonster(monsterId), { id: 'D', kuralSurumu: v }), initiativeBonus: 30 };
  const parts = [d, ...others];
  const started = startBattle('o141', 'd-z-zemin', parts, scripted(...parts.map(() => [20, 10] as [number, number])), { map: { id: 'col' }, kuralSurumu: v });
  const cs = { ...started.state.combatants };
  cs.D = { ...(cs.D as Combatant), pos: { col: 3, row: 3 } };
  for (const o of others) if (o.pos) cs[o.id] = { ...(cs[o.id] as Combatant), pos: o.pos };
  const tiles = Array.from({ length: 7 }, () => '.'.repeat(15));
  return { ...started.state, status: 'active', combatants: cs, map: { ...(started.state.map as NonNullable<BattleState['map']>), tiles, objects: [] } };
}
// Kurtarma bonusu +10: doğal 20 kurtarmayı kendiliğinden başarmaz (DC 19–29), başarı için toplam gerekir.
const foe = (id: string, col: number, p: Partial<Combatant> = {}) => mk(id, { ownerId: 'p1', hp: 100, maxHp: 100, pos: { col, row: 3 }, saves: { ...zero, str: 10, dex: 10 }, ...p });
const bite = (t: string): BattleEvent => ({ type: 'attack_resolved', actorId: 'D', targetId: t, hit: true, label: 'Bite' } as BattleEvent);
const C = (s: BattleState, id: string) => s.combatants[id] as Combatant;
const inside = (s: BattleState, id: string) => C(s, id).effects?.find((e) => e.swallowedBy);

describe('OMEGA-YUTMA (141)', () => {
  it('sürüm', () => {
    expect(OMEGA_YUT_VERSION).toBe(141);
    expect(CURRENT_RULES).toBeGreaterThanOrEqual(OMEGA_YUT_VERSION);
  });

  it('Bite isabeti: DEX kurtarması başarısızsa yakalanmadan yutulur; başarılıysa yalnız kurtarma', () => {
    const s = arena('omegyr', [foe('A', 4, { size: 'M' })]);
    const dc = gemBreathDc(C(s, 'D'));
    const fail = omegaSwallowEvents(s, [bite('A')], scripted([20, 1]));
    expect(fail.map((e) => e.type)).toEqual(['condition_save', 'map_effect', 'effect_added']);
    const cs = fail[0] as Extract<BattleEvent, { type: 'condition_save' }>;
    expect([cs.ability, cs.dc, cs.success]).toEqual(['dex', dc, false]);
    const eff = fail.find((e) => e.type === 'effect_added');
    expect(eff?.type === 'effect_added' ? [eff.effect.swallowedBy, eff.effect.swallow?.dice, eff.effect.repeatSave] : null)
      .toEqual(['D', GEM2.yut.zar[1], { ability: 'str', dc }]);
    const ok = omegaSwallowEvents(s, [bite('A')], scripted([20, 20]));
    expect(ok.map((e) => e.type)).toEqual(['condition_save']);
  });

  it('boyut: Genç/Yetişkin Medium, Kadim Large; Yavru yok', () => {
    expect(omegaSwallowEvents(arena('omegyr', [foe('A', 4, { size: 'L' })]), [bite('A')], scripted([20, 1]))).toEqual([]);
    expect(omegaSwallowEvents(arena('omegawyrm', [foe('A', 4, { size: 'L' })]), [bite('A')], scripted([20, 1])).some((e) => e.type === 'effect_added')).toBe(true);
    expect(omegaSwallowEvents(arena('omeglet', [foe('A', 4, { size: 'S' })]), [bite('A')], scripted([20, 1]))).toEqual([]);
  });

  it('bir seferde tek yutulan; yutulan tur sonunda STR kurtarmasıyla çıkar', () => {
    const s = arena('omegadrake', [foe('A', 4), foe('B', 2)]);
    const s1 = applyEvents(s, omegaSwallowEvents(s, [bite('A')], scripted([20, 1])));
    expect(inside(s1, 'A')).toBeDefined();
    expect(omegaSwallowEvents(s1, [bite('B')], scripted([20, 1]))).toEqual([]);
    // Başarısız kaçış: içeride kalır.
    const stay = applyEvents(s1, effectTurnEndEvents(s1, 'A', scripted([20, 1])));
    expect(inside(stay, 'A')).toBeDefined();
    // Başarılı kaçış: çıkar, Omega'nın altıgeninde kalmaz.
    const out = applyEvents(s1, effectTurnEndEvents(s1, 'A', scripted([20, 20])));
    expect(inside(out, 'A')).toBeUndefined();
    expect(C(out, 'A').pos).not.toEqual(C(out, 'D').pos);
  });

  it('140: Bite önce yakalar (kurtarmasız)', () => {
    const s = arena('omegyr', [foe('A', 4, { size: 'S' })], 140);
    expect(omegaSwallowEvents(s, [bite('A')], scripted()).map((e) => e.type)).toEqual(['grappled']);
  });
});
