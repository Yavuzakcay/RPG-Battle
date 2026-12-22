/**
 * Kural sürümü 172 (DECISIONS.md YZ-DUVAR-ZAMAN; 167, 168 ve 171 başka işlere ayrıldı): yalnız yapay zekâ kararı ve yalnız boss profili
 * olan kâğıt düşman (`sheetFoe` + `bossProfil`). Parti ve sıradan düşman 172'de de aynı.
 * - Panelli duvar (Wall of Force/Ice/Stone) partiyi bölecek yere, büyünün kendi menzilinde (`ai/duvar172.ts`).
 * - Time Stop ek turlarda büyüyü bozmadan yapılabileceklerin değeriyle seçilir; durmuş turda büyüyü bozan eylem yok (`ai/zaman172.ts`).
 * - Duvar sürerken art arda hasar veremeden biten tur sayacı `Combatant.duvarBos` (reducer yazar, olay yok, kayıt sürümü aynı).
 * 171 ve altı kayıt/replay aynen. Tek sabit.
 */
import type { BattleState } from './types';
import { ruleVersion } from './ruleVersion';

export const YZ_DUVAR_VERSION = 172;
export const yzDuvarOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => !!s && ruleVersion(s) >= YZ_DUVAR_VERSION;
