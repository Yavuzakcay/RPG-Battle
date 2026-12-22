/**
 * Görev YAKLASMA-163 (kural sürümü 163, `yaklasma163Surum.ts`): yalnız yapay zekâ. Yaklaşma alanı (`ai/climbAi.ts` `foeField`)
 * çok altıgenli düşmanda gövdenin komşularından başlar (Gammanite); 162 ve altı çapanın komşularından (gövdenin içi: erişilemez).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { mk } from './fixtures';
import { startBattle } from './index';
import { approachField } from './ai/k73a';
import { combatantFromMonster, setDefaultRuleVersion } from './create';
import { CURRENT_RULES } from './ruleVersion';
import { YAKLASMA163_VERSION, yaklasma163On } from './yaklasma163Surum';
import { getMonster } from '../data';
import type { Offset } from '../rules/hex';
import type { BattleState, Combatant } from './types';

const V = YAKLASMA163_VERSION;
const of = (s: BattleState, id: string) => s.combatants[id] as Combatant;

afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('YAKLASMA-163', () => {
  it('163 kapısı', () => {
    expect(yaklasma163On({ kuralSurumu: V })).toBe(true);
    expect(yaklasma163On({ kuralSurumu: V - 1 })).toBe(false);
  });
});

describe('Yaklaşma alanı çok altıgenli düşmanda gövdeden', () => {
  /** Gargantuan Kara Kadim ve uzakta tek kahraman; çok altıgen açık. */
  function sahne(kuralSurumu: number, multiHex = true): BattleState {
    const dragon = { ...combatantFromMonster(getMonster('ancient-black-dragon'), { id: 'D', kuralSurumu }), side: 'enemies' as const };
    const started = startBattle('y163', 'd-z-zemin', [mk('A', { ownerId: 'p1' }), dragon], () => 0.5, { map: { id: 'col' }, multiHex });
    const tiles = Array.from({ length: 11 }, () => '.'.repeat(21));
    const D: Combatant = { ...(started.state.combatants.D as Combatant), pos: { col: 4, row: 5 }, fly: 0, altitudeFt: 0 };
    const Ac: Combatant = { ...(started.state.combatants.A as Combatant), pos: { col: 13, row: 5 } };
    return { ...started.state, kuralSurumu, status: 'active', order: ['A', 'D'], turnIndex: 0,
      map: { ...(started.state.map as NonNullable<BattleState['map']>), tiles }, combatants: { ...started.state.combatants, D, A: Ac } } as BattleState;
  }
  const uzaklik = (v: number, multiHex = true) => { const s = sahne(v, multiHex); const a = of(s, 'A'); return approachField(s, a, [of(s, 'D')])(a.pos as Offset); };

  it('163: kahraman Gargantuan ejderhaya yürüme mesafesi bulur; 162 erişilemez sanır', () => {
    expect(Number.isFinite(uzaklik(V))).toBe(true);
    expect(uzaklik(V - 1)).toBe(Infinity);
  });
  it('tek altıgenli düşmanda (çok altıgen kapalı) 163 = 162', () => {
    expect(uzaklik(V, false)).toBe(uzaklik(V - 1, false));
    expect(Number.isFinite(uzaklik(V, false))).toBe(true);
  });
});
