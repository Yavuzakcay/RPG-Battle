/**
 * Görev PAKET-DUZELT-154 (kural sürümü 154; DECISIONS.md PAKET-DUZELT-154): Wizard–Paradoks çoklu sınıf raporundaki dört paket
 * hatasının düzeltmesi. İlkellerin sürüm katmanı `s154` (savaş başında 154+ savaşta ilkelin üstüne yazılır, 153 ve altında
 * atılır; `paket/paket154.ts`), Kehanet "Uzman Kahin" yalnız Divination ve turda bir (`yuvaGeriKazan.okul`/`dusukSeviye`),
 * Paradoks "Zaman Durgunluğu" ek turda yeniden kullanılamaz (`zamanDurdur`), Kader Mührü uzun dinlenme kaynağı, çoklu sınıfta
 * `$lvl` her özelliğin kendi sınıfının seviyesi. Tek sabit.
 */
import type { BattleState } from './types';

export const PAKET154_VERSION = 154;
export const paket154On = (s: Pick<BattleState, 'kuralSurumu'>): boolean => (s.kuralSurumu ?? 1) >= PAKET154_VERSION;
