/**
 * Görev DENGE-SIFIR (kural sürümü 138; DECISIONS.md DENGE-SIFIR): yapay zekâ değerlendiricisinde yalnız süregelen/gecikmeli
 * hasar taşıyan süren etki (Acid Arrow'un `delayed`'ı, `ongoing`) zayıflatma sayılmaz (`ai/preview.ts` `effectWeight`):
 * eskiden tanınmayan etki varsayılan değeri (`etkiDegeri`) alıyor, tehdit ve beklenen turla çarpılınca Kadim/Yetişkin Kara
 * ejderha nefes yerine hep Acid Arrow atıyordu (harita/belgeler/KARA-ARASTIR.md). 136 ve altı kayıt/replay aynen. Tek sabit.
 */
import type { BattleState } from './types';

export const DENGE_SIFIR_VERSION = 138;
export const dengeSifirOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= DENGE_SIFIR_VERSION;
