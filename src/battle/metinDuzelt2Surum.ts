/**
 * Görev METIN-DUZELT PR B (kural sürümü 201; DECISIONS.md METIN-DUZELT PR B). Tek sabit, yaprak modül: kartında yazdığı hâlde savaşta
 * olmayan etkiler, katalog eşyalarında ve bizim yaratıklarımızda (`harita/belgeler/METIN-DENETIM-2.md` 2. ve 3. bölüm). 200 ve altı
 * (eski kayıt, replay) aynen.
 *
 * Veride eşya gücünün yeni hâli `surumMin: 201` ilkeli, yerini aldığı `surumMax: 200` ilkelidir (`paket/paket155.ts` `ilkel156`).
 */
import type { BattleState } from './types';

export const METIN_DUZELT2_VERSION = 201;
export const metinDuzelt2On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= METIN_DUZELT2_VERSION;
