/**
 * Görev PAKET-DUZELT-155 (kural sürümü 155; DECISIONS.md PAKET-DUZELT-155): `harita/belgeler/PAKET-HATA-TARAMA.md` raporundaki
 * paket ve imza alt sınıfı bulgularının düzeltmesi. İlkellerin sürüm katmanı `s155` (savaş başında 155+ savaşta ilkelin
 * üstüne yazılır ya da `kapali` ile ilkeli düşürür, 154 ve altında atılır) ve `surumMin` (yalnız o sürüm ve üstünde var olan
 * ilkel; `paket/paket154.ts`). Bedava ışınlanmalar hasar alınca tepkiyle, ikinci imza alt sınıfının pasifleri, Cleric+Paladin
 * Channel Divinity havuzları, metni koşul söyleyen özelliklerin koşulu. Tek sabit.
 */
import type { BattleState } from './types';

export const PAKET155_VERSION = 155;
export const paket155On = (s: Pick<BattleState, 'kuralSurumu'>): boolean => (s.kuralSurumu ?? 1) >= PAKET155_VERSION;
