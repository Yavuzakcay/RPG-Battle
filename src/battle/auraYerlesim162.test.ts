/**
 * Görev AURA-YERLESIM-162 (kural sürümü 162): partiden sonra yerleşen auralı canavarın aurası savaş başında budanmaz.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { createMapBattle, planParticipants } from '../app/setup';
import { katalogMonsters, monsters } from '../data';
import { partyAt } from '../sim/balance';
import { seededRng } from '../rules/dice';
import { AURA_YERLESIM_VERSION, yerlesmeyiBekler } from './auraYerlesimSurum';
import { execute } from './commands';
import { setDefaultRuleVersion } from './create';
import { applyEvent, replay } from './reduce';
import { CURRENT_RULES } from './ruleVersion';
import type { BattleState } from './types';
import { zoneHexes, zoneTurnEvents } from './zones';

afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

const kur = (monsterId: string, surum: number, mapId = 'kale-avlu') => {
  setDefaultRuleVersion(surum);
  const monster = [...monsters, ...katalogMonsters].find((m) => m.id === monsterId)!;
  const party = partyAt(5, 'standart').map((sheet, i) => ({ id: `k${i + 1}`, sheet }));
  const plan = planParticipants({ party, enemies: [{ monsterId, monster, count: 1 }], sheetEnemies: [], mapId, variantId: 'gunduz' } as unknown as Parameters<typeof planParticipants>[0]);
  return createMapBattle(plan as Parameters<typeof createMapBattle>[0], { mapId, variantId: 'gunduz' } as Parameters<typeof createMapBattle>[1], seededRng(1));
};
const partili = (s: BattleState): string => Object.values(s.combatants).find((c) => c.side === 'party')!.id;
const auralar = (s: BattleState) => (s.map?.zones ?? []).filter((z) => z.anchorId === 'foe1');
/** 470 canavar taramasının bulduğu 13 auralı kayıt (alan olarak kurulan auralar). */
const AURALI = ['gibbering-mouther', 'sea-hag', 'salamander', 'balor', 'pit-fiend', 'azer-sentinel', 'ghast', 'fire-elemental', 'hezrou',
  'dragon-of-hexonia-a', 'dragon-of-hexonia-b', 'cursed-oathbreaker', 'walking-grove'];

describe('AURA-YERLESIM-162', () => {
  it('sürüm sabiti 162', () => expect(AURA_YERLESIM_VERSION).toBe(162));

  it.each(AURALI)('%s: 162 aurasını korur, 161 kaybeder (Kale Avlusu)', (id) => {
    const yeni = kur(id, 162);
    expect(yeni.state.combatants.foe1!.pos).toBeTruthy();
    expect(auralar(yeni.state).length).toBeGreaterThan(0);
    for (const z of auralar(yeni.state)) expect(zoneHexes(yeni.state, z).length).toBeGreaterThan(1);
    expect(auralar(kur(id, 161).state)).toHaveLength(0);
  });

  it('konmadan önce alan durur ama altıgeni yok', () => {
    const s = kur('ghast', 162);
    const ilk = s.events.findIndex((e) => e.type === 'placed');
    const ara = replay(s.events.slice(0, ilk + 1));
    expect(ara.combatants.foe1!.pos).toBeNull();
    expect(auralar(ara)).toHaveLength(1);
    expect(zoneHexes(ara, auralar(ara)[0]!)).toEqual([]);
  });

  it('aura gerçekten işler: Ghast\'a bitişik karakter tur başında Stench save\'i atar', () => {
    const olay = (surum: number) => {
      const s = kur('ghast', surum);
      const r = execute(s.state, { type: 'start_battle' }, { playerId: 'gm', isGm: true }, seededRng(1));
      if (!r.ok) throw new Error(r.error);
      const g = r.state.combatants.foe1!.pos!;
      const st = applyEvent(r.state, { type: 'placed', actorId: partili(r.state), at: { col: g.col, row: g.row + 1 } });
      return zoneTurnEvents(st, partili(st), 'start', seededRng(1)).length;
    };
    expect(olay(162)).toBeGreaterThan(0);
    expect(olay(161)).toBe(0);
  });

  it('ölen ve haritadan ayrılan sahibin aurası eskisi gibi biter', () => {
    const { state } = kur('ghast', 162);
    expect(auralar(applyEvent(state, { type: 'retreated', ids: ['foe1'] } as Parameters<typeof applyEvent>[1]))).toHaveLength(0);
    const olu = { ...state, combatants: { ...state.combatants, foe1: { ...state.combatants.foe1!, hp: 0, life: 'dead' as const } } };
    expect(auralar(applyEvent(olu, { type: 'placed', actorId: partili(state), at: state.combatants[partili(state)]!.pos! }))).toHaveLength(0);
    expect(yerlesmeyiBekler({ kuralSurumu: 162 }, { pos: null, offFloor: 'duzlem' })).toBe(false);
    expect(yerlesmeyiBekler({ kuralSurumu: 161 }, { pos: null })).toBe(false);
    expect(yerlesmeyiBekler({}, { pos: null })).toBe(false);
  });

  it.each([161, 162])('replay aynı durumu verir (sürüm %i)', (v) => {
    const s = kur('pit-fiend', v);
    expect(replay(s.events)).toEqual(s.state);
  });
});
