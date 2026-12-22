/**
 * Görev GUMUS-KILIT-160 (kural sürümü 160): Multiattack'ı erişimde düşman olmadığı için yalnız yerine geçen büyü olmayan
 * kullanıma (Gümüş ejderhanın Paralyzing Breath'i) inmiş canavar saldırılarını yapabileceği yere yürür; 159'da yerinde kalıp
 * her tur yalnız nefes kullanıyordu (Gümüş Kadim tur sınırı).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { GUMUS_KILIT_VERSION, gumusKilitOn } from './gumusKilitSurum';
import { mk } from './fixtures';
import { startBattle } from './index';
import { chooseCommand } from './ai';
import { combatantFromMonster, setDefaultRuleVersion } from './create';
import { CURRENT_RULES } from './ruleVersion';
import { getMonster } from '../data';
import { distance } from '../rules/hex';
import type { BattleState, Combatant, Command } from './types';

describe('GUMUS-KILIT-160: yerine geçen kullanıma inmiş Multiattack yerine yaklaşma', () => {
  const sword = { label: 'Longsword', attackBonus: 5, damage: '1d8+3', damageType: 'slashing', ranged: false, spell: false, tag: 'longsword' } as never;
  const run = (ver: number) => {
    setDefaultRuleVersion(ver);
    const base = combatantFromMonster(getMonster('adult-silver-dragon'), { id: 'D', kuralSurumu: ver });
    // Recharge'lı Cold Breath ve canavar büyüleri bu turda yok: plan yalnız Paralyzing Breath'e iner (Rend erişimde düşman yok).
    const drag = { ...base, side: 'enemies' as const, flySpeed: 0, attacks: base.attacks.filter((a) => a.name !== 'Cold Breath') };
    const a = mk('F', { ownerId: 'p1', weaponOptions: [sword], hp: 300, maxHp: 300 });
    const b = mk('G', { ownerId: 'p1', weaponOptions: [sword], hp: 300, maxHp: 300 });
    const s0 = startBattle('gk', 'gk', [drag as never, a, b], () => 0.5, { kuralSurumu: ver, map: { id: 'col', variantId: 'gunduz', ruleToggles: { darkness: false, trap: false } } } as never).state;
    const combatants = { ...s0.combatants, D: { ...(s0.combatants.D as Combatant), spellNames: [], pos: { col: 13, row: 3 } },
      F: { ...(s0.combatants.F as Combatant), pos: { col: 3, row: 3 } }, G: { ...(s0.combatants.G as Combatant), pos: { col: 2, row: 3 } } };
    const s: BattleState = { ...s0, status: 'active', order: ['D', 'F', 'G'], turnIndex: 0, combatants, map: { ...(s0.map as NonNullable<BattleState['map']>), objects: [] } };
    return chooseCommand(s) as Command;
  };
  afterEach(() => setDefaultRuleVersion(CURRENT_RULES));
  it('tek sabit', () => {
    expect(gumusKilitOn({ kuralSurumu: GUMUS_KILIT_VERSION })).toBe(true);
    expect(gumusKilitOn({ kuralSurumu: GUMUS_KILIT_VERSION - 1 })).toBe(false);
    expect(CURRENT_RULES).toBeGreaterThanOrEqual(GUMUS_KILIT_VERSION);
  });
  it('159: uzaktan yalnız Paralyzing Breath (yerinde kalır); 160+: düşmana bitişik yere yürür', () => {
    const eski = run(GUMUS_KILIT_VERSION - 1);
    expect(eski.type).toBe('multiattack');
    const plan = eski.type === 'multiattack' ? eski.plan ?? [] : [];
    expect(plan.map((st) => st.attack)).toEqual(['Paralyzing Breath']);
    const yeni = run(GUMUS_KILIT_VERSION);
    expect(yeni.type).toBe('move');
    const to = yeni.type === 'move' ? yeni.to : { col: 99, row: 99 };
    expect(Math.min(distance(to, { col: 3, row: 2 }), distance(to, { col: 3, row: 4 }))).toBe(1);
  });
});
