/**
 * Kural sürümü 191 (DECISIONS.md YZ-GIZLI). Tek sabit, yaprak modül: yalnız yapay zekâ kararı. Yapay zekâ gizleneni son görüldüğü
 * yerde arar, bonus eylemle gizlenebilen yaratık saldırıdan sonra siperde gizlenir, menzilli düşman isabet şansı eşit yerlerden
 * siperlisini seçer (`ai/gizli191.ts`). 190 ve altı aynen.
 */
import type { BattleState } from './types';

export const YZ_GIZLI_VERSION = 191;
export const yzGizliOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= YZ_GIZLI_VERSION;
