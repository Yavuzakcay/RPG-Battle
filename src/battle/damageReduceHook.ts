/**
 * Görev BOSS-ESYA-KANCA (113): her hasarda tepkiyle azaltma kancaları (paket `tepki` `hasarAlinca`; `paket/p113.ts` kaydeder).
 * `damage-effects.ts` Stone's Endurance kullanılmadıysa ilk tutanı uygular; olay `stone_endurance` biçiminde (tepki + kaynak).
 * Yaprak modül (döngüsel içe aktarma yok). Saf.
 */
import type { Rng } from '../rules/dice';
import type { Combatant, DamageEffect } from './types';

/** `damageType`: YAKINDA-SIFIR Tur 4 (paket `tepki.turler`: yalnız bu türlerde); küçük harf. */
export type DamageReduceHook = (target: Combatant, applied: number, rng: Rng, damageType?: string) => Extract<DamageEffect, { kind: 'stone_endurance' }> | null;
export const REDUCE_HOOKS: DamageReduceHook[] = [];
export const registerDamageReduceHook = (h: DamageReduceHook): void => { if (!REDUCE_HOOKS.includes(h)) REDUCE_HOOKS.push(h); };
