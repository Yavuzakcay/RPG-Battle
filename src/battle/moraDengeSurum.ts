/**
 * Görev MORA-CUBBE-VE-DENGE 3 (kural sürümü 118; DECISIONS.md): eşliksiz Mora dengesinin genel alanları. Tek sabit; yaprak modül.
 * - 3a (yalnız YZ kararı): boss profilinin `yz.buyuOnceligi` alanı (öncelikli kontrol büyüleri; `ai/evaluate.ts` `bossSpellRank`,
 *   `bossYzParts`, `ai.ts` `bossFirst`, `bossSpellCands`). Eski sürüm Mora altınları değişmesin diye sürüme bağlı.
 * - 3b: `Item.bonus.spellAttack` / `spellDc` (büyü saldırısı ve DC'si ayrı bonus; `combatantFromSheet` `defaultRuleVersion()` 118+;
 *   Filakteri Sarkacı +3 / +2) ve süren etkide `attackedDisFromFt` (+ `attackedDisFromFtFrightened`): bu uzaklıktan ya da daha uzaktan
 *   gelen saldırı dezavantajlı (Kör Nokta Cübbesi "Algıdan Silinme" 30 / 15 ft; `divine.ts` `wardSources`).
 * 117 ve altı (eski kayıt, replay, sim imzaları) aynen: alanlar okunmaz.
 */
import type { BattleState } from './types';

export const MORA_DENGE_VERSION = 118;
export const moraDengeOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= MORA_DENGE_VERSION;
