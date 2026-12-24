/**
 * Görev YOLDAS-SAVAS (179; `rules/gemYoldas.ts`): taş ejderha yoldaşın savaş başı ve savaş sonu güçleri.
 * - Gamma Force Bulwark: savaş başında partideki herkese geçici can.
 * - Alfa Tide Passage: savaş boyunca parti su solur, yüzer (çok derin su dahil) ve sudaki Athletics/Acrobatics kontrolünü avantajla atar.
 * - Sigma Radiant Mending: kazanılan savaşın sonunda partideki yaşayan herkese iyileştirme (0 HP'dekini kaldırır, ölüyü diriltmez).
 * Omega `yoldas179Core.ts`'te (hareket), Delta dinlenmede (`rules/yoldasDinlenme.ts`).
 */
import { forceBulwarkTempHp, radiantMendingDice, tidePassage } from '../rules/gemYoldas';
import { rollDice, rollTag, type Rng } from '../rules/dice';
import { gucluYoldaslar, partiUyesi } from './yoldas179Core';
import type { ActiveEffect, BattleEvent, BattleState } from './types';

const uyeler = (state: BattleState) => state.order.map((id) => state.combatants[id]!).filter((c) => partiUyesi(c) && c.life !== 'dead');

/** Savaş başı (`start_battle`). */
export function yoldasStartEvents(state: BattleState): BattleEvent[] {
  const out: BattleEvent[] = [];
  const gamma = [...gucluYoldaslar(state, 'gamma')].sort((a, b) => b.evre - a.evre)[0];
  if (gamma) for (const c of uyeler(state)) out.push({ type: 'temp_hp', targetId: c.id, amount: forceBulwarkTempHp(gamma.evre), label: gamma.ad });
  const alfa = gucluYoldaslar(state, 'alpha')[0];
  if (alfa) {
    const g = tidePassage();
    for (const c of uyeler(state)) out.push({ type: 'effect_added', targetId: c.id, effect: { id: `yoldas:tide-passage:${alfa.c.id}`, name: alfa.ad, sourceId: alfa.c.id, icon: '🌊',
      ...(g.yuzme || g.derinSuSiniriYok ? { swim: true } : {}), ...(g.suSoluma ? { waterBreathing: true } : {}),
      ...(g.suSinaviAvantaj ? { checkAdvSkill: [{ skill: 'athletics', when: 'water' }, { skill: 'acrobatics', when: 'water' }] } : {}) } as ActiveEffect });
  }
  return out;
}

/** Kazanılan savaşın sonu (`battle_finished` sonrası, bir kez). */
export function yoldasZaferEvents(state: BattleState, rng: Rng): BattleEvent[] {
  if (state.status !== 'finished' || state.winner !== 'party') return [];
  const sigma = [...gucluYoldaslar(state, 'sigma')].sort((a, b) => b.evre - a.evre)[0];
  if (!sigma) return [];
  return uyeler(state).filter((c) => c.hp < c.maxHp && !c.offFloor).map((c) => {
    const roll = rollDice(radiantMendingDice(sigma.evre), rollTag(rng, { by: sigma.c.id, kind: 'heal' }));
    const amount = Math.min(roll.total, c.maxHp - c.hp);
    return { type: 'healed', actorId: sigma.c.id, targetId: c.id, label: sigma.ad, amount, targetHpAfter: c.hp + amount, rolls: roll.rolls };
  });
}
