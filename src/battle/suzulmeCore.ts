/**
 * Görev MALEK-CAGIRMA (kural sürümü 185+): boss profilinin süzülme alanı (`bossProfili.suzulme`), yaprak kısım: savaşçıya yazılan
 * süren etki ve işaret. Var olan süzülme sistemi (Kuyruk U1a, `flight.ts` `hovers`): `hover` + `flyCapFt` etkisi; zorlu arazi, buz,
 * çamur, tuzak, çukur, uçurum işlemez, lav ve zemin alanları yerdekine işlediği gibi işler. `hover` işareti (SRD Hover,
 * `altitude.ts` `staysUp`): Incapacitated, Prone ya da hız 0 iken düşmez. Kodda boss adı yok. Saf.
 */
import type { BossSuzulme } from './bossProfil';
import type { Combatant } from './types';

export const SUZULME_ID = 'boss:suzulme';
/** Yalnız kendi turunda süren uçuş etkisi (`suzulme.ucusFt`; `suzulme.ts` ekler ve kaldırır). */
export const KANAT_ID = 'boss:suzulme:kanat';

/** Süzülen boss: profilinden ya da (KOZMIK-IKI, 230+) canavar kaydından. */
export const bossSuzulur = (c: Pick<Combatant, 'bossProfil' | 'suzulur'>): boolean => !!c.bossProfil?.suzulme || !!c.suzulur;

/** Savaş başı: süzülme etkisi (yürüme hızında) ve `hover` işareti; alan yoksa savaşçı aynen. */
export function withSuzulme(c: Combatant, s: BossSuzulme | undefined): Combatant {
  if (!s) return c;
  return {
    ...c,
    effects: [...(c.effects ?? []), { id: SUZULME_ID, name: 'Süzülme', sourceId: c.id, fly: c.speed, hover: true, flyCapFt: s.ft, icon: '🪶' }],
    traits: [...(c.traits ?? []), 'hover'],
  };
}

/** Görev KOZMIK-IKI (230+): canavar kaydındaki `suzulme`: uçuş hızı yürüme hızının yerine geçer; aynı süzülme etkisi. */
export function kayittanSuzul(c: Combatant, s: { ft: number } | undefined): Combatant {
  return s && c.fly > 0 ? withSuzulme({ ...c, speed: c.fly, fly: 0, suzulur: true }, s) : c;
}
