/**
 * Görev HAVA-H3 (kural sürümü 125; DECISIONS.md HAVA-H3): hava yalnız Game Master'ın seçtiği `map.weather`'dan gelir.
 * Haritaların kendi hava kuralları (fog, snowfall, sandstorm, storm ve onlara bağlı wind) ve hava efektleri harita verisinden
 * `data/hava-eski.json`'a taşındı; 124 ve altı kayıt/replay onları oradan eskisi gibi okur. Tek sabit; yaprak modül.
 */
import type { BattleState } from './types';

export const HAVA_VERSION = 125;
export const havaOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= HAVA_VERSION;
