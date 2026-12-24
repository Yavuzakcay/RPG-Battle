/**
 * Görev YOLDAS-SAVAS (178): taş ejderha yoldaşın güçlerinin yaprak sorguları (`movement.ts` ve `hiddenObjects.ts` okur; döngü açmaz).
 * Güç yalnız partideki, ayakta ve etkisiz olmayan yoldaştan gelir; düşman ejderhada, çağrıda ve yoldaş olmayan binekte yoktur.
 */
import yoldasData from '../../data/yoldas.json';
import { earthenPath, gemYoldasOf, type Hat } from '../rules/gemYoldas';
import { isIncapacitated } from '../rules/conditions';
import { distance, type Offset } from '../rules/hex';
import { hexesWithin } from '../rules/hexScale';
import { leafBody } from './riderCore';
import type { BattleState, Combatant } from './types';
import { yoldasOn } from './yoldasSurum';

const asilTaraf = (c: Combatant) => c.allegiance?.side ?? c.side;
/** Partinin kendi üyesi mi (karakter ya da yoldaş; masum, çağrı ve yönetilen düşman değil). */
export const partiUyesi = (c: Combatant): boolean => asilTaraf(c) === 'party' && !c.civilian && !c.summon;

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

/** "1/Day" saldırının kayıt anahtarı (motorda şarj olmayan `recharge: 7`; kullanılanlar `rechargeUsed`). */
const gunluk = (ad: string): string => `gunluk:${ad}`;
/** Yoldaşın sayılan hakları: kaynaklar ve günlük saldırılar. */
const haklar = (c: Combatant): Record<string, number> => ({
  ...c.resources,
  ...Object.fromEntries(c.attacks.flatMap((a, i) => (a.recharge === 7 ? [[gunluk(a.name), c.rechargeUsed.includes(i) ? 0 : 1]] : []))),
});
/** Savaş başı: kayıtlı kalan haklar uygulanır, dolu değerler işarete yazılır (kurulumdan sonra; yoldaşsız durum aynen). */
export function yoldaslariBaslat(state: BattleState): BattleState {
  const liste = Object.values(state.combatants).filter((c) => c.yoldas);
  if (!liste.length) return state;
  const combatants = { ...state.combatants };
  for (const c of liste) {
    const k = c.yoldas!.kaynak ?? {};
    const dolu = Object.fromEntries(Object.entries(haklar(c)).filter(([, n]) => n > 0));
    combatants[c.id] = { ...c,
      resources: Object.fromEntries(Object.entries(c.resources).map(([id, n]) => [id, k[id] === undefined ? n : Math.min(n, k[id])])),
      rechargeUsed: [...new Set([...c.rechargeUsed, ...c.attacks.flatMap((a, i) => (a.recharge === 7 && k[gunluk(a.name)] === 0 ? [i] : []))])],
      yoldas: { no: c.yoldas!.no, ...(Object.keys(dolu).length ? { dolu } : {}) } };
  }
  return { ...state, combatants };
}
/** Savaş sonu: dolu değerin altında kalan haklar (kayda yazılır; hepsi doluysa undefined). */
export function kalanHaklar(c: Combatant): Record<string, number> | undefined {
  const simdi = haklar(c);
  const out = Object.fromEntries(Object.entries(c.yoldas?.dolu ?? {}).flatMap(([id, n]) => ((simdi[id] ?? 0) < n ? [[id, simdi[id] ?? 0]] : [])));
  return Object.keys(out).length ? out : undefined;
}
