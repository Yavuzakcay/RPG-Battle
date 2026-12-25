/**
 * Kural sürümü 189 (Görev BOYUT-GERCEK; DECISIONS.md). Tek sabit, yaprak modül: Large Form ve Enlarge/Reduce yaratığın boyutunu
 * gerçekten değiştirir (SRD 5.2.1). 188 ve altı aynen: etkideki `size: 1 | -1` yalnız etikettir.
 *
 * Boyut = asıl boyut (`Combatant.boyutAsil`, yalnız bu etkiler sürerken yazılı) + etkilerin kademeleri (`k109.sizeStep`), Tiny–Gargantuan
 * arasında. Yer araması ve eşitleme `boyut.ts`.
 */
import data from '../../data/boyut.json';
import type { ActiveEffect, BattleState, Combatant } from './types';

export const BOYUT_VERSION = 189;
export const boyutOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= BOYUT_VERSION;

type Boy = Combatant['size'];
type Boylu = Pick<Combatant, 'size'> & Partial<Pick<Combatant, 'boyutAsil'>>;
const SIRA: readonly Boy[] = ['T', 'S', 'M', 'L', 'H', 'G'];
const GERCEK: ReadonlySet<string> = new Set(data.gercek);

/** Etki yaratığın boyutunu gerçekten değiştirenlerden mi (`data/boyut.json`). */
export const gercekBoyut = (e: Pick<ActiveEffect, 'id' | 'size'>): boolean => !!e.size && GERCEK.has(e.id);
/** Yaratığın asıl boyutu (büyüten ya da küçülten etki yokken). */
export const asilBoyut = (c: Boylu): Boy => c.boyutAsil ?? c.size;
/** Asıl boyuta etkilerin kademeleri eklenmiş boyut. */
export function adimliBoyut(asil: Boy, effects: readonly ActiveEffect[] | undefined): Boy {
  const adim = (effects ?? []).reduce((n, e) => n + (e.k109?.sizeStep ?? 0), 0);
  return SIRA[Math.min(SIRA.length - 1, Math.max(0, SIRA.indexOf(asil) + adim))] as Boy;
}
export const boyRank = (s: Boy): number => SIRA.indexOf(s);
