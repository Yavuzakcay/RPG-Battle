/**
 * Görev BUMERANG PR 1 (kural sürümü 147; harita/belgeler/BUMERANG-PLAN.md §2): bumerang bekleme mekaniği. Paket ilkeli `bumerang`
 * (`{ tur: 'bumerang', bekleme: 1 }`) bağlı silahın saldırı seçeneğine `bumerang` yazar; atılan bumerang tur N kullanılır, N + 1
 * uçuştadır, N + 2 hazırdır (savaş turu sayacı; Time Stop'ta tur ilerlemez). Eşya katmanı `paket.s147`: 146 ve altında eşya düz
 * taban silahı (Dart) gibidir, kayıt/replay aynen. Tek sabit.
 */
import type { BattleState } from './types';

export const BUMERANG_VERSION = 147;
export const bumerangOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= BUMERANG_VERSION;
