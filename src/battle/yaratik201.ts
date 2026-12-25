/**
 * Görev METIN-DUZELT PR B (kural sürümü 201): bizim yaratıkların kartında yazan küçük parçaların ortak yardımcıları.
 * - `buyuleriDagit` (Ten Seals Burst): yaratığın üzerindeki büyüler biter (yarattığı değil, ona işleyen).
 * - `yanilsamaMi` (Attribute 20 Lock, Halo That Burns Veil and Sleep): kendi tarafının koyduğu yanılsama (Mirror Image, Blur…).
 * - `konsantreEngeli` (Void-Lightning Strike): konsantrasyon isteyen büyü kuramaz.
 * Saf, yaprak (yalnız veri).
 */
import { buyuAdiyla, spells } from '../data';
import { metinDuzelt2On } from './metinDuzelt2Surum';
import type { ActiveEffect, BattleEvent, BattleState, Combatant } from './types';

/** Büyüden gelen etkinin SRD kimliği (`spells:mirror-image`; ek etkiler `spells:hex:check` gibi iki noktadan sonra). */
const buyuOf = (e: ActiveEffect) => {
  if (!e.id.startsWith('spells:')) return undefined;
  const srd = e.id.split(':').slice(0, 2).join(':');
  return spells.find((x) => x.srd === srd);
};

export function buyuleriDagit(s: BattleState, id: string): BattleEvent[] {
  const t = s.combatants[id];
  if (!t) return [];
  return [
    ...(t.effects ?? []).filter((e) => e.id.startsWith('spells:')).map((e): BattleEvent => ({ type: 'effect_ended', targetId: id, effectId: e.id, name: e.name, reason: 'dispelled' })),
    ...(t.buffs ?? []).filter((b) => b.until >= s.round && buyuAdiyla(b.source)).map((b): BattleEvent => ({ type: 'buff_removed', targetId: id, source: b.source })),
  ];
}

/** Yaratığı kendi tarafının büyüsüyle örten yanılsama mı (görüntüler ya da Illusion okulundan süren büyü). */
export function yanilsamaMi(s: BattleState, v: Combatant, e: ActiveEffect): boolean {
  if (e.images) return true;
  return buyuOf(e)?.school === 'Illusion' && s.combatants[e.sourceId]?.side === v.side;
}

/** Konsantrasyon isteyen büyüyü engelleyen etki (yoksa undefined). */
export const konsantreEngeli = (s: Pick<BattleState, 'kuralSurumu'>, c: Combatant): ActiveEffect | undefined =>
  metinDuzelt2On(s) ? c.effects?.find((e) => e.k109?.noConc) : undefined;
