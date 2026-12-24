/**
 * Kural sürümü 182 (DECISIONS.md BAGISIK-TEPKI). Tek sabit, yaprak modül: büyü seviyesine bağışık yaratık (`buyuSeviyeBagisik`, Kara
 * Malek) hasar almadığı büyüye "hasar alınca" tepkisiyle (Hellish Rebuke, Retaliation, Storm's Thunder, Ink Cloud) karşılık vermez.
 * 181 ve altı kayıt/replay aynen.
 */
import type { BattleState } from './types';

export const TEPKI182_VERSION = 182;
export const tepki182On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= TEPKI182_VERSION;
