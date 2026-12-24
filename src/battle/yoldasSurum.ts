/**
 * Kural sürümü 178 (DECISIONS.md YOLDAS-SAVAS): karakterin yoldaşı partide ayrı savaşçı (`Combatant.yoldas`) ve taş ejderha yoldaşın güçleri
 * (`yoldas178.ts`). Yoldaşsız savaşta 178 = 177; 177 ve altı kayıt/replay aynen.
 */
import type { BattleState } from './types';
import { ruleVersion } from './ruleVersion';

export const YOLDAS_VERSION = 178;
export const yoldasOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => !!s && ruleVersion(s) >= YOLDAS_VERSION;
