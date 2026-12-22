/** Görev NEFES-IKI-KIP kural sürümü (tek sabit; DECISIONS.md NEFES-IKI-KIP). 167, 168 ve 170 başka işlere ayrıldı. Yaprak modül. */
import type { BattleState } from './types';

export const NEFES_KIP_VERSION = 171;
export const nefesKipOn = (s: Pick<BattleState, 'kuralSurumu'>): boolean => (s.kuralSurumu ?? 1) >= NEFES_KIP_VERSION;
