/**
 * Görev ALEV-YAYILMA (kural sürümü 115; DECISIONS.md "ALEV-YAYILMA"): alev yüzeyi (alev, yanan ağ) bitişik yağı,
 * gresi ve ağı tutuşturur; yayılma tur başına tek halka (tutuşturulduğu turda değil, sonraki turun başında yayılır).
 * Kuralın kendisi veride: `data/yuzey-etkilesimleri.json` `oilSpread` satırının `surumlu` bloğu (`gibi`, `halka`).
 * Tek sabit; yaprak modül. 114 ve altı (eski kayıt, replay) aynen.
 */
import type { BattleState } from './types';

export const ALEV_YAYILMA_VERSION = 115;
export const alevYayilmaOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= ALEV_YAYILMA_VERSION;
