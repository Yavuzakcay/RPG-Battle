/**
 * Görev METIN-DUZELT PR B (kural sürümü 199; DECISIONS.md METIN-DUZELT PR B). Tek sabit, yaprak modül: kartında yazdığı hâlde savaşta
 * olmayan etkiler, katalog eşyalarında ve bizim yaratıklarımızda (`harita/belgeler/METIN-DENETIM-2.md` 2. ve 3. bölüm). 198 ve altı
 * (eski kayıt, replay) aynen.
 *
 * Veride eşya gücünün yeni hâli `surumMin: 199` ilkeli, yerini aldığı `surumMax: 198` ilkelidir (`paket/paket155.ts` `ilkel156`).
 */
import type { BattleState } from './types';

export const METIN_DUZELT2_VERSION = 199;
export const metinDuzelt2On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= METIN_DUZELT2_VERSION;
