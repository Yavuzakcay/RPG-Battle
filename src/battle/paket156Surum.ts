/**
 * Görev PAKET-DUZELT-156 (kural sürümü 156; DECISIONS.md PAKET-DUZELT-156): `harita/belgeler/PAKET-HATA-TARAMA.md` raporundaki
 * paket ve imza alt sınıfı bulgularının düzeltmesi. İlkellerin sürüm katmanı `s156` (savaş başında 156+ savaşta ilkelin
 * üstüne yazılır ya da `kapali` ile ilkeli düşürür, 155 ve altında atılır) ve `surumMin` (yalnız o sürüm ve üstünde var olan
 * ilkel; `paket/paket155.ts`). Bedava ışınlanmalar hasar alınca tepkiyle, ikinci imza alt sınıfının pasifleri, Cleric+Paladin
 * Channel Divinity havuzları, metni koşul söyleyen özelliklerin koşulu. Tek sabit.
 */
import type { BattleState } from './types';

export const PAKET156_VERSION = 156;
export const paket156On = (s: Pick<BattleState, 'kuralSurumu'>): boolean => (s.kuralSurumu ?? 1) >= PAKET156_VERSION;
