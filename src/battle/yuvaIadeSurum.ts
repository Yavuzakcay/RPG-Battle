/**
 * Görev CANAVAR-ESYA PR 2 (kural sürümü 207; DECISIONS.md CANAVAR-ESYA PR 2). Tek sabit, yaprak modül: eşyanın geri verdiği büyü
 * yuvası gerçekten harcanmış bir yuvadır; harcanmış uygun yuva yoksa güç kullanılmaz, hakkı da harcanmaz. 206 ve altı (eski kayıt,
 * replay) aynen: harcanmış mı bakılmadan sınırdaki en yüksek seviyeden yuva gelir. Alt sınıf özellikleri değişmedi.
 */
import type { BattleState, Combatant } from './types';

export const YUVA_IADE_VERSION = 207;
export const yuvaIadeOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= YUVA_IADE_VERSION;

/** Harcanmış yuvası olan en yüksek seviye (`cap` dahil, altı); yoksa 0. `yuvaTam` yalnız 207+ savaşta vardır. */
export function harcanmisYuva(c: Pick<Combatant, 'spellSlots' | 'yuvaTam'>, cap: number): number {
  for (let l = Math.min(9, cap); l >= 1; l--) if ((c.spellSlots[l - 1] ?? 0) < (c.yuvaTam?.[l - 1] ?? 0)) return l;
  return 0;
}
