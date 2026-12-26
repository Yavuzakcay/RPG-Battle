/**
 * Görev YOLDAS-DUDUK (kural sürümü 214; DECISIONS.md YOLDAS-DUDUK): yoldaş savaşa düdükle çağrılır (`duduk.ts`). Tek sabit, yaprak modül.
 * Düdüğü olmayan partide 214 = 213; 213 ve altı kayıt/replay aynen.
 */
import type { BattleState, Combatant } from './types';

export const DUDUK_VERSION = 214;
export const dudukOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= DUDUK_VERSION;
/** Düdükle çağrılmış yoldaş: kendi canavar kuralıyla oynar (yapay zekâda karakter gibi ya da zayıf çağrı gibi değil). */
export const cagriliYoldas = (c: Pick<Combatant, 'yoldas'> | undefined): boolean => !!c?.yoldas?.duduk;
