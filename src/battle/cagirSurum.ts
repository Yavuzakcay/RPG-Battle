/**
 * Kural sürümü 183 (Görev MALEK-CAGIRMA; DECISIONS.md). Tek sabit, yaprak modül:
 * - Boss profilinin çağırma alanı (`bossProfili.cagirma`; `cagirma.ts`): dalgayla ya da faz geçişinde yaratık çağırma.
 * - Boss profilinin süzülme alanı (`bossProfili.suzulme`; `suzulme.ts`).
 * - Finger of Death: ölen Humanoid oyuncu karakteri de Zombie olarak kalkar (`spells69.ts`).
 * İki alan da olmayan savaşta (ve Finger of Death'le ölen karakter yoksa) 183 = 182. 182 ve altı kayıt/replay aynen.
 */
import type { BattleState } from './types';

export const CAGIR_VERSION = 183;
export const cagirOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= CAGIR_VERSION;
