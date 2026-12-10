/**
 * Görev YAKINDA-SIFIR (kural sürümü 136; DECISIONS.md YAKINDA-SIFIR): oyunda göstermelik kalan özelliklerin motora
 * bağlanması (katalog eşya güçleri `paket.s136`, canavar ekleri, Shrieker çığlığı, GM'e bırakılmış eşyalar). 135 ve altı
 * kayıt/replay aynen. Tek sabit; yaprak modül.
 */
import type { BattleState } from './types';

export const YAKINDA_VERSION = 136;
export const yakindaOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= YAKINDA_VERSION;
