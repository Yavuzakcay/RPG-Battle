/**
 * Görev OMEGA-YUT (kural sürümü 139, ALFA-YZ ile aynı sürüm; DECISIONS.md OMEGA-YUT): Omega Swallow (134) gerçek savaşta hiç
 * gerçekleşmiyordu: Bite hedefi yakalıyor, ama Omega aynı tur imzasıyla (Toprağa Gömül) yer altına inince ya da Kadim tur sonu
 * zorunlu kazısıyla yakalama "aralarında mesafe açıldı" diye bitiyor, ikinci Bite'ta yutma koşulu (yakalı hedef) hiç oluşmuyordu.
 * 139+: Bite'la yakaladığı (Swallow boyutuna uyan) hedefi tutan Omega o tur imzayla kazmaz (yapay zekâ, `gemImza.ts`
 * `gemImzaAiCommand`) ve Kadim'in tur sonu zorunlu kazısı atlanır. Oyuncu/Game Master komutuyla kazı serbest. 138 ve altı aynen.
 * Tek sabit; yaprak modül.
 */
import type { BattleState } from './types';

export const OMEGA_YUT_VERSION = 139;
export const omegaYutOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= OMEGA_YUT_VERSION;
