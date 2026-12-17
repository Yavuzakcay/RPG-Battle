/**
 * Görev UCUS-YZ-152 (kural sürümü 152): yalnız yapay zekâ: hat nefesi uçanın kararında menzilli; uçan boss kuralında
 * (`bossFlight`) yerdeki düşmanın tehdidi gövdeden. 151 ve altı aynen.
 */
import { describe, expect, it } from 'vitest';
import { combatantFromMonster, startBattle } from './create';
import { chooseCommand } from './ai';
import { bodyOf, gap } from './body';
import { getMonster } from '../data';
import { mk } from './fixtures';
import { menzilliSaldiri, UCUS_YZ_VERSION } from './ucusYz152Surum';
import { distance, type Offset } from '../rules/hex';
import type { BattleState, Combatant } from './types';

const nefes = (id: string, ad: string) => combatantFromMonster(getMonster(id), { id: 'e1' }).attacks.find((a) => a.name === ad);

describe('UCUS-YZ-152', () => {
  it('sürüm sabiti 152', () => expect(UCUS_YZ_VERSION).toBe(152));
  it.each([['ancient-black-dragon', 'Acid Breath'], ['ancient-copper-dragon', 'Acid Breath'], ['ancient-brass-dragon', 'Fire Breath'], ['behir', 'Lightning Breath']])(
    '%s %s: hat alanı 152+ menzilli, 151\'de değil', (id, ad) => {
      const a = nefes(id, ad);
      expect(a?.ranged).toBe(false);
      expect(a?.area?.shape).toBe('line');
      expect(menzilliSaldiri({ kuralSurumu: 152 }, a)).toBe(true);
      expect(menzilliSaldiri({ kuralSurumu: 151 }, a)).toBe(false);
    });
  it('koni nefes ve yakın dövüş değişmez', () => {
    const rend = combatantFromMonster(getMonster('ancient-black-dragon'), { id: 'e1' }).attacks.find((a) => !a.ranged && !a.area);
    expect(menzilliSaldiri({ kuralSurumu: 152 }, rend)).toBe(false);
    const koni = nefes('ancient-white-dragon', 'Cold Breath');
    expect(menzilliSaldiri({ kuralSurumu: 151 }, koni)).toBe(menzilliSaldiri({ kuralSurumu: 152 }, koni));
  });

  /** Eylemini harcamış uçan Gargantuan efsanevi ejderha; düşman gövdesine bitişik ama merkezden uzak. */
  function sahne(kuralSurumu: number): { s: BattleState; at: Offset } {
    const at = { col: 10, row: 5 };
    const dragon = { ...combatantFromMonster(getMonster('ancient-black-dragon'), { id: 'D', kuralSurumu }), side: 'enemies' as const };
    const started = startBattle('u152', 'd-z-zemin', [mk('A', { ownerId: 'p1' }), dragon], () => 0.5, { map: { id: 'col' }, multiHex: true });
    const tiles = Array.from({ length: 11 }, () => '.'.repeat(21));
    let s = { ...started.state, kuralSurumu, status: 'active', order: ['D', 'A'], turnIndex: 0,
      map: { ...(started.state.map as NonNullable<BattleState['map']>), tiles } } as BattleState;
    const D = { ...(s.combatants.D as Combatant), pos: at, economy: { ...(s.combatants.D as Combatant).economy, action: true, bonus: true, attacksLeft: 0 } };
    s = { ...s, combatants: { ...s.combatants, D } };
    // Gövdeye bitişik ilk boş altıgen (merkeze bitişik değil).
    const govde = bodyOf(s, D).map((h) => `${h.col},${h.row}`);
    let hero: Offset | null = null;
    for (let col = 0; col < 21 && !hero; col++) for (let row = 0; row < 11 && !hero; row++) {
      if (govde.includes(`${col},${row}`)) continue;
      const t = { ...(s.combatants.A as Combatant), pos: { col, row } };
      if (gap(s, D, t) === 1 && distance({ col, row }, at) >= 2) hero = { col, row };
    }
    s = { ...s, combatants: { ...s.combatants, A: { ...(s.combatants.A as Combatant), pos: hero as Offset } } };
    return { s, at };
  }

  it('kurulum: gövde çok altıgenli', () => { const { s } = sahne(152); expect(bodyOf(s, s.combatants.D!).length).toBeGreaterThan(1); });
  it('uçan boss kuralı: gövdeye bitişik düşman 152\'de tehdit sayılır (ejderha bitişikten kalkar), 151\'de sayılmaz', () => {
    const yeni = sahne(152);
    expect(gap(yeni.s, yeni.s.combatants.D!, yeni.s.combatants.A!)).toBe(1);
    const c152 = chooseCommand(yeni.s);
    expect(c152.type).toBe('move');
    const to = (c152 as { to: Offset }).to;
    const sonra = { ...yeni.s.combatants.D!, pos: to };
    expect(gap(yeni.s, sonra, yeni.s.combatants.A!)).toBeGreaterThan(1);
    const eski = sahne(151);
    const c151 = chooseCommand(eski.s);
    expect(c151.type === 'move' && gap(eski.s, { ...eski.s.combatants.D!, pos: (c151 as { to: Offset }).to }, eski.s.combatants.A!) > 1).toBe(false);
  });
});
