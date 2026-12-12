/**
 * Görev ALFA-YZ (kural sürümü 139): batık Alfa saldıramıyorsa yüzeye çıkar, vurup dalar; 138 ve altı aynen (batık kalır).
 * Senaryo: sim-boss Alphatiny satırı (k29-batak-adalar, 5. seviye, k18-fighter), tohum 1, ilk 5 tur.
 */
import { describe, expect, it } from 'vitest';
import { execute, type BattleState, type Command } from '.';
import { currentActorId } from './common';
import { chooseCommand } from './ai';
import { setDefaultRuleVersion, defaultRuleVersion } from './create';
import { contextFor } from '../ui/session';
import { ALFA_YZ_VERSION, alfaYzOn } from './alfaYzSurum';
import { SCENARIOS, seeded, setPartyKind, setupBattle } from '../sim/balance';
import { bossDengeSig } from '../sim/bossDengeSig';

/** İlk `rounds` turda ejderhanın verdiği end_turn dışı komutlar ve tur başına komutsuz tur sayısı. */
function dragonTurns(ver: number, id: string, rounds = 5): { cmds: string[]; idle: number } {
  const prev = defaultRuleVersion();
  setDefaultRuleVersion(ver);
  try {
    setPartyKind('k18-fighter');
    const base = SCENARIOS.find((s) => s.id === 'k29-batak-adalar')!;
    const s = { ...base, byLevel: { ...base.byLevel, 5: { [id]: 1 } } };
    const rng = seeded(1);
    let state: BattleState = setupBattle(s, rng, 5);
    const d = Object.values(state.combatants).find((c) => c.monsterId === id)!;
    const cmds: string[] = [];
    let idle = 0;
    for (let g = 0; g < 400 && state.status === 'active' && state.round <= rounds; g++) {
      const a = currentActorId(state);
      let acted = false;
      for (let st = 0; st < 12; st++) {
        const cmd = chooseCommand(state) as Command;
        if (cmd.type === 'end_turn') break;
        const r = execute(state, cmd, contextFor(state, a), rng);
        if (!r.ok) break;
        if (a === d.id) { cmds.push(cmd.type); acted = true; }
        state = r.state;
        if (state.status !== 'active' || currentActorId(state) !== a) break;
      }
      if (a === d.id && !acted) idle++;
      if (state.status === 'active' && currentActorId(state) === a) { const e = execute(state, { type: 'end_turn', actorId: a }, contextFor(state, a), rng); if (e.ok) state = e.state; }
    }
    return { cmds, idle };
  } finally {
    setDefaultRuleVersion(prev);
  }
}

describe('ALFA-YZ (139)', () => {
  it('sürüm kapısı', () => {
    expect(alfaYzOn({ kuralSurumu: ALFA_YZ_VERSION - 1 })).toBe(false);
    expect(alfaYzOn({ kuralSurumu: ALFA_YZ_VERSION })).toBe(true);
  });

  it('138: Alphatiny dalar ve batık kalıp turları boş geçirir; 139: her turda bir şey yapar, saldırır', () => {
    const eski = dragonTurns(ALFA_YZ_VERSION - 1, 'alphlet');
    const yeni = dragonTurns(ALFA_YZ_VERSION, 'alphlet');
    expect(eski.idle).toBeGreaterThanOrEqual(3);
    expect(yeni.idle).toBe(0);
    const attacks = (l: string[]) => l.filter((t) => t === 'monster_attack' || t === 'multiattack').length;
    expect(attacks(yeni.cmds)).toBeGreaterThan(attacks(eski.cmds));
  }, 60_000);

  it('Alfa dışı ejderhada 138 = 139 (yalnız Alfa kararı)', () => {
    for (const id of ['sigmlet', 'deltlet']) expect(bossDengeSig(id, 1, ALFA_YZ_VERSION)).toBe(bossDengeSig(id, 1, ALFA_YZ_VERSION - 1));
  }, 120_000);
});
