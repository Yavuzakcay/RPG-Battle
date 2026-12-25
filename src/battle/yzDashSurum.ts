/**
 * Kural sürümü 192 (DECISIONS.md YZ-DASH). Tek sabit, yaprak modül: yalnız yapay zekâ kararı. Görünen düşmana yetişemeyip eylemiyle
 * koşan (Dash; KALAN100, sürüm 100) yaratık ek hareketiyle yaklaşmayı sürdürür (`ai.ts` `dashYaklas`). Eskiden Dash'ten sonra
 * saldırı kalmadığı için tur bitiyordu, ek hareket yanıyordu. 191 ve altı aynen.
 */
import type { BattleState } from './types';

export const YZ_DASH_VERSION = 192;
export const yzDashOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= YZ_DASH_VERSION;
