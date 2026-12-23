/**
 * Kural sürümü 174 (DECISIONS.md SANCTUARY-MENZIL; 172 Malek işine ayrılmış): hedeflemenin geçerliliği (menzil, erişim, görüş ve öbür
 * ret nedenleri) Sanctuary türü korumanın WIS kurtarmasından önce denetlenir (`wards.ts` `sanctuaryCheck` `ret`); geçersiz saldırı ya
 * da büyü korumaya ulaşmadan, zar atılmadan reddedilir. Koruma saldırı zarı atan ya da
 * hedefli hasarlı büyü yapan her yolda sorulur (komut dışı yollar `korumaVurus.ts`). 173 ve altı kayıt/replay aynen. Tek sabit.
 */
import type { BattleState } from './types';
import { ruleVersion } from './ruleVersion';

export const SANCTUARY_MENZIL_VERSION = 174;
export const sanctuaryMenzilOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => !!s && ruleVersion(s) >= SANCTUARY_MENZIL_VERSION;
