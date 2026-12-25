/**
 * Görev METIN-DUZELT PR A (kural sürümü 200; DECISIONS.md METIN-DUZELT PR A). Tek sabit, yaprak modül: kartında yazdığı hâlde savaşta
 * olmayan etkiler, bizim 13 alt sınıfımızda (`harita/belgeler/METIN-DENETIM-2.md` 1. bölüm). 199 ve altı (eski kayıt, replay) aynen.
 *
 * Veride (`data/imza.json` ← `scripts/k50-imza-veri.py`) eylemin yeni hâli `metin` alanında: 200+ savaşta eski alanların üstüne yazılır
 * (`imza.ts` `specAt`), anahtar ve etki kimliği değişmez.
 */
import type { BattleState } from './types';

export const METIN_DUZELT_VERSION = 200;
export const metinDuzeltOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= METIN_DUZELT_VERSION;
