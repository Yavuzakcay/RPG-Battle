/**
 * Kural sürümü 183 (DECISIONS.md BAGISIK-TEPKI). Tek sabit, yaprak modül: büyü seviyesine bağışık yaratık (`buyuSeviyeBagisik`, Kara
 * Malek) hasar almadığı büyüye "hasar alınca" tepkisiyle (Hellish Rebuke, Retaliation, Storm's Thunder, Ink Cloud) karşılık vermez.
 * 182 ve altı kayıt/replay aynen.
 */
import type { BattleState } from './types';

export const TEPKI183_VERSION = 183;
export const tepki183On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= TEPKI183_VERSION;
