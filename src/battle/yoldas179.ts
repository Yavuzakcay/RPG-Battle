/**
 * Görev YOLDAS-SAVAS (179; `rules/gemYoldas.ts`): taş ejderha yoldaşın savaş başı ve savaş sonu güçleri.
 * - Gamma Force Bulwark: savaş başında partideki herkese geçici can.
 * - Alfa Tide Passage: savaş boyunca parti su solur, yüzer (çok derin su dahil) ve sudaki Athletics/Acrobatics kontrolünü avantajla atar.
 * - Sigma Radiant Mending: kazanılan savaşın sonunda partideki yaşayan herkese iyileştirme (0 HP'dekini kaldırır, ölüyü diriltmez).
 * Görev YOLDAS-DUDUK (214): ilk ikisi ejderha çağrılınca, Sigma'nınki düdük taşındıkça.
 * Omega `yoldas179Core.ts`'te (hareket), Delta dinlenmede (`rules/yoldasDinlenme.ts`).
 */
import { tasinanEvre } from '../rules/dudukKural';
import { forceBulwarkTempHp, hatGucu, radiantMendingDice, tidePassage } from '../rules/gemYoldas';
import { rollDice, rollTag, type Rng } from '../rules/dice';
import { gucluYoldaslar, partiUyesi } from './yoldas179Core';
import { dudukOn } from './dudukSurum';
import type { ActiveEffect, BattleEvent, BattleState, Combatant } from './types';

const uyeler = (state: BattleState) => state.order.map((id) => state.combatants[id]!).filter((c) => partiUyesi(c) && c.life !== 'dead');

const geciciCan = (state: BattleState, g: { evre: number; ad: string }): BattleEvent[] =>
  uyeler(state).map((c) => ({ type: 'temp_hp', targetId: c.id, amount: forceBulwarkTempHp(g.evre), label: g.ad }));
const suGecisi = (state: BattleState, alfa: { c: Combatant; ad: string }): BattleEvent[] => {
  const g = tidePassage();
  return uyeler(state).map((c) => ({ type: 'effect_added', targetId: c.id, effect: { id: `yoldas:tide-passage:${alfa.c.id}`, name: alfa.ad, sourceId: alfa.c.id, icon: '🌊',
    ...(g.yuzme || g.derinSuSiniriYok ? { swim: true } : {}), ...(g.suSoluma ? { waterBreathing: true } : {}),
    ...(g.suSinaviAvantaj ? { checkAdvSkill: [{ skill: 'athletics', when: 'water' }, { skill: 'acrobatics', when: 'water' }] } : {}) } as ActiveEffect }));
};

/** Savaş başı (`start_battle`; 213 ve altında savaşa kendiliğinden giren yoldaş). */
export function yoldasStartEvents(state: BattleState): BattleEvent[] {
  const gamma = [...gucluYoldaslar(state, 'gamma')].sort((a, b) => b.evre - a.evre)[0];
  const alfa = gucluYoldaslar(state, 'alpha')[0];
  return [...(gamma ? geciciCan(state, gamma) : []), ...(alfa ? suGecisi(state, alfa) : [])];
}
/** Görev YOLDAS-DUDUK (214): düdükle çağrılan taş ejderhanın savaş başı gücü, çağrıldığı anda. */
export function yoldasCagriEvents(state: BattleState, id: string): BattleEvent[] {
  const gamma = gucluYoldaslar(state, 'gamma').find((x) => x.c.id === id), alfa = gucluYoldaslar(state, 'alpha').find((x) => x.c.id === id);
  return gamma ? geciciCan(state, gamma) : alfa ? suGecisi(state, alfa) : [];
}
/** Sigma'nın zafer gücü kimden: savaştaki ejderhadan (213 ve altı), 214'ten beri düdüğü taşıyan ayaktaki ya da baygın sahipten. */
function onaran(state: BattleState): { c: Combatant; evre: number; ad: string } | undefined {
  const l = dudukOn(state)
    ? state.order.flatMap((id) => { const c = state.combatants[id]!; if (!c.duduk || c.life === 'dead') return []; const { evre } = tasinanEvre('sigma', c.duduk); return evre >= 0 ? [{ c, evre, ad: hatGucu('sigma') }] : []; })
    : gucluYoldaslar(state, 'sigma');
  return [...l].sort((a, b) => b.evre - a.evre)[0];
}

/** Kazanılan savaşın sonu (`battle_finished` sonrası, bir kez). */
export function yoldasZaferEvents(state: BattleState, rng: Rng): BattleEvent[] {
  if (state.status !== 'finished' || state.winner !== 'party') return [];
  const sigma = onaran(state);
  if (!sigma) return [];
  return uyeler(state).filter((c) => c.hp < c.maxHp && !c.offFloor).map((c) => {
    const roll = rollDice(radiantMendingDice(sigma.evre), rollTag(rng, { by: sigma.c.id, kind: 'heal' }));
    const amount = Math.min(roll.total, c.maxHp - c.hp);
    return { type: 'healed', actorId: sigma.c.id, targetId: c.id, label: sigma.ad, amount, targetHpAfter: c.hp + amount, rolls: roll.rolls };
  });
}
