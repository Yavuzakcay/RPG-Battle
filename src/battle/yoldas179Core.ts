/**
 * Görev YOLDAS-SAVAS (179): taş ejderha yoldaşın güçlerinin yaprak sorguları (`movement.ts` ve `hiddenObjects.ts` okur; döngü açmaz).
 * Güç yalnız partideki, ayakta ve etkisiz olmayan yoldaştan gelir; düşman ejderhada, çağrıda ve yoldaş olmayan binekte yoktur.
 */
import yoldasData from '../../data/yoldas.json';
import { earthenPath, gemYoldasOf, type Hat } from '../rules/gemYoldas';
import { isIncapacitated } from '../rules/conditions';
import { distance, type Offset } from '../rules/hex';
import { hexesWithin } from '../rules/hexScale';
import { leafBody } from './riderCore';
import type { BattleState, Combatant } from './types';
import { cagriliYoldas } from './dudukSurum';
import { yoldasOn } from './yoldasSurum';

const asilTaraf = (c: Combatant) => c.allegiance?.side ?? c.side;
/** Partinin kendi üyesi mi (karakter ya da yoldaş; masum, çağrı ve yönetilen düşman değil). */
export const partiUyesi = (c: Combatant): boolean => asilTaraf(c) === 'party' && !c.civilian && (!c.summon || cagriliYoldas(c)) && !c.summon?.gone;

/** Bu hattan güç veren yoldaşlar (sıra sabit: inisiyatif sırası). */
export function gucluYoldaslar(state: BattleState, hat: Hat): Array<{ c: Combatant; evre: number; ad: string }> {
  if (!yoldasOn(state)) return [];
  return state.order.flatMap((id) => {
    const c = state.combatants[id];
    if (!c?.yoldas || c.hp <= 0 || c.side !== 'party' || c.offFloor || isIncapacitated(c.conditions)) return [];
    const g = gemYoldasOf(c.monsterId ?? '');
    return g?.hat === hat ? [{ c, evre: g.evre, ad: g.ad }] : [];
  });
}

/** Omega Earthen Path: ejderhanın gövdesinden 30 ft içindeki altıgenlerde parti üyesine zorlu arazi yok; yoksa null. */
export function toprakYolu(state: BattleState, actor: Combatant): ((h: Offset) => boolean) | null {
  if (!yoldasOn(state) || actor.side !== 'party' || !partiUyesi(actor)) return null;
  const govdeler = gucluYoldaslar(state, 'omega').filter((x) => x.c.pos).map((x) => leafBody(state, x.c));
  if (!govdeler.length) return null;
  const r = hexesWithin(earthenPath().zorluAraziYokFt, state);
  return (h) => govdeler.some((g) => g.some((b) => distance(b, h) <= r));
}
/** Omega Earthen Path: gizli nesne ve geçit ararken pasif Algı eki (avantaj). */
export const gizliGecitEki = (state: BattleState, c: Combatant): number =>
  (partiUyesi(c) && earthenPath().gizliGecitAvantaj && gucluYoldaslar(state, 'omega').length ? yoldasData.algiEk : 0);
