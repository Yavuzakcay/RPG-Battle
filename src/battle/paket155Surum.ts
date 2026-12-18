/**
 * Görev PAKET-DUZELT-155 (kural sürümü 155; DECISIONS.md PAKET-DUZELT-155): Wizard–Paradoks çoklu sınıf raporundaki dört paket
 * hatasının düzeltmesi. İlkellerin sürüm katmanı `s155` (savaş başında 155+ savaşta ilkelin üstüne yazılır, 154 ve altında
 * atılır; `paket/paket155.ts`), Kehanet "Uzman Kahin" yalnız Divination ve turda bir (`yuvaGeriKazan.okul`/`dusukSeviye`),
 * Paradoks "Zaman Durgunluğu" ek turda yeniden kullanılamaz (`zamanDurdur`), Kader Mührü uzun dinlenme kaynağı, çoklu sınıfta
 * `$lvl` her özelliğin kendi sınıfının seviyesi. Tek sabit.
 */
import type { BattleState } from './types';

export const PAKET155_VERSION = 155;
export const paket155On = (s: Pick<BattleState, 'kuralSurumu'>): boolean => (s.kuralSurumu ?? 1) >= PAKET155_VERSION;
