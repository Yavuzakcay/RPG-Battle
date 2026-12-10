/**
 * Görev ALPHAZAR-RESTRAINED (kural sürümü 129; DECISIONS.md ALPHAZAR-RESTRAINED): dalış öncesi tepkiyle yakalama başarılı
 * olunca (dalış iptal) dalan canavar Restrained olur, kendi sonraki turunun başına dek (`data/dalis.json` `yakalamaDurumu`).
 * 128 yerelde başka işe (kale gece kapısı) ayrıldı; bu sürüm 129. 128 ve altı kayıt/replay eski davranışta (yalnız dalış iptali).
 * Tek sabit; yaprak modül.
 */
import type { BattleState } from './types';

export const ALPHAZAR_RESTRAINED_VERSION = 129;
export const restrained129On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean =>
  (s?.kuralSurumu ?? 1) >= ALPHAZAR_RESTRAINED_VERSION;
