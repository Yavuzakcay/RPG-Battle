/**
 * Görev MAHSER-YOL-A PR2: imza silahının isabet etkisi (`data/imza-silahlari.json` `etki`), turda bir (`trait_turn` `imza-silah`).
 * Canavar saldırısında ve Attack eyleminde aynı yol: `ridersA2.ts` `a2Events` (anahtar `imza-silah:<kimlik>`).
 */
import type { Rng } from '../rules/dice';
import { distance, type Offset } from '../rules/hex';
import { adjacentFt, hexToFt } from '../rules/hexScale';
import { cmpCode } from '../rules/order';
import { gap } from './body';
import { turnKey } from './economy';
import { dropEvents, heldWeapons } from './heldItems';
import { imzaSilahOfKey } from './imzaSilah';
import { forcedMove } from './motion';
import { applyEvents } from './reduce';
import { tabanDcEk } from './shapeMonsterCore';
import type { ActiveEffect, BattleEvent, BattleState, Combatant } from './types';

const MARK = 'imza-silah';
export function imzaSilahEvents(state: BattleState, actor: Combatant, target: Combatant, key: string, rng: Rng,
  saveFails: (t: Combatant, save: { ability: 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha'; dc: number }, out: BattleEvent[], condition: string) => boolean): BattleEvent[] {
  const w = imzaSilahOfKey(key);
  const e = w?.etki;
  if (!w || !e || state.combatants[actor.id]?.traitTurns?.[MARK] === turnKey(state)) return [];
  const label = `${actor.name}: ${w.ad.tr}`;
  const used: BattleEvent = { type: 'trait_turn', actorId: actor.id, trait: MARK, key: turnKey(state) };
  const out: BattleEvent[] = [];
  const at = (): BattleState => applyEvents(state, out);
  if (e.dostIyilestir && actor.pos) {
    const h = e.dostIyilestir;
    const t = Object.values(state.combatants).filter((c) => c.side === actor.side && c.hp > 0 && c.hp < c.maxHp && c.pos && !c.summon?.gone && hexToFt(distance(c.pos, actor.pos as Offset), state) <= h.ft)
      .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp || cmpCode(a.id, b.id))[0];
    if (t && !t.effects?.some((x) => x.noHeal)) {
      const hp = Math.min(t.maxHp, t.hp + h.hp);
      out.push({ type: 'healed', actorId: actor.id, targetId: t.id, label: w.ad.tr, amount: hp - t.hp, targetHpAfter: hp });
    }
  }
  if (e.geriCekil && actor.pos && target.pos) {
    // Gönüllü geri çekilme: yalnız temiz kayma (düşme, tehlikeli zemin, çarpma doğuracaksa yerinde kalır).
    const evs = forcedMove(at(), actor.id, 'push', e.geriCekil, target.id, rng, { origin: target.pos });
    if (evs.every((x) => x.type === 'pushed')) out.push(...evs);
  }
  if (target.hp <= 0) return out.length ? [used, ...out] : [];
  if (e.save && !saveFails(target, { ...e.save, dc: e.save.dc + tabanDcEk(actor) }, out, e.yerde ? 'Prone' : e.durum ?? w.ad.tr)) return [used, ...out];
  if (e.yerde && !target.conditions.includes('Prone')) out.push({ type: 'condition_changed', targetId: target.id, condition: 'Prone', present: true, reason: label });
  if (e.elindenDusur) { const item = heldWeapons(target)[0]; if (item) out.push(...dropEvents(at(), target, item, label, true)); }
  const fx = e.durum ? { grants: [e.durum], ...(e.durum === 'Charmed' ? { charm: true } : {}) } as Partial<ActiveEffect> : e.hedefEtki;
  if (fx) out.push({ type: 'effect_added', targetId: target.id, effect: { ...fx, id: `${key}:${actor.id}`, name: label, sourceId: actor.id, untilSourceTurn: true, until: state.round + 2 } as ActiveEffect });
  if (e.isaret === 'sap') out.push({ type: 'mastery_applied', actorId: actor.id, targetId: target.id, mastery: 'sap', label: w.ad.tr, mark: { holderId: target.id, mark: { kind: 'sap', by: actor.id, end: 'turnStart', count: 1 } } });
  if (e.isaret === 'vex') out.push({ type: 'mastery_applied', actorId: actor.id, targetId: target.id, mastery: 'vex', label: w.ad.tr, mark: { holderId: actor.id, mark: { kind: 'vex', by: actor.id, targetId: target.id, end: 'turnEnd', count: 2 } } });
  if ((e.it || e.cek) && actor.pos && target.pos) {
    const uzak = !adjacentFt(gap(state, actor, target), state);
    const cek = !!e.cek || (!!e.yaDaCek && uzak);
    out.push(...forcedMove(at(), target.id, cek ? 'pull' : 'push', e.cek ?? e.it ?? 0, actor.id, rng, { origin: actor.pos }));
  }
  return [used, ...out];
}
