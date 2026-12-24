/**
 * Kural sürümü 184 (DECISIONS.md BAGISIK-TEPKI-2). Tek sabit, yaprak modül: büyü seviyesine bağışıklık (`buyuSeviyeBagisik`) tepkiyle
 * yapılan büyüde de geçerli: Hellish Rebuke, Counterspell ve Hazırla ile tutulup salınan büyü. 183 ve altı kayıt/replay aynen.
 */
import type { BattleState } from './types';

export const TEPKI184_VERSION = 184;
export const tepki184On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= TEPKI184_VERSION;
