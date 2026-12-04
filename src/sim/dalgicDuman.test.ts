/**
 * Görev KANCA-122 B3: Dalgıç duman ölçümü (denge ayarı yok). Yalnız `DALGIC_TOHUM` verilince koşar (varsayılan atlanır).
 * PowerShell: `$env:DALGIC_TOHUM=20; npx vitest run src/sim/dalgicDuman.test.ts`.
 * Senaryo: Mielikki Gölü kıyı başlangıcı (`k73d-kiyi`, deniz yaratıkları gölde), `k18-ranger` partisinde Ranger'lar Dalgıç,
 * 7. seviye. Sayaçlar: Dalgıç'ın dalışı, batıkken yaptığı saldırı, su altı dezavantajlı saldırısı (0 beklenir), nefes/boğulma
 * (0 beklenir), zıpkın isabeti, Halatı Çek, Ağ At. Çıktı satırı `DALGIC kazanc % … sayaclar …`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { execute } from '../battle';
import { currentActorId } from '../battle/common';
import { chooseCommand } from '../battle/ai';
import { contextFor } from '../ui/session';
import { roundLimit, seeded, setPartyKind, setPartySubclass, setupBattle } from './balance';
import { K73D_SCENARIOS, shoreStart } from './k73dSenaryo';
import type { BattleEvent, BattleState, Command } from '../battle/types';
import type { Rng } from '../rules/dice';

declare const process: { env: Record<string, string | undefined> };
const SEEDS = Number(process.env.DALGIC_TOHUM ?? 0);
const LEVEL = Number(process.env.DALGIC_SEVIYE ?? 7);

interface Counts { dalis: number; batikSaldiri: number; suAltiDez: number; nefes: number; bogulma: number; zipkin: number; halat: number; ag: number; savas: number; kazanc: number }

function play(start: BattleState, rng: Rng, maxRounds: number, c: Counts): BattleState {
  let state = start;
  const dalgic = (s: BattleState, id: string) => s.combatants[id]?.imza === 'imza_dalgic';
  const apply = (cmd: Command): boolean => {
    const actorId = 'actorId' in cmd ? cmd.actorId : '';
    const r = execute(state, cmd, contextFor(state, actorId), rng);
    if (!r.ok) return false;
    for (const [id, b] of Object.entries(state.combatants)) {
      const a = r.state.combatants[id];
      if (!a || !dalgic(state, id)) continue;
      if ((b.altitudeFt ?? 0) >= 0 && (a.altitudeFt ?? 0) < 0) c.dalis++;
      c.nefes = Math.max(c.nefes, a.mapStatus.breath ?? 0);
    }
    for (const e of r.events as BattleEvent[]) {
      if (e.type === 'attack_resolved' && dalgic(state, e.actorId)) {
        if ((state.combatants[e.actorId]?.altitudeFt ?? 0) < 0) c.batikSaldiri++;
        if (e.reasons.some((x) => x.startsWith('Su altında'))) c.suAltiDez++;
        if (e.extra?.some((x) => x.label === 'Zıpkın')) c.zipkin++;
      }
      if (e.type === 'exhaustion_changed' && dalgic(state, e.targetId)) c.bogulma++;
    }
    if (cmd.type === 'use_feature' && cmd.feature === 'imza:imza_dalgic/reel-in') c.halat++;
    if (cmd.type === 'use_feature' && cmd.feature === 'imza:imza_dalgic/net-cast') c.ag++;
    state = r.state;
    return true;
  };
  for (let guard = 0; guard < 2000 && state.status === 'active' && state.round <= maxRounds; guard++) {
    const actorId = currentActorId(state);
    for (let step = 0; step < 12; step++) {
      const cmd = chooseCommand(state);
      if (cmd.type === 'end_turn' || !apply(cmd)) break;
      if (state.status !== 'active' || currentActorId(state) !== actorId) break;
    }
    if (state.status === 'active' && currentActorId(state) === actorId) apply({ type: 'end_turn', actorId });
  }
  return state;
}

afterEach(() => { setPartyKind('standart'); setPartySubclass(null); });

describe.skipIf(!SEEDS)('KANCA-122 B3: Dalgıç duman (derin sulu harita)', () => {
  it(`k73d-kiyi L${LEVEL}`, () => {
    const sc = K73D_SCENARIOS.find((s) => s.id === 'k73d-kiyi');
    if (!sc) throw new Error('k73d-kiyi');
    setPartyKind('k18-ranger');
    setPartySubclass({ classId: 'ranger', subclassId: 'imza_dalgic' });
    const c: Counts = { dalis: 0, batikSaldiri: 0, suAltiDez: 0, nefes: 0, bogulma: 0, zipkin: 0, halat: 0, ag: 0, savas: 0, kazanc: 0 };
    for (let seed = 1; seed <= SEEDS; seed++) {
      const rng = seeded(seed);
      const start = shoreStart(setupBattle(sc, rng, LEVEL));
      expect(Object.values(start.combatants).some((x) => x.imza === 'imza_dalgic')).toBe(true);
      const end = play(start, rng, roundLimit(LEVEL), c);
      c.savas++;
      if (end.status === 'finished' && end.winner === 'party') c.kazanc++;
    }
    console.log(`DALGIC L${LEVEL} kazanc %${Math.round((100 * c.kazanc) / c.savas)} savas ${c.savas} sayaclar dalis ${c.dalis} batikSaldiri ${c.batikSaldiri} suAltiDezavantaj ${c.suAltiDez} nefesEnCok ${c.nefes} bogulma ${c.bogulma} zipkin ${c.zipkin} halat ${c.halat} ag ${c.ag}`);
    expect(c.bogulma).toBe(0);
    expect(c.nefes).toBe(0);
  }, 3_600_000);
});
