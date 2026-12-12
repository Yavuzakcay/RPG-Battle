/**
 * Görev GEM-IMZA-DOGRULA (kural sürümü 140; DECISIONS.md GEM-IMZA-DOGRULA, rapor harita/belgeler/GEM-IMZA-DOGRULA.md):
 * - Yüzücü yapay zekâsı (`ai.ts` `waterCommand65`): menzilli tehditten kaçınma dalışı ve tehdit sürerken batık kalma yalnız
 *   kaçarken (can ≤ `k73e.kacisCan` × azami can). Eskiden Alphatiny ilk turda dalıp savaşın kalanını batıkta boş geçiriyordu.
 * - Omega Swallow (Genç+): yakaladığı, boyutu sığan rakibi tutarken imzayla kazmaz (yapay zekâ) ve Kadim'in tur sonu zorunlu
 *   kazısı işlemez (kazı yakalamayı bitiriyor, yutma hiç oluşmuyordu; `gemTam2Core.ts` `omegaHolds`).
 * 139 ve altı kayıt/replay aynen. Tek sabit.
 */
import type { BattleState } from './types';

export const GEM_DOGRULA_VERSION = 140;
export const gemDogrulaOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= GEM_DOGRULA_VERSION;
