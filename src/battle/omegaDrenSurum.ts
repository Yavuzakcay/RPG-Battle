/**
 * Görev OMEGA-DREN (kural sürümü 142; DECISIONS.md OMEGA-DREN): canavar alan saldırısının kalıcı azaltması (saldırı ekinde
 * `drainMax`/`abilityDrain`) tek hedefli save yolundaki `drain.ts` `drainEvents` ile alan yolunda da (`areaAttack.ts`
 * `areaSaveEvents`). Bugün yalnız Omegalith/Omegatain Crimson Smoke'u ("en yüksek canı aldığı hasar kadar düşer"): taş ejderha
 * nefesinde öteki ekler gibi kurtarma toplamının kademesiyle (toplam < 15), öteki canavarlarda başarısız save'de. 141 ve altı
 * alan yolunda azaltma yok. Tek sabit.
 */
import type { BattleState } from './types';

export const OMEGA_DREN_VERSION = 142;
export const omegaDrenOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= OMEGA_DREN_VERSION;
