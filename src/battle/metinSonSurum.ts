/**
 * Görev METIN-SON (kural sürümü 213; DECISIONS.md METIN-SON). Tek sabit, yaprak modül. 212 ve altı (eski kayıt, replay) aynen.
 * 1. Büyü saldırısında isabet tepkisini (Shield…) kullanan hedef, aynı hasarda ikinci bir tepki (Stone's Endurance, Gölge Kayması…)
 *    veremez: tepki hakkı turda birdir (SRD 5.2.1 s. 15). Silah saldırısında 113'ten beri böyleydi (`bossEsya113.ts` `reactedTarget`).
 * 2. Yuva geri veren sınıf ve alt sınıf özellikleri de (Uzman Kahin, Wild Resurgence, Nature Magician) yalnız harcanmış yuvayı
 *    geri verir (kullanıcı kararı; eşyalarda 208, `yuvaIadeSurum.ts`).
 */
import type { BattleState, Combatant } from './types';

export const METIN_SON_VERSION = 213;
export const metinSonOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= METIN_SON_VERSION;

/** Büyü saldırısının hasarını alan hedef: bu büyüde tepkisini harcadıysa hasar anındaki tepki onu görür. */
export function tepkisiBitti(state: BattleState, t: Combatant): Combatant {
  if (!metinSonOn(state) || t.economy.reaction || !state.combatants[t.id]?.economy.reaction) return t;
  return { ...t, economy: { ...t.economy, reaction: true } };
}

/** O seviyenin harcanmış yuvası var mı (213+ sınıf özellikleri; `yuvaTam` savaş başındaki tam sayı). */
export const seviyeHarcanmis = (c: Pick<Combatant, 'spellSlots' | 'yuvaTam'>, level: number): boolean =>
  (c.spellSlots[level - 1] ?? 0) < (c.yuvaTam?.[level - 1] ?? 0);
