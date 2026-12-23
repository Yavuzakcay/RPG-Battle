/**
 * Kural sürümü 177 (DECISIONS.md SANCTUARY-HASARLI, OZGUR-UYE; 176 Malek işine ayrılmış). İki iş, tek sabit:
 * - SANCTUARY-HASARLI: SRD 5.2.1 Sanctuary yalnız saldırı zarını ve hasarlı büyüyü sorar ("with an attack roll or a damaging spell").
 *   Fark veride: büyünün `sanctuaryHasarli` bayrağı süren etkiye `sanctuary.yalnizHasarli` olarak yazılır. Bayraksız koruma (paket
 *   ilkeli `saldirmadanSave`: Taçlı Dokunulmazlık) 174'ün kapsamıyla aynen.
 * - OZGUR-UYE (ev kuralı, kullanıcı kararı): karşı tarafın yönettiği üye asıl tarafını ayakta tutmaz (`common.ts` `tarafiTutar`); ayakta
 *   ve özgür üyesi kalmayan taraf yenilir. 175'in ek kurtarması (`tarafKilidi.ts`) yalnız 175–176'da.
 * 176 ve altı kayıt/replay aynen.
 */
import type { BattleState } from './types';
import { ruleVersion } from './ruleVersion';

export const S177_VERSION = 177;
const on = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => !!s && ruleVersion(s) >= S177_VERSION;
export const sanctuaryHasarliOn = on;
export const ozgurUyeOn = on;
