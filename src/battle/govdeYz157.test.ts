/**
 * Görev GOVDE-YZ-157 (kural sürümü 157): yalnız yapay zekâ: aday yer süzgeçlerinde bitişiklik gövdeden. Multiattack'ı yerine geçen
 * büyüye inmiş çok altıgenli ejderha (DENGE-SIFIR yaklaşması) 157'de düşmana yürür, 156'da yerinde kalıp tek büyü atar.
 * Çok altıgen kapalıyken 157 = 156.
 */
import { describe, expect, it } from 'vitest';
import { combatantFromMonster, startBattle } from './create';
import { chooseCommand } from './ai';
import { bodyOf, gap } from './body';
import { getMonster } from '../data';
import { mk } from './fixtures';
import { GOVDE_YZ_VERSION, govdeYzOn } from './govdeYzSurum';
import { CURRENT_RULES } from './ruleVersion';
import type { Offset } from '../rules/hex';
import type { BattleState, Combatant, Command } from './types';

/** Gargantuan Kara Kadim (nefesi dolmamış) ve uzakta tek kahraman; çok altıgen açık/kapalı. */
function sahne(kuralSurumu: number, multiHex: boolean): BattleState {
  const dragon = { ...combatantFromMonster(getMonster('ancient-black-dragon'), { id: 'D', kuralSurumu }), side: 'enemies' as const };
  const started = startBattle('g157', 'd-z-zemin', [mk('A', { ownerId: 'p1' }), dragon], () => 0.5, { map: { id: 'col' }, multiHex });
  const tiles = Array.from({ length: 11 }, () => '.'.repeat(21));
  const D0 = started.state.combatants.D as Combatant;
  const D: Combatant = { ...D0, pos: { col: 4, row: 5 }, rechargeUsed: D0.attacks.map((a, i) => (a.recharge ? i : -1)).filter((i) => i >= 0),
    fly: 0, altitudeFt: 0 };
  const A: Combatant = { ...(started.state.combatants.A as Combatant), pos: { col: 13, row: 5 } };
  return { ...started.state, kuralSurumu, status: 'active', order: ['D', 'A'], turnIndex: 0,
    map: { ...(started.state.map as NonNullable<BattleState['map']>), tiles }, combatants: { ...started.state.combatants, D, A } } as BattleState;
}

const yurur = (s: BattleState, c: Command): boolean => {
  if (c.type !== 'move') return false;
  return gap(s, { ...(s.combatants.D as Combatant), pos: (c as { to: Offset }).to }, s.combatants.A as Combatant) === 1;
};

describe('GOVDE-YZ-157', () => {
  it('sürüm sabiti 157, güncel sürüm en az 157', () => {
    expect(GOVDE_YZ_VERSION).toBe(157);
    expect(CURRENT_RULES).toBeGreaterThanOrEqual(GOVDE_YZ_VERSION);
    expect(govdeYzOn({ kuralSurumu: 156 })).toBe(false);
    expect(govdeYzOn({ kuralSurumu: 157 })).toBe(true);
  });
  it('kurulum: gövde çok altıgenli, kahraman erişimde değil', () => {
    const s = sahne(157, true);
    expect(bodyOf(s, s.combatants.D!).length).toBeGreaterThan(1);
    expect(gap(s, s.combatants.D!, s.combatants.A!)).toBeGreaterThan(2);
  });
  it('157: büyüye inmiş Multiattack yerine kahramanın gövdesine bitişik yere yürür', () => {
    const s = sahne(157, true);
    expect(yurur(s, chooseCommand(s))).toBe(true);
  });
  it('156: aynı durumda yaklaşma adayı çapadan ölçülür, yürümez', () => {
    const s = sahne(156, true);
    expect(yurur(s, chooseCommand(s))).toBe(false);
  });
  it('çok altıgen kapalı: 157 ile 156 aynı komutu seçer', () => {
    expect(chooseCommand(sahne(157, false))).toEqual(chooseCommand(sahne(156, false)));
  });
});
