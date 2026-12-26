/**
 * Görev METIN-SON (kural sürümü 213; DECISIONS.md METIN-SON). Tek sabit, yaprak modül. 212 ve altı (eski kayıt, replay) aynen.
 * 1. Turda tek tepki (SRD 5.2.1 s. 15): bir hasarda tepkisini harcayan hedef, aynı hasarda ikinci bir tepki veremez. Büyü saldırısı
 *    (Shield, sonra Stone's Endurance), kurtarma zarlı hasar ve alan hasarı (Superior Hunter's Defense, kendi hasar zarına Cutting
 *    Words, kurtarma zarını tepkiyle yeniden atma). Silah saldırısında 113'ten beri böyleydi (`bossEsya113.ts` `reactedTarget`).
 *    Kurtarma zarından sonra `damageEffects` çağıran yeni yol hedefi buradan geçirir (test `metinSon.test.ts` tarar).
 * 2. Uzman Kahin yalnız harcanmış yuvayı geri verir (SRD Expert Divination; eşyalarda 208, `yuvaIadeSurum.ts`).
 */
import type { RolledExtra } from '../rules/attack';
import type { BattleState, Combatant } from './types';

export const METIN_SON_VERSION = 213;
export const metinSonOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= METIN_SON_VERSION;

/** Hasarı alan hedef: `state`'te ya da kurtarma zarının eklerinde (`zar`) tepkisini harcadıysa hasar anındaki tepki onu görür. */
export function tepkisiBitti(state: BattleState, t: Combatant, zar?: RolledExtra[]): Combatant {
  if (!metinSonOn(state) || t.economy.reaction) return t;
  if (!state.combatants[t.id]?.economy.reaction && !zar?.some((x) => x.reaction && x.holderId === t.id)) return t;
  return { ...t, economy: { ...t.economy, reaction: true } };
}
