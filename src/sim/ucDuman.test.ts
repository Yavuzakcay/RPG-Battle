/**
 * Görev UC-ALT-SINIF: üç yeni alt sınıfın duman testi: yapay zekâ iki tarafı oynar, savaş biter, olaylar baştan oynatılınca durum aynı
 * çıkar, eylemler kullanılır. Varsayılan kısa (seviye başına 1 tohum, Kale); sayım için `$env:UC_TOHUM=20`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { execute, replay } from '../battle';
import { currentActorId } from '../battle/common';
import { chooseCommand } from '../battle/ai';
import { contextFor } from '../ui/session';
import { roundLimit, SCENARIOS, seeded, setPartyKind, setPartySubclass, setupBattle } from './balance';
import type { BattleEvent, BattleState, Command } from '../battle/types';

declare const process: { env: Record<string, string | undefined> };
const TOHUM = Number(process.env.UC_TOHUM ?? 1);
const SENARYO = (process.env.UC_SENARYO ?? 'kale').split(',');
afterEach(() => { setPartyKind('standart'); setPartySubclass(null); });

function oyna(start: BattleState, rng: () => number, tur: number, say: Record<string, number>): { state: BattleState; events: BattleEvent[] } {
  let state = start;
  const events: BattleEvent[] = [{ type: 'battle_started', state: start } as BattleEvent];
  const yap = (cmd: Command): boolean => {
    const r = execute(state, cmd, contextFor(state, 'actorId' in cmd ? cmd.actorId : ''), rng);
    if (!r.ok) return false;
    if (cmd.type === 'use_feature' && cmd.feature.startsWith('imza:')) { const k = cmd.feature.split('/')[1] as string; say[k] = (say[k] ?? 0) + 1; }
    for (const e of r.events) {
      if (e.type === 'map_note' && e.text.includes('büyüsünü yuttu')) say.yutma = (say.yutma ?? 0) + 1;
      if (e.type === 'map_note' && e.text.includes('midesine sığmadı')) say.tasma = (say.tasma ?? 0) + 1;
      if (e.type === 'effect_added' && e.effect.ritim) say.ritim = (say.ritim ?? 0) + 1;
      if (e.type === 'feature_used' && e.feature === 'imzaYanlisKisi') say.yanlisKisi = (say.yanlisKisi ?? 0) + 1;
    }
    state = r.state; events.push(...r.events);
    return true;
  };
  for (let g = 0; g < 2000 && state.status === 'active' && state.round <= tur; g++) {
    const id = currentActorId(state);
    for (let adim = 0; adim < 14; adim++) {
      const cmd = chooseCommand(state);
      if (cmd.type === 'end_turn' || !yap(cmd)) break;
      if (state.status !== 'active' || currentActorId(state) !== id) break;
    }
    if (state.status === 'active' && currentActorId(state) === id) yap({ type: 'end_turn', actorId: id });
  }
  return { state, events };
}

describe('UC-ALT-SINIF duman', () => {
  for (const [sinif, alt, beklenen] of [['bard', 'imza_dans', ['ritim']], ['warlock', 'imza_binbir_suret', ['beguile']], ['warlock', 'imza_glargin', ['slot-force']]] as const) {
    it(`${alt}: 3, 7, 11, 15. seviye`, () => {
      const say: Record<string, number> = {};
      const kazanc: string[] = [];
      for (const lv of [3, 7, 11, 15]) for (const id of SENARYO) {
        const sc = SCENARIOS.find((s) => s.id === id)!;
        setPartyKind(`k18-${sinif}`); setPartySubclass({ classId: sinif, subclassId: alt });
        let w = 0;
        for (let t = 1; t <= TOHUM; t++) {
          const rng = seeded(t);
          const start = setupBattle(sc, rng, lv);
          expect(Object.values(start.combatants).some((c) => c.imza === alt)).toBe(true);
          const son = oyna(start, rng, roundLimit(lv), say);
          if (t === 1) expect(replay(son.events)).toEqual(son.state);
          if (son.state.winner === 'party') w++;
        }
        kazanc.push(`Sv${lv} ${id} ${w}/${TOHUM}`);
      }
      if (process.env.UC_TOHUM) console.log(alt, kazanc.join(', '), JSON.stringify(say));
      for (const k of beklenen) expect(say[k] ?? 0, k).toBeGreaterThan(0);
    }, 3_600_000);
  }
});
