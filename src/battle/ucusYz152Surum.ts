/**
 * Görev UCUS-YZ-152 (kural sürümü 152; DECISIONS.md UCUS-YZ-152): yalnız yapay zekâ kararında iki hata düzeltmesi (yeni taktik
 * yok; oyuncu mekaniği, olay ya da kayıt alanı yok):
 * - hat biçimli canavar alan saldırısı (Siyah/Pirinç/Bakır Acid ve Fire Breath, Mavi/Bronz Lightning Breath, Behir; veride
 *   `ranged: false`) uçan yaratığın "menzilli hamle" kararında menzilli sayılır (`ai.ts` `rangedCommand`; K73a/K73b yükselmesi);
 * - uçan boss kuralı (Kuyruk 33 `bossFlight`, `ai.ts` `bossFlightMove`) yerdeki düşmanın tehdidini merkezden değil gövdeden
 *   ölçer (çok altıgenli gövdede bitişik düşman artık bitişik sayılır).
 * 151 ve altı aynen. Tek sabit.
 */
import type { BattleState, CombatantAttack } from './types';

export const UCUS_YZ_VERSION = 152;
export const ucusYz152On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= UCUS_YZ_VERSION;
/** 152+: uçan yaratığın kararında saldırı menzilli mi (veride `ranged` ya da hat biçimli alan saldırısı); 151 ve altı yalnız `ranged`. */
export const menzilliSaldiri = (s: Pick<BattleState, 'kuralSurumu'> | undefined, a: CombatantAttack | undefined): boolean =>
  !!a?.ranged || (ucusYz152On(s) && a?.area?.shape === 'line');
