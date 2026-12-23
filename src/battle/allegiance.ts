/**
 * Kuyruk 18 H1: taraf değiştirme (sadakat). Süren etkide `dominate: true` olan yaratık (Dominate Person, Dominate Beast)
 * etkiyi verenin tarafına ve sahibine geçer; asıl taraf ve sahip `allegiance`'ta saklanır. Etki herhangi bir yoldan
 * bitince (konsantrasyon, hasarla yeniden save, süre, ölüm, 0 HP) aynı reducer adımında asıl tarafa döner. Tek yer:
 * reducer sonrası `syncAllegiance` (replay olaylardan aynı durumu üretir); hedefleme, yapay zekâ ve kontrol `side`/
 * `ownerId`'den okuduğu için kendiliğinden doğru tarafı görür. Ölüm/düşme ve zafer sayımı asıl tarafı kullanır
 * (`homeSide`): yönetilen canavar 0 HP'de ölüm save'i atmaz; düşman tarafı yönetilen üyesi ayaktayken yenilmez.
 * Game Master anahtarı `allegianceSwap` (global, kural sürümü 14); kapalıyken etki yalnızca Charmed gibi davranır.
 * Sıra (inisiyatif) değişmez: yaratık kendi turunda yeni tarafıyla davranır (SRD 5.2.1).
 */
import { globalRule } from './ruleControl';
import { activePossession } from './possessionCore';
import { mindJumperOf } from './zihinCore';
import { temizlikOn } from './temizlikSurum';
import type { ActiveEffect, BattleState, Combatant, Side } from './types';

/** Yaratığın asıl tarafı (yönetiliyorsa yönetilmeden önceki). */
export const homeSide = (c: Pick<Combatant, 'side' | 'allegiance'>): Side => c.allegiance?.side ?? c.side;

/** Yaratığı şu an karşı tarafa geçiren süren yönetim etkisi (`dominate`; kaynağı ayakta ve asıl tarafı farklı). Ele geçirme ve zihin atlama hariç. */
export function yonetenEtki(state: BattleState, c: Combatant): ActiveEffect | undefined {
  if (!globalRule(state, 'allegianceSwap') || c.hp <= 0 || c.life === 'dead') return undefined;
  const e = c.effects?.find((x) => x.dominate);
  const src = e ? state.combatants[e.sourceId] : undefined;
  return src && src.hp > 0 && homeSide(src) !== homeSide(c) ? e : undefined;
}

export function syncAllegiance(state: BattleState): BattleState {
  let next = state;
  const on = !!globalRule(state, 'allegianceSwap');
  // Kuyruk K64a (sürüm 48): ele geçirme Dominate'ten baskın ve kendi anahtarıyla (`possession`) çalışır.
  const possOn = !!globalRule(state, 'possession');
  for (const c of Object.values(state.combatants)) {
    const poss = possOn && c.hp > 0 && c.life !== 'dead' ? activePossession(c) : undefined;
    const dom = poss ?? (c.hp > 0 && c.life !== 'dead' ? c.effects?.find((e) => e.dominate) : undefined);
    const src = dom ? state.combatants[dom.sourceId] : undefined;
    // Görev ZIHIN-ATLAMA-1 (116): zihninde zihin atlayan olan konak onun tarafına geçer (ele geçirmeden ve Dominate'ten baskın).
    const mind = c.hp > 0 && c.life !== 'dead' ? mindJumperOf(state, c) : undefined;
    const want0 = mind && homeSide(mind) !== homeSide(c) ? mind
      : (poss || on) && dom && src && src.hp > 0 && homeSide(src) !== homeSide(c) ? src : undefined;
    // Görev TEMIZLIK-DND (137+): Old Friend kılığı (`sahteDost`): kaynağın tarafına geçer, sahibi aynı kalır (yapay zekâ/Game
    // Master yönetir). Dominate ve ele geçirme baskındır; anahtar `allegianceSwap`'tan bağımsız (yaratık imzası).
    const fake = !want0 && c.hp > 0 && c.life !== 'dead' && temizlikOn(state) ? c.effects?.find((e) => e.sahteDost) : undefined;
    const fsrc = fake ? state.combatants[fake.sourceId] : undefined;
    const want: Pick<Combatant, 'side' | 'ownerId'> | undefined = want0
      ?? (fsrc && homeSide(fsrc) !== homeSide(c) ? { side: homeSide(fsrc), ownerId: c.allegiance?.ownerId ?? c.ownerId } : undefined);
    if (want && (!c.allegiance || c.side !== want.side || c.ownerId !== want.ownerId)) {
      const home = c.allegiance ?? { side: c.side, ownerId: c.ownerId };
      next = { ...next, combatants: { ...next.combatants, [c.id]: { ...(next.combatants[c.id] as Combatant), allegiance: home, side: want.side, ownerId: want.ownerId } } };
    } else if (!want && c.allegiance) {
      const home = c.allegiance;
      const { allegiance: _a, ...rest } = next.combatants[c.id] as Combatant;
      next = { ...next, combatants: { ...next.combatants, [c.id]: { ...rest, side: home.side, ownerId: home.ownerId } as Combatant } };
    }
  }
  return next;
}
