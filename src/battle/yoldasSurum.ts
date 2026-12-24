/**
 * Kural sürümü 179 (DECISIONS.md YOLDAS-SAVAS): karakterin yoldaşı partide ayrı savaşçı (`Combatant.yoldas`) ve taş ejderha yoldaşın güçleri
 * (`yoldas179.ts`). Yoldaşsız savaşta 179 = 178; 178 ve altı kayıt/replay aynen.
 */
import type { BattleState } from './types';
import { ruleVersion } from './ruleVersion';

export const YOLDAS_VERSION = 179;
export const yoldasOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => !!s && ruleVersion(s) >= YOLDAS_VERSION;
